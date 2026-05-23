const { clearCookie, applyCors } = require('../_lib/auth');

module.exports = function handler(req, res) {
  applyCors(req, res);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  res.setHeader('Set-Cookie', clearCookie());
  return res.status(200).json({ ok: true });
};
