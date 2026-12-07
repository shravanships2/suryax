/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
package in.stgreenenergy.roofplanner;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLExt;
import android.opengl.EGLSurface;
import android.opengl.GLES20;
import android.opengl.GLUtils;
import android.view.Surface;

import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;

/**
 * Makes an MP4 (H.264) from pictures handed over one by one (6.2). The page draws each frame of the video
 * of a plan and gives it here as a JPEG; the phone's own encoder writes the file. Nothing is recorded from
 * the screen, so a slow phone makes the same smooth video, only later.
 *
 * Each picture is drawn as a texture onto the encoder's input surface, and the frame is given its own
 * time (frame n at n / fps seconds) before it is handed over. The encoder shares its bits out by those
 * times, so the file has the size asked for however long the page took over a frame.
 */
final class VideoMaker {
    private static final int EGL_RECORDABLE_ANDROID = 0x3142;
    private static final String VERTEX = "attribute vec4 aPos; attribute vec2 aTex; varying vec2 vTex;"
            + " void main() { gl_Position = aPos; vTex = aTex; }";
    private static final String FRAGMENT = "precision mediump float; varying vec2 vTex; uniform sampler2D uPic;"
            + " void main() { gl_FragColor = texture2D(uPic, vTex); }";
    // the whole frame as two triangles: x, y on the surface, then u, v on the picture (its first row at the top)
    private static final float[] QUAD = { -1f, -1f, 0f, 1f, 1f, -1f, 1f, 1f, -1f, 1f, 0f, 0f, 1f, 1f, 1f, 0f };

    private final File file;
    private final int width, height, fps;
    private final MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
    private MediaCodec codec;
    private MediaMuxer muxer;
    private Surface surface;
    private EGLDisplay display = EGL14.EGL_NO_DISPLAY;
    private EGLContext context = EGL14.EGL_NO_CONTEXT;
    private EGLSurface window = EGL14.EGL_NO_SURFACE;
    private FloatBuffer quad;
    private int program, texture;
    private int track = -1;
    private boolean muxing;
    private long written, lastTime = -1;
    private int drawn;

    VideoMaker(File file, int width, int height, int fps, int bitRate) throws IOException {
        this.file = file;
        this.width = width;
        this.height = height;
        this.fps = fps;
        try {
            MediaFormat format = MediaFormat.createVideoFormat(MediaFormat.MIMETYPE_VIDEO_AVC, width, height);
            format.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
            format.setInteger(MediaFormat.KEY_BIT_RATE, bitRate);
            format.setInteger(MediaFormat.KEY_FRAME_RATE, fps);
            format.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, 1);
            codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_VIDEO_AVC);
            codec.configure(format, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            surface = codec.createInputSurface();
            codec.start();
            muxer = new MediaMuxer(file.getPath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            openGl();
        } catch (IOException | RuntimeException e) {
            release();
            throw e instanceof IOException ? (IOException) e : new IOException(e);
        }
    }

    int frames() {
        return drawn;
    }

