// Prueba automática del servidor. Uso: npm run probar
//
// Arranca una copia del servidor en una carpeta temporal (base de datos y fotos nuevas, con
// los datos de ejemplo), recorre lo principal como lo haría una persona (entrar, publicar con
// foto, escribir un mensaje, marcar favorito, borrar) y comprueba las reglas de seguridad
// básicas. No toca la base de datos real ni el sitio en línea. `npm run publicar` la corre
// antes de enviar nada: si algo falla, no se publica.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'pasalo-prueba-'));

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

const PORT = await freePort();
const BASE = `http://localhost:${PORT}`;
const env = {
  ...process.env,
  NODE_ENV: 'development',
  PORT: String(PORT),
  PUBLIC_URL: BASE,
  DATABASE_URL: `file:${path.join(TMP, 'app.db').replaceAll('\\', '/')}`,
  PHOTOS_DIR: path.join(TMP, 'photos'),
};

let server;
let serverLog = '';
let passed = 0;

function cleanup() {
  try {
    server?.kill();
  } catch {
    /* ya terminó */
  }
  // En Windows el archivo de la base puede seguir abierto un instante
  for (let i = 0; i < 5; i++) {
    try {
      fs.rmSync(TMP, { recursive: true, force: true });
      return;
    } catch {
      spawnSync(process.execPath, ['-e', 'setTimeout(()=>{}, 300)']);
    }
  }
}

function check(name, condition, detail = '') {
  if (!condition) throw new Error(`${name}${detail ? ` (${detail})` : ''}`);
  passed++;
  console.log(`  ✓ ${name}`);
}

// Un "navegador" mínimo: guarda la cookie de sesión y manda el Origin del propio sitio.
function client() {
  let cookie = '';
  return async (method, url, { json, form, origin = BASE } = {}) => {
    const headers = {};
    if (origin) headers.Origin = origin;
    if (cookie) headers.Cookie = cookie;
    if (json) headers['Content-Type'] = 'application/json';
    const res = await fetch(BASE + url, { method, headers, body: json ? JSON.stringify(json) : form, redirect: 'manual' });
    const set = res.headers.getSetCookie?.()[0];
    if (set) cookie = set.split(';')[0];
    const type = res.headers.get('content-type') || '';
    const body = type.includes('json') ? await res.json() : await res.text();
    return { status: res.status, body, type };
  };
}

