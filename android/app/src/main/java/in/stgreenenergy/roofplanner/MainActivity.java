/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
package in.stgreenenergy.roofplanner;

import android.Manifest;
import android.animation.ValueAnimator;
import android.annotation.TargetApi;
import android.app.Activity;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.view.animation.PathInterpolator;
import android.window.SplashScreen;
import android.window.SplashScreenView;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * The whole app is the set of pages in assets/www (the same pages run in a browser). This activity
 * shows them full screen and gives them what a page cannot do by itself on a phone:
 * the camera for the height tool, a file picker, sharing a file or a text to another app,
 * opening WhatsApp or Maps, a picture shared from another app, and the Back button.
 * The pages are served from inside the app at https://appassets.androidplatform.net/www/, an
 * address that never leaves the phone, so the page has a secure origin and its own storage.
 */
public class MainActivity extends Activity {
    private static final String TAG = "RoofPlanner";
    private static final String HOST = "appassets.androidplatform.net";
    private static final String BASE = "https://" + HOST + "/";
    private static final int REQ_FILE = 11;
    private static final int REQ_CAMERA = 12;

    private static final int GROUND = Color.rgb(242, 242, 247);

    private WebView web;
    // 6.19.1, the start: the phone's own start screen (the sun in the middle) stays until the page has painted the same
    // sun at the same place (the bridge's painted()), so one goes over into the other
    private boolean painted = false;
    private StartView startView;
    // how far the middle of the whole screen is from the middle of the page, in dp (the bars at the top and the foot
    // differ in height); measured whenever the page is laid out, read by the page from its own thread
    private volatile double middle = 0;
    private ValueAnimator barsRun;
    private boolean footDark = true;
    private boolean barsHidden = false;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingPermission;
    private volatile String sharedImage = "";
    // a lead or a plan Arka asked to open (suryax://lead/<id>, suryax://plan/<id>), until the page takes it
    private volatile String openLink = "";
    // 6.2: the video being made, frame by frame; 6.4: its music, put in once the picture is written
    private VideoMaker video;
    private SoundTrack sound;
    private final Object videoLock = new Object();
    private static final int REQ_STORAGE = 41;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (Build.VERSION.SDK_INT >= 31) startView = new StartView(this);
        buildWeb();
        // a page that never says it has painted (a check page, a fault) does not leave the start screen standing
        web.postDelayed(new Runnable() {
            @Override
            public void run() {
                firstFrame();
            }
        }, 2500);
        takeIntent(getIntent());
        takeLink(getIntent());
        // a check run can open a page by name: adb shell am start ... --es path "index.html?demo=1"
        String path = getIntent() != null ? getIntent().getStringExtra("path") : null;
        if (path == null || !path.matches("[A-Za-z0-9_.?=&%-]+")) path = "index.html";
        web.loadUrl(BASE + "www/" + path);
    }

    /* The page has painted its first frame: the start screen goes. The window keeps its sun behind the page for a
       moment more, so nothing empty is seen between the two; then the plain ground. */
    private void firstFrame() {
        if (painted) return;
        painted = true;
        if (startView != null) startView.go();
        web.postDelayed(new Runnable() {
            @Override
            public void run() {
                web.setBackgroundColor(GROUND);
                getWindow().setBackgroundDrawable(new ColorDrawable(GROUND));
            }
        }, 700);
    }

    /* Android 12 and later: the system's start screen is handed to the app when the app has drawn, and stays until the
       app takes it away. A class of its own, so that an older phone never looks for these names. */
    @TargetApi(31)
    private static final class StartView {
        private SplashScreenView view;
        private boolean done = false;

        StartView(Activity a) {
            a.getSplashScreen().setOnExitAnimationListener(new SplashScreen.OnExitAnimationListener() {
                @Override
                public void onSplashScreenExit(SplashScreenView v) {
                    if (done) v.remove();
                    else view = v;
                }
            });
        }

        void go() {
            done = true;
            if (view != null) view.remove();
            view = null;
        }
    }

    /* The colours of the bar at the top and of the one at the foot, going over in ms (the opening: the sky reaches to
       the top edge of the screen and the ground of the roofs to the lower one, then the ground of the app). The curve and
       the way two colours are mixed are those of the page (ease-out, one laid over the other), so the bars and the page
       go over as one. Before Android 8.1 the foot bar stays as it is. 7.0.0, wait: they begin that many ms later: the
       ground of the page opens only then, and the page itself is reading the app and could not say it in time. */
    private void paintBars(final int top, final int foot, int wait, int ms) {
        if (barsRun != null) barsRun.cancel();
        final int top0 = getWindow().getStatusBarColor();
        final int foot0 = getWindow().getNavigationBarColor();
        barsRun = ValueAnimator.ofFloat(0f, 1f);
        barsRun.setInterpolator(new PathInterpolator(0f, 0f, 0.58f, 1f));
        barsRun.setStartDelay(Math.max(0, Math.min(2000, wait)));
        barsRun.setDuration(Math.max(0, Math.min(2000, ms)));
        barsRun.addUpdateListener(new ValueAnimator.AnimatorUpdateListener() {
            @Override
            public void onAnimationUpdate(ValueAnimator a) {
                float f = a.getAnimatedFraction();
                getWindow().setStatusBarColor(mix(top0, top, f));
                if (Build.VERSION.SDK_INT < 27) return;
                int c = mix(foot0, foot, f);
                getWindow().setNavigationBarColor(c);
                footButtons((299 * Color.red(c) + 587 * Color.green(c) + 114 * Color.blue(c)) / 1000 > 140);
            }
        });
        barsRun.start();
    }

    private static int mix(int a, int b, float f) {
        return Color.rgb(Math.round(Color.red(a) + (Color.red(b) - Color.red(a)) * f),
                Math.round(Color.green(a) + (Color.green(b) - Color.green(a)) * f),
                Math.round(Color.blue(a) + (Color.blue(b) - Color.blue(a)) * f));
    }

    /* The three buttons of the foot bar: dark on a light ground (as the app's theme has them), light on a dark one. */
    private void footButtons(boolean dark) {
        if (dark == footDark) return;
        footDark = dark;
        View d = getWindow().getDecorView();
        if (Build.VERSION.SDK_INT >= 30) {
            Bars30.foot(d, dark);
        } else {
            int f = d.getSystemUiVisibility();
            d.setSystemUiVisibility(dark ? f | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : f & ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }
    }

    /* A class of its own, so that an older phone never looks for these names. */
    @TargetApi(30)
    private static final class Bars30 {
        static void foot(View d, boolean dark) {
            WindowInsetsController c = d.getWindowInsetsController();
            if (c != null) c.setSystemBarsAppearance(dark ? WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS : 0, WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }

        static void hide(Window w, boolean on) {
            // the page beside the camera hole too: a window that keeps its content off the bars keeps it off the hole as
            // well, also when the bars are hidden (seen on the emulator, build 192: a pale strip over the model)
            w.setDecorFitsSystemWindows(!on);
            WindowInsetsController c = w.getDecorView().getWindowInsetsController();
            if (c == null) return;
            if (on) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            } else {
                c.show(WindowInsets.Type.systemBars());
            }
        }
    }

    /* 7.0.0, Full view: the bar at the top and the one at the foot are hidden; a swipe from the edge shows them for a
       moment. The page then has the whole screen, beside a camera hole too (else a hidden bar leaves an empty strip there). */
    private void hideBars(boolean on) {
        barsHidden = on;
        try {
            if (Build.VERSION.SDK_INT >= 28) {
                WindowManager.LayoutParams p = getWindow().getAttributes();
                p.layoutInDisplayCutoutMode = on ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
                getWindow().setAttributes(p);
            }
            View d = getWindow().getDecorView();
            if (Build.VERSION.SDK_INT >= 30) {
                Bars30.hide(getWindow(), on);
            } else {
                int full = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
                int f = d.getSystemUiVisibility();
                d.setSystemUiVisibility(on ? f | full : f & ~full);
            }
        } catch (Exception e) {
            Log.w(TAG, "full view: " + e);
        }
    }

    /* before Android 11 the bars come back when a window of the phone was over the app (a call, the list of apps) */
    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && barsHidden) hideBars(true);
    }

    /* The screen that shows the pages. Made again if the phone ever closes the page's own process. */
    private void buildWeb() {
        web = new WebView(this);
        // until its first frame the page is clear: the sun of the window behind it shows through
        web.setBackgroundColor(painted ? GROUND : Color.TRANSPARENT);
        setContentView(web);
        web.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
            @Override
            public void onLayoutChange(View v, int l, int t, int r, int b, int ol, int ot, int or, int ob) {
                int[] at = new int[2];
                v.getLocationInWindow(at);
                int whole = getWindow().getDecorView().getHeight();
                float d = getResources().getDisplayMetrics().density;
                if (whole > 0 && v.getHeight() > 0 && d > 0) middle = (whole / 2.0 - (at[1] + v.getHeight() / 2.0)) / d;
            }
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setTextZoom(100); // the layout is made for the phone; the system font size must not break it
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.addJavascriptInterface(new Bridge(), "RoofNative");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u == null || !HOST.equals(u.getHost())) return null;
                return serve(u.getPath());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u != null && HOST.equals(u.getHost())) return false;
                if (u != null) openExternal(u.toString());
                return true;
            }

            // The page runs in a process of its own. If the phone closes it (short of memory) or it
            // stops, the app does not go down with it: the page is started again. Plans are saved
            // on every change, so nothing is lost. (Android 8 and later call this.)
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                Log.e(TAG, "the page's process is gone; starting the page again");
                restartWeb();
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        handlePermission(request);
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent pick = new Intent(Intent.ACTION_GET_CONTENT);
                pick.addCategory(Intent.CATEGORY_OPENABLE);
                String type = "*/*";
                String[] types = params != null ? params.getAcceptTypes() : null;
                if (types != null && types.length > 0 && types[0] != null && types[0].contains("/")) type = types[0];
                pick.setType(type);
                try {
                    startActivityForResult(Intent.createChooser(pick, "Select a file"), REQ_FILE);
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i(TAG, m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
                return true;
            }
        });

    }

    private void restartWeb() {
        if (web != null) {
            ViewGroup parent = (ViewGroup) web.getParent();
            if (parent != null) parent.removeView(web);
            web.destroy();
            web = null;
        }
        fileCallback = null;
        pendingPermission = null;
        if (barsHidden) hideBars(false);
        buildWeb();
        web.loadUrl(BASE + "www/index.html");
        Toast.makeText(this, "Restarted. All plans are saved.", Toast.LENGTH_LONG).show();
    }

    /* ---- the pages, served from inside the app ---- */

    private WebResourceResponse serve(String path) {
        try {
            if (path == null || path.contains("..")) return notFound();
            if (path.startsWith("/shared/")) {
                File f = new File(ShareProvider.folder(this), new File(path).getName());
                if (!f.isFile()) return notFound();
                return ok(mime(path), new FileInputStream(f));
            }
            String p = path.startsWith("/") ? path.substring(1) : path;
            if (p.isEmpty() || p.endsWith("/")) p = p + "index.html";
            return ok(mime(p), getAssets().open(p));
        } catch (IOException e) {
            return notFound();
        }
    }

    private static WebResourceResponse ok(String mime, InputStream in) {
        Map<String, String> headers = new HashMap<String, String>();
        headers.put("Cache-Control", "no-cache");
        headers.put("Access-Control-Allow-Origin", "*");
        boolean text = mime.startsWith("text/") || mime.equals("application/javascript") || mime.equals("application/json")
                || mime.equals("image/svg+xml") || mime.equals("application/manifest+json");
        return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", headers, in);
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(),
                new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        int q = p.indexOf('?');
        if (q >= 0) p = p.substring(0, q);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".ttf")) return "font/ttf";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".ico")) return "image/x-icon";
        if (p.endsWith(".webmanifest")) return "application/manifest+json";
        if (p.endsWith(".txt")) return "text/plain";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".opus")) return "audio/ogg";
        return "application/octet-stream";
    }

    /* ---- the camera, for the height tool ---- */

    private void handlePermission(PermissionRequest request) {
        boolean camera = false;
        for (String r : request.getResources()) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) camera = true;
        }
        if (!camera) {
            request.deny();
            return;
        }
        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            request.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE });
        } else {
            if (pendingPermission != null) pendingPermission.deny();
            pendingPermission = request;
            requestPermissions(new String[] { Manifest.permission.CAMERA }, REQ_CAMERA);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code != REQ_CAMERA || pendingPermission == null) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) {
            pendingPermission.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE });
        } else {
            pendingPermission.deny();
        }
        pendingPermission = null;
    }

    /* ---- the file picker ---- */

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != REQ_FILE || fileCallback == null) return;
        Uri[] out = null;
        if (result == RESULT_OK && data != null) {
            if (data.getData() != null) {
                out = new Uri[] { data.getData() };
            } else if (data.getClipData() != null) {
                ClipData clip = data.getClipData();
                out = new Uri[clip.getItemCount()];
                for (int i = 0; i < out.length; i++) out[i] = clip.getItemAt(i).getUri();
            }
        }
        fileCallback.onReceiveValue(out);
        fileCallback = null;
    }

    /* ---- a picture shared to the app from another app ---- */

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (takeIntent(intent) && web != null) {
            web.evaluateJavascript("window.RoofApp&&RoofApp.sharedImage&&RoofApp.sharedImage()", null);
        }
        if (takeLink(intent) && web != null) {
            web.evaluateJavascript("window.RoofApp&&RoofApp.openLink&&RoofApp.openLink()", null);
        }
    }

    /** A link from Arka: only suryax://lead/<id> and suryax://plan/<id>, an id of letters, digits, _ and -. */
    private boolean takeLink(Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction()) || intent.getData() == null) return false;
        String link = intent.getData().toString();
        if (link == null || !link.matches(BuildConfig.LINK + "://(lead|plan)/[A-Za-z0-9_-]{4,80}/?")) return false;
        openLink = "suryax" + link.substring(BuildConfig.LINK.length());   // the page knows one form

        return true;
    }

    private boolean takeIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_SEND.equals(intent.getAction())) return false;
        Uri uri = null;
        try {
            Object extra = intent.getExtras() != null ? intent.getExtras().get(Intent.EXTRA_STREAM) : null;
            if (extra instanceof Uri) uri = (Uri) extra;
        } catch (RuntimeException e) {
            Log.e(TAG, "shared picture", e);
        }
        if (uri == null) return false;
        String type = intent.getType();
        String name = "in-" + System.currentTimeMillis() + ("image/png".equals(type) ? ".png" : ".jpg");
        File dir = ShareProvider.folder(this);
        if (!dir.isDirectory() && !dir.mkdirs()) return false;
        InputStream in = null;
        OutputStream out = null;
        try {
            in = getContentResolver().openInputStream(uri);
            if (in == null) return false;
            out = new FileOutputStream(new File(dir, name));
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            sharedImage = BASE + "shared/" + name;
            return true;
        } catch (Exception e) {
            Log.e(TAG, "shared picture", e);
            return false;
        } finally {
            try { if (in != null) in.close(); } catch (IOException ignored) { }
            try { if (out != null) out.close(); } catch (IOException ignored) { }
        }
    }

    /* ---- other apps ---- */

    private void openExternal(String url) {
        try {
            Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            view.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(view);
        } catch (Exception e) {
            Log.e(TAG, "cannot open " + url, e);
        }
    }

    /* 6.18.2, build 159: the app was stopped since the last share began. With an app chosen in the share sheet
       (ShareChosen) that is: the person went to that app; when this app is in front again the page is told
       (RoofApp.shareDone), and the video follows the design PDF. The share sheet alone only pauses this app, and
       its word of the app chosen may come a moment after the stop: both are read when the app is resumed. */
    private volatile boolean shareLeft = false;
    /** when the last share through the share sheet began (elapsedRealtime); 0 when no share waits for the person's return */
    private volatile long shareAt = 0;
    /** 6.19.0: the share went straight to an app (the customer's chat), with no share sheet over this one: a return after
     *  a second is a return, a quick Send and Back too. */
    private volatile boolean shareDirect = false;
    /** the word to the page that the person is back from a share, held for 0.7 s (onResume, onPause) */
    private final android.os.Handler shareHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable shareTell = null;

    private void startChooser(Intent send) {
        ShareChosen.chosen = "";
        shareLeft = false;
        shareDirect = false;
        shareAt = android.os.SystemClock.elapsedRealtime();
        Intent chooser = null;
        try {
            // the share sheet tells ShareChosen which app was chosen; without that it works as before
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent told = PendingIntent.getBroadcast(this, 7, new Intent(this, ShareChosen.class), flags);
            chooser = Intent.createChooser(send, "Send with", told.getIntentSender());
        } catch (Exception e) {
            Log.e(TAG, "the share sheet does not tell the app chosen", e);
            chooser = null;
        }
        try {
            startActivity(chooser != null ? chooser : Intent.createChooser(send, "Send with"));
        } catch (Exception e) {
            Log.e(TAG, "cannot share", e);
        }
    }

    /** 6.19.0: a share that names its app itself (the customer's chat): the person's return is told to the page as
     *  after the share sheet, with that app. */
    private void leaveFor(String pkg) {
        ShareChosen.chosen = pkg == null ? "" : pkg;
        ShareChosen.at = android.os.SystemClock.elapsedRealtime();
        shareAt = ShareChosen.at;
        shareLeft = false;
        shareDirect = true;
    }

    /* ---- Back: the page decides (close a sheet, leave a tool); at its first screen the app steps back ---- */

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript(
                "(function(){try{return !!(window.RoofApp&&RoofApp.back&&RoofApp.back())}catch(e){return false}})()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if (!"true".equals(value)) moveTaskToBack(true);
                    }
                });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (shareTell != null) {
            shareHandler.removeCallbacks(shareTell);
            shareTell = null;
        }
        if (web != null) {
            web.evaluateJavascript("window.RoofApp&&RoofApp.pause&&RoofApp.pause()", null);
            web.onPause();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        shareLeft = true;
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            web.evaluateJavascript("window.RoofApp&&RoofApp.resume&&RoofApp.resume()", null);
            // back from the app a share went to: the page is told once, with the package of the app chosen in the
            // share sheet, or "" when the phone did not say which (build 161: some share sheets do not). A share
            // that did not take the person away from this app (it was never stopped) tells nothing.
            if (shareAt > 0) {
                long now = android.os.SystemClock.elapsedRealtime();
                String pkg = ShareChosen.chosen;
                long age = now - (pkg.isEmpty() ? shareAt : ShareChosen.at);
                if (shareLeft && age > (shareDirect ? 1000 : 3000)) {
                    // told 0.7 s later, and only when this app is still in front then (onPause takes the word
                    // back): where the share sheet covers this app, the app is in front for an instant between
                    // the sheet and the chosen app, and that is not the person coming back
                    final String chosen = pkg;
                    if (shareTell != null) shareHandler.removeCallbacks(shareTell);
                    shareTell = new Runnable() {
                        @Override
                        public void run() {
                            shareTell = null;
                            ShareChosen.chosen = "";
                            shareAt = 0;
                            if (web != null) web.evaluateJavascript("window.RoofApp&&RoofApp.shareDone&&RoofApp.shareDone(" + JSONObject.quote(chosen) + ")", null);
                        }
                    };
                    shareHandler.postDelayed(shareTell, 700);
                } else if (!shareLeft && now - shareAt > 600000) {
                    ShareChosen.chosen = "";
                    shareAt = 0;
                }
                // (a share of the last seconds is kept, stopped or not)
            }
        }
        shareLeft = false;
    }

    @Override
    protected void onDestroy() {
        synchronized (videoLock) {
            if (video != null) video.cancel();
            video = null;
            if (sound != null) sound.cancel();
            sound = null;
        }
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /* ---- what the pages can ask the phone for: window.RoofNative ---- */

    private class Bridge {
        /** 6.19.1: the page has painted its first frame. The start screen goes when that frame is the one drawn next. */
        @JavascriptInterface
        public void painted() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (painted) return;
                    web.postVisualStateCallback(1, new WebView.VisualStateCallback() {
                        @Override
                        public void onComplete(long id) {
                            web.postOnAnimation(new Runnable() {
                                @Override
                                public void run() {
                                    firstFrame();
                                }
                            });
                        }
                    });
                }
            });
        }

        /** How far the middle of the whole screen is from the middle of the page, in dp: down is more than 0. */
        @JavascriptInterface
        public double centre() {
            return middle;
        }

        /** The colours of the phone's bars, "#RRGGBB"; an empty one is the ground of the app. */
        @JavascriptInterface
        public void bars(final String top, final String foot, final int ms) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    paintBars(colour(top), colour(foot), 0, ms);
                }
            });
        }

        /** The same, begun after wait ms (the opening). */
        @JavascriptInterface
        public void barsAt(final String top, final String foot, final int wait, final int ms) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    paintBars(colour(top), colour(foot), wait, ms);
                }
            });
        }

        private int colour(String c) {
            return c != null && c.matches("#[0-9A-Fa-f]{6}") ? Color.parseColor(c) : GROUND;
        }

        /** "5.0.0 (12)": the version and the build number. */
        @JavascriptInterface
        public String version() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return info.versionName + " (" + info.versionCode + ")";
            } catch (Exception e) {
                return "";
            }
        }

        /** Sends a text to another app (WhatsApp and the rest of the share sheet). */
        @JavascriptInterface
        public void shareText(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    startChooser(send);
                }
            });
        }

        /** Sends a file (given as base64) to another app, with a caption when the app takes one. */
        @JavascriptInterface
        public boolean shareFile(String name, final String mime, String base64, final String text) {
            try {
                File dir = ShareProvider.folder(MainActivity.this);
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                String safe = (name == null || name.isEmpty() ? "file" : name).replaceAll("[^A-Za-z0-9._ -]", "_");
                File file = new File(dir, safe);
                FileOutputStream out = new FileOutputStream(file);
                try {
                    out.write(Base64.decode(base64, Base64.DEFAULT));
                } finally {
                    out.close();
                }
                final Uri uri = ShareProvider.uriFor(MainActivity.this, file);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Intent send = new Intent(Intent.ACTION_SEND);
                        send.setType(mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
                        send.putExtra(Intent.EXTRA_STREAM, uri);
                        if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
                        send.setClipData(ClipData.newRawUri("", uri));
                        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startChooser(send);
                    }
                });
                return true;
            } catch (Exception e) {
                Log.e(TAG, "shareFile", e);
                return false;
            }
        }

        /** Build 161: a text straight to the app named by its package (the message after the design PDF, to the
         *  app the PDF went to); through the share sheet when that app does not take it. */
        @JavascriptInterface
        public boolean shareTextTo(final String text, final String pkg) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType("text/plain");
                    send.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    if (pkg != null && !pkg.isEmpty() && !"?".equals(pkg) && !"android".equals(pkg)) {
                        try {
                            Intent direct = new Intent(send);
                            direct.setPackage(pkg);
                            ShareChosen.chosen = "";
                            shareLeft = false;
                            shareAt = 0;
                            startActivity(direct);
                            return;
                        } catch (Exception e) {
                            Log.e(TAG, "no text straight to " + pkg + ": the share sheet", e);
                        }
                    }
                    startChooser(send);
                }
            });
            return true;
        }

        /* ---- 6.19.0: straight to the customer's chat (Bharat, 24 Dec: "it's not opening the chat of the number put
           in for the plan") ---- */

        /** The WhatsApp apps on this phone, by package name, comma separated; "" when there is none. */
        @JavascriptInterface
        public String chatApps() {
            StringBuilder out = new StringBuilder();
            for (String pkg : new String[] { "com.whatsapp", "com.whatsapp.w4b" }) {
                try {
                    getPackageManager().getPackageInfo(pkg, 0);
                    if (out.length() > 0) out.append(',');
                    out.append(pkg);
                } catch (Exception e) {
                    // that one is not on this phone
                }
            }
            return out.toString();
        }

        /** Opens the chat of a number with a text in its box, ready to send, by WhatsApp's own link (wa.me), which
         *  opens a number that is not among the contacts too. phone: digits, the country code first. */
        @JavascriptInterface
        public boolean chatText(final String pkg, final String phone, final String text) {
            try {
                String words = Uri.encode(text == null ? "" : text);
                Intent link = new Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + phone + (words.isEmpty() ? "" : "?text=" + words)));
                link.setPackage(pkg);
                if (link.resolveActivity(getPackageManager()) == null) {
                    // the same by WhatsApp's own scheme, where the web link is not given to it
                    link = new Intent(Intent.ACTION_VIEW, Uri.parse("whatsapp://send?phone=" + phone + (words.isEmpty() ? "" : "&text=" + words)));
                    link.setPackage(pkg);
                    if (link.resolveActivity(getPackageManager()) == null) return false;
                }
                openChat(link, pkg);
                return true;
            } catch (Exception e) {
                Log.e(TAG, "chatText", e);
                return false;
            }
        }

        /** Sends a file the app holds (sharedWrite, the video) to the chat of a number. WhatsApp reads the number
         *  from an entry it does not document ("jid"): a number it does not know, it asks the contact for. */
        @JavascriptInterface
        public boolean chatFile(final String pkg, final String phone, String name, String mime, String text) {
            try {
                File file = new File(ShareProvider.folder(MainActivity.this), BackupFolder.clean(name));
                if (!file.isFile()) return false;
                Uri uri = ShareProvider.uriFor(MainActivity.this, file);
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType(mime == null || mime.isEmpty() ? ShareProvider.typeOf(file.getName()) : mime);
                send.putExtra(Intent.EXTRA_STREAM, uri);
                if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
                send.putExtra("jid", phone + "@s.whatsapp.net");
                send.setClipData(ClipData.newRawUri("", uri));
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setPackage(pkg);
                if (send.resolveActivity(getPackageManager()) == null) return false;
                openChat(send, pkg);
                return true;
            } catch (Exception e) {
                Log.e(TAG, "chatFile", e);
                return false;
            }
        }

        private void openChat(final Intent intent, final String pkg) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        leaveFor(pkg);
                        startActivity(intent);
                    } catch (Exception e) {
                        shareAt = 0;
                        Log.e(TAG, "cannot open the chat in " + pkg, e);
                        Toast.makeText(MainActivity.this, "WhatsApp did not open.", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }

        /** Writes a file (base64) where the app shares from; a later step sends it (chatFile). */
        @JavascriptInterface
        public boolean sharedWrite(String name, String base64) {
            try {
                File dir = ShareProvider.folder(MainActivity.this);
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                FileOutputStream out = new FileOutputStream(new File(dir, BackupFolder.clean(name)));
                try {
                    out.write(Base64.decode(base64, Base64.DEFAULT));
                } finally {
                    out.close();
                }
                return true;
            } catch (Exception e) {
                Log.e(TAG, "sharedWrite", e);
                return false;
            }
        }

        /** Opens a link in the app that handles it: WhatsApp (wa.me), Maps (geo:), the browser. */
        @JavascriptInterface
        public void openUrl(final String url) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    openExternal(url);
                }
            });
        }

        /* ---- 6.2: the folder Documents/SuryaX (Plans, PDF, Videos), which outlives the app ---- */

        /** "ok" when the app may use the folder, else "ask". */
        @JavascriptInterface
        public String folderState() {
            try {
                return BackupFolder.allowed(MainActivity.this) ? "ok" : "ask";
            } catch (Exception e) {
                return "ask";
            }
        }

        /** Where the folder is, for the words on the screen. */
        @JavascriptInterface
        public String folderPath() {
            return "Documents/" + BackupFolder.NAME;
        }

        /** Opens the phone's own screen to allow the folder: All files access, or the storage permission. */
        @JavascriptInterface
        public void folderAsk() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        if (Build.VERSION.SDK_INT >= 30) {
                            try {
                                startActivity(new Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + getPackageName())));
                            } catch (ActivityNotFoundException e) {
                                startActivity(new Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION));
                            }
                        } else {
                            requestPermissions(new String[] { Manifest.permission.WRITE_EXTERNAL_STORAGE, Manifest.permission.READ_EXTERNAL_STORAGE }, REQ_STORAGE);
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "folderAsk", e);
                    }
                }
            });
        }

        @JavascriptInterface
        public boolean folderWriteText(String part, String name, String text) {
            try {
                return BackupFolder.allowed(MainActivity.this) && BackupFolder.write(part, name, (text == null ? "" : text).getBytes("UTF-8"));
            } catch (Exception e) {
                Log.e(TAG, "folderWriteText", e);
                return false;
            }
        }

        @JavascriptInterface
        public boolean folderWrite(String part, String name, String base64) {
            try {
                return BackupFolder.allowed(MainActivity.this) && BackupFolder.write(part, name, Base64.decode(base64, Base64.DEFAULT));
            } catch (Exception e) {
                Log.e(TAG, "folderWrite", e);
                return false;
            }
        }

        /** A file the app made for sharing (the video) copied into the folder. */
        @JavascriptInterface
        public boolean folderKeepShared(String part, String sharedName, String name) {
            try {
                File from = new File(ShareProvider.folder(MainActivity.this), BackupFolder.clean(sharedName));
                return BackupFolder.allowed(MainActivity.this) && BackupFolder.copy(from, part, name);
            } catch (Exception e) {
                Log.e(TAG, "folderKeepShared", e);
                return false;
            }
        }

        /** A file of the folder copied to where the app shares from, under the name it is shared by (a video made earlier, to send again). */
        @JavascriptInterface
        public boolean folderToShared(String part, String name, String as) {
            try {
                if (!BackupFolder.allowed(MainActivity.this)) return false;
                File dir = ShareProvider.folder(MainActivity.this);
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                return BackupFolder.copyOut(part, name, new File(dir, BackupFolder.clean(as == null || as.isEmpty() ? name : as)));
            } catch (Exception e) {
                Log.e(TAG, "folderToShared", e);
                return false;
            }
        }

        /** The files of Plans, PDF or Videos, newest first: [{name, size, time}] as JSON. */
        @JavascriptInterface
        public String folderList(String part) {
            try {
                return BackupFolder.allowed(MainActivity.this) ? BackupFolder.list(part) : "[]";
            } catch (Exception e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public String folderReadText(String part, String name) {
            try {
                return BackupFolder.allowed(MainActivity.this) ? BackupFolder.readText(part, name) : "";
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public boolean folderDelete(String part, String name) {
            try {
                return BackupFolder.allowed(MainActivity.this) && BackupFolder.delete(part, name);
            } catch (Exception e) {
                return false;
            }
        }

        /* ---- 6.2: the video of a plan, made from the page's frames by the phone's encoder ---- */

        /** Starts a video file in the share folder; "ok", or the reason it cannot start. */
        @JavascriptInterface
        public String videoStart(String name, int width, int height, int fps) {
            synchronized (videoLock) {
            try {
                if (video != null) video.cancel();
                video = null;
                if (sound != null) sound.cancel();
                sound = null;
                if (width < 64 || height < 64 || width > 1920 || height > 1920 || (width % 2) != 0 || (height % 2) != 0 || fps < 5 || fps > 60) return "bad size";
                File dir = ShareProvider.folder(MainActivity.this);
                if (!dir.isDirectory() && !dir.mkdirs()) return "no folder";
                String safe = BackupFolder.clean(name);
                if (!safe.toLowerCase(Locale.ROOT).endsWith(".mp4")) safe = safe + ".mp4";
                File file = new File(dir, safe);
                if (file.exists() && !file.delete()) return "file in use";
                video = new VideoMaker(file, width, height, fps, Math.max(1500000, Math.min(8000000, width * height * 5)));
                return "ok";
            } catch (Exception e) {
                Log.e(TAG, "videoStart", e);
                video = null;
                return "no encoder";
            }
            }
        }

        /** The next frame: a JPEG as base64, shown for that many frames. */
        @JavascriptInterface
        public boolean videoFrame(String base64, int times) {
            synchronized (videoLock) {
                if (video == null) return false;
                try {
                    video.frame(Base64.decode(base64, Base64.DEFAULT), times);
                    return true;
                } catch (Exception e) {
                    Log.e(TAG, "videoFrame", e);
                    return false;
                }
            }
        }

        /* 6.4: the music of the video being made, as 16-bit PCM (the channels side by side) in pieces:
           videoSoundStart, videoSound for each piece, videoSoundEnd; the phone's AAC encoder makes the
           sound, and videoEnd puts it into the file with the picture */

        /** "ok", or why the sound cannot start. */
        @JavascriptInterface
        public String videoSoundStart(int rate, int channels) {
            synchronized (videoLock) {
                if (sound != null) sound.cancel();
                sound = null;
                if (video == null) return "no video";
                try {
                    sound = new SoundTrack(rate, channels);
                    return "ok";
                } catch (Exception e) {
                    Log.e(TAG, "videoSoundStart", e);
                    return "no encoder";
                }
            }
        }

        /** The next piece of the sound, as base64. */
        @JavascriptInterface
        public boolean videoSound(String base64) {
            synchronized (videoLock) {
                if (sound == null) return false;
                try {
                    sound.pcm(Base64.decode(base64, Base64.DEFAULT));
                    return true;
                } catch (Exception e) {
                    Log.e(TAG, "videoSound", e);
                    sound.cancel();
                    sound = null;
                    return false;
                }
            }
        }

        /** The end of the sound: "ok" when it is ready to go into the video. */
        @JavascriptInterface
        public String videoSoundEnd() {
            synchronized (videoLock) {
                if (sound == null) return "no sound";
                try {
                    sound.finish();
                    return "ok";
                } catch (Exception e) {
                    Log.e(TAG, "videoSoundEnd", e);
                    sound.cancel();
                    sound = null;
                    return "failed";
                }
            }
        }

        /** Ends the video: the name of its file in the share folder, or empty when it failed. */
        @JavascriptInterface
        public String videoEnd() {
            synchronized (videoLock) {
                if (video == null) return "";
                VideoMaker v = video;
                SoundTrack s = sound;
                video = null;
                sound = null;
                File out;
                try {
                    out = v.finish();
                } catch (Exception e) {
                    Log.e(TAG, "videoEnd", e);
                    v.cancel();
                    if (s != null) s.cancel();
                    return "";
                }
                // 6.4: the music goes in once the picture is written; if that fails the video stays silent
                if (s != null) {
                    try {
                        s.into(out);
                        Log.i(TAG, "video sound: " + Math.round(s.seconds() * 10) / 10.0 + " s");
                    } catch (Exception e) {
                        Log.e(TAG, "video sound", e);
                    }
                }
                return out.getName();
            }
        }

        @JavascriptInterface
        public void videoCancel() {
            synchronized (videoLock) {
                if (video != null) video.cancel();
                video = null;
                if (sound != null) sound.cancel();
                sound = null;
            }
        }

        /** 6.4: has a file the app made for sharing (the video) a sound track? */
        @JavascriptInterface
        public boolean sharedHasSound(String name) {
            MediaExtractor ex = new MediaExtractor();
            try {
                File file = new File(ShareProvider.folder(MainActivity.this), BackupFolder.clean(name));
                if (!file.isFile()) return false;
                ex.setDataSource(file.getPath());
                for (int i = 0; i < ex.getTrackCount(); i++) {
                    String mime = ex.getTrackFormat(i).getString(MediaFormat.KEY_MIME);
                    if (mime != null && mime.startsWith("audio/")) return true;
                }
                return false;
            } catch (Exception e) {
                return false;
            } finally {
                ex.release();
            }
        }

        /** The size in bytes of a file the app made for sharing; 0 when it is not there any more. */
        @JavascriptInterface
        public double sharedSize(String name) {
            try {
                File file = new File(ShareProvider.folder(MainActivity.this), BackupFolder.clean(name));
                return file.isFile() ? (double) file.length() : 0;
            } catch (Exception e) {
                return 0;
            }
        }

        /** Build 161: the files the app holds for sharing, as JSON [{ name, size }]: the videos and the design PDFs
         *  among them are deleted with their plan, or all at once from App settings. */
        @JavascriptInterface
        public String sharedList() {
            JSONArray out = new JSONArray();
            try {
                File[] files = ShareProvider.folder(MainActivity.this).listFiles();
                if (files != null) {
                    for (File f : files) {
                        if (f.isFile()) out.put(new JSONObject().put("name", f.getName()).put("size", f.length()));
                    }
                }
            } catch (Exception e) {
                Log.e(TAG, "sharedList", e);
            }
            return out.toString();
        }

        /** Build 161: deletes a file the app holds for sharing; true when it is gone. */
        @JavascriptInterface
        public boolean sharedDelete(String name) {
            try {
                File file = new File(ShareProvider.folder(MainActivity.this), BackupFolder.clean(name));
                return !file.exists() || file.delete();
            } catch (Exception e) {
                return false;
            }
        }

        /** Opens a file the app made (the video) in the phone's own player. */
        @JavascriptInterface
        public boolean openShared(String name) {
            try {
                final File file = new File(ShareProvider.folder(MainActivity.this), BackupFolder.clean(name));
                if (!file.isFile()) return false;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            Uri uri = ShareProvider.uriFor(MainActivity.this, file);
                            Intent view = new Intent(Intent.ACTION_VIEW);
                            view.setDataAndType(uri, ShareProvider.typeOf(file.getName()));
                            view.setClipData(ClipData.newRawUri("", uri));
                            view.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(view);
                        } catch (Exception e) {
                            Toast.makeText(MainActivity.this, "No application available to open this file.", Toast.LENGTH_LONG).show();
                        }
                    }
                });
                return true;
            } catch (Exception e) {
                Log.e(TAG, "openShared", e);
                return false;
            }
        }

        /**
         * Sends several files together (the design PDF and the video): [{"name", "mime", "data"}] as JSON,
         * data as base64; a file with no data is one already in the share folder (the video).
         */
        @JavascriptInterface
        public boolean shareFiles(String json, final String text) {
            return shareFilesTo(json, text, "");
        }

        /**
         * 6.18.2, build 159: the same, straight to one app (its package name) without the share sheet: the video
         * that follows the design PDF to the app the PDF went to. Where that app does not take it, the share sheet.
         * WhatsApp sends several files of unlike kinds in one share only without a text (with a text, the text
         * alone): the page sends the PDF with its message first and the video after it, each as one file.
         */
        @JavascriptInterface
        public boolean shareFilesTo(String json, final String text, final String pkg) {
            try {
                File dir = ShareProvider.folder(MainActivity.this);
                if (!dir.isDirectory() && !dir.mkdirs()) return false;
                JSONArray list = new JSONArray(json);
                final ArrayList<Uri> uris = new ArrayList<Uri>();
                String only = null;
                for (int i = 0; i < list.length(); i++) {
                    JSONObject o = list.getJSONObject(i);
                    String safe = BackupFolder.clean(o.optString("name", "file"));
                    File file = new File(dir, safe);
                    String data = o.optString("data", "");
                    if (!data.isEmpty()) {
                        FileOutputStream out = new FileOutputStream(file);
                        try {
                            out.write(Base64.decode(data, Base64.DEFAULT));
                        } finally {
                            out.close();
                        }
                    }
                    if (!file.isFile()) continue;
                    uris.add(ShareProvider.uriFor(MainActivity.this, file));
                    String mime = o.optString("mime", ShareProvider.typeOf(safe));
                    only = only == null ? mime : (only.equals(mime) ? mime : "*/*");
                }
                if (uris.isEmpty()) return false;
                final String type = only == null ? "*/*" : only;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Intent send = new Intent(uris.size() == 1 ? Intent.ACTION_SEND : Intent.ACTION_SEND_MULTIPLE);
                        send.setType(type);
                        if (uris.size() == 1) send.putExtra(Intent.EXTRA_STREAM, uris.get(0));
                        else send.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
                        if (text != null && !text.isEmpty()) send.putExtra(Intent.EXTRA_TEXT, text);
                        ClipData clip = ClipData.newRawUri("", uris.get(0));
                        for (int i = 1; i < uris.size(); i++) clip.addItem(new ClipData.Item(uris.get(i)));
                        send.setClipData(clip);
                        send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        if (pkg != null && !pkg.isEmpty() && !"?".equals(pkg) && !"android".equals(pkg)) {
                            try {
                                Intent direct = new Intent(send);
                                direct.setPackage(pkg);
                                ShareChosen.chosen = "";
                                shareLeft = false;
                                shareAt = 0;
                                startActivity(direct);
                                return;
                            } catch (Exception e) {
                                Log.e(TAG, "not straight to " + pkg + ": the share sheet", e);
                            }
                        }
                        startChooser(send);
                    }
                });
                return true;
            } catch (Exception e) {
                Log.e(TAG, "shareFiles", e);
                return false;
            }
        }

        /** The lead or plan Arka asked to open, once; empty when there is none. */
        @JavascriptInterface
        public String takeLink() {
            String s = openLink;
            openLink = "";
            return s;
        }

        /** The address of a picture another app shared to this one, once; empty when there is none. */
        @JavascriptInterface
        public String takeSharedImage() {
            String s = sharedImage;
            sharedImage = "";
            return s;
        }

        /** Keeps the screen on while a tool needs it (the height tool, the sun playing). */
        @JavascriptInterface
        public void keepAwake(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }

        /* 6.3: the middle of the left and right edges of the 3D view (top to bottom, page pixels) are kept
           from the phone's Back gesture, so a finger that moves the view from the edge of the screen moves
           it. Android 10 and later honour 200 dp an edge; 0 and 0 give the edges back (Home, the login). */
        @JavascriptInterface
        public void gestureEdges(final double top, final double bottom) {
            if (Build.VERSION.SDK_INT < 29) return;
            runOnUiThread(() -> {
                try {
                    if (web == null || Build.VERSION.SDK_INT < 29) return;
                    float k = getResources().getDisplayMetrics().density;
                    int w = web.getWidth(), t = (int) Math.round(top * k), b = (int) Math.round(bottom * k);
                    int max = Math.round(200 * k), strip = Math.round(36 * k);
                    if (b - t > max) { int mid = (t + b) / 2; t = mid - max / 2; b = t + max; }
                    java.util.List<android.graphics.Rect> rects = new ArrayList<>();
                    if (w > 0 && b > t) { rects.add(new android.graphics.Rect(0, t, strip, b)); rects.add(new android.graphics.Rect(w - strip, t, w, b)); }
                    web.setSystemGestureExclusionRects(rects);
                } catch (Exception e) {
                    Log.w(TAG, "gesture edges: " + e);
                }
            });
        }

        /* 7.0.0: Full view: the phone's own bars leave with everything else, and come back with it */
        @JavascriptInterface
        public void fullView(final boolean on) {
            runOnUiThread(() -> hideBars(on));
        }

        /* a short buzz under the finger when a block clicks into place */
        @JavascriptInterface
        public void vibrate(int ms) {
            try {
                android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v == null || !v.hasVibrator()) return;
                int t = Math.max(1, Math.min(ms, 60));
                if (android.os.Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createOneShot(t, android.os.VibrationEffect.DEFAULT_AMPLITUDE));
                else v.vibrate(t);
            } catch (Exception e) {
                // no motor, or not allowed: nothing to do
            }
        }

        /** Has the phone a camera this app may use? */
        @JavascriptInterface
        public boolean hasCamera() {
            return getPackageManager().hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY);
        }
    }
}
