package game.epochsofempire.mobile;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Process;
import android.provider.DocumentsContract;
import android.view.RoundedCorner;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

/** Single-origin, offline game. The WebView never resolves an Intent or filesystem URL. */
public final class GameActivity extends Activity {
    // Do not change the origin. Older releases already store saves in this WebView.
    private static final String FILE = "empire.html";
    private static final String PAGE = "https://appassets.androidplatform.net/assets/" + FILE;
    private static final String QUIT = "https://appassets.androidplatform.net/quit";
    private static final int PICK_MP3 = 41;
    private ValueCallback<Uri[]> pendingMusic;

    private static boolean isGame(WebResourceRequest request) {
        return request.isForMainFrame() && "GET".equals(request.getMethod())
                && PAGE.equals(request.getUrl().toString());
    }

    private static final int PAPER = 0xff0b1725;
    private FrameLayout stage;
    private WebView game;
    private boolean waitingForBack;

    // Keep references to predictive back isolated on pre-Android 13 devices.
    private static final class Back33 {
        static void register(GameActivity activity) {
            activity.getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, activity::back);
        }
    }

    @SuppressWarnings("deprecation")
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (Build.VERSION.SDK_INT < 35) getWindow().setDecorFitsSystemWindows(false);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        stage = new FrameLayout(this);
        stage.setBackgroundColor(PAPER);
        setContentView(stage);
        stage.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets area = insets.getInsets(WindowInsets.Type.displayCutout()
                    | WindowInsets.Type.ime() | WindowInsets.Type.captionBar());
            int curve = 0;
            for (int corner = 0; corner < 4; ++corner) {
                RoundedCorner arc = insets.getRoundedCorner(corner);
                if (arc != null) curve = Math.max(curve, (int) Math.ceil(arc.getRadius() * .30));
            }
            view.setPadding(Math.max(curve, area.left), Math.max(curve, area.top),
                    Math.max(curve, area.right), Math.max(curve, area.bottom));
            // The browser is already placed in the usable area.
            return WindowInsets.CONSUMED;
        });
        if (Build.VERSION.SDK_INT >= 33) Back33.register(this);
        immersive();
        openGame();
    }

    private void immersive() {
        WindowInsetsController control = getWindow().getInsetsController();
        if (control != null) {
            control.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            control.hide(WindowInsets.Type.systemBars());
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void openGame() {
        WebView browser = new WebView(this);
        game = browser;
        waitingForBack = false;
        browser.setBackgroundColor(PAPER);
        browser.setOverScrollMode(View.OVER_SCROLL_NEVER);
        browser.setVerticalScrollBarEnabled(false);
        browser.setHorizontalScrollBarEnabled(false);
        browser.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings = browser.getSettings();
        settings.setUserAgentString(settings.getUserAgentString() + " EpochsAndroid/2.16.0");
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        browser.setWebViewClient(new LocalContent());
        browser.setWebChromeClient(new MusicPicker());
        stage.addView(browser, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        browser.requestFocus();
        browser.loadUrl(PAGE);
    }

    // Restrict the picker to the game's single MP3 control. Only Android's
    // document selector receives an Intent, never one supplied by web content.
    private final class MusicPicker extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                                    FileChooserParams params) {
            if (view != game || !PAGE.equals(view.getUrl()) || pendingMusic != null
                    || params.getMode() != FileChooserParams.MODE_OPEN || params.isCaptureEnabled()) {
                return false;
            }
            boolean music = false;
            for (String accept : params.getAcceptTypes()) {
                for (String part : accept.split(",")) {
                    if ("audio/mpeg".equalsIgnoreCase(part.trim()) || ".mp3".equalsIgnoreCase(part.trim()))
                        music = true;
                }
            }
            if (!music) return false;
            Intent picker = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("audio/mpeg")
                    .putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            pendingMusic = callback;
            try {
                startActivityForResult(picker, PICK_MP3);
            } catch (ActivityNotFoundException | SecurityException ex) {
                finishMusic(null);
                Toast.makeText(GameActivity.this, "No local music picker available.", Toast.LENGTH_SHORT).show();
            }
            return true;
        }
    }

    private void finishMusic(Uri file) {
        ValueCallback<Uri[]> callback = pendingMusic;
        pendingMusic = null;
        if (callback != null) callback.onReceiveValue(file == null ? null : new Uri[] { file });
    }

    private boolean readableMusic(Uri uri) {
        if (uri == null || !"content".equals(uri.getScheme()) || uri.getAuthority() == null) return false;
        try {
            if (!DocumentsContract.isDocumentUri(this, uri)
                    || checkUriPermission(uri, Process.myPid(), Process.myUid(),
                        Intent.FLAG_GRANT_READ_URI_PERMISSION) != PackageManager.PERMISSION_GRANTED) return false;
            String type = getContentResolver().getType(uri);
            return "audio/mpeg".equalsIgnoreCase(type) || "audio/mp3".equalsIgnoreCase(type)
                    || "audio/x-mp3".equalsIgnoreCase(type);
        } catch (RuntimeException unavailable) {
            return false; // The selected provider disappeared or revoked the grant.
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != PICK_MP3 || pendingMusic == null) return;
        Uri file = null;
        if (resultCode == RESULT_OK && data != null) {
            ClipData clip = data.getClipData();
            if (clip == null) file = data.getData();
            else if (clip.getItemCount() == 1) file = clip.getItemAt(0).getUri();
        }
        boolean valid = game != null && PAGE.equals(game.getUrl()) && readableMusic(file);
        finishMusic(valid ? file : null);
        if (resultCode == RESULT_OK && !valid)
            Toast.makeText(this, "Choose one local MP3 file.", Toast.LENGTH_SHORT).show();
    }

    private final class LocalContent extends WebViewClient {
        private String inlinePage;
        private int requestNumber;

        @Override public void onPageStarted(WebView w, String url, Bitmap icon) {
            if (game != w || !PAGE.equals(url)) return;
            finishMusic(null);
            ++requestNumber;
            waitingForBack = false;
        }

        @Override public void onPageFinished(WebView w, String url) {
            if (game == w && PAGE.equals(url)) inlinePage = null;
        }

        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
            // The main menu's confirmation click requests a local action.
            // Never fetch the URL or allow a redirect or frame to quit.
            if (QUIT.equals(request.getUrl().toString())) {
                if (w == game && PAGE.equals(w.getUrl()) && request.isForMainFrame()
                        && "GET".equals(request.getMethod()) && request.hasGesture()
                        && !request.isRedirect() && !isFinishing() && !isDestroyed()) {
                    finishAndRemoveTask();
                }
                return true;
            }
            return !isGame(request);
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest request) {
            String url = request.getUrl().toString();
            String base = PAGE.substring(0, PAGE.length() - FILE.length());
            if (!request.isForMainFrame() && "GET".equals(request.getMethod()) && url.startsWith(base)) {
                String asset = url.substring(base.length());
                boolean video = asset.equals("chronicle.mp4");
                boolean art = asset.matches("art/[0-9]+[.](webp|png|jpeg)");
                if (video || art || asset.matches("hdtextures/[a-z0-9_]+_2k[.]jpg")) {
                    try {
                        return new WebResourceResponse(video ? "video/mp4" :
                                art ? "image/" + asset.substring(asset.lastIndexOf('.') + 1) : "image/jpeg", null,
                                getAssets().open(asset));
                    } catch (IOException ignored) { }
                }
            }
            if (isGame(request)) {
                try {
                    return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                            Collections.singletonMap("Cache-Control", "no-store"),
                            getAssets().open(FILE));
                } catch (IOException ignored) { }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Offline",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
            String url = req.getUrl().toString();
            if (!isGame(req) || w != game) return;
            if (url.equals(inlinePage)) {
                Toast.makeText(GameActivity.this, "Could not load the offline game.", Toast.LENGTH_LONG).show();
                return;
            }
            // Some WebView releases block requests before origin interception.
            // Keep the same HTTPS origin for local saves on those devices.
            inlinePage = url;
            int request = requestNumber;
            new Thread(() -> {
                try (InputStream input = getAssets().open(FILE);
                     // AssetInputStream reports the remaining asset length. Avoid growing
                     // a second large buffer for expanded versions of the offline game.
                     ByteArrayOutputStream page = new ByteArrayOutputStream(input.available())) {
                    byte[] data = new byte[16384];
                    int count;
                    while ((count = input.read(data)) != -1) page.write(data, 0, count);
                    String text = page.toString(StandardCharsets.UTF_8.name());
                    runOnUiThread(() -> {
                        if (game == w && request == requestNumber && !isFinishing() && !isDestroyed()) {
                            w.loadDataWithBaseURL(url, text, "text/html", "UTF-8", url);
                        }
                    });
                } catch (IOException ex) {
                    runOnUiThread(() -> Toast.makeText(GameActivity.this,
                            "Could not read the offline game.", Toast.LENGTH_LONG).show());
                }
            }, "Game assets").start();
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (game == view) {
                closeGame();
                if (!isFinishing() && !isDestroyed()) {
                    if (detail.didCrash()) {
                        Toast.makeText(GameActivity.this, "Update Android System WebView and try again.",
                                Toast.LENGTH_LONG).show();
                        finish();
                    } else {
                        stage.post(() -> {
                            if (!isFinishing() && !isDestroyed()) openGame();
                        });
                    }
                }
            }
            return true;
        }
    }

    private void back() {
        if (waitingForBack) return;
        WebView active = game;
        if (active == null) { finish(); return; }
        waitingForBack = true;
        active.evaluateJavascript(
            "(function(){try{return typeof window.epochBack==='function' && window.epochBack()!==false;}"
            + "catch(e){return false;}})()",
            handled -> {
                waitingForBack = false;
                // Leave the app only when the game is on its home screen.
                if (active == game && "false".equals(handled)) finish();
            });
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
        immersive();
    }

    @Override protected void onPause() {
        if (game != null) game.onPause();
        super.onPause();
    }

    private void closeGame() {
        if (game != null) {
            finishMusic(null);
            stage.removeView(game);
            game.destroy();
            game = null;
        }
    }

    @Override protected void onDestroy() {
        closeGame();
        super.onDestroy();
    }
}
