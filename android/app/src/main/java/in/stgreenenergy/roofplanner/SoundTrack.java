/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
package in.stgreenenergy.roofplanner;

import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;

import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.ArrayList;

/**
 * The music under the video of a plan (6.4). The page decodes the song, cuts it to the length of the video
 * with its fades, and hands it here as 16-bit PCM, two channels side by side; the phone's own AAC encoder
 * makes the sound, which is kept in memory (about 400 KB for 20 seconds). Once the picture's MP4 is
 * finished, into() writes a new file with the picture's samples and the sound's, in time order, and puts
 * it in the video's place. When anything here fails the video stays as it was, without sound.
 */
final class SoundTrack {
    private static final String AAC = MediaFormat.MIMETYPE_AUDIO_AAC;
    private static final int WAIT_US = 10000, TRIES = 500;

    private final int rate, channels, frameBytes;
    private final MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
    private final ArrayList<byte[]> samples = new ArrayList<byte[]>();
    private final ArrayList<long[]> times = new ArrayList<long[]>();   // { presentation time in us, flags }
    private MediaCodec codec;
    private MediaFormat format;
    private long frames;      // PCM frames given so far (a frame: one sample of each channel)
    private boolean ended;

    SoundTrack(int rate, int channels) throws IOException {
        if (rate < 8000 || rate > 48000 || channels < 1 || channels > 2) throw new IOException("bad sound");
        this.rate = rate;
        this.channels = channels;
        this.frameBytes = 2 * channels;
        try {
            MediaFormat f = MediaFormat.createAudioFormat(AAC, rate, channels);
            f.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
            f.setInteger(MediaFormat.KEY_BIT_RATE, channels > 1 ? 160000 : 96000);
            f.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
            codec = MediaCodec.createEncoderByType(AAC);
            codec.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            codec.start();
        } catch (IOException | RuntimeException e) {
            release();
            throw e instanceof IOException ? (IOException) e : new IOException(e);
        }
    }

    /** More of the sound: 16-bit PCM, little-endian, the channels side by side. */
    void pcm(byte[] pcm) throws IOException {
        if (codec == null || ended) throw new IOException("sound closed");
        int at = 0, idle = 0;
        try {
            while (at < pcm.length) {
                int index = codec.dequeueInputBuffer(WAIT_US);
                if (index < 0) {
                    drain(false);
                    if (++idle > TRIES) throw new IOException("sound encoder stuck");
                    continue;
                }
                idle = 0;
                ByteBuffer in = codec.getInputBuffer(index);
                if (in == null) throw new IOException("no input");
                in.clear();
                int n = Math.min(in.remaining(), pcm.length - at);
                n -= n % frameBytes;   // whole frames only
                if (n <= 0) throw new IOException("input too small");
                in.put(pcm, at, n);
                codec.queueInputBuffer(index, 0, n, frames * 1000000L / rate, 0);
                frames += n / frameBytes;
                at += n;
                drain(false);
            }
        } catch (RuntimeException e) {
            throw new IOException(e);
        }
    }

