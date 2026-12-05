import { useId } from 'react';

// Marca con sugerencias de las más conocidas en Paraguay; también se puede escribir cualquier otra.
export default function BrandField({ meta, value, onChange }) {
  const listId = useId();
  return (
    <label className="field">
      <span>Marca <em className="muted">(opcional)</em></span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        list={listId}
        maxLength={40}
        placeholder="Ej.: Nike, Shein, Puma"
        autoComplete="off"
      />
      <datalist id={listId}>
        {meta?.brands?.map((b) => (
          <option key={b} value={b} />
        ))}
      </datalist>
    </label>
  );
}
