import { useEffect, useRef } from 'react';

// Repite `fn` cada `ms` milisegundos, pero solo mientras la app está a la vista.
// Con la pantalla apagada o la app en segundo plano no gasta batería ni datos,
// y al volver se actualiza en el momento.
// `key` vuelve a empezar el ciclo (y pide en el momento) cuando cambia, por ejemplo al abrir otra conversación.
export function usePolling(fn, ms, enabled = true, key = '') {
  const saved = useRef(fn);
  saved.current = fn;

  useEffect(() => {
    if (!enabled) return undefined;
    let timer = null;
    const stop = () => {
      clearInterval(timer);
      timer = null;
    };
    const start = () => {
      if (timer === null) timer = setInterval(() => saved.current(), ms);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        saved.current();
        start();
      } else {
        stop();
      }
    };
    saved.current();
    if (document.visibilityState === 'visible') start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [ms, enabled, key]);
}
