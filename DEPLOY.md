# Pure Heritage — deployment

Static frontend (the design files in `project/`) + Vercel serverless functions for auth, menu, events, promotions, notifications, reservations, settings, and a dashboard aggregate.

Build step: a single `npm run vercel-build` that seeds `data/db.json` from `api/_lib/seed-data.js` so every deploy has the canonical menu / events / promos / settings / two seed reservations ready to serve.

## Stack

- **Frontend** — pure HTML/CSS/JS (the design as exported). Served directly from `project/` — no bundler, no framework runtime to download, fastest possible time-to-first-paint.
- **Backend** — Vercel Serverless Functions (Node 20) under `api/*`.
- **Auth** — bcrypt-hashed password + signed JWT in an HTTP-only `Secure` `SameSite=Lax` cookie. Login is rate-limited (8/15min per IP); reservations are rate-limited (5/min per IP).
- **Storage** — JSON file at `data/db.json`, seeded on every build from the canonical seed in `api/_lib/seed-data.js`. Single admin account in env vars.
- **Seed-on-build** — `npm run vercel-build` (run by Vercel automatically) executes `node scripts/seed.js --force` to produce a fresh `data/db.json`. The seed is reproducible, idempotent, and tracked by code (not git).

## Files

```
pure-heritage/
├── api/
│   ├── _lib/
│   │   ├── auth.js              # bcrypt + JWT + cookie helpers
│   │   ├── db.js                # JSON-file repo (atomic writes, serialized chain)
│   │   ├── guard.js             # requireAdmin middleware + req/res helpers
│   │   └── seed-data.js         # canonical seed — menu + bev + events + promos + settings
│   ├── auth/
│   │   ├── login.js, me.js, logout.js
│   ├── menu.js                  # GET / POST / PUT / DELETE
│   ├── events.js                # same shape
│   ├── promotions.js            # same shape
│   ├── notifications.js         # admin send + log
│   ├── reservations.js          # public POST + admin list/update
│   ├── settings.js              # GET / PUT
│   └── dashboard.js             # admin aggregate read
├── data/
│   └── db.json                  # gitignored; rebuilt by vercel-build
├── project/                     # the design files, served at /
├── scripts/
│   ├── hash-password.js         # bcrypt hash generator
│   ├── seed.js                  # produces data/db.json (used by build)
│   └── dev-server.js            # local-dev mimic of Vercel routing
├── tests/e2e.js                 # 57-check end-to-end test
├── vercel.json                  # buildCommand, rewrites, headers, function config
├── package.json
└── .env.example
```

## First-time setup

1. **Install deps**

   ```sh
   cd pure-heritage
   npm install
   ```

2. **Generate the two secrets** you need:

   ```sh
   npm run secret                          # → JWT_SECRET (copy the line)
   npm run hash -- 'your-real-password'    # → ADMIN_PASSWORD_HASH (copy the $2a$… line)
   ```

3. **Create `.env.local`** by copying `.env.example` and pasting the two values, plus your admin email.

4. **Seed the local DB** (one-off — Vercel will do this for you on deploy):

   ```sh
   npm run seed -- --force
   ```

## Local dev

```sh
npm run dev          # starts ./scripts/dev-server.js on PORT=3000 (override with PORT)
# → http://localhost:3000
#   /                       → project/index.html
#   /admin-login.html       → the staff portal (creds from .env.local)
#   /api/*                  → live serverless function modules
```

## Run the E2E test

```sh
npm run test:e2e
# Reseeds data/db.json, then exercises 57 checks across every endpoint
# (static files, public reads, auth wall, login, dashboard, menu CRUD,
#  events publish flow, promotions, notifications, reservations end-to-end,
#  activity log, logout)
```

## Deploy to Vercel

```sh
npx vercel link        # one-time, picks/creates a project
npx vercel deploy --prod
```

What Vercel does on every deploy:

1. **Build phase** — runs `npm install` and then `npm run vercel-build`, which executes `node scripts/seed.js --force`. This regenerates `data/db.json` fresh from `api/_lib/seed-data.js` so the canonical seed (91 menu items, 12 beverage categories, 4 events, 4 promotions, 3 notifications, 2 sample reservations, restaurant settings, activity log) is bundled into the deployment.
2. **Function deploy** — every `api/*.js` becomes a Node 20 serverless function (256MB, 10s max as per `vercel.json`).
3. **Static deploy** — `project/*` is served at `/` via the rewrites in `vercel.json`.

### Required environment variables

In the Vercel dashboard → **Project → Settings → Environment Variables**, add for **Production** (and Preview if you want):

| Name | Value |
|---|---|
| `JWT_SECRET` | output of `npm run secret` |
| `ADMIN_EMAIL` | the staff email (lowercase) |
| `ADMIN_PASSWORD_HASH` | output of `npm run hash -- 'your-password'` |
| `POSTGRES_URL` | **auto-set** when you connect a Postgres database in Storage (see below) |

Then redeploy.

> **Root Directory.** When linking, set the Vercel project's Root Directory to `pure-heritage/` so `vercel.json` is at the deployment root.

## Production database (Vercel Postgres)

The DB layer (`api/_lib/db.js`) is a **facade** that picks a backend at startup:

- `POSTGRES_URL` is set → uses **Vercel Postgres** (production-grade, persistent writes)
- `POSTGRES_URL` is unset → uses **local JSON file** at `data/db.json` (dev-only, no setup)

The Postgres backend (`api/_lib/db-postgres.js`) stores each resource as one JSONB row in a single `ph_kv` table — minimal schema, zero migrations, easy to inspect. `CREATE TABLE IF NOT EXISTS` runs on first call so there's nothing to provision beyond the DB itself.

### Provision Postgres in Vercel

1. In the Vercel dashboard, go to your project → **Storage** → **Connect Database** → **Postgres** → **Create**.
2. Vercel auto-creates the DB and injects the connection env vars (`POSTGRES_URL`, `POSTGRES_URL_NON_POOLING`, plus `POSTGRES_USER`, etc.) into the project's Production environment.
3. Run `npx vercel env pull` to write those vars into your local `.env.local` so the dev server (and `npm run seed`, `npm run test:e2e`) talk to the same DB.
4. First deploy will auto-seed because `vercel-build` runs `node scripts/seed.js --if-empty`. The seed is idempotent — subsequent deploys do **not** wipe admin changes.

To wipe + reseed (irreversible, only do this if you really mean it):

```sh
npm run seed:reset           # locally
# or, against prod:
POSTGRES_URL=$(vercel env pull --yes && grep POSTGRES_URL .env.local | head -1 | cut -d= -f2-) npm run seed:reset
```

## How auth works (end-to-end)

1. Staff visit `/admin-login.html` → submit form.
2. `POST /api/auth/login` checks the email matches `ADMIN_EMAIL` and bcrypt-compares the password against `ADMIN_PASSWORD_HASH`.
3. On success the server signs a JWT (`HS256`, 12h normally / 30d if "Remember me") and returns it as an `HttpOnly Secure SameSite=Lax` cookie named `ph_session`. The response body also contains `{ user }` (non-sensitive) for the client to cache in `sessionStorage` / `localStorage` so the admin shell can render instantly.
4. `/admin.html` mounts → reads the cached user for instant paint, then calls `GET /api/auth/me` to verify the cookie server-side. If invalid → redirects to login.
5. Sign-out calls `POST /api/auth/logout` (clears cookie) and wipes the client cache.

## How seed works

- `api/_lib/seed-data.js` is the **canonical** restaurant data — the design's menu, beverages, events, promotions, notifications, settings, and two demo reservations.
- `scripts/seed.js` reads from there, refuses to overwrite an existing `data/db.json` unless `--force` is passed, and atomically writes via a temp file + rename.
- `npm run seed` for safe seeding, `npm run seed -- --force` to reset, `npm run vercel-build` for the production rebuild path.
- `data/db.json` is gitignored — local mutations from clicking around in the admin do **not** leak into git or future deploys. Every deploy re-runs the seed.

To change the seed: edit `api/_lib/seed-data.js`, run `npm run seed -- --force`, run `npm run test:e2e` to confirm everything still works, commit, deploy.