async function main() {
  // --- datos de ejemplo y arranque
  const seed = spawnSync(process.execPath, ['server/seed.js'], { cwd: ROOT, env, encoding: 'utf8' });
  if (seed.status !== 0) throw new Error(`No se pudieron cargar los datos de ejemplo: ${seed.stderr || seed.stdout}`);
  const password = fs.readFileSync(path.join(ROOT, 'server/seed.js'), 'utf8').match(/const PASSWORD = '([^']+)'/)?.[1];
  if (!password) throw new Error('No encontré la contraseña de las cuentas de ejemplo en server/seed.js');

  server = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env });
  server.stdout.on('data', (d) => (serverLog += d));
  server.stderr.on('data', (d) => (serverLog += d));

  let up = false;
  for (let i = 0; i < 80 && !up; i++) {
    await new Promise((r) => setTimeout(r, 250));
    up = await fetch(`${BASE}/api/health`).then((r) => r.ok, () => false);
  }
  check('El servidor arranca y responde', up);

  const visitor = client();
  const lorena = client();
  const fatima = client();

  // --- lectura sin cuenta
  const meta = await visitor('GET', '/api/meta');
  check('Categorías y ciudades disponibles', meta.status === 200 && meta.body.cities?.length > 0 && meta.body.categories?.length > 0);
  const list = await visitor('GET', '/api/items?page=1');
  check('La lista de publicaciones carga', list.status === 200 && list.body.items.length === 10, `${list.body.items?.length} artículos`);
  const first = await visitor('GET', `/api/items/${list.body.items[0].id}`);
  check('Una publicación se abre', first.status === 200 && first.body.photos?.length > 0);
  const search = await visitor('GET', `/api/items?q=${encodeURIComponent('zapatillas')}`);
  check('La búsqueda encuentra resultados', search.status === 200 && search.body.items.length >= 1);

  // --- seguridad
  const anon = await visitor('POST', '/api/items/1/favorite');
  check('Sin cuenta no se puede modificar nada', anon.status === 401);
  const csp = (await fetch(`${BASE}/`)).headers.get('content-security-policy') ?? '';
  check('La vista previa de la foto elegida no la bloquea la política de seguridad (img-src con blob:)', /img-src[^;]*blob:/.test(csp), csp.match(/img-src[^;]*/)?.[0]);
  const badLogin = await visitor('POST', '/api/auth/login', { json: { email: 'lorena@demo.test', password: 'incorrecta' } });
  check('Una contraseña incorrecta no entra', badLogin.status === 401);
  const foreign = await visitor('POST', '/api/auth/login', { json: { email: 'lorena@demo.test', password }, origin: 'https://otro-sitio.example' });
  check('Se rechazan peticiones enviadas desde otro sitio', foreign.status === 403, `respondió ${foreign.status}`);

  // --- entrar
  const inL = await lorena('POST', '/api/auth/login', { json: { email: 'lorena@demo.test', password } });
  const inF = await fatima('POST', '/api/auth/login', { json: { email: 'fatima@demo.test', password } });
  check('Se puede iniciar sesión', inL.status === 200 && inF.status === 200);
  const me = await lorena('GET', '/api/auth/me');
  check('La sesión se mantiene', me.status === 200 && JSON.stringify(me.body).includes('Lorena'));
  check('La respuesta no incluye la contraseña', !/password|hash|salt/i.test(JSON.stringify(me.body)));

  // --- publicar con una foto
  const photo = await sharp({ create: { width: 2400, height: 1800, channels: 3, background: { r: 200, g: 60, b: 80 } } })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'dato-privado-de-prueba' } })
    .toBuffer();
  const itemForm = (file, type = 'image/jpeg') => {
    const f = new FormData();
    f.append('photos', new Blob([file], { type }), 'foto.jpg');
    f.append('title', 'Bicicleta de prueba');
    f.append('description', 'Publicación creada por la prueba automática.');
    f.append('price', '350000');
    f.append('category', meta.body.categories[0].id ?? meta.body.categories[0].value ?? meta.body.categories[0]);
    f.append('condition', (meta.body.conditions?.[0]?.id ?? meta.body.conditions?.[0]?.value ?? meta.body.conditions?.[0]) || 'bueno');
    f.append('city', meta.body.cities[0].id ?? meta.body.cities[0].value ?? meta.body.cities[0]);
    return f;
  };
  const fake = await lorena('POST', '/api/items', { form: itemForm(Buffer.from('esto no es una foto')) });
  check('Un archivo que no es una foto se rechaza', fake.status === 400, `respondió ${fake.status}`);
  const created = await lorena('POST', '/api/items', { form: itemForm(photo) });
  check('Se puede publicar con una foto', created.status === 201 && created.body.id > 0, JSON.stringify(created.body));
  const id = created.body.id;

  const detail = await visitor('GET', `/api/items/${id}`);
  const fullUrl = detail.body.photos[0];
  const full = await fetch(fullUrl);
  const fullBuf = Buffer.from(await full.arrayBuffer());
  const fullMeta = await sharp(fullBuf).metadata();
  check('La foto se guarda en WebP y achicada', fullMeta.format === 'webp' && Math.max(fullMeta.width, fullMeta.height) <= 1600);
  check('La foto guardada no lleva datos ocultos (EXIF)', !fullMeta.exif && !fullBuf.includes('dato-privado-de-prueba'));

  const listed = (await visitor('GET', '/api/items?page=1')).body.items.find((i) => i.id === id);
  check('La lista usa la miniatura de la foto', listed?.cover?.endsWith('.t.webp'), listed?.cover);
  const thumb = await fetch(listed.cover);
  const thumbMeta = await sharp(Buffer.from(await thumb.arrayBuffer())).metadata();
  check('La miniatura es chica', thumb.status === 200 && Math.max(thumbMeta.width, thumbMeta.height) <= 640);

  // --- permisos
  const notOwner = await fatima('DELETE', `/api/items/${id}`);
  check('Otra persona no puede borrar tu publicación', notOwner.status === 403 || notOwner.status === 404, `respondió ${notOwner.status}`);
  const notOwnerEdit = await fatima('PATCH', `/api/items/${id}`, { json: { status: 'sold' } });
  check('Otra persona no puede modificar tu publicación', notOwnerEdit.status === 403 || notOwnerEdit.status === 404, `respondió ${notOwnerEdit.status}`);

  // --- editar la publicación (datos y fotos)
  const editForm = (order, files, title = 'Bicicleta editada') => {
    const f = itemForm(files[0] ?? photo);
    f.delete('photos');
    for (const file of files) f.append('photos', new Blob([file], { type: 'image/jpeg' }), 'foto.jpg');
    f.set('title', title);
    f.set('price', '300000');
    f.set('brand', 'Nike');
    f.set('size', 'Calzado 40');
    f.append('order', JSON.stringify(order));
    return f;
  };
  const photoId = (await visitor('GET', `/api/items/${id}`)).body.photoIds[0];
  const notOwnerPut = await fatima('PUT', `/api/items/${id}`, { form: editForm([photoId], []) });
  check('Otra persona no puede editar tu publicación', notOwnerPut.status === 403 || notOwnerPut.status === 404, `respondió ${notOwnerPut.status}`);
  const badOrder = await lorena('PUT', `/api/items/${id}`, { form: editForm([999999], []) });
  check('Editar con fotos que no son de la publicación se rechaza', badOrder.status === 400, `respondió ${badOrder.status}`);
  const noPhotos = await lorena('PUT', `/api/items/${id}`, { form: editForm([], []) });
  check('No se puede dejar una publicación sin fotos', noPhotos.status === 400, `respondió ${noPhotos.status}`);
  const edited = await lorena('PUT', `/api/items/${id}`, { form: editForm(['new', photoId], [photo]) });
  const afterEdit = (await visitor('GET', `/api/items/${id}`)).body;
  check(
    'El dueño puede editar datos y agregar una foto (la nueva queda de portada)',
    edited.status === 200 && afterEdit.title === 'Bicicleta editada' && afterEdit.price === 300000 && afterEdit.brand === 'Nike' && afterEdit.size === 'Calzado 40' && afterEdit.photos.length === 2 && afterEdit.photoIds[1] === photoId,
    `respondió ${edited.status}: ${JSON.stringify(edited.body)}`
  );
  const removed = await lorena('PUT', `/api/items/${id}`, { form: editForm([photoId], [], 'Bicicleta de prueba') });
  const afterRemove = (await visitor('GET', `/api/items/${id}`)).body;
  check('El dueño puede quitar una foto', removed.status === 200 && afterRemove.photos.length === 1 && afterRemove.photoIds[0] === photoId, `respondió ${removed.status}`);
  check('Al quitar una foto se borra su archivo', fs.readdirSync(env.PHOTOS_DIR).filter((f) => f.endsWith('.webp') && !f.endsWith('.t.webp')).length === 1);
  check('Existe la categoría Vehículos con año, marcas y estados propios', meta.body.categories.some((c) => c.id === 'vehiculos') && meta.body.sizeGroupsByCategory?.vehiculos?.length > 0 && meta.body.topBrands?.vehiculos?.includes('Toyota') && meta.body.conditionsByCategory?.vehiculos?.length > 0);
  check('La lista de talles y marcas viene en /api/meta', meta.body.brands?.includes('Shein') && meta.body.sizeGroups?.length > 0 && meta.body.sizeGroupsByCategory?.mujer?.length > 0);

  // --- favoritos
  const fav = await fatima('POST', `/api/items/${id}/favorite`);
  const favs = await fatima('GET', '/api/favorites');
  check('Se puede marcar un favorito', fav.body.isFavorite === true && favs.body.items.some((i) => i.id === id));

  // --- mensajes
  const selfChat = await lorena('POST', `/api/items/${id}/conversations`, { json: { body: 'hola' } });
  check('No te podés escribir a vos mismo', selfChat.status === 400);
  const conv = await fatima('POST', `/api/items/${id}/conversations`, { json: { body: 'Hola, ¿sigue disponible?' } });
  check('Se puede escribir a quien vende', conv.status === 201 && conv.body.id > 0);
  const unread = await lorena('GET', '/api/me/unread');
  check('Quien vende ve el mensaje sin leer', unread.body.count === 1, `contador ${unread.body.count}`);
  const reply = await lorena('POST', `/api/conversations/${conv.body.id}/messages`, { json: { body: 'Sí, está disponible.' } });
  const thread = await fatima('GET', `/api/conversations/${conv.body.id}`);
  check('La conversación guarda los dos mensajes', reply.status === 201 && thread.body.messages?.length === 2);
  const diego = client();
  await diego('POST', '/api/auth/login', { json: { email: 'diego@demo.test', password } });
  const spy = await diego('GET', `/api/conversations/${conv.body.id}`);
  check('Una tercera persona no puede leer la conversación', spy.status === 403 || spy.status === 404, `respondió ${spy.status}`);

  // --- denunciar un mensaje o a un usuario
  const received = thread.body.messages.find((m) => !m.mine);
  const own = thread.body.messages.find((m) => m.mine);
  const lorenaId = thread.body.other.id;
  const repMsg = await fatima('POST', `/api/messages/${received.id}/report`, { json: { reason: 'acoso', detail: 'Prueba automática' } });
  const repMsgAgain = await fatima('POST', `/api/messages/${received.id}/report`, { json: { reason: 'acoso' } });
  check('Se puede denunciar un mensaje recibido', repMsg.status === 201 && repMsgAgain.status === 200 && repMsgAgain.body.already === true, `respondió ${repMsg.status} y ${repMsgAgain.status}`);
  const repOwn = await fatima('POST', `/api/messages/${own.id}/report`, { json: { reason: 'spam' } });
  const repSpy = await diego('POST', `/api/messages/${received.id}/report`, { json: { reason: 'spam' } });
  check('Solo se denuncian mensajes recibidos en una conversación propia', repOwn.status === 400 && repSpy.status === 404, `respondió ${repOwn.status} y ${repSpy.status}`);
  const repUser = await fatima('POST', `/api/users/${lorenaId}/report`, { json: { reason: 'estafa' } });
  const repSelf = await lorena('POST', `/api/users/${lorenaId}/report`, { json: { reason: 'estafa' } });
  const repAnon = await visitor('POST', `/api/users/${lorenaId}/report`, { json: { reason: 'estafa' } });
  check('Se puede denunciar a otro usuario (no a uno mismo, ni sin cuenta)', repUser.status === 201 && repSelf.status === 400 && repAnon.status === 401, `respondió ${repUser.status}, ${repSelf.status} y ${repAnon.status}`);

  // --- bloquear a un usuario
  const fatimaId = (await lorena('GET', `/api/conversations/${conv.body.id}`)).body.other.id;
  const fatimaItem = (await visitor('GET', `/api/items?user=${fatimaId}`)).body.items[0];
  await fatima('POST', `/api/conversations/${conv.body.id}/messages`, { json: { body: 'Mensaje antes del bloqueo' } });
  const block = await lorena('POST', `/api/users/${fatimaId}/block`);
  const blockSelf = await lorena('POST', `/api/users/${lorenaId}/block`);
  check('Se puede bloquear a otro usuario (no a uno mismo)', block.status === 201 && blockSelf.status === 400, `respondió ${block.status} y ${blockSelf.status}`);
  const fromBlocked = await fatima('POST', `/api/conversations/${conv.body.id}/messages`, { json: { body: '¿Hola?' } });
  const toBlocked = await lorena('POST', `/api/conversations/${conv.body.id}/messages`, { json: { body: 'Hola' } });
  const newChat = await lorena('POST', `/api/items/${fatimaItem.id}/conversations`, { json: { body: 'Hola' } });
  check('Con un bloqueo ninguno de los dos puede escribirle al otro', fromBlocked.status === 403 && toBlocked.status === 403 && newChat.status === 403, `respondió ${fromBlocked.status}, ${toBlocked.status} y ${newChat.status}`);
  const inbox = await lorena('GET', '/api/conversations');
  const unreadBlocked = await lorena('GET', '/api/me/unread');
  const feed = await lorena('GET', `/api/items?q=${encodeURIComponent(fatimaItem.title)}`);
  check(
    'Quien bloquea deja de ver los mensajes y las publicaciones de esa persona',
    !inbox.body.conversations.some((c) => c.id === conv.body.id) && unreadBlocked.body.count === 0 && !feed.body.items.some((i) => i.id === fatimaItem.id),
    `sin leer ${unreadBlocked.body.count}`
  );
  const seenL = await lorena('GET', `/api/conversations/${conv.body.id}`);
  const seenF = await fatima('GET', `/api/conversations/${conv.body.id}`);
  const blocks = await lorena('GET', '/api/me/blocks');
  const profile = await lorena('GET', `/api/users/${fatimaId}`);
  check(
    'El bloqueo se muestra a quien bloqueó y se puede consultar la lista',
    seenL.body.blockedByMe === true && seenL.body.canMessage === false && seenF.body.blockedByMe === false && seenF.body.canMessage === false &&
      blocks.body.users.some((u) => u.id === fatimaId) && profile.body.user.blockedByMe === true
  );
  const unblock = await lorena('DELETE', `/api/users/${fatimaId}/block`);
  const afterUnblock = await fatima('POST', `/api/conversations/${conv.body.id}/messages`, { json: { body: 'Gracias por desbloquearme' } });
  check('Al desbloquear se pueden volver a escribir', unblock.status === 200 && afterUnblock.status === 201, `respondió ${unblock.status} y ${afterUnblock.status}`);

  // --- registro: hay que aceptar los términos
  const nueva = client();
  const account = { name: 'Cuenta De Prueba', email: 'nueva@demo.test', password: `${password}-nueva`, city: meta.body.cities[0], phone: '' };
  const noTerms = await nueva('POST', '/api/auth/register', { json: account });
  const withTerms = await nueva('POST', '/api/auth/register', { json: { ...account, acceptTerms: true } });
  check('No se crea una cuenta sin aceptar los términos', noTerms.status === 400 && withTerms.status === 201, `respondió ${noTerms.status} y ${withTerms.status}`);
  const bye = await nueva('DELETE', '/api/me');
  check('Una cuenta nueva se puede borrar', bye.status < 300, `respondió ${bye.status}`);

  // --- vista previa al compartir (solo si la interfaz está compilada)
  if (fs.existsSync(path.join(ROOT, 'dist', 'index.html'))) {
    const home = await visitor('GET', '/');
    check('La página principal lleva vista previa para compartir', home.status === 200 && home.body.includes('og:image') && home.body.includes('/icons/compartir.jpg'));
    const share = await visitor('GET', `/articulo/${id}`);
    check('Cada publicación lleva su propia vista previa', share.body.includes('Bicicleta de prueba') && (share.body.match(/og:title/g) || []).length === 1);
  }

  // --- borrar
  const del = await lorena('DELETE', `/api/items/${id}`);
  const gone = await visitor('GET', `/api/items/${id}`);
  check('Se puede borrar la publicación', del.status === 204 && gone.status === 404);
  const left = fs.readdirSync(env.PHOTOS_DIR).filter((f) => f.endsWith('.webp'));
  check('Al borrar se eliminan la foto y su miniatura', left.length === 0, `quedaron ${left.length} archivos`);

  // --- salir
  const out = await lorena('POST', '/api/auth/logout');
  const after = await lorena('GET', '/api/me/unread');
  check('Cerrar sesión invalida la sesión', out.status < 300 && after.status === 401);
}

console.log('▶ Probando el servidor en una copia temporal');
try {
  await main();
  console.log(`✓ ${passed} comprobaciones correctas`);
  cleanup();
} catch (err) {
  console.error(`\n✗ Falló: ${err.message}`);
  if (serverLog.trim()) console.error(`--- salida del servidor ---\n${serverLog.trim().split('\n').slice(-15).join('\n')}`);
  cleanup();
  process.exit(1);
}
