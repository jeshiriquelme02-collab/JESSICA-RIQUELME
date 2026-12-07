import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, Lightbulb, Repeat, Star, X } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { formatNumber } from '../format.js';
import { compressImage } from '../images.js';
import { clearFeeds } from '../feedCache.js';
import Chips from '../components/Chips.jsx';
import BrandField from '../components/BrandField.jsx';
import SizeField from '../components/SizeField.jsx';

// Precios de atajo (guaraníes) para no tener que tipear
const QUICK_PRICES = [30000, 50000, 80000, 100000, 150000, 200000, 300000, 500000];
const QUICK_PRICES_BY_CATEGORY = { vehiculos: [20000000, 40000000, 60000000, 80000000, 100000000, 150000000, 200000000, 300000000] };

const composeTitle = (kind, brand, size, category) =>
  [kind, brand.trim(), size && (category === 'vehiculos' ? size : `talle ${size.replace(/^(Pantalón|Calzado) /, '')}`)].filter(Boolean).join(' ').slice(0, 80);

// Categorías de ropa y calzado: se muestra el consejo para sacar buenas fotos
const WEAR_CATEGORIES = new Set(['mujer', 'hombre', 'ninos', 'calzados', 'accesorios']);

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
// Las fotos se achican antes de subir, así que se aceptan originales grandes del celular
const RAW_MAX_MB = 25;

