import { useState } from 'react';

const OTHER = '__otro';

// Talle con listas ya armadas según la categoría (letras, pantalón, calzado, niños…).
// Si la categoría no lleva talle predeterminado, o el talle no está en la lista, se escribe a mano.
export default function SizeField({ meta, category, value, onChange }) {
  const groups = (meta?.sizeGroupsByCategory?.[category] ?? [])
    .map((id) => meta.sizeGroups.find((g) => g.id === id))
    .filter(Boolean);
  const listed = groups.some((g) => g.sizes.includes(value));
  const [forceCustom, setForceCustom] = useState(false);
  const custom = forceCustom || (value !== '' && !listed);

  const label = <span>Talle <em className="muted">(opcional)</em></span>;

  if (groups.length === 0) {
    return (
      <label className="field">
        {label}
        <input value={value} onChange={(e) => onChange(e.target.value)} maxLength={20} placeholder="Ej.: 128 GB, 2 plazas" />
      </label>
    );
  }

  return (
    <div className="field">
      {label}
      <select
        aria-label="Talle"
        value={custom ? OTHER : value}
        onChange={(e) => {
            if (e.target.value === OTHER) {
              setForceCustom(true);
              onChange('');
            } else {
              setForceCustom(false);
              onChange(e.target.value);
            }
          }}
        >
          <option value="">Sin talle</option>
          {groups.map((g) => (
            <optgroup key={g.id} label={g.label}>
              {g.sizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </optgroup>
          ))}
          <option value={OTHER}>Otro talle…</option>
      </select>
      {custom && (
        <input value={value} onChange={(e) => onChange(e.target.value)} maxLength={20} placeholder="Escribí el talle" aria-label="Otro talle" autoFocus />
      )}
    </div>
  );
}
