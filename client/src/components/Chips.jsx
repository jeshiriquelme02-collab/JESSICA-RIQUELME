// Botones para elegir con un toque (en lugar de escribir). Un toque en el elegido lo desmarca
// si `allowClear` está activo.
export default function Chips({ options, value, onChange, allowClear = false, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => {
        const opt = typeof o === 'string' ? { value: o, label: o } : o;
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            className={`chip ${active ? 'is-active' : ''}`}
            aria-pressed={active}
            onClick={() => onChange(active && allowClear ? '' : opt.value)}
          >
            {opt.icon && <span aria-hidden="true">{opt.icon}</span>} {opt.label}
          </button>
        );
      })}
    </div>
  );
}
