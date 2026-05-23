const {
  verifyCredentials,
  signSession,
  buildCookie,
  TOKEN_TTL_SECONDS,
  REMEMBER_TTL_SECONDS,
  applyCors,
} = require('../_lib/auth');

const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function clientKey(req) {
  return (
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown'
  );
}

function isRateLimited(key) {
  const now = Date.now();
  const rec = attempts.get(key) || { count: 0, firstAt: now };
  if (now - rec.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now });
    return false;
  }
  rec.count += 1;
  attempts.set(key, rec);
  return rec.count > MAX_ATTEMPTS;
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  return await new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

module.exports = async function handler(req, res) {
  applyCors(req, res);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const key = clientKey(req);
  if (isRateLimited(key)) {
    return res
      .status(429)
      .json({ ok: false, error: 'Too many attempts. Please try again later.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid request body.' });
  }

  const { email, password, remember } = body || {};
  if (!email || !password) {
    return res.status(400).json({ ok: false, error: 'Please fill in both fields.' });
  }
  if (String(password).length < 4) {
    return res.status(400).json({ ok: false, error: 'Password is too short.' });
  }

  let user;
  try {
    user = await verifyCredentials(email, password);
  } catch (err) {
    console.error('[auth/login] config error:', err.message);
    return res
      .status(500)
      .json({ ok: false, error: 'Server is not configured. Contact your administrator.' });
  }

  if (!user) {
    return res.status(401).json({ ok: false, error: 'Email or password is incorrect.' });
  }

  const ttl = remember ? REMEMBER_TTL_SECONDS : TOKEN_TTL_SECONDS;
  const token = signSession(user, ttl);
  res.setHeader('Set-Cookie', buildCookie(token, ttl));

  return res.status(200).json({
    ok: true,
    user: { email: user.email, name: user.name, role: user.role, at: Date.now() },
  });
};
