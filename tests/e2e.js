#!/usr/bin/env node
// End-to-end test for the entire Pure Heritage application flow.
// Exercises every endpoint that a user click can trigger.
// Re-seeds the DB before starting (so it's idempotent and safe to rerun).

const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const BASE = process.env.E2E_BASE || 'http://localhost:3001';
const EMAIL = process.env.E2E_EMAIL || 'aicha@pureheritage.cm';
const PASSWORD = process.env.E2E_PASSWORD || 'Heritage2026!';

let pass = 0;
let fail = 0;
const failures = [];
let cookie = '';

const c = {
  reset: '\x1b[0m', dim: '\x1b[2m', bold: '\x1b[1m',
  green: '\x1b[32m', red: '\x1b[31m', yellow: '\x1b[33m', cyan: '\x1b[36m',
};

function check(label, ok, detail) {
  if (ok) {
    pass++;
    console.log(`  ${c.green}✓${c.reset} ${label}` + (detail ? `  ${c.dim}${detail}${c.reset}` : ''));
  } else {
    fail++;
    failures.push({ label, detail });
    console.log(`  ${c.red}✗${c.reset} ${label}` + (detail ? `  ${c.red}${detail}${c.reset}` : ''));
  }
}

function section(name) {
  console.log(`\n${c.cyan}${c.bold}── ${name}${c.reset}`);
}

