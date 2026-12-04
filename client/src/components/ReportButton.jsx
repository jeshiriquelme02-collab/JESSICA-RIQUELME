import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flag } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import ReportForm from './ReportForm.jsx';

const REASONS = [
  ['estafa', 'Parece una estafa'],
  ['prohibido', 'Artículo prohibido o falsificado'],
  ['ofensivo', 'Contenido ofensivo'],
  ['spam', 'Spam o publicidad'],
  ['otro', 'Otro motivo'],
];

// Denunciar una publicación: las tiendas exigen que cualquier usuario pueda hacerlo
export default function ReportButton({ itemId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  if (done) return <p className="muted small center">Gracias por avisar. Vamos a revisar esta publicación.</p>;

  if (!open) {
    return (
      <button
        type="button"
        className="btn btn-link report-link"
        onClick={() => (user ? setOpen(true) : navigate(`/entrar?next=/articulo/${itemId}`))}
      >
        <Flag size={14} /> Denunciar publicación
      </button>
    );
  }

  return (
    <ReportForm
      endpoint={`/items/${itemId}/report`}
      question="¿Qué pasa con esta publicación?"
      reasons={REASONS}
      onCancel={() => setOpen(false)}
      onDone={() => setDone(true)}
    />
  );
}
