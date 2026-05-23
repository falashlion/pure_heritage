const { URL } = require('url');
const { read, mutate, newId, logActivity } = require('./_lib/db');
const { readJsonBody, requireAdmin, method, applyDefaults, clientKey } = require('./_lib/guard');

const recent = new Map();
const RESV_WINDOW_MS = 60 * 1000;
const RESV_MAX = 5;

function rateLimited(key) {
  const now = Date.now();
  const rec = recent.get(key) || { count: 0, firstAt: now };
  if (now - rec.firstAt > RESV_WINDOW_MS) {
    recent.set(key, { count: 1, firstAt: now });
    return false;
  }
  rec.count++;
  recent.set(key, rec);
  return rec.count > RESV_MAX;
}

const isValidDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const isValidTime = (s) => /^\d{2}:\d{2}$/.test(s || '');

module.exports = async function handler(req, res) {
  applyDefaults(res);
  const m = method(req);
  const url = new URL(req.url, `http://${req.headers.host}`);
  const id = url.searchParams.get('id');

  if (m === 'POST') {
    if (rateLimited(clientKey(req))) return res.status(429).json({ ok: false, error: 'Too many requests. Please try again in a minute.' });
    const body = await readJsonBody(req);
    const name = String(body.name || '').trim();
    const date = String(body.date || '').trim();
    const time = String(body.time || '').trim();
    const party = Number(body.party);

    if (!name) return res.status(400).json({ ok: false, error: 'Please provide your name.' });
    if (!isValidDate(date)) return res.status(400).json({ ok: false, error: 'Please choose a valid date.' });
    if (!isValidTime(time)) return res.status(400).json({ ok: false, error: 'Please choose a valid time.' });
    if (!party || party < 1 || party > 30) return res.status(400).json({ ok: false, error: 'Party size must be between 1 and 30.' });

    const next = {
      id: newId('r'),
      name,
      email: String(body.email || '').trim() || null,
      phone: String(body.phone || '').trim() || null,
      party,
      date,
      time,
      notes: String(body.notes || '').trim() || null,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    await mutate((db) => {
      db.reservations = db.reservations || [];
      db.reservations.unshift(next);
      logActivity(db, 'reservation', `**New reservation** — party of ${next.party} for ${next.date} ${next.time}`);
    });
    return res.status(201).json({ ok: true, reservation: { id: next.id, status: next.status, createdAt: next.createdAt } });
  }

  // Admin-only: list / update / delete
  if (!requireAdmin(req, res)) return;

  if (m === 'GET') {
    const db = await read();
    const status = url.searchParams.get('status');
    let list = db.reservations || [];
    if (status) list = list.filter((r) => r.status === status);
    list = list.slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    return res.status(200).json({ ok: true, reservations: list });
  }

  if (m === 'PUT' || m === 'PATCH') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const body = await readJsonBody(req);
    const result = await mutate((db) => {
      const idx = db.reservations.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      const allowed = ['status', 'notes', 'date', 'time', 'party', 'name', 'email', 'phone'];
      for (const k of allowed) if (k in body) db.reservations[idx][k] = body[k];
      logActivity(db, 'reservation', `**Reservation ${body.status || 'updated'}** — ${db.reservations[idx].name}`);
      return db.reservations[idx];
    });
    if (!result) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true, reservation: result });
  }

  if (m === 'DELETE') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const removed = await mutate((db) => {
      const idx = db.reservations.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      const [r] = db.reservations.splice(idx, 1);
      logActivity(db, 'reservation', `**Reservation removed** — ${r.name}`);
      return r;
    });
    if (!removed) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
