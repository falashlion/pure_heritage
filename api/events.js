const { URL } = require('url');
const { read, mutate, newId, logActivity } = require('./_lib/db');
const { readJsonBody, requireAdmin, method, applyDefaults } = require('./_lib/guard');

module.exports = async function handler(req, res) {
  applyDefaults(res);
  const m = method(req);
  const url = new URL(req.url, `http://${req.headers.host}`);
  const id = url.searchParams.get('id');

  if (m === 'GET') {
    const db = await read();
    const onlyPublished = url.searchParams.get('status') === 'published';
    let list = db.events || [];
    if (onlyPublished) list = list.filter((e) => e.status === 'published');
    list = list.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return res.status(200).json({ ok: true, events: list });
  }

  if (!requireAdmin(req, res)) return;

  if (m === 'POST') {
    const body = await readJsonBody(req);
    if (!body.title || !body.date) return res.status(400).json({ ok: false, error: 'title and date required' });
    const next = {
      id: newId('e'),
      title: body.title,
      date: body.date,
      time: body.time || '19:00',
      capacity: Number(body.capacity) || 60,
      booked: Number(body.booked) || 0,
      desc: body.desc || '',
      status: body.status || 'draft',
    };
    await mutate((db) => { db.events.unshift(next); logActivity(db, 'event', `**Event created** — ${next.title}`); });
    return res.status(201).json({ ok: true, event: next });
  }

  if (m === 'PUT' || m === 'PATCH') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const body = await readJsonBody(req);
    const result = await mutate((db) => {
      const idx = db.events.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      const before = { ...db.events[idx] };
      for (const k of ['title', 'date', 'time', 'capacity', 'booked', 'desc', 'status']) if (k in body) db.events[idx][k] = body[k];
      if (before.status !== 'published' && body.status === 'published') logActivity(db, 'event', `**Event published** — ${db.events[idx].title}`);
      else logActivity(db, 'event', `**Event updated** — ${db.events[idx].title}`);
      return db.events[idx];
    });
    if (!result) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true, event: result });
  }

  if (m === 'DELETE') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const removed = await mutate((db) => {
      const idx = db.events.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      const [r] = db.events.splice(idx, 1);
      logActivity(db, 'event', `**Event removed** — ${r.title}`);
      return r;
    });
    if (!removed) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
