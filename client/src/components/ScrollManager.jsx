import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map(); // location.key → scrollY

// Al abrir una página nueva se empieza arriba; al volver atrás se vuelve a donde se estaba.
export default function ScrollManager() {
  const location = useLocation();
  const type = useNavigationType();
  const lastPath = useRef(location.pathname);
  // Página a la que pertenece la posición que se está guardando. Se cambia ANTES de mover la
  // pantalla, para que el salto al principio de la página nueva no pise la posición de la anterior.
  const currentKey = useRef(location.key);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  // Guardar la posición de la página actual mientras se desplaza
  useEffect(() => {
    const save = () => positions.set(currentKey.current, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, []);

  useLayoutEffect(() => {
    const samePath = lastPath.current === location.pathname;
    lastPath.current = location.pathname;
    const target = positions.get(location.key) ?? 0;
    currentKey.current = location.key;

    if (type !== 'POP') {
      // Cambiar filtros o la búsqueda dentro de la misma página no mueve la pantalla
      if (!samePath && !location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }

    if (target === 0) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }

    // La página puede tardar un instante en tener su altura (datos que llegan): se reintenta
    // durante un segundo y medio, y se deja de insistir si la persona toca la pantalla.
    let frame = 0;
    let tries = 0;
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    const attempt = () => {
      if (cancelled) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.min(target, Math.max(0, max)), behavior: 'instant' });
      if (max < target && tries++ < 90) frame = requestAnimationFrame(attempt);
    };
    attempt();
    window.addEventListener('touchstart', cancel, { passive: true, once: true });
    window.addEventListener('wheel', cancel, { passive: true, once: true });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('wheel', cancel);
    };
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
