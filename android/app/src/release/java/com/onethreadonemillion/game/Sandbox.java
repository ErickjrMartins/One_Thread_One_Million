package com.onethreadonemillion.game;

import android.app.Activity;
import android.webkit.WebView;

// No Google SDK or network access in the offline builds.
final class Sandbox {
    Sandbox(Activity activity, WebView view) {}
    void close() {}
}
