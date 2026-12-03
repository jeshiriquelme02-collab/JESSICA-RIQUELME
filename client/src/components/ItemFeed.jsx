import { useEffect, useRef, useState } from 'react';
import { useNavigationType } from 'react-router-dom';
import { api } from '../api.js';
import { getFeed, setFeed } from '../feedCache.js';
import ItemCard from './ItemCard.jsx';

// Lista paginada de artículos. `query` es un URLSearchParams en forma de string.
// Carga más artículos sola al acercarse al final, y recuerda lo ya cargado al volver atrás.
export default function ItemFeed({ query, empty, onTotal, onFavoriteChange }) {
  const navType = useNavigationType();
  const initial = useRef(getFeed(query)).current;
  const [items, setItems] = useState(initial?.items ?? []);
  const [page, setPage] = useState(initial?.page ?? 1);
  const [hasMore, setHasMore] = useState(initial?.hasMore ?? false);
  const [loading, setLoading] = useState(!initial);
  const [error, setError] = useState('');
  const sentinel = useRef(null);
  const firstRun = useRef(true);
  const busy = useRef(false);

  const load = (p) => {
    const qs = new URLSearchParams(query);
    qs.set('page', p);
    return api(`/items?${qs}`);
  };

  useEffect(() => {
    let cancelled = false;
    const cached = getFeed(query);
    const restoring = firstRun.current && navType === 'POP' && cached;
    firstRun.current = false;

    if (cached) {
      setItems(cached.items);
      setPage(cached.page);
      setHasMore(cached.hasMore);
      onTotal?.(cached.total);
    }
    // Al volver atrás se muestra tal cual estaba, sin volver a pedir nada
    if (restoring) {
      setLoading(false);
      return undefined;
    }

    setLoading(!cached);
    setError('');
    load(1)
      .then((d) => {
        if (cancelled) return;
        setItems(d.items);
        setPage(1);
        setHasMore(d.hasMore);
        onTotal?.(d.total);
        setFeed(query, { items: d.items, page: 1, hasMore: d.hasMore, total: d.total });
      })
      .catch((e) => !cancelled && !cached && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const more = async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    try {
      const d = await load(page + 1);
      const seen = new Set(items.map((i) => i.id));
      const next = [...items, ...d.items.filter((i) => !seen.has(i.id))];
      setItems(next);
      setPage(page + 1);
      setHasMore(d.hasMore);
      setFeed(query, { items: next, page: page + 1, hasMore: d.hasMore, total: d.total });
    } catch {
      // Sin conexión: queda el botón "Ver más" para reintentar
      setHasMore(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  const moreRef = useRef(more);
  moreRef.current = more;

  // Carga continua: pide la página siguiente un poco antes de llegar al final
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && moreRef.current(), { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, items.length]);

  if (error) {
    return (
      <div className="alert alert-error feed-error">
        <span>{error}</span>
        <button className="btn btn-outline" onClick={() => window.location.reload()}>Reintentar</button>
      </div>
    );
  }
  if (!loading && items.length === 0) return empty ?? <p className="muted">No hay publicaciones.</p>;

  return (
    <>
      <div className="grid">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} onFavoriteChange={onFavoriteChange} />
        ))}
        {loading &&
          Array.from({ length: items.length === 0 ? 8 : 4 }, (_, i) => <div key={`sk-${i}`} className="card skeleton" />)}
      </div>
      {hasMore && (
        <div className="center" ref={sentinel}>
          <button className="btn btn-outline" onClick={more} disabled={loading}>
            {loading ? 'Cargando…' : 'Ver más'}
          </button>
        </div>
      )}
    </>
  );
}
