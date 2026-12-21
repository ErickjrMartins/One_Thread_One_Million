package com.onethreadonemillion.game;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public final class MainActivity extends ComponentActivity {
    // Android 0.18/0.19 used this origin for localStorage.
    private static final String ROOT = "https://appassets.androidplatform.net/assets/";
    private static final String ENTRY = ROOT + "index.html";
    private static final int OPEN = 1, CREATE = 2;
    private WebView game;
    private ValueCallback<Uri[]> chooser;
    private String pending;
    private AlertDialog exit;
    private Sandbox services;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        game.setKeepScreenOn(true);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setBackgroundColor(0xffff9e34);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setTextZoom(100);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(false);

        services = new Sandbox(this, game);
        game.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                if (BuildConfig.DEBUG && ENTRY.equals(url)) {
                    view.evaluateJavascript("if(!window.ShopLab){" +
                            "const script=document.createElement('script');script.src='shop-lab.js';" +
                            "document.head.append(script);}", null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !ENTRY.equals(request.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return asset(request);
            }
        });
        game.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                                       FileChooserParams params) {
                if (chooser != null || pending != null || !ENTRY.equals(view.getUrl())) return false;
                chooser = result;
                pick(OPEN);
                return true;
            }
        });
        game.addJavascriptInterface(new Object() {
            @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }
            @JavascriptInterface public void exportSave(String data) {
                runOnUiThread(() -> {
                    if (game == null || !ENTRY.equals(game.getUrl()) || pending != null || chooser != null) return;
                    if (data == null || data.getBytes(StandardCharsets.UTF_8).length > 4194304) {
                        message("Backup inválido ou maior que 4 MB.");
                        return;
                    }
                    pending = data;
                    pick(CREATE);
                });
            }
        }, "FashionAndroid");
        if (Build.VERSION.SDK_INT >= 28) {
            game.setOnApplyWindowInsetsListener((view, insets) -> {
                android.view.DisplayCutout cut = insets.getDisplayCutout();
                if (cut == null) view.setPadding(0, 0, 0, 0);
                else view.setPadding(cut.getSafeInsetLeft(), cut.getSafeInsetTop(),
                        cut.getSafeInsetRight(), cut.getSafeInsetBottom());
                return insets;
            });
        }
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { goBack(); }
        });
        setContentView(game);
        game.loadUrl(ENTRY);
        fullscreen();
    }

    private void message(String value) { Toast.makeText(this, value, Toast.LENGTH_LONG).show(); }

    private void pick(int action) {
        Intent intent = new Intent(action == CREATE ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json");
        if (action == CREATE) intent.putExtra(Intent.EXTRA_TITLE, "FashionFactory.json");
        try {
            startActivityForResult(intent, action);
        } catch (ActivityNotFoundException e) {
            onActivityResult(action, RESULT_CANCELED, null);
            message("Seletor de arquivos indisponível.");
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri = null;
        if (request == OPEN && chooser != null) {
            chooser.onReceiveValue(uri == null ? null : new Uri[]{uri});
            chooser = null;
        } else if (request == CREATE) {
            String json = pending;
            pending = null;
            if (uri == null) return;
            if (json == null) { message("Exportação interrompida. Tente novamente."); return; }
            final Uri destination = uri;
            new Thread(() -> {
                try (OutputStream output = getContentResolver().openOutputStream(destination, "wt")) {
                    if (output == null) throw new IOException();
                    output.write(json.getBytes(StandardCharsets.UTF_8));
                } catch (IOException | RuntimeException e) {
                    runOnUiThread(() -> message("Erro ao gravar o backup."));
                    return;
                }
                runOnUiThread(() -> message("Backup salvo."));
            }).start();
        }
    }

    private static WebResourceResponse error(int status, String text) {
        return new WebResourceResponse("text/plain", "UTF-8", status, text, new HashMap<>(),
                new ByteArrayInputStream(new byte[0]));
    }

    private WebResourceResponse asset(WebResourceRequest request) {
        String url = request.getUrl().toString();
        if (!url.startsWith(ROOT) || !"GET".equals(request.getMethod())) return error(403, "Forbidden");
        String file = request.getUrl().getPath().substring("/assets/".length());
        if (file.contains("..") || file.contains("\\") || file.startsWith("/")) return error(403, "Forbidden");
        String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(file.substring(file.lastIndexOf('.') + 1));
        if (file.endsWith(".js")) mime = "application/javascript";
        if (mime == null) mime = "application/octet-stream";
        Map<String, String> headers = new HashMap<>();
        headers.put("Cache-Control", "no-store");
        headers.put("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; " +
                "img-src 'self' data: blob:; media-src 'self' data: blob:; frame-src 'none'; " +
                "connect-src 'none'; object-src 'none'; base-uri 'none'");
        try {
            InputStream stream = getAssets().open("web/" + file);
            if (!file.endsWith(".mp3")) return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, stream);
            try {
                return audioResponse(stream, headers, request.getRequestHeaders().get("Range"));
            } catch (IOException | RuntimeException e) {
                stream.close();
                throw e;
            }
        } catch (IOException e) { return error(404, "Not Found"); }
    }

    private static WebResourceResponse invalidRange(InputStream stream) throws IOException {
        stream.close();
        return error(416, "Invalid Range");
    }

    // AssetManager streams report the exact size. WebView closes the response.
    private WebResourceResponse audioResponse(InputStream audio, Map<String,String> headers, String range)
            throws IOException {
        int size = audio.available(), from = 0, to = size - 1;
        headers.put("Accept-Ranges", "bytes");
        if (range != null) {
            if (!range.matches("bytes=[0-9]*-[0-9]*")) return invalidRange(audio);
            String[] pair = range.substring(6).split("-", -1);
            try {
                if (pair[0].isEmpty()) from = Math.max(0, size - Integer.parseInt(pair[1]));
                else {
                    from = Integer.parseInt(pair[0]);
                    if (!pair[1].isEmpty()) to = Math.min(to, Integer.parseInt(pair[1]));
                }
            } catch (NumberFormatException e) { return invalidRange(audio); }
            if (from > to) return invalidRange(audio);
            headers.put("Content-Range", "bytes " + from + "-" + to + "/" + size);
        }
        DataInputStream input = new DataInputStream(audio);
        if (input.skipBytes(from) != from) throw new EOFException();
        int length = to - from + 1;
        headers.put("Content-Length", Integer.toString(length));
        return new WebResourceResponse("audio/mpeg", null, range == null ? 200 : 206,
                range == null ? "OK" : "Partial Content", headers, new AudioSlice(input, length));
    }

    private void fullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else game.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused && game != null) fullscreen();
    }
    private void suspend() { game.evaluateJavascript("window.suspendGame && suspendGame()", null); }
    private void resume() { game.evaluateJavascript("window.resumeGame && resumeGame()", null); }

    @Override protected void onPause() {
        suspend();
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        if (exit == null || !exit.isShowing()) resume();
    }
    private void goBack() {
        if (exit != null && exit.isShowing()) return;
        game.evaluateJavascript("(() => {const b=document.querySelector('.overlay:not(.hidden) .toyClose');" +
                "if(!b)return false;b.click();return true})()", handled -> {
            if ("true".equals(handled) || isFinishing() || isDestroyed()) return;
            suspend();
            exit = new AlertDialog.Builder(this).setTitle("Fashion Factory").setMessage("Sair do jogo?")
                    .setNegativeButton("Continuar", (d, i) -> resume()).setOnCancelListener(d -> resume())
                    .setPositiveButton("Sair", (d, i) -> finish()).show();
        });
    }
    @Override protected void onDestroy() {
        if (chooser != null) chooser.onReceiveValue(null);
        services.close();
        game.removeJavascriptInterface("FashionAndroid");
        game.destroy();
        game = null;
        super.onDestroy();
    }
}
