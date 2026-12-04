import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, Flag } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import ReportForm, { USER_REASONS } from './ReportForm.jsx';

// Denunciar y bloquear a otro usuario (perfil y chat). Las tiendas lo exigen
// en toda app donde las personas se escriben entre sí.
export default function UserSafety({ other, blocked, onBlockedChange, next }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(''); // '', 'report', 'block'
  const [reported, setReported] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const open = (what) => {
    setError('');
    if (!user) navigate(`/entrar?next=${encodeURIComponent(next)}`);
    else setMode(what);
  };

  const setBlocked = async (value) => {
    setBusy(true);
    setError('');
    try {
      await api(`/users/${other.id}/block`, { method: value ? 'POST' : 'DELETE' });
      onBlockedChange(value);
      setMode('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'report') {
    return (
      <ReportForm
        endpoint={`/users/${other.id}/report`}
        question={`¿Qué pasa con ${other.name}?`}
        reasons={USER_REASONS}
        onCancel={() => setMode('')}
        onDone={() => {
          setReported(true);
          setMode('');
        }}
      />
    );
  }

  if (mode === 'block') {
    return (
      <div className="report-form">
        <p className="small">
          <strong>¿Bloquear a {other.name}?</strong> No van a poder escribirse y dejás de ver sus publicaciones y sus
          mensajes. Podés desbloquear cuando quieras desde "Mi cuenta".
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="report-actions">
          <button type="button" className="btn btn-soft" onClick={() => setMode('')} disabled={busy}>Cancelar</button>
          <button type="button" className="btn btn-danger" onClick={() => setBlocked(true)} disabled={busy}>
            {busy ? 'Bloqueando…' : 'Sí, bloquear'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="user-safety">
      {reported ? (
        <span className="muted small">Gracias por avisar. Vamos a revisarlo.</span>
      ) : (
        <button type="button" className="btn btn-link safety-link" onClick={() => open('report')}>
          <Flag size={14} /> Denunciar usuario
        </button>
      )}
      {blocked ? (
        <button type="button" className="btn btn-link safety-link" onClick={() => setBlocked(false)} disabled={busy}>
          <Ban size={14} /> Desbloquear usuario
        </button>
      ) : (
        <button type="button" className="btn btn-link safety-link" onClick={() => open('block')}>
          <Ban size={14} /> Bloquear usuario
        </button>
      )}
      {error && <div className="alert alert-error">{error}</div>}
    </div>
  );
}
