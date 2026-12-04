import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IS_NATIVE_APP } from '../api.js';
import { useAuth } from '../auth.jsx';

// "Continuar con Google". Solo aparece si el servidor tiene configurado GOOGLE_CLIENT_ID.
// - En el sitio web: el botón oficial de Google (Google Identity Services).
// - En la app de Android: Google no permite ese botón dentro de un WebView, así que se usa
//   el selector de cuentas del propio celular (complemento nativo). El servidor avisa con
//   `googleNative` cuándo está habilitado, porque depende de que la firma de la app esté
//   cargada en Google Cloud.
// - En la app de iPhone no se muestra: Apple exige ofrecer también "Iniciar sesión con Apple".
const IS_ANDROID_APP = IS_NATIVE_APP && window.Capacitor?.getPlatform?.() === 'android';

export default function GoogleButton({ onDone, text = 'continue_with' }) {
  const { meta } = useAuth();
  const clientId = meta?.googleClientId;
  if (!clientId) return null;

  let button = null;
  if (!IS_NATIVE_APP) button = <WebGoogleButton clientId={clientId} text={text} onDone={onDone} />;
  else if (IS_ANDROID_APP && meta.googleNative) button = <NativeGoogleButton clientId={clientId} text={text} onDone={onDone} />;
  if (!button) return null;

  return (
    <div className="google-auth">
      {button}
      <p className="muted small center google-terms">
        Al continuar con Google aceptás los <Link to="/terminos">Términos</Link> y la{' '}
        <Link to="/privacidad">Política de privacidad</Link>.
      </p>
      <div className="divider"><span>o con tu correo</span></div>
    </div>
  );
}

// ------------------------------------------------------------------ sitio web

let scriptPromise = null;
function loadGoogleScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = resolve;
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error('No se pudo cargar el ingreso con Google. Revisá tu conexión.'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

function WebGoogleButton({ clientId, text, onDone }) {
  const { loginWithGoogle } = useAuth();
  const box = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        if (cancelled || !box.current) return;
        const { id } = window.google.accounts;
        id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            setError('');
            try {
              onDone?.(await loginWithGoogle(credential));
            } catch (err) {
              setError(err.message);
            }
          },
          // Si ya entró antes con Google en este dispositivo, entra directo
          auto_select: true,
          context: 'signin',
          ux_mode: 'popup',
          use_fedcm_for_prompt: true,
        });
        id.renderButton(box.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text,
          logo_alignment: 'center',
          locale: 'es',
          width: Math.min(400, box.current.offsetWidth || 320),
        });
        id.prompt();
      })
      .catch((err) => setError(err.message));
    return () => {
      cancelled = true;
      window.google?.accounts?.id?.cancel?.();
    };
  }, [clientId]);

  return (
    <>
      <div ref={box} className="google-btn" />
      {error && <div className="alert alert-error">{error}</div>}
    </>
  );
}

// ------------------------------------------------------------------ app de Android

const NATIVE_LABELS = {
  signin_with: 'Iniciar sesión con Google',
  signup_with: 'Registrarse con Google',
  continue_with: 'Continuar con Google',
};

function NativeGoogleButton({ clientId, text, onDone }) {
  const { loginWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      // Se carga recién al tocar el botón: el sitio web no lo necesita
      const { SocialLogin } = await import('@capgo/capacitor-social-login');
      // El ID que se pasa es el de tipo "Aplicación web": es el que después comprueba el servidor
      await SocialLogin.initialize({ google: { webClientId: clientId, skipAuthOnlyAuthorizationAfterSignIn: true } });
      const res = await SocialLogin.login({ provider: 'google', options: {} });
      const idToken = res?.result?.idToken;
      if (!idToken) throw new Error('sin-token');
      onDone?.(await loginWithGoogle(idToken));
    } catch (err) {
      const message = String(err?.message || '');
      // Si la persona cerró el selector de cuentas no se muestra ningún error
      if (!/cancel/i.test(message)) {
        setError(err?.status ? message : 'No se pudo ingresar con Google. Probá de nuevo o entrá con tu correo.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="btn btn-block google-native" onClick={start} disabled={busy}>
        <GoogleLogo />
        {busy ? 'Abriendo Google…' : NATIVE_LABELS[text] ?? NATIVE_LABELS.continue_with}
      </button>
      {error && <div className="alert alert-error">{error}</div>}
    </>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
