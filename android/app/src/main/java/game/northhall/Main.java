package game.northhall;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class Main extends Activity {
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        game.setBackgroundColor(0xFFF7F2E4); // matches the game's paper color
        game.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        game.getSettings().setJavaScriptEnabled(true);
        game.getSettings().setDomStorageEnabled(true);
        game.setWebViewClient(new WebViewClient());
        // Without a chrome client, Android WebView silently ignores JavaScript dialogs.
        game.setWebChromeClient(new WebChromeClient());
        setContentView(game);
        if (state != null) game.restoreState(state);
        else game.loadUrl("file:///android_asset/NorthHall.html");
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        game.saveState(out);
    }

    // Back closes the open game window or map first; on the main screen it leaves the app.
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.nhBack ? String(nhBack()) : 'false'", handled -> {
            if (!"\"true\"".equals(handled)) super.onBackPressed();
        });
    }
}
