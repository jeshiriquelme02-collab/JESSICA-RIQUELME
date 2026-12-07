import { useState } from 'react';
import Chips from './Chips.jsx';

// Talle con botones según la categoría (letras, pantalón, calzado, niños…).
// Si la categoría no lleva talle predeterminado, o el talle no está en la lista, se escribe a mano.
export default function SizeField({ meta, category, value, onChange }) {
  const groups = (meta?.sizeGroupsByCategory?.[category] ?? [])
    .map((id) => meta.sizeGroups.find((g) => g.id === id))
    .filter(Boolean);
  const listed = groups.some((g) => g.sizes.includes(value));
  const [forceCustom, setForceCustom] = useState(false);
  const custom = forceCustom || (value !== '' && !listed);

  if (!category) return null;
  const title = meta?.sizeLabels?.[category] ?? 'Talle';

  if (groups.length === 0) {
    return (
      <label className="field">
        <span>Talle o medida <em className="muted">(opcional)</em></span>
        <input value={value} onChange={(e) => onChange(e.target.value)} maxLength={20} placeholder="Ej.: 128 GB, 2 plazas" />
      </label>
    );
  }

  return (
    <div className="field">
      <span>{title} <em className="muted">(opcional)</em></span>
      {groups.map((g) => (
        <div key={g.id} className="chip-group">
          <small className="muted">{g.label}</small>
          <Chips
            label={g.label}
            options={g.sizes.map((s) => ({ value: s, label: s.replace(/^(Pantalón|Calzado) /, '') }))}
            value={value}
            allowClear
            onChange={(v) => {
              setForceCustom(false);
              onChange(v);
            }}
          />
        </div>
      ))}
      <div className="chips">
        <button
          type="button"
          className={`chip ${custom ? 'is-active' : ''}`}
          aria-pressed={custom}
          onClick={() => {
            setForceCustom(!custom);
            if (!custom) onChange('');
          }}
        >
          {title === 'Año' ? 'Otro año…' : 'Otro talle…'}
        </button>
      </div>
      {custom && (
        <input value={value} onChange={(e) => onChange(e.target.value)} maxLength={20} placeholder={title === 'Año' ? 'Escribí el año' : 'Escribí el talle'} aria-label={`Otro ${title.toLowerCase()}`} autoFocus />
      )}
    </div>
  );
}
