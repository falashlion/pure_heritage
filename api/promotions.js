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
    const onlyActive = url.searchParams.get('status') === 'active';
    let list = db.promotions || [];
    if (onlyActive) list = list.filter((p) => p.status === 'active');
    return res.status(200).json({ ok: true, promotions: list });
  }

  if (!requireAdmin(req, res)) return;

  if (m === 'POST') {
    const body = await readJsonBody(req);
    if (!body.title || !body.code) return res.status(400).json({ ok: false, error: 'title and code required' });
    const next = {
      id: newId('p'),
      title: body.title,
      code: String(body.code).toUpperCase(),
      discount: Number(body.discount) || 0,
      kind: body.kind || 'percent',
      from: body.from || '',
      to: body.to || '',
      status: body.status || 'scheduled',
      redemptions: 0,
      channel: Array.isArray(body.channel) ? body.channel : ['site'],
    };
    await mutate((db) => { db.promotions.unshift(next); logActivity(db, 'promo', `**Promo created** — ${next.title}`); });
    return res.status(201).json({ ok: true, promotion: next });
  }

  if (m === 'PUT' || m === 'PATCH') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const body = await readJsonBody(req);
    const result = await mutate((db) => {
      const idx = db.promotions.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      for (const k of ['title', 'code', 'discount', 'kind', 'from', 'to', 'status', 'channel']) if (k in body) db.promotions[idx][k] = body[k];
      if ('code' in body) db.promotions[idx].code = String(body.code).toUpperCase();
      logActivity(db, 'promo', `**Promo updated** — ${db.promotions[idx].title}`);
      return db.promotions[idx];
    });
    if (!result) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true, promotion: result });
  }

  if (m === 'DELETE') {
    if (!id) return res.status(400).json({ ok: false, error: 'id query param required' });
    const removed = await mutate((db) => {
      const idx = db.promotions.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const [r] = db.promotions.splice(idx, 1);
      logActivity(db, 'promo', `**Promo removed** — ${r.title}`);
      return r;
    });
    if (!removed) return res.status(404).json({ ok: false, error: 'Not found' });
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, PUT, DELETE');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
