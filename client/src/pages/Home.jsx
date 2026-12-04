import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Camera, LayoutGrid, MessageCircle, Repeat, SearchX, SlidersHorizontal, Tag } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { formatNumber } from '../format.js';
import { categoryIcon } from '../icons.js';
import ItemFeed from '../components/ItemFeed.jsx';
import EmptyState from '../components/EmptyState.jsx';
import RoperoCalc from '../components/RoperoCalc.jsx';

// Fotos del cartel de inicio (client/public/portada): van como cuadros sobre el closet dibujado.
const HERO_PHOTOS = ['cebra', 'lobby'];

// Closet dibujado: cuatro estantes con pilas de ropa, cajas y carteras en los colores de la marca.
// Es un mosaico de 660 x 560 que se repite a lo ancho, así llena todo el cartel sin deformarse.
const CLOSET_SHELVES = [130, 270, 410, 550];
const CLOSET_COLORS = { r: '#d61f26', d: '#a3121c', n: '#17140f', w: '#ffffff', p: '#f3cfc6', s: '#ef8e86' };
const CLOSET_EDGE = 'rgb(23 20 15 / 0.18)';
// [qué es, posición horizontal, estante, colores]
const CLOSET_ITEMS = [
  ['pila', 22, 0, 'nwrw'], ['pila', 128, 0, 'snw'], ['caja', 240, 0, 'w'], ['pila', 364, 0, 'wdwnp'], ['pila', 468, 0, 'rw'], ['cartera', 578, 0, 'n'],
  ['pila', 22, 1, 'wrw'], ['caja', 128, 1, 'r'], ['cartera', 256, 1, 'n'], ['pila', 364, 1, 'nws'], ['caja', 468, 1, 'w'], ['pila', 570, 1, 'dwp'],
  ['cartera', 32, 2, 'r'], ['pila', 128, 2, 'pwd'], ['pila', 240, 2, 'wnr'], ['pila', 364, 2, 'wn'], ['pila', 468, 2, 'wnwr'], ['caja', 560, 2, 'w'],
  ['pila', 22, 3, 'wnr'], ['pila', 128, 3, 'pwdw'], ['caja', 240, 3, 'w'], ['cartera', 380, 3, 'n'], ['pila', 468, 3, 'nwsw'], ['caja', 560, 3, 'r'],
];

function HeroCloset() {
  return (
    <svg className="hero-closet" aria-hidden="true">
      <defs>
        <pattern id="closet-mosaico" width="660" height="560" patternUnits="userSpaceOnUse">
      {CLOSET_SHELVES.map((y) => (
        <rect key={y} className="hero-closet-shelf" x="0" y={y} width="660" height="8" />
      ))}
      {CLOSET_ITEMS.map(([kind, x, shelf, colors]) => {
        const base = CLOSET_SHELVES[shelf];
        const key = `${kind}-${x}-${shelf}`;
        const fill = CLOSET_COLORS[colors[0]];
        if (kind === 'pila') {
          return (
            <g key={key}>
              {[...colors].map((c, i) => (
                <rect key={i} x={x} y={base - 19 * (i + 1)} width="86" height="16" rx="6" fill={CLOSET_COLORS[c]} stroke={CLOSET_EDGE} />
              ))}
            </g>
          );
        }
        if (kind === 'caja') {
          return (
            <g key={key}>
              <rect x={x} y={base - 62} width="96" height="62" rx="7" fill={fill} stroke={CLOSET_EDGE} />
              <rect x={x + 30} y={base - 40} width="36" height="11" rx="4" fill={colors === 'w' ? CLOSET_COLORS.p : '#fbe9e3'} />
            </g>
          );
        }
        return (
          <g key={key}>
            <path d={`M${x + 16} ${base - 46} q16 -30 32 0`} fill="none" stroke={fill} strokeWidth="4" />
            <rect x={x} y={base - 48} width="64" height="48" rx="9" fill={fill} />
          </g>
        );
      })}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#closet-mosaico)" />
    </svg>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero-photos" aria-hidden="true">
        <HeroCloset />
        <div className="hero-frames">
          {HERO_PHOTOS.map((name) => (
            <img key={name} className={`hero-photo hero-photo-${name}`} src={`/portada/${name}.webp`} alt="" decoding="async" />
          ))}
        </div>
      </div>
      <div className="hero-copy">
        <h1>
          Lo que ya no usás, <em>PasalO.</em>
        </h1>
        <p>Publicás gratis en un minuto. Sin comisión.</p>
        <div className="hero-actions">
          <Link to="/vender" className="btn btn-brand btn-lg">
            Vender ahora
          </Link>
          <a href="#explorar" className="hero-link">Ver ofertas</a>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Camera, title: 'Sacale una foto', text: 'Con el celu y buena luz. Ya está.' },
  { icon: Tag, title: 'Ponele tu precio', text: 'Sin comisión: lo que pidas es tuyo.' },
  { icon: MessageCircle, title: 'Cobrá en mano', text: 'Se escriben, se encuentran, cobrás.' },
];

