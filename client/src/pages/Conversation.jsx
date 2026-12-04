import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCheck, Flag, MoreVertical, SendHorizontal } from 'lucide-react';
import { api } from '../api.js';
import { usePolling } from '../usePolling.js';
import { useAuth } from '../auth.jsx';
import { formatGs, labelOf, timeAgo } from '../format.js';
import Avatar from '../components/Avatar.jsx';
import ReportForm, { USER_REASONS } from '../components/ReportForm.jsx';
import UserSafety from '../components/UserSafety.jsx';

export default function Conversation() {
  const { id } = useParams();
  const { meta, refreshUnread } = useAuth();
  const [conv, setConv] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [menu, setMenu] = useState(false); // denunciar o bloquear a la otra persona
  const [reportMsg, setReportMsg] = useState(null); // mensaje que se está denunciando
  const [reportedIds, setReportedIds] = useState([]);
  const scroller = useRef(null);
  const lastCount = useRef(0);

  const current = useRef(id);
  current.current = id;
  useEffect(() => {
    setConv(null);
    setError('');
    setMenu(false);
    setReportMsg(null);
    lastCount.current = 0;
  }, [id]);

  usePolling(() => {
    const asked = id;
    api(`/conversations/${asked}`)
      .then((d) => {
        if (current.current !== asked) return;
        // Solo se vuelve a dibujar si llegó algo nuevo (mensajes o confirmaciones de lectura)
        setConv((prev) => (prev && JSON.stringify(prev) === JSON.stringify(d) ? prev : d));
        setError('');
        refreshUnread();
      })
      .catch((e) => current.current === asked && setError(e.message));
  }, 4000, true, id);

  useEffect(() => {
    if (conv && conv.messages.length !== lastCount.current) {
      lastCount.current = conv.messages.length;
      const el = scroller.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [conv]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSending(true);
    try {
      const msg = await api(`/conversations/${id}/messages`, { method: 'POST', body: { body } });
      setConv((c) => ({ ...c, messages: [...c.messages, msg] }));
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (error && !conv) return <div className="alert alert-error">{error}</div>;
  if (!conv) return <div className="loading">Cargando…</div>;

  return (
    <div className="chat narrow">
      <div className="chat-head">
        <Link to="/mensajes" className="icon-btn" aria-label="Volver a mensajes">
          <ArrowLeft size={20} />
        </Link>
        <Link to={`/u/${conv.other.id}`} className="chat-user">
          <Avatar user={conv.other} size={40} />
          <strong>{conv.other.name}</strong>
        </Link>
        <button
          type="button"
          className={`icon-btn chat-more ${menu ? 'active' : ''}`}
          onClick={() => setMenu(!menu)}
          aria-label="Denunciar o bloquear"
          aria-expanded={menu}
        >
          <MoreVertical size={20} />
        </button>
      </div>

      {menu && (
        <div className="chat-panel">
          <UserSafety
            other={conv.other}
            blocked={conv.blockedByMe}
            next={`/mensajes/${id}`}
            onBlockedChange={(value) => setConv((c) => ({ ...c, blockedByMe: value, canMessage: !value }))}
          />
        </div>
      )}

      {reportMsg && (
        <div className="chat-panel">
          <ReportForm
            endpoint={`/messages/${reportMsg.id}/report`}
            question="¿Qué pasa con este mensaje?"
            reasons={USER_REASONS}
            quote={reportMsg.body}
            onCancel={() => setReportMsg(null)}
            onDone={() => {
              setReportedIds((ids) => [...ids, reportMsg.id]);
              setReportMsg(null);
            }}
          />
        </div>
      )}

      <Link to={`/articulo/${conv.item.id}`} className="chat-item">
        {conv.item.cover && <img src={conv.item.cover} alt="" />}
        <div>
          <div className="chat-item-title">{conv.item.title}</div>
          <strong>{formatGs(conv.item.price)}</strong>
          {conv.item.status !== 'available' && (
            <span className={`badge badge-inline badge-${conv.item.status}`}>{labelOf(meta?.statuses, conv.item.status)}</span>
          )}
        </div>
      </Link>

      <div className="messages" ref={scroller}>
        {conv.messages.map((m) => (
          <div key={m.id} className={`bubble ${m.mine ? 'bubble-mine' : ''}`}>
            <p>{m.body}</p>
            <span className="bubble-time">
              {timeAgo(m.createdAt)}
              {m.mine && m.read && <CheckCheck size={14} aria-label="Leído" />}
              {!m.mine &&
                (reportedIds.includes(m.id) ? (
                  <em>· denunciado</em>
                ) : (
                  <button
                    type="button"
                    className="bubble-report"
                    onClick={() => {
                      setMenu(false);
                      setReportMsg(m);
                    }}
                    aria-label="Denunciar este mensaje"
                    title="Denunciar este mensaje"
                  >
                    <Flag size={12} />
                  </button>
                ))}
            </span>
          </div>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {conv.canMessage === false ? (
        <p className="chat-blocked muted small">
          {conv.blockedByMe
            ? 'Bloqueaste a este usuario. Para volver a escribirle, desbloquealo desde los tres puntitos de arriba.'
            : 'No podés enviarle mensajes a este usuario.'}
        </p>
      ) : (
        <form className="chat-form" onSubmit={send}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribí un mensaje…" maxLength={1000} aria-label="Mensaje" />
          <button className="btn btn-primary btn-icon" disabled={sending || !text.trim()} aria-label="Enviar">
            <SendHorizontal size={18} />
          </button>
        </form>
      )}
    </div>
  );
}
