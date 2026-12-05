import { useId } from 'react';
import Chips from './Chips.jsx';

// Marca: las más comunes de la categoría para elegir con un toque, y un campo con sugerencias
// de ~80 marcas conocidas en Paraguay por si es otra.
export default function BrandField({ meta, category, value, onChange }) {
  const listId = useId();
  const top = meta?.topBrands?.[category] ?? [];
  return (
    <div className="field">
      <span>Marca <em className="muted">(opcional)</em></span>
      {top.length > 0 && <Chips label="Marcas comunes" options={top} value={value} allowClear onChange={onChange} />}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        list={listId}
        maxLength={40}
        placeholder={top.length ? 'Otra marca: escribí y elegí de la lista' : 'Ej.: Nike, Shein, Puma'}
        autoComplete="off"
        aria-label="Marca"
      />
      <datalist id={listId}>
        {meta?.brands?.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>
    </div>
  );
}