    /** The end of the sound: what the encoder still holds is taken. */
    void finish() throws IOException {
        try {
            if (codec == null) throw new IOException("sound closed");
            int index, idle = 0;
            while ((index = codec.dequeueInputBuffer(WAIT_US)) < 0) {
                drain(false);
                if (++idle > TRIES) throw new IOException("sound encoder stuck");
            }
            codec.queueInputBuffer(index, 0, 0, frames * 1000000L / rate, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
            drain(true);
            if (format == null || samples.isEmpty()) throw new IOException("no sound made");
        } catch (RuntimeException e) {
            throw new IOException(e);
        } finally {
            release();
        }
    }

    /** Seconds of sound given. */
    double seconds() {
        return frames / (double) rate;
    }

    /**
     * Puts the sound into a finished MP4 of the picture: a new file with both, in time order, then it takes
     * the video's place. The sound stops where the picture stops.
     */
    void into(File video) throws IOException {
        if (format == null || samples.isEmpty()) throw new IOException("no sound made");
        File part = new File(video.getParentFile(), video.getName() + ".part");
        MediaExtractor ex = new MediaExtractor();
        MediaMuxer mux = null;
        boolean started = false, done = false;
        try {
            ex.setDataSource(video.getPath());
            int track = -1;
            for (int i = 0; i < ex.getTrackCount(); i++) {
                String mime = ex.getTrackFormat(i).getString(MediaFormat.KEY_MIME);
                if (mime != null && mime.startsWith("video/")) {
                    track = i;
                    break;
                }
            }
            if (track < 0) throw new IOException("no picture in the video");
            MediaFormat picture = ex.getTrackFormat(track);
            long end = picture.containsKey(MediaFormat.KEY_DURATION) ? picture.getLong(MediaFormat.KEY_DURATION) : Long.MAX_VALUE;
            ex.selectTrack(track);
            if (part.exists() && !part.delete()) throw new IOException("file in use");
            mux = new MediaMuxer(part.getPath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            int mv = mux.addTrack(picture), ma = mux.addTrack(format);
            mux.start();
            started = true;
            int max = picture.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE) ? picture.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE) : 0;
            ByteBuffer frame = ByteBuffer.allocateDirect(Math.max(4 << 20, max));
            ByteBuffer sound = ByteBuffer.allocateDirect(64 << 10);
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            int next = 0;
            while (true) {
                frame.clear();
                int size = ex.readSampleData(frame, 0);
                long t = size >= 0 ? ex.getSampleTime() : Long.MAX_VALUE;
                // the sound up to this frame's time, never past the end of the picture
                while (next < samples.size() && times.get(next)[0] <= t) {
                    long st = times.get(next)[0];
                    if (st > end) {
                        next = samples.size();
                        break;
                    }
                    byte[] b = samples.get(next);
                    if (b.length > sound.capacity()) sound = ByteBuffer.allocateDirect(b.length);
                    sound.clear();
                    sound.put(b);
                    sound.flip();
                    bi.set(0, b.length, st, (int) times.get(next)[1]);
                    mux.writeSampleData(ma, sound, bi);
                    next++;
                }
                if (size < 0) break;
                boolean key = (ex.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_SYNC) != 0;
                bi.set(0, size, t, key ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0);
                frame.position(0);
                frame.limit(size);
                mux.writeSampleData(mv, frame, bi);
                ex.advance();
            }
            mux.stop();
            started = false;
            mux.release();
            mux = null;
            if (!part.renameTo(video)) throw new IOException("video not replaced");
            done = true;
        } catch (RuntimeException e) {
            throw new IOException(e);
        } finally {
            try {
                if (mux != null) {
                    if (started) mux.stop();
                    mux.release();
                }
            } catch (RuntimeException e) {
                // a file that is not finished: removed below
            }
            ex.release();
            if (!done && part.exists() && !part.delete()) part.deleteOnExit();
        }
    }

    /** Stops the encoder; the sound made so far is dropped. */
    void cancel() {
        release();
        samples.clear();
        times.clear();
    }

    /* What the encoder has ready is kept. At the end it is waited for, up to five seconds. */
    private void drain(boolean end) {
        int idle = 0;
        while (true) {
            int index = codec.dequeueOutputBuffer(info, end ? WAIT_US : 0);
            if (index == MediaCodec.INFO_TRY_AGAIN_LATER) {
                if (!end || ++idle > TRIES) break;
            } else if (index == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                format = codec.getOutputFormat();
            } else if (index >= 0) {
                idle = 0;
                ByteBuffer out = codec.getOutputBuffer(index);
                boolean config = (info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0;
                if (!config && info.size > 0 && out != null) {
                    byte[] b = new byte[info.size];
                    out.position(info.offset);
                    out.limit(info.offset + info.size);
                    out.get(b);
                    // times only ever go forward in the file
                    long t = info.presentationTimeUs;
                    if (!times.isEmpty() && t <= times.get(times.size() - 1)[0]) t = times.get(times.size() - 1)[0] + 1;
                    samples.add(b);
                    times.add(new long[] { t, info.flags & ~(MediaCodec.BUFFER_FLAG_END_OF_STREAM | MediaCodec.BUFFER_FLAG_CODEC_CONFIG) });
                }
                boolean last = (info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
                codec.releaseOutputBuffer(index, false);
                if (last) {
                    ended = true;
                    break;
                }
            }
        }
    }

    private void release() {
        try {
            if (codec != null) {
                codec.stop();
                codec.release();
            }
        } catch (RuntimeException e) {
            // already stopped
        }
        codec = null;
    }
}
