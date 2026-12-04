import { useState } from 'react';
import { api } from '../api.js';

// Formulario de denuncia: sirve para una publicación, un usuario o un mensaje
export default function ReportForm({ endpoint, question, reasons, quote, onCancel, onDone }) {
  const [reason, setReason] = useState(reasons[0][0]);
  const [detail, setDetail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api(endpoint, { method: 'POST', body: { reason, detail } });
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="report-form" onSubmit={submit}>
      {quote && <blockquote className="report-quote">{quote}</blockquote>}
      <label className="field">
        <span>{question}</span>
        <select value={reason} onChange={(e) => setReason(e.target.value)}>
          {reasons.map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Contanos más <em className="muted">(opcional)</em></span>
        <textarea rows={2} maxLength={500} value={detail} onChange={(e) => setDetail(e.target.value)} />
      </label>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="report-actions">
        <button type="button" className="btn btn-soft" onClick={onCancel} disabled={busy}>Cancelar</button>
        <button className="btn btn-danger" disabled={busy}>Enviar denuncia</button>
      </div>
    </form>
  );
}

export const USER_REASONS = [
  ['estafa', 'Intenta estafar o engañar'],
  ['acoso', 'Acoso o amenazas'],
  ['ofensivo', 'Mensajes ofensivos o inapropiados'],
  ['spam', 'Spam o publicidad'],
  ['otro', 'Otro motivo'],
];
