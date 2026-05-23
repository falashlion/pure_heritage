// Storage facade — picks a backend based on env.
// - POSTGRES_URL set → Vercel Postgres (production, persistent writes)
// - otherwise        → JSON file on disk (local dev, no setup)

const crypto = require('crypto');

const backend = (process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING)
  ? require('./db-postgres')
  : require('./db-json');

function newId(prefix = '') {
  return prefix + crypto.randomBytes(8).toString('base64url');
}

function now() {
  return new Date().toISOString();
}

function logActivity(data, kind, text) {
  data.activity = data.activity || [];
  data.activity.unshift({ id: newId('a'), kind, text, at: now() });
  if (data.activity.length > 200) data.activity = data.activity.slice(0, 200);
}

module.exports = {
  read:      backend.read,
  mutate:    backend.mutate,
  writeAll:  backend.writeAll,
  isEmpty:   backend.isEmpty,
  EMPTY:     backend.EMPTY,
  kind:      backend.kind,
  DB_PATH:   backend.DB_PATH,
  newId,
  now,
  logActivity,
};