async function req(method, p, { body, anon } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (!anon && cookie) headers.Cookie = cookie;
  const r = await fetch(BASE + p, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch {}
  const setCookie = r.headers.get('set-cookie');
  if (setCookie && /ph_session=/.test(setCookie)) {
    cookie = setCookie.split(';')[0];
  }
  return { status: r.status, data, raw: text };
}

(async () => {
  console.log(`${c.bold}Pure Heritage — E2E test${c.reset}`);
  console.log(`${c.dim}base: ${BASE}${c.reset}`);

  section('Resetting DB');
  try {
    execSync('node ' + path.join(__dirname, '..', 'scripts', 'seed.js') + ' --force', { stdio: 'pipe' });
    check('seed db.json', true, '91 food + 4 events + 4 promos + 3 notifs + 2 reservations');
  } catch (e) {
    check('seed db.json', false, e.message);
    process.exit(1);
  }

  section('1. Static frontend reachable');
  {
    for (const p of ['/', '/admin-login.html', '/menu.html', '/visit.html', '/lounge.html', '/about.html', '/admin.html', '/styles.css', '/backgrounds.jsx', '/assets/pure-heritage-logo.jpg']) {
      const r = await fetch(BASE + p);
      check(`GET ${p}`, r.status === 200, `status=${r.status}`);
    }
  }

  section('2. Public reads (no auth)');
  {
    let r = await req('GET', '/api/menu', { anon: true });
    check('GET /api/menu', r.status === 200 && r.data.ok && r.data.food.length === 8, `food cats=${r.data.food?.length}, bev keys=${Object.keys(r.data.beverages || {}).length}`);

    r = await req('GET', '/api/menu?available=1', { anon: true });
    check('GET /api/menu?available=1', r.status === 200 && r.data.ok, `filtered cats=${r.data.food?.length}`);

    r = await req('GET', '/api/events?status=published', { anon: true });
    check('GET /api/events?status=published', r.status === 200 && r.data.events.every((e) => e.status === 'published'), `count=${r.data.events?.length}`);

    r = await req('GET', '/api/promotions?status=active', { anon: true });
    check('GET /api/promotions?status=active', r.status === 200 && r.data.promotions.every((p) => p.status === 'active'));

    r = await req('GET', '/api/settings', { anon: true });
    check('GET /api/settings', r.status === 200 && r.data.settings.house?.name === 'Pure Heritage');
  }

  section('3. Auth-walled endpoints reject anonymous');
  {
    for (const path of ['/api/dashboard', '/api/notifications']) {
      const r = await req('GET', path, { anon: true });
      check(`GET ${path} → 401`, r.status === 401);
    }
    for (const [m, path] of [['POST','/api/menu'],['DELETE','/api/menu?id=foo'],['POST','/api/events'],['POST','/api/promotions'],['PUT','/api/settings'],['GET','/api/reservations']]) {
      const r = await req(m, path, { anon: true, body: m === 'POST' || m === 'PUT' ? {} : undefined });
      check(`${m} ${path} → 401`, r.status === 401);
    }
  }

  section('4. Login flow');
  {
    let r = await req('POST', '/api/auth/login', { body: { email: 'wrong@example.com', password: 'nope' }, anon: true });
    check('wrong creds → 401', r.status === 401);

    r = await req('POST', '/api/auth/login', { body: { email: EMAIL, password: PASSWORD, remember: true } });
    check('good creds → 200', r.status === 200 && r.data.ok, `user=${r.data.user?.name}`);
    check('session cookie set', !!cookie, cookie ? cookie.slice(0, 40) + '…' : 'MISSING');

    r = await req('GET', '/api/auth/me');
    check('GET /api/auth/me (signed in)', r.status === 200 && r.data.user?.email === EMAIL);
  }

  section('5. Dashboard');
  {
    const r = await req('GET', '/api/dashboard');
    check('GET /api/dashboard', r.status === 200 && r.data.ok, `menuItems=${r.data.stats?.menuItems}, activity=${r.data.activity?.length}`);
  }

  section('6. Menu CRUD');
  let createdMenuId;
  {
    let r = await req('POST', '/api/menu', { body: { name: 'E2E Test Dish', category_id: 'grills', group_title: 'Grills & Sautés', desc: 'Created by e2e', price: 4500, available: true, featured: true } });
    check('POST /api/menu', r.status === 201 && r.data.ok, r.data.item?.name);
    createdMenuId = r.data.item.id;

    r = await req('PUT', `/api/menu?id=${createdMenuId}`, { body: { price: 5500, available: false } });
    check('PUT /api/menu (update price+availability)', r.status === 200 && r.data.item.price === 5500 && r.data.item.available === false);

    r = await req('GET', '/api/menu', { anon: true });
    const found = r.data.food.flatMap((c) => c.isPlatter ? c.items : c.groups.flatMap((g) => g.items)).find((i) => i.id === createdMenuId);
    check('public sees update on /api/menu', !!found && found.available === false, found ? `found, available=${found.available}` : 'not found');

    r = await req('GET', '/api/menu?available=1', { anon: true });
    const filteredOut = !r.data.food.flatMap((c) => c.isPlatter ? c.items : c.groups.flatMap((g) => g.items)).find((i) => i.id === createdMenuId);
    check('hidden item filtered out of available=1', filteredOut);

    r = await req('DELETE', `/api/menu?id=${createdMenuId}`);
    check('DELETE /api/menu', r.status === 200 && r.data.ok);

    r = await req('PUT', `/api/menu?id=${createdMenuId}`, { body: { name: 'gone' } });
    check('PUT deleted id → 404', r.status === 404);
  }

  section('7. Events CRUD');
  let createdEventId;
  {
    let r = await req('POST', '/api/events', { body: { title: 'E2E Tasting', date: '2026-08-01', time: '19:00', capacity: 40, desc: 'e2e', status: 'draft' } });
    check('POST /api/events (draft)', r.status === 201 && r.data.event?.status === 'draft');
    createdEventId = r.data.event.id;

    r = await req('GET', '/api/events?status=published', { anon: true });
    check('draft not in published feed', !r.data.events.find((e) => e.id === createdEventId));

    r = await req('PUT', `/api/events?id=${createdEventId}`, { body: { status: 'published' } });
    check('PUT publish', r.status === 200 && r.data.event.status === 'published');

    r = await req('GET', '/api/events?status=published', { anon: true });
    check('published event shows in feed', !!r.data.events.find((e) => e.id === createdEventId));

    r = await req('DELETE', `/api/events?id=${createdEventId}`);
    check('DELETE /api/events', r.status === 200);
  }

  section('8. Promotions CRUD');
  let createdPromoId;
  {
    let r = await req('POST', '/api/promotions', { body: { title: 'E2E Promo', code: 'e2e', kind: 'percent', discount: 10, from: '2026-08-01', to: '2026-08-31', status: 'scheduled', channel: ['site'] } });
    check('POST /api/promotions', r.status === 201 && r.data.promotion?.code === 'E2E');
    createdPromoId = r.data.promotion.id;

    r = await req('PUT', `/api/promotions?id=${createdPromoId}`, { body: { status: 'active', channel: ['site', 'sms'] } });
    check('PUT promotion activate + channels', r.status === 200 && r.data.promotion.status === 'active' && r.data.promotion.channel.includes('sms'));

    r = await req('DELETE', `/api/promotions?id=${createdPromoId}`);
    check('DELETE /api/promotions', r.status === 200);
  }

  section('9. Notifications');
  {
    let r = await req('POST', '/api/notifications', { body: { title: 'E2E Push', body: 'Hello', target: 'all', when: 'now' } });
    check('POST /api/notifications (send now)', r.status === 201 && r.data.notification.scheduled === false);

    r = await req('POST', '/api/notifications', { body: { title: 'E2E Later', body: 'Soon', target: 'members', when: 'later', date: '2026-09-01', time: '12:00' } });
    check('POST /api/notifications (scheduled)', r.status === 201 && r.data.notification.scheduled === true);

    r = await req('GET', '/api/notifications');
    check('GET /api/notifications (list)', r.status === 200 && r.data.notifications.length >= 2);
  }

  section('10. Settings');
  {
    let r = await req('PUT', '/api/settings', { body: { house: { phone: '+237 6 99 99 99 99' }, hours: { mon: '8:00 – 22:00' } } });
    check('PUT /api/settings (partial)', r.status === 200 && r.data.settings.house.phone === '+237 6 99 99 99 99' && r.data.settings.hours.mon === '8:00 – 22:00');

    r = await req('GET', '/api/settings', { anon: true });
    check('public sees updated settings', r.data.settings.house.phone === '+237 6 99 99 99 99');
  }

  section('11. Reservations end-to-end');
  let resvId;
  {
    let r = await req('POST', '/api/reservations', { body: { name: '', date: 'bad', time: '00', party: 0 }, anon: true });
    check('POST /api/reservations (invalid) → 400', r.status === 400);

    r = await req('POST', '/api/reservations', { body: { name: 'E2E Guest', phone: '+237 6 11 11 11 11', email: 'guest@example.com', date: '2026-07-15', time: '20:00', party: 4, notes: 'Window if possible' }, anon: true });
    check('POST /api/reservations (valid) → 201', r.status === 201 && r.data.reservation?.status === 'pending');
    resvId = r.data.reservation.id;

    r = await req('GET', '/api/reservations');
    const found = r.data.reservations.find((x) => x.id === resvId);
    check('admin sees the new reservation', !!found, found ? `${found.name} · party of ${found.party}` : 'not found');

    r = await req('PUT', `/api/reservations?id=${resvId}`, { body: { status: 'confirmed' } });
    check('PUT confirm reservation', r.status === 200 && r.data.reservation.status === 'confirmed');

    r = await req('GET', '/api/reservations?status=pending');
    check('confirmed reservation not in pending filter', !r.data.reservations.find((x) => x.id === resvId));

    r = await req('DELETE', `/api/reservations?id=${resvId}`);
    check('DELETE reservation', r.status === 200);
  }

  section('12. Dashboard reflects mutations');
  {
    const r = await req('GET', '/api/dashboard');
    const activityTexts = r.data.activity.map((a) => a.text).join('\n');
    check('activity log captured changes', /reservation|Item|Event|Promo|Push/i.test(activityTexts), `entries=${r.data.activity.length}`);
  }

  section('13. Logout');
  {
    let r = await req('POST', '/api/auth/logout');
    check('POST /api/auth/logout', r.status === 200);
    cookie = '';

    r = await req('GET', '/api/auth/me', { anon: true });
    check('GET /api/auth/me after logout → 401', r.status === 401);
  }

  console.log();
  if (fail === 0) {
    console.log(`${c.green}${c.bold}✓ All ${pass} checks passed${c.reset}`);
    process.exit(0);
  } else {
    console.log(`${c.red}${c.bold}✗ ${fail} of ${pass + fail} checks failed${c.reset}`);
    for (const f of failures) console.log(`  ${c.red}- ${f.label}${c.reset}  ${c.dim}${f.detail || ''}${c.reset}`);
    process.exit(1);
  }
})().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
