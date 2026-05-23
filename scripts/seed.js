#!/usr/bin/env node
// Seed the active DB backend (Postgres if POSTGRES_URL is set, otherwise data/db.json).
// Loads .env.local if present so this works as a CLI without `vercel env pull` magic.
//
// Usage:
//   node scripts/seed.js                # safe — only seeds if empty
//   node scripts/seed.js --if-empty     # explicit safe mode (same as default)
//   node scripts/seed.js --force        # wipe + reseed (irreversible)

const fs = require('fs');
const path = require('path');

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

const force = process.argv.includes('--force');
const explicitIfEmpty = process.argv.includes('--if-empty');

(async () => {
  const db = require('../api/_lib/db');
  const { SEED } = require('../api/_lib/seed-data');

  console.log(`[seed] backend = ${db.kind}` + (db.kind === 'json' && db.DB_PATH ? `  (${db.DB_PATH})` : ''));

  if (!force) {
    const empty = await db.isEmpty();
    if (!empty) {
      console.log('[seed] DB already has data — skipping. Pass --force to wipe and reseed.');
      process.exit(0);
    }
    console.log('[seed] DB is empty — seeding…');
  } else {
    console.log('[seed] --force — wiping and reseeding…');
  }

  await db.writeAll(SEED);

  console.log(`✓ Seeded`);
  console.log(`  food items:    ${SEED.food.length}`);
  console.log(`  beverages:     ${Object.keys(SEED.beverages).length} categories`);
  console.log(`  events:        ${SEED.events.length}`);
  console.log(`  promotions:    ${SEED.promotions.length}`);
  console.log(`  notifications: ${SEED.notifications.length}`);
  console.log(`  reservations:  ${SEED.reservations.length}`);
  console.log(`  activity:      ${SEED.activity.length}`);

  // Force-exit because the @vercel/postgres pool may hold the loop open.
  process.exit(0);
})().catch((e) => {
  console.error('[seed] failed:', e);
  process.exit(1);
});
