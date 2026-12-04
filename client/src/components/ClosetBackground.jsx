import { useId } from 'react';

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

// Fondo de la marca: se usa en el cartel de inicio y detrás de las pantallas de ingreso.
export default function ClosetBackground() {
  const id = useId();
  return (
    <svg className="closet-bg" aria-hidden="true">
      <defs>
        <pattern id={id} width="660" height="560" patternUnits="userSpaceOnUse">
      {CLOSET_SHELVES.map((y) => (
        <rect key={y} className="closet-shelf" x="0" y={y} width="660" height="8" />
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
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