    /** One picture (JPEG or PNG bytes) as the next frame; times shows it for that many frames. */
    void frame(byte[] picture, int times) throws IOException {
        Bitmap bitmap = BitmapFactory.decodeByteArray(picture, 0, picture.length);
        if (bitmap == null) throw new IOException("not a picture");
        try {
            current(true);
            GLES20.glViewport(0, 0, width, height);
            GLES20.glUseProgram(program);
            GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, texture);
            GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, bitmap, 0);
            for (int i = 0; i < Math.max(1, times); i++) {
                GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
                EGLExt.eglPresentationTimeANDROID(display, window, drawn * 1000000000L / fps);
                if (!EGL14.eglSwapBuffers(display, window)) throw new IOException("frame not taken");
                drawn++;
                drain(false);
            }
        } catch (RuntimeException e) {
            throw new IOException(e);
        } finally {
            current(false);
            bitmap.recycle();
        }
    }

    /** Ends the video and gives its file. */
    File finish() throws IOException {
        try {
            if (drawn == 0) throw new IOException("no frames");
            drain(true);
            if (written == 0) throw new IOException("nothing written");
        } catch (RuntimeException e) {
            throw new IOException(e);
        } finally {
            release();
        }
        return file;
    }

    /** Stops and removes the unfinished file. */
    void cancel() {
        release();
        if (file.exists() && !file.delete()) file.deleteOnExit();
    }

    /* ---- the encoder's surface as a place to draw: one textured rectangle ---- */

    private void openGl() throws IOException {
        display = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
        int[] version = new int[2];
        if (display == EGL14.EGL_NO_DISPLAY || !EGL14.eglInitialize(display, version, 0, version, 1)) throw new IOException("no display");
        int[] want = { EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8,
                EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT, EGL_RECORDABLE_ANDROID, 1, EGL14.EGL_NONE };
        EGLConfig[] configs = new EGLConfig[1];
        int[] count = new int[1];
        if (!EGL14.eglChooseConfig(display, want, 0, configs, 0, 1, count, 0) || count[0] < 1) throw new IOException("no config");
        context = EGL14.eglCreateContext(display, configs[0], EGL14.EGL_NO_CONTEXT, new int[] { EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE }, 0);
        if (context == null || context == EGL14.EGL_NO_CONTEXT) throw new IOException("no context");
        window = EGL14.eglCreateWindowSurface(display, configs[0], surface, new int[] { EGL14.EGL_NONE }, 0);
        if (window == null || window == EGL14.EGL_NO_SURFACE) throw new IOException("no window");
        current(true);
        try {
            program = GLES20.glCreateProgram();
            GLES20.glAttachShader(program, shader(GLES20.GL_VERTEX_SHADER, VERTEX));
            GLES20.glAttachShader(program, shader(GLES20.GL_FRAGMENT_SHADER, FRAGMENT));
            GLES20.glLinkProgram(program);
            int[] ok = new int[1];
            GLES20.glGetProgramiv(program, GLES20.GL_LINK_STATUS, ok, 0);
            if (ok[0] == 0) throw new IOException("no program");
            GLES20.glUseProgram(program);
            quad = ByteBuffer.allocateDirect(QUAD.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
            quad.put(QUAD);
            int pos = GLES20.glGetAttribLocation(program, "aPos"), tex = GLES20.glGetAttribLocation(program, "aTex");
            quad.position(0);
            GLES20.glVertexAttribPointer(pos, 2, GLES20.GL_FLOAT, false, 16, quad);
            GLES20.glEnableVertexAttribArray(pos);
            quad.position(2);
            GLES20.glVertexAttribPointer(tex, 2, GLES20.GL_FLOAT, false, 16, quad);
            GLES20.glEnableVertexAttribArray(tex);
            int[] made = new int[1];
            GLES20.glGenTextures(1, made, 0);
            texture = made[0];
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, texture);
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE);
            GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE);
            GLES20.glUniform1i(GLES20.glGetUniformLocation(program, "uPic"), 0);
        } finally {
            current(false);
        }
    }

    private static int shader(int type, String source) throws IOException {
        int s = GLES20.glCreateShader(type);
        GLES20.glShaderSource(s, source);
        GLES20.glCompileShader(s);
        int[] ok = new int[1];
        GLES20.glGetShaderiv(s, GLES20.GL_COMPILE_STATUS, ok, 0);
        if (ok[0] == 0) throw new IOException("no shader");
        return s;
    }

    /* the drawing belongs to the thread that asks for a frame, only while it draws */
    private void current(boolean on) throws IOException {
        if (display == EGL14.EGL_NO_DISPLAY) return;
        boolean ok = on ? EGL14.eglMakeCurrent(display, window, window, context)
                : EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
        if (on && !ok) throw new IOException("no drawing");
    }

    /* What the encoder has ready goes into the file. At the end it is waited for, up to ten seconds. */
    private void drain(boolean end) {
        if (end) codec.signalEndOfInputStream();
        int idle = 0;
        while (true) {
            int index = codec.dequeueOutputBuffer(info, end ? 20000 : 0);
            if (index == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!end || ++idle > 500) break;
            } else if (index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                if (!muxing) {
                    track = muxer.addTrack(codec.getOutputFormat());
                    muxer.start();
                    muxing = true;
                }
            } else if (index >= 0) {
                idle = 0;
                ByteBuffer data = codec.getOutputBuffer(index);
                if ((info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) info.size = 0;
                if (info.size > 0 && muxing && data != null) {
                    // times only ever go forward in the file
                    if (info.presentationTimeUs <= lastTime) info.presentationTimeUs = lastTime + 1000000L / fps;
                    lastTime = info.presentationTimeUs;
                    data.position(info.offset);
                    data.limit(info.offset + info.size);
                    muxer.writeSampleData(track, data, info);
                    written++;
                }
                boolean last = (info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
                codec.releaseOutputBuffer(index, false);
                if (last) break;
            }
        }
    }

    private void release() {
        try {
            if (display != EGL14.EGL_NO_DISPLAY) {
                EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
                if (window != EGL14.EGL_NO_SURFACE) EGL14.eglDestroySurface(display, window);
                if (context != EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(display, context);
            }
        } catch (RuntimeException e) {
            // already gone
        }
        // the display is shared with the web view: it is left open
        display = EGL14.EGL_NO_DISPLAY;
        context = EGL14.EGL_NO_CONTEXT;
        window = EGL14.EGL_NO_SURFACE;
        try {
            if (codec != null) {
                codec.stop();
                codec.release();
            }
        } catch (RuntimeException e) {
            // already stopped
        }
        codec = null;
        try {
            if (surface != null) surface.release();
        } catch (RuntimeException e) {
            // already gone
        }
        surface = null;
        try {
            if (muxer != null) {
                if (muxing) muxer.stop();
                muxer.release();
            }
        } catch (RuntimeException e) {
            // an empty file: finish() says so
        }
        muxer = null;
        muxing = false;
    }
}
