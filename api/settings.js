const { read, mutate } = require('./_lib/db');
const { readJsonBody, requireAdmin, method, applyDefaults } = require('./_lib/guard');

module.exports = async function handler(req, res) {
  applyDefaults(res);
  const m = method(req);

  if (m === 'GET') {
    const db = await read();
    return res.status(200).json({ ok: true, settings: db.settings || {} });
  }

  if (!requireAdmin(req, res)) return;

  if (m === 'PUT' || m === 'PATCH') {
    const body = await readJsonBody(req);
    await mutate((db) => {
      db.settings = db.settings || {};
      if (body.house && typeof body.house === 'object') db.settings.house = { ...(db.settings.house || {}), ...body.house };
      if (body.hours && typeof body.hours === 'object') db.settings.hours = { ...(db.settings.hours || {}), ...body.hours };
    });
    const db = await read();
    return res.status(200).json({ ok: true, settings: db.settings });
  }

  res.setHeader('Allow', 'GET, PUT');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
};
