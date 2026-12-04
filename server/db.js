// Base de datos SQLite vía libsql, en un archivo. En producción el servidor da
// DATABASE_URL=file:/data/app.db; en desarrollo se usa server/data/cheropero.db.
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';

const LOCAL_FILE = path.join(import.meta.dirname, 'data', 'cheropero.db').replace(/\\/g, '/');
export const DB_URL = process.env.DATABASE_URL || `file:${LOCAL_FILE}`;

// El cliente se crea la primera vez que se usa (sin await al importar el módulo), así
// un problema con el archivo devuelve un error claro en vez de tirar abajo el servidor.
let clientPromise = null;
export function getDb() {
  clientPromise ??= (async () => {
    if (DB_URL.startsWith('file:')) fs.mkdirSync(path.dirname(DB_URL.slice('file:'.length)), { recursive: true });
    return createClient({ url: DB_URL });
  })().catch((err) => {
    clientPromise = null;
    throw err;
  });
  return clientPromise;
}

// Atajos: get (una fila), all (varias), run (escritura). `conn` es una transacción, o la base si se omite.
const exec = async (sql, args, conn) => (conn ?? (await getDb())).execute({ sql, args });
export const get = async (sql, args = [], conn) => (await exec(sql, args, conn)).rows[0];
export const all = async (sql, args = [], conn) => (await exec(sql, args, conn)).rows;
export const run = async (sql, args = [], conn) => {
  const r = await exec(sql, args, conn);
  return { lastInsertRowid: Number(r.lastInsertRowid), changes: r.rowsAffected };
};

// Ejecuta fn(tx) dentro de una transacción; tx tiene get/all/run propios.
export async function transaction(fn) {
  const t = await (await getDb()).transaction('write');
  try {
    const tx = {
      get: (sql, args) => get(sql, args, t),
      all: (sql, args) => all(sql, args, t),
      run: (sql, args) => run(sql, args, t),
    };
    const result = await fn(tx);
    await t.commit();
    return result;
  } catch (err) {
    await t.rollback();
    throw err;
  }
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    city          TEXT NOT NULL,
    phone         TEXT NOT NULL DEFAULT '',
    google_sub    TEXT NOT NULL DEFAULT '',
    terms_accepted_at TEXT NOT NULL DEFAULT '',
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

  CREATE TABLE IF NOT EXISTS items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price       INTEGER NOT NULL,
    category    TEXT NOT NULL,
    condition   TEXT NOT NULL,
    size        TEXT NOT NULL DEFAULT '',
    brand       TEXT NOT NULL DEFAULT '',
    city        TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'available',
    swap        INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_items_created ON items(created_at);
  CREATE INDEX IF NOT EXISTS idx_items_user ON items(user_id);

  CREATE TABLE IF NOT EXISTS item_photos (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id   INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    filename  TEXT NOT NULL,
    public_id TEXT NOT NULL DEFAULT '',
    position  INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_photos_item ON item_photos(item_id);

  CREATE TABLE IF NOT EXISTS favorites (
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_id    INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, item_id)
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id    INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    buyer_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE (item_id, buyer_id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body            TEXT NOT NULL,
    created_at      TEXT NOT NULL,
    read_at         TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);

  CREATE TABLE IF NOT EXISTS reports (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id    INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason     TEXT NOT NULL,
    detail     TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  -- Quién bloqueó a quién: ninguno de los dos puede escribirle al otro
  CREATE TABLE IF NOT EXISTS blocks (
    blocker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (blocker_id, blocked_id)
  );
  CREATE INDEX IF NOT EXISTS idx_blocks_blocked ON blocks(blocked_id);

  -- Denuncias a un usuario o a un mensaje (se guarda una copia del texto denunciado)
  CREATE TABLE IF NOT EXISTS user_reports (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    reporter_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_id   INTEGER,
    message_body TEXT NOT NULL DEFAULT '',
    reason       TEXT NOT NULL,
    detail       TEXT NOT NULL DEFAULT '',
    created_at   TEXT NOT NULL
  );
`;

async function init() {
  const db = await getDb();
  await db.execute('PRAGMA journal_mode = WAL');
  await db.execute('PRAGMA busy_timeout = 5000');
  await db.executeMultiple(SCHEMA);

  // Migraciones para bases creadas antes de que existiera cada columna
  const columns = async (table) => (await all(`PRAGMA table_info(${table})`)).map((c) => c.name);
  if (!(await columns('items')).includes('swap')) await db.execute('ALTER TABLE items ADD COLUMN swap INTEGER NOT NULL DEFAULT 0');
  if (!(await columns('item_photos')).includes('public_id')) {
    await db.execute("ALTER TABLE item_photos ADD COLUMN public_id TEXT NOT NULL DEFAULT ''");
  }
  if (!(await columns('users')).includes('google_sub')) {
    await db.execute("ALTER TABLE users ADD COLUMN google_sub TEXT NOT NULL DEFAULT ''");
  }
  if (!(await columns('users')).includes('terms_accepted_at')) {
    await db.execute("ALTER TABLE users ADD COLUMN terms_accepted_at TEXT NOT NULL DEFAULT ''");
  }
}

// Crea las tablas una sola vez; si falla, el próximo pedido vuelve a intentar.
let readyPromise = null;
export function ready() {
  readyPromise ??= init().catch((err) => {
    readyPromise = null;
    throw err;
  });
  return readyPromise;
}
