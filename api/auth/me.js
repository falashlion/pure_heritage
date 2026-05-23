const { readSession, applyCors } = require('../_lib/auth');

module.exports = function handler(req, res) {
  applyCors(req, res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const user = readSession(req);
  if (!user) return res.status(401).json({ ok: false });
  return res.status(200).json({ ok: true, user });
};