export default function Home() {
  const { meta } = useAuth();
  const [params, setParams] = useSearchParams();
  const [total, setTotal] = useState(null);
  const [min, setMin] = useState(params.get('min') ?? '');
  const [max, setMax] = useState(params.get('max') ?? '');
  const [showFilters, setShowFilters] = useState(false);

  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const hasFilters = [...params.keys()].length > 0;

  useEffect(() => {
    setMin(params.get('min') ?? '');
    setMax(params.get('max') ?? '');
  }, [params]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    update({ min: min.replace(/\D/g, ''), max: max.replace(/\D/g, '') });
  };

  const categoryLabel = meta?.categories.find((c) => c.id === category)?.label;
  const title = q ? `Resultados para “${q}”` : categoryLabel ?? (params.get('swap') === '1' ? 'Aceptan cambio' : 'Recién publicados');

  return (
    <>
      {!hasFilters && (
        <>
          <Hero />
          <ol className="steps">
            {STEPS.map(({ icon: Icon, title: t, text }, i) => (
              <li key={t}>
                <span className="step-icon">
                  <Icon size={20} />
                </span>
                <div>
                  <strong>
                    {i + 1}. {t}
                  </strong>
                  <span className="muted">{text}</span>
                </div>
              </li>
            ))}
          </ol>
          <RoperoCalc />
        </>
      )}

      <section id="explorar" className="explore">
        <nav className="chips" aria-label="Categorías">
          <button className={`chip ${!category ? 'is-active' : ''}`} onClick={() => update({ category: '' })}>
            <LayoutGrid size={16} /> Todo
          </button>
          {meta?.categories.map((c) => {
            const Icon = categoryIcon(c.id);
            return (
              <button
                key={c.id}
                className={`chip ${category === c.id ? 'is-active' : ''}`}
                onClick={() => update({ category: c.id })}
              >
                <Icon size={16} /> {c.label}
              </button>
            );
          })}
        </nav>

        <div className="toolbar">
          <div>
            <h2 className="section-title">{title}</h2>
            {total !== null && <p className="muted small">{formatNumber(total)} artículos</p>}
          </div>
          <div className="toolbar-actions">
            <select
              value={params.get('sort') ?? 'recent'}
              onChange={(e) => update({ sort: e.target.value === 'recent' ? '' : e.target.value })}
              aria-label="Ordenar"
            >
              <option value="recent">Más recientes</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
              <option value="popular">Más favoritos</option>
            </select>
            <button
              className={`btn btn-soft ${showFilters ? 'is-active' : ''}`}
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal size={16} /> Filtros
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="filter-panel">
            <label className="field">
              <span>Ciudad</span>
              <select value={params.get('city') ?? ''} onChange={(e) => update({ city: e.target.value })}>
                <option value="">Todo el país</option>
                {meta?.cities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <form className="field price-filter" onSubmit={applyPrice}>
              <span>Precio (Gs.)</span>
              <div className="price-inputs">
                <input inputMode="numeric" placeholder="Mínimo" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Precio mínimo" />
                <input inputMode="numeric" placeholder="Máximo" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Precio máximo" />
                <button className="btn btn-primary">Aplicar</button>
              </div>
            </form>
            <label className="check check-compact">
              <input type="checkbox" checked={params.get('swap') === '1'} onChange={(e) => update({ swap: e.target.checked ? '1' : '' })} />
              <span className="check-icon"><Repeat size={16} /></span>
              <span><strong>Solo con cambio</strong></span>
            </label>
            {hasFilters && (
              <button className="btn btn-link" onClick={() => setParams(new URLSearchParams())}>
                Limpiar todo
              </button>
            )}
          </div>
        )}

        <ItemFeed
          query={params.toString()}
          onTotal={setTotal}
          empty={
            <EmptyState icon={SearchX} title="No encontramos nada con esos filtros" text="Probá con otra búsqueda. ¿Tenés uno guardado? Publicalo y pasalo.">
              <Link to="/vender" className="btn btn-primary">Vender el mío</Link>
            </EmptyState>
          }
        />
      </section>
    </>
  );
}
