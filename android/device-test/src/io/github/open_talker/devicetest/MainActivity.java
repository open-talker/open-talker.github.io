// Tablet test app: shows the tablet test page from inside the app, and lets the page use the tablet's own voice.
// SPDX-License-Identifier: GPL-3.0-only
package io.github.open_talker.devicetest;

import android.app.Activity;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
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
    private static final Map<String, String> TYPES = new HashMap<>();

    static {
        TYPES.put("html", "text/html");
        TYPES.put("js", "text/javascript");
        TYPES.put("css", "text/css");
        TYPES.put("json", "application/json");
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
        speech = new TextToSpeech(this, status -> speechReady = status == TextToSpeech.SUCCESS);
        speech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { tellPage("start"); }
            @Override public void onDone(String id) { }
            @SuppressWarnings("deprecation") // newer Android versions still end up calling this one
            @Override public void onError(String id) { tellPage("error"); }
        });

        page = new WebView(this);
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowFileAccess(false);
        page.getSettings().setAllowContentAccess(false);
        page.setWebViewClient(new AppFilesOnly());
        page.addJavascriptInterface(new NativeVoice(), "NativeVoice");
        setContentView(page);
        page.loadUrl("https://" + HOST + "/device-test/index.html");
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

    /** What the test page can ask the tablet to do. */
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
            if (speech.speak(text, TextToSpeech.QUEUE_FLUSH, null, "test") != TextToSpeech.SUCCESS) tellPage("error");
        }
    }

    /** Serves the test page from inside the app, and refuses every other address. */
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
    }
}
