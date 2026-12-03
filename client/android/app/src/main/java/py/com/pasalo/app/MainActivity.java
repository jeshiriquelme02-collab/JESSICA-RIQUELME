package py.com.pasalo.app;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // La app es una sola página con navegación interna (React Router), que guarda en
    // history.state.idx cuántas pantallas hay detrás. WebView.canGoBack() no ve esa
    // navegación, así que se le pregunta a la página.
    private static final String GO_BACK_JS =
        "(function(){try{if(window.history.state&&window.history.state.idx>0){window.history.back();return true}}catch(e){}return false})()";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Botón o gesto "atrás" de Android: vuelve a la pantalla anterior de la app.
        // Recién en la primera pantalla manda la app a segundo plano (sin cerrarla),
        // así al volver a abrirla está donde se la dejó.
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                    if (webView == null) {
                        moveTaskToBack(true);
                        return;
                    }
                    webView.evaluateJavascript(GO_BACK_JS, wentBack -> {
                        if (!"true".equals(wentBack)) moveTaskToBack(true);
                    });
                }
            }
        );
    }
}
