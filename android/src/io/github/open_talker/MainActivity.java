// Open Talker for Android: shows the talker from files inside the app, and lets it use the tablet's own voice.
// SPDX-License-Identifier: GPL-3.0-only
package io.github.open_talker;

import android.app.Activity;
import android.graphics.Color;
import android.media.AudioManager;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONException;
import org.json.JSONObject;

public class MainActivity extends Activity {
    // Google reserves this address for apps that show their own files. Nothing is ever loaded from the internet.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String TALKER = "https://" + HOST + "/index.html";
    private static final Map<String, String> TYPES = new HashMap<>();

    static {
        TYPES.put("html", "text/html");
        TYPES.put("js", "text/javascript");
        TYPES.put("css", "text/css");
        TYPES.put("json", "application/json");
        TYPES.put("svg", "image/svg+xml");
        TYPES.put("png", "image/png");
        TYPES.put("mp3", "audio/mpeg");
        TYPES.put("m4a", "audio/mp4");
        TYPES.put("ogg", "audio/ogg");
        TYPES.put("wav", "audio/wav");
    }

    private WebView page;
    private TextToSpeech speech;
    private volatile boolean speechReady;

    @Override
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        setVolumeControlStream(AudioManager.STREAM_MUSIC); // the volume buttons always change how loud the talker is

        speech = new TextToSpeech(this, status -> speechReady = status == TextToSpeech.SUCCESS);
        speech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { tellPage("start"); }
            @Override public void onDone(String id) { }
            @SuppressWarnings("deprecation") // newer Android versions still end up calling this one
            @Override public void onError(String id) { tellPage("error"); }
        });

        page = new WebView(this);
        page.setBackgroundColor(Color.rgb(0xE9, 0xEF, 0xF1)); // the same as the page, so opening it doesn't flash
        page.setOverScrollMode(View.OVER_SCROLL_NEVER);
        page.setOnLongClickListener(view -> true); // a long press doesn't select anything
        page.setHapticFeedbackEnabled(false);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false); // the sound is awake before the first tap
        settings.setTextZoom(100); // the tablet's text size setting would push labels out of their buttons
        page.setWebViewClient(new AppFilesOnly());
        page.addJavascriptInterface(new NativeVoice(), "NativeVoice");
        setContentView(page);
        page.loadUrl(TALKER);
    }

    /** Hides the tablet's own buttons. Swiping from the edge shows them for a moment. */
    @SuppressWarnings("deprecation") // the newer way only works on Android 11 and later
    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (!focused) return;
        page.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    /** The tablet's back button returns to the talker, and never closes it. */
    @SuppressWarnings("deprecation") // still the one that's called on every version we support
    @Override
    public void onBackPressed() {
        if (!TALKER.equals(page.getUrl())) page.loadUrl(TALKER);
    }

    @Override
    protected void onDestroy() {
        speech.shutdown();
        page.destroy();
        super.onDestroy();
    }

    private void tellPage(String what) {
        runOnUiThread(() -> page.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('nativevoice', { detail: '" + what + "' }))", null));
    }

    /** What the pages can ask the tablet to do. */
    private class NativeVoice {
        @JavascriptInterface
        public String state() throws JSONException {
            Set<Voice> voices = null;
            try {
                voices = speechReady ? speech.getVoices() : null;
            } catch (RuntimeException ignored) {
                // Some speech engines crash when asked for a list. That counts as listing none.
            }
            ConnectivityManager network = getSystemService(ConnectivityManager.class);
            return new JSONObject()
                .put("ready", speechReady)
                .put("voices", voices == null ? 0 : voices.size())
                .put("online", network.getActiveNetwork() != null)
                .toString();
        }

        @JavascriptInterface
        public void say(String text) {
            speech.setLanguage(Locale.US);
            if (speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "word") != TextToSpeech.SUCCESS) tellPage("error");
        }
    }

    /** Serves the pages from inside the app, and refuses every other address. */
    private class AppFilesOnly extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !HOST.equals(request.getUrl().getHost());
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri address = request.getUrl();
            String path = address.getPath();
            if (HOST.equals(address.getHost()) && path != null) {
                String type = TYPES.get(path.substring(path.lastIndexOf('.') + 1));
                try {
                    return new WebResourceResponse(type, "utf-8", 200, "OK", Collections.emptyMap(), getAssets().open(path.substring(1)));
                } catch (IOException missing) {
                    // falls through to "not found"
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        /** If the tablet runs low on memory and stops the page, start it again instead of closing the talker. */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();
            return true;
        }
    }
}
