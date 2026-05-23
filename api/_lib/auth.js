const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'ph_session';
const TOKEN_TTL_SECONDS = 60 * 60 * 12;
const REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 30;

function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 24) {
    throw new Error('JWT_SECRET is missing or too short. Set a 32+ char secret in env.');
  }
  return s;
}

function getAdminAccount() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!email || !hash) {
    throw new Error('ADMIN_EMAIL or ADMIN_PASSWORD_HASH is not configured.');
  }
  return { email, hash };
}

async function verifyCredentials(email, password) {
  const admin = getAdminAccount();
  const submitted = String(email || '').trim().toLowerCase();
  if (submitted !== admin.email) return null;
  const ok = await bcrypt.compare(String(password || ''), admin.hash);
  if (!ok) return null;
  const name = admin.email
    .split('@')[0]
    .replace(/\./g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { email: admin.email, name: name || 'Staff', role: 'manager' };
}

function signSession(user, ttlSeconds) {
  return jwt.sign(
    { sub: user.email, name: user.name, role: user.role },
    getSecret(),
    { expiresIn: ttlSeconds, algorithm: 'HS256' }
  );
}

function readSession(req) {
  const raw = req.headers.cookie || '';
  const match = raw.split(/;\s*/).find((p) => p.startsWith(`${COOKIE_NAME}=`));
  if (!match) return null;
  const token = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  try {
    const claims = jwt.verify(token, getSecret(), { algorithms: ['HS256'] });
    return { email: claims.sub, name: claims.name, role: claims.role };
  } catch {
    return null;
  }
}

function buildCookie(token, maxAgeSeconds) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

function clearCookie() {
  const parts = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

function applyCors(req, res) {
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
}

module.exports = {
  COOKIE_NAME,
  TOKEN_TTL_SECONDS,
  REMEMBER_TTL_SECONDS,
  verifyCredentials,
  signSession,
  readSession,
  buildCookie,
  clearCookie,
  applyCors,
};
