const { URL } = require('url');
const { read, mutate, newId, logActivity } = require('./_lib/db');
const { readJsonBody, requireAdmin, method, applyDefaults } = require('./_lib/guard');

module.exports = async function handler(req, res) {
  applyDefaults(res);
  const m = method(req);
  const url = new URL(req.url, `http://${req.headers.host}`);
  const id = url.searchParams.get('id');

  if (!requireAdmin(req, res)) return;

  if (m === 'GET') {
    const db = await read();
    return res.status(200).json({ ok: true, notifications: db.notifications || [] });
  }

  if (m === 'POST') {
    const body = await readJsonBody(req);
    if (!body.title || !body.body) return res.status(400).json({ ok: false, error: 'title and body required' });
    const scheduled = body.when === 'later' && body.date && body.time;
    const sentAt = scheduled
      ? `${body.date} ${body.time} (scheduled)`
      : new Date().toISOString().slice(0, 16).replace('T', ' ');
    const next = {
      id: newId('n'),
      title: body.title,
      body: body.body,
      target: body.target || 'all',
      sentAt,
      opens: 0,
      scheduled: !!scheduled,
    };
    await mutate((db) => { db.notifications.unshift(next); logActivity(db, 'notif', `**Push ${scheduled ? 'scheduled' : 'sent'}** — ${next.title}`); });
    return res.status(201).json({ ok: true, notification: next });
  }

  if (m === 'DELETE') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const removed = await mutate((db) => {
      const idx = db.notifications.findIndex((n) => n.id === id);
      if (idx === -1) return null;
      const [r] = db.notifications.splice(idx, 1);
      logActivity(db, 'notif', `**Push removed** — ${r.title}`);
      return r;
    });
    if (!removed) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