export default function Sell() {
  const { user, meta } = useAuth();
  const navigate = useNavigate();
  const { id: editId } = useParams(); // con id: se está editando una publicación
  const fileInput = useRef(null);
  const [photos, setPhotos] = useState([]); // { file, url } nuevas, o { id, url } ya guardadas
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    condition: '',
    size: '',
    brand: '',
    city: user.city,
    swap: false,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(Boolean(editId));
  const [kind, setKind] = useState(''); // qué es el artículo (Vestido, Zapatillas…)
  const [titleAuto, setTitleAuto] = useState(!editId); // el título se arma solo hasta que lo escriben a mano

  // Al editar: cargar la publicación y rellenar el formulario
  useEffect(() => {
    if (!editId) return;
    api(`/items/${editId}`)
      .then((item) => {
        if (!item.isOwner) return navigate(`/articulo/${editId}`, { replace: true });
        setForm({
          title: item.title,
          description: item.description ?? '',
          price: String(item.price),
          category: item.category,
          condition: item.condition,
          size: item.size ?? '',
          brand: item.brand ?? '',
          city: item.city,
          swap: item.swap,
        });
        setPhotos(item.photos.map((url, i) => ({ id: item.photoIds[i], url })));
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [editId]);

  const maxPhotos = meta?.maxPhotos ?? 5;

  // Liberar las vistas previas al salir de la página
  const photosRef = useRef(photos);
  photosRef.current = photos;
  useEffect(() => () => photosRef.current.forEach((p) => p.file && URL.revokeObjectURL(p.url)), []);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  // Cambia campos y, si el título se arma solo, lo vuelve a armar
  const update = (patch, nextKind = kind) => {
    const next = { ...form, ...patch };
    if (titleAuto && nextKind) next.title = composeTitle(nextKind, next.brand, next.size, next.category);
    setForm(next);
  };
  const setCategory = (category) => {
    if (category === form.category) return;
    setKind('');
    setForm({ ...form, category, size: '', brand: '', title: titleAuto ? '' : form.title });
  };
  const pickKind = (value) => {
    const k = value === kind ? '' : value;
    setKind(k);
    if (k) {
      setTitleAuto(true);
      setForm({ ...form, title: composeTitle(k, form.brand, form.size, form.category) });
    }
  };
  const addPhrase = (phrase) => {
    if (form.description.includes(phrase)) return;
    const sep = form.description && !/\s$/.test(form.description) ? ' ' : '';
    setForm({ ...form, description: (form.description + sep + phrase).slice(0, 2000) });
  };

  const addPhotos = (fileList) => {
    setError('');
    const incoming = [...fileList];
    const valid = incoming.filter((f) => ACCEPTED.includes(f.type) && f.size <= RAW_MAX_MB * 1024 * 1024);
    if (valid.length < incoming.length) setError(`Algunas fotos no se agregaron: solo JPG, PNG o WEBP de hasta ${RAW_MAX_MB} MB.`);
    const room = maxPhotos - photos.length;
    if (valid.length > room) setError(`Podés subir hasta ${maxPhotos} fotos.`);
    setPhotos([...photos, ...valid.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  const removePhoto = (i) => {
    if (photos[i].file) URL.revokeObjectURL(photos[i].url);
    setPhotos(photos.filter((_, j) => j !== i));
  };

  const makeCover = (i) => {
    const next = [...photos];
    const [p] = next.splice(i, 1);
    setPhotos([p, ...next]);
  };

  const onPrice = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setForm({ ...form, price: digits });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (photos.length === 0) return setError('Agregá al menos una foto.');
    if (!form.category) return setError('Elegí qué vendés: Mujer, Hombre, Calzados…');
    if (!form.condition) return setError('Elegí en qué estado está.');
    if (form.title.trim().length < 3) return setError('Falta el título: elegí qué es o escribilo.');
    if (!form.price) return setError('Poné el precio.');
    setSaving(true);
    try {
      const data = new FormData();
      for (const p of photos) if (p.file) data.append('photos', await compressImage(p.file));
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (editId) {
        data.append('order', JSON.stringify(photos.map((p) => (p.file ? 'new' : p.id))));
        await api(`/items/${editId}`, { method: 'PUT', form: data });
        clearFeeds();
        navigate(`/articulo/${editId}`);
      } else {
        const d = await api('/items', { method: 'POST', form: data });
        clearFeeds();
        navigate(`/articulo/${d.id}`);
      }
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  if (loading) return <div className="loading">Cargando…</div>;

  return (
    <div className="narrow">
      <h1 className="page-title">{editId ? 'Editar publicación' : 'Publicá tu artículo'}</h1>
      <p className="muted">{editId ? 'Cambiá lo que quieras: fotos, precio, descripción…' : 'Unas fotos, un precio y listo. Sin comisión: lo que pidas es tuyo.'}</p>

      <form className="form" onSubmit={submit}>
        <section className="form-section">
          <h3>Fotos <span className="muted small">({photos.length}/{maxPhotos})</span></h3>
          <div
            className="photo-grid"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addPhotos(e.dataTransfer.files);
            }}
          >
            {photos.map((p, i) => (
              <div key={p.url} className="photo">
                <img src={p.url} alt={`Foto ${i + 1}`} />
                {i === 0 ? (
                  <span className="photo-cover"><Star size={12} fill="currentColor" /> Portada</span>
                ) : (
                  <button type="button" className="photo-btn photo-make-cover" onClick={() => makeCover(i)}>Usar de portada</button>
                )}
                <button type="button" className="photo-btn photo-remove" onClick={() => removePhoto(i)} aria-label="Quitar foto"><X size={14} strokeWidth={2.5} /></button>
              </div>
            ))}
            {photos.length < maxPhotos && (
              <button type="button" className="photo-add" onClick={() => fileInput.current.click()}>
                <span className="photo-add-icon"><ImagePlus size={24} /></span>
                <span>Agregar fotos</span>
                <small>o arrastralas acá</small>
              </button>
            )}
          </div>
          {form.category === 'vehiculos' && (
            <div className="photo-tip">
              <Lightbulb size={18} />
              <div>
                <strong>Fotos que generan confianza</strong>
                <ul>
                  <li>Frente, costado y atrás, con el vehículo limpio y a la luz del día.</li>
                  <li>Adentro: tablero (que se vea el kilometraje), asientos y baúl.</li>
                  <li>Mostrá cualquier detalle o rayón: genera confianza y evita pérdidas de tiempo.</li>
                </ul>
              </div>
            </div>
          )}
          {(!form.category || WEAR_CATEGORIES.has(form.category)) && (
            <div className="photo-tip">
              <Lightbulb size={18} />
              <div>
                <strong>Para que se venda más rápido</strong>
                <ul>
                  <li>Ponelo sobre una superficie lisa y clara: sábana blanca, pared o piso limpio.</li>
                  <li>Luz de día, sin sombras fuertes y sin otras cosas alrededor.</li>
                  <li>Una foto de frente, una de la etiqueta o marca y una de algún detalle.</li>
                </ul>
              </div>
            </div>
          )}
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED.join(',')}
            multiple
            hidden
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = '';
            }}
          />
        </section>

        <section className="form-section">
          <h3>¿Qué vendés?</h3>
          <Chips
            label="Categoría"
            options={(meta?.categories ?? []).map((c) => ({ value: c.id, label: c.label, icon: c.icon }))}
            value={form.category}
            onChange={setCategory}
          />
          {meta?.itemTypes?.[form.category] && (
            <div className="field">
              <span>¿Qué es? <em className="muted">(toca uno y el título se arma solo)</em></span>
              <Chips label="Tipo de artículo" options={meta.itemTypes[form.category]} value={kind} onChange={pickKind} />
            </div>
          )}
        </section>

        {form.category && (
          <section className="form-section">
            <div className="field">
              <span>Estado</span>
              <Chips label="Estado" options={(meta?.conditionsByCategory?.[form.category] ?? meta?.conditions ?? []).map((c) => ({ value: c.id, label: c.label }))} value={form.condition} onChange={(condition) => setForm({ ...form, condition })} />
            </div>
            <BrandField meta={meta} category={form.category} value={form.brand} onChange={(brand) => update({ brand })} />
            <SizeField meta={meta} category={form.category} value={form.size} onChange={(size) => update({ size })} />
          </section>
        )}

        <section className="form-section">
          <label className="field">
            <span>Título</span>
            <input
              value={form.title}
              onChange={(e) => {
                setTitleAuto(false);
                setForm({ ...form, title: e.target.value });
              }}
              placeholder="Ej.: Zapatillas Nike talle 42"
              minLength={3}
              maxLength={80}
            />
            {titleAuto && form.title && <small className="muted">Se armó solo con lo que elegiste. Podés cambiarlo si querés.</small>}
          </label>
          <div className="field">
            <label htmlFor="desc">Descripción <em className="muted">(opcional)</em></label>
            <div className="chips">
              {(meta?.descriptionPhrasesByCategory?.[form.category] ?? meta?.descriptionPhrases ?? []).map((p) => (
                <button key={p} type="button" className={`chip chip-add ${form.description.includes(p) ? 'is-active' : ''}`} onClick={() => addPhrase(p)}>
                  + {p.replace(/\.$/, '')}
                </button>
              ))}
            </div>
            <textarea id="desc" value={form.description} onChange={set('description')} rows={4} maxLength={2000} placeholder={form.category === 'vehiculos' ? 'Escribí el kilometraje, el motor, el combustible y lo que quieras contar. Tocá las frases de arriba para sumarlas.' : 'Tocá las frases de arriba o escribí lo que quieras: el estado, las medidas, cómo lo entregás.'} />
          </div>
        </section>

        <section className="form-section">
          <div className="field">
            <span>Precio</span>
            <Chips
              label="Precios rápidos"
              options={(QUICK_PRICES_BY_CATEGORY[form.category] ?? QUICK_PRICES).map((p) => ({ value: String(p), label: formatNumber(p) }))}
              value={form.price}
              onChange={(price) => setForm({ ...form, price })}
            />
            <div className="input-prefix">
              <span>Gs.</span>
              <input inputMode="numeric" value={form.price ? formatNumber(Number(form.price)) : ''} onChange={onPrice} placeholder="Otro monto, ej.: 120.000" aria-label="Precio" />
            </div>
            <small className="muted">Mirá cuánto piden por cosas parecidas y poné un poco menos: se vende más rápido.</small>
          </div>
          <label className="field">
            <span>Ciudad</span>
            <select value={form.city} onChange={set('city')} required>
              <option value="" disabled>Elegí tu ciudad</option>
              {meta?.cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={form.swap} onChange={(e) => setForm({ ...form, swap: e.target.checked })} />
            <span className="check-icon"><Repeat size={18} /></span>
            <span>
              <strong>Acepto cambio</strong>
              <small className="muted">Además de venderlo, escucho propuestas de trueque por otro artículo.</small>
            </span>
          </label>
        </section>

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-lg btn-block" disabled={saving}>
          {saving ? (editId ? 'Guardando…' : 'Publicando…') : editId ? 'Guardar cambios' : 'Publicar gratis'}
        </button>
      </form>
    </div>
  );
}
