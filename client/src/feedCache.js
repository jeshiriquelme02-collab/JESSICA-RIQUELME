// Memoria de los listados ya cargados, para que al volver atrás desde un artículo la lista
// aparezca al instante, con las mismas páginas cargadas y en la misma posición.
// Vive solo mientras la pestaña o la app están abiertas.
const cache = new Map(); // query → { items, page, hasMore, total }
const MAX_ENTRIES = 12;

export function getFeed(query) {
  return cache.get(query) ?? null;
}

export function setFeed(query, value) {
  cache.delete(query);
  cache.set(query, value);
  if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value);
}

// Cuando cambia un artículo (favorito, estado, cambio), se actualiza en todos los listados guardados
export function patchFeedItem(id, patch) {
  for (const entry of cache.values()) {
    entry.items = entry.items.map((item) => (item.id === id ? { ...item, ...patch } : item));
  }
}

// Publicar, eliminar, ingresar o salir cambian lo que muestran los listados: se vuelven a pedir
export function clearFeeds() {
  cache.clear();
}
