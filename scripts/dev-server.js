#!/usr/bin/env node
// Local development server.
// Mirrors vercel.json rewrites: /api/* → function modules, everything else → project/*.
// No Vercel CLI / no login required. Run:  node scripts/dev-server.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

(function loadDotEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
    if (!m) continue;
    const [, k, vRaw] = m;
    const v = vRaw.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
    if (!(k in process.env)) process.env[k] = v;
  }
})();

const usingPostgres = !!(process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING);

const ROOT = path.join(__dirname, '..');
const STATIC_ROOT = path.join(ROOT, 'project');
const API_ROOT = path.join(ROOT, 'api');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.jsx':  'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.txt':  'text/plain; charset=utf-8',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function safeJoin(rootDir, requested) {
  const p = path.normalize(path.join(rootDir, requested));
  if (!p.startsWith(rootDir)) return null;
  return p;
}

async function handleApi(req, res, pathname) {
  const rel = pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  const candidates = [
    path.join(API_ROOT, rel + '.js'),
    path.join(API_ROOT, rel, 'index.js'),
  ];
  const file = candidates.find((p) => fs.existsSync(p) && p.startsWith(API_ROOT));
  if (!file) return send(res, 404, JSON.stringify({ ok: false, error: 'Not found' }), { 'Content-Type': 'application/json' });

  delete require.cache[require.resolve(file)];
  let handler;
  try { handler = require(file); }
  catch (e) {
    console.error('[api] load error:', e);
    return send(res, 500, JSON.stringify({ ok: false, error: 'Function load error' }), { 'Content-Type': 'application/json' });
  }
  const fn = typeof handler === 'function' ? handler : (handler && handler.default);
  if (typeof fn !== 'function') {
    return send(res, 500, JSON.stringify({ ok: false, error: 'Function has no default export' }), { 'Content-Type': 'application/json' });
  }

  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', async () => {
      if (raw && (req.headers['content-type'] || '').includes('application/json')) {
        try { req.body = JSON.parse(raw); } catch { req.body = {}; }
      }
      const wrapped = wrapRes(res);
      try { await fn(req, wrapped); }
      catch (e) { console.error('[api] handler error:', e); if (!res.headersSent) send(res, 500, JSON.stringify({ ok: false, error: 'Internal error' }), { 'Content-Type': 'application/json' }); }
    });
    return;
  }
  const wrapped = wrapRes(res);
  try { await fn(req, wrapped); }
  catch (e) { console.error('[api] handler error:', e); if (!res.headersSent) send(res, 500, JSON.stringify({ ok: false, error: 'Internal error' }), { 'Content-Type': 'application/json' }); }
}

function wrapRes(res) {
  res.status = function (code) { this.statusCode = code; return this; };
  res.json = function (obj) {
    if (!this.getHeader('Content-Type')) this.setHeader('Content-Type', 'application/json; charset=utf-8');
    this.end(JSON.stringify(obj));
    return this;
  };
  return res;
}

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  let abs = safeJoin(STATIC_ROOT, rel);
  if (!abs) return send(res, 403, 'Forbidden');

  if (fs.existsSync(abs) && fs.statSync(abs).isDirectory()) abs = path.join(abs, 'index.html');
  if (!fs.existsSync(abs)) return send(res, 404, 'Not found');

  const ext = path.extname(abs).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  fs.createReadStream(abs).pipe(res);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;
  if (pathname.startsWith('/api/')) return handleApi(req, res, pathname);
  return serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
  console.log(`▲ Pure Heritage dev server`);
  console.log(`  → http://localhost:${PORT}/`);
  console.log(`  → http://localhost:${PORT}/admin-login.html`);
  console.log(`  → admin email: ${process.env.ADMIN_EMAIL || '(unset)'}`);
  console.log(`  → db backend:  ${usingPostgres ? 'postgres (' + (process.env.POSTGRES_URL || '').replace(/:[^:@/]+@/, ':*****@').slice(0, 60) + '…)' : 'json file'}`);
});
