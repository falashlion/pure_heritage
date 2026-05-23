// Production DB on Vercel Postgres (or any Neon-compatible Postgres reachable via POSTGRES_URL).
// KV-style: each top-level resource (food, events, promotions, …) is one JSONB row in `ph_kv`.
// Trade-off: simpler schema + zero migration cost; minor concurrent-write risk on the same
// resource (acceptable for a single-venue admin). Swap to per-row tables if traffic warrants.

const { sql } = require('@vercel/postgres');

const EMPTY = {
  food: [],
  food_categories: [],
  beverages: {},
  events: [],
  promotions: [],
  notifications: [],
  reservations: [],
  activity: [],
  settings: {},
};

const KEYS = Object.keys(EMPTY);

let schemaReady = null;
async function ensureSchema() {
  if (schemaReady) return schemaReady;
  schemaReady = (async () => {
    await sql`
      CREATE TABLE IF NOT EXISTS ph_kv (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
  })();
  return schemaReady;
}

async function read() {
  await ensureSchema();
  const { rows } = await sql`SELECT key, value FROM ph_kv`;
  const state = structuredClone(EMPTY);
  for (const r of rows) {
    if (KEYS.includes(r.key)) state[r.key] = r.value;
  }
  return state;
}

async function writeAll(state) {
  await ensureSchema();
  for (const key of KEYS) {
    if (state[key] === undefined) continue;
    const json = JSON.stringify(state[key]);
    await sql`
      INSERT INTO ph_kv (key, value, updated_at)
      VALUES (${key}, ${json}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE
        SET value = EXCLUDED.value, updated_at = NOW()
    `;
  }
}

async function mutate(fn) {
  await ensureSchema();
  const before = await read();
  const beforeSnap = JSON.stringify(before);
  const result = await fn(before);
  const afterSnap = JSON.stringify(before);
  if (beforeSnap !== afterSnap) {
    await writeAll(before);
  }
  return result;
}

async function isEmpty() {
  await ensureSchema();
  const { rows } = await sql`SELECT COUNT(*)::int AS n FROM ph_kv WHERE key IN ('food', 'events')`;
  const seeded = rows[0]?.n > 0;
  return !seeded;
}

module.exports = { read, mutate, writeAll, isEmpty, EMPTY, kind: 'postgres' };
