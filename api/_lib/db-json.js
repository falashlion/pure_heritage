// Local-dev DB: writes data/db.json atomically, serializes writes via Promise chain.
// Used when POSTGRES_URL is not set.

const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.resolve(__dirname, '..', '..', 'data', 'db.json');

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

let writeChain = Promise.resolve();

function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function readSync() {
  ensureDir();
  if (!fs.existsSync(DB_PATH)) return structuredClone(EMPTY);
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    if (!raw.trim()) return structuredClone(EMPTY);
    return { ...structuredClone(EMPTY), ...JSON.parse(raw) };
  } catch (e) {
    console.error('[db-json] read failed:', e.message);
    return structuredClone(EMPTY);
  }
}

function writeAtomic(data) {
  ensureDir();
  const tmp = DB_PATH + '.tmp.' + process.pid + '.' + Date.now();
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

async function read() {
  return readSync();
}

async function mutate(fn) {
  writeChain = writeChain
    .catch(() => {})
    .then(async () => {
      const data = readSync();
      const result = await fn(data);
      writeAtomic(data);
      return result;
    });
  return writeChain;
}

async function writeAll(state) {
  writeAtomic({ ...readSync(), ...state });
}

async function isEmpty() {
  const d = readSync();
  return !d.food?.length && !d.events?.length;
}

module.exports = { read, mutate, writeAll, isEmpty, EMPTY, DB_PATH, kind: 'json' };
