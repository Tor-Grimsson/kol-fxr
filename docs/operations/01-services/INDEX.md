---
title: Services
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: Every service kol-fxr touches: the host and its domain, the Worker and its 14 routes, the database and its 6 tables, the media bucket, fonts and sign-in.
tags:
  - project/kol-fxr
  - domain/operations
  - provider/cloudflare
  - provider/vercel
aliases:
  - services
  - 01-services
  - operations/01-services
related:
  - "[[../INDEX|operations]]"
  - "[[../03-accounts-rollout/INDEX|accounts]]"
  - "[[../../documentation/03-files-and-accounts/INDEX|files and accounts]]"
sources:
  - api/src/index.js
  - api/wrangler.toml
  - api/schema.sql
  - api/migrations/0001-accounts.sql
  - api/migrations/0002-versions.sql
  - vercel.json
  - vite.config.js
  - scripts/dev.mjs
---

# Services

What this app runs on, where each piece is configured, and what it is for. Nothing here is a secret: a credential is named by where it is kept, never written.

## The services at a glance

| Service | Where it is configured | What it is for |
|---|---|---|
| Vercel, the app at `fxr.kolkrabbi.io` | `vercel.json`; the project on Vercel | Serves the built app (`dist/`) as a single page app |
| Cloudflare Worker `kol-fxr-api` at `fxr-api.kolkrabbi.io` | `api/wrangler.toml`, `api/src/index.js` | Accounts, the synced library, versions |
| Cloudflare D1 database `kol-fxr` | `api/wrangler.toml` (`DB` binding), `api/schema.sql` | Holds 6 tables behind the Worker |
| Cloudflare R2 at `r2.kolkrabbi.io` | `vercel.json`, `vite.config.js` | The shared media bucket; fxr only reads it, through `/media` |
| Fonts | `public/fonts/` | Served from the app's own origin; no service |
| Sign in | `src/editor/app/WindowSignIn.jsx`, `src/editor/library/libraryApi.js` | The window that talks to the Worker; needs `VITE_FXR_API` |
| npm | `package.json` (`private: true`) | Nothing is published from here; the KOL packages are only read |
| Figma file `fxr--kol` (key `uaSKxmR49yOgWg9c3fTwpi`) | https://www.figma.com/design/uaSKxmR49yOgWg9c3fTwpi/fxr--kol | fxr's own parts and screens, measured from the app: Parts (Frame, Panels) and Screens (Home and Library, Editor, Labs, Morph, Randomiser, Monitor, Write and Type, Phone); its local `fxr` colours are the blue and the selected tile; base parts are instances from `❖ library--kol-ds-ui`. Not published |

Everything is held by Thordur on the Kolkrabbi Cloudflare account and the Vercel account. fxr is Kolkrabbi's own tool; there is no client handover.

## The app and its domain

| What | Value | Read from |
|---|---|---|
| Domain | `fxr.kolkrabbi.io` | the Worker's allowed origin in `api/wrangler.toml`; the canonical link in `index.html` |
| Rewrites | `/media/:path*` to `https://r2.kolkrabbi.io/:path*`; every other path to `/index.html` | `vercel.json` |
| Build | `pnpm build`, output `dist/` | `package.json` |
| Where the app finds the Worker | `VITE_FXR_API`, set in the Vercel project; `pnpm dev` sets it to `http://127.0.0.1:8787` itself | `src/App.jsx`, `scripts/dev.mjs` |

With `VITE_FXR_API` unset the library stays in the browser and the Sign in window says accounts are not configured on this build.

## The Worker

`kol-fxr-api`, one file (`api/src/index.js`), a plain `export default { fetch }`, bound to the database as `DB`. Its custom domain is `fxr-api.kolkrabbi.io` (created by wrangler on deploy). The only variable is `ALLOWED_ORIGINS`, which holds `https://fxr.kolkrabbi.io`; `localhost` and `127.0.0.1` on any port are always allowed. The Worker holds no secret.

Auth is an account and a Bearer token. A request carries `Authorization: Bearer <token>`; the token is 32 random bytes, handed out by sign in or sign up, and the sessions table keeps only its SHA-256. A session lasts 90 days. A password is PBKDF2 with SHA-256, 100,000 rounds (the most Workers allow), with its own salt.

### The 14 routes

| # | Method and path | What it does | Who may call it |
|---|---|---|---|
| 1 | `POST /api/auth/signin` | Email and password in; a token, its expiry and the user out | anyone |
| 2 | `POST /api/auth/signup` | An invite, email, name and password in (8 characters at least); makes the account and spends the invite | anyone holding an unused invite |
| 3 | `POST /api/auth/signout` | Ends the session the request's token belongs to | anyone |
| 4 | `GET /api/me` | The signed-in user: id, email, name, avatar, prefs | signed in |
| 5 | `PATCH /api/me` | Changes name (80 characters), avatar (an image data URL up to 200,000 characters) or prefs (merged key by key) | signed in |
| 6 | `POST /api/invites` | Mints one sign-up token, good for 7 days | signed in |
| 7 | `POST /api/invite-requests` | Someone asks for an invite with a name and email; one open request per email, 200 open at most | anyone |
| 8 | `GET /api/invite-requests` | Lists the open requests | signed in |
| 9 | `POST /api/invite-requests/:id/invite` | Mints an invite for that request and closes it | signed in |
| 10 | `GET /api/documents` | The account's files, deleted ones included as tombstones | signed in |
| 11 | `PUT /api/documents/:id` | Adds or updates a file; an older `updatedAt` than the stored one changes nothing | signed in, own rows only |
| 12 | `DELETE /api/documents/:id` | Marks the file deleted (a tombstone, the row stays) and removes its versions | signed in, own rows only |
| 13 | `GET /api/versions?file=:id` | That file's versions, newest first, at most 30 | signed in |
| 14 | `PUT /api/versions/:id` | Adds one version; the same id twice changes nothing; the newest 30 a file are kept | signed in, own files only |

Any other path answers 404. Any signed-in account can mint invites and read the open requests: there is no admin tier.

Rules the Worker enforces:

| Rule | Value | In code |
|---|---|---|
| Versions kept a file | 30 | `VERSIONS_MAX` |
| Versions closer together than | 5 minutes are refused | `VERSION_GAP` |
| A version on a deleted file, or someone else's | refused | `PUT /api/versions` |
| First account to sign up | takes every file that had no owner (the library from before accounts) | `signup` |
| Draft autosave | never reaches the Worker; it calls on an explicit save, rename, duplicate, delete, on sign in and on a profile edit | header of `api/src/index.js` |

### The routes other apps rely on

`kol-fxr-api` is the account server of every app, not fxr's alone (since 2026-12-31). Another app has its own Worker and its own database, with no users in it, and reaches the accounts over a Worker service binding: `[[services]] binding = "ACCOUNTS" service = "kol-fxr-api"`. The call is from server to server, so `ALLOWED_ORIGINS` does not change for a new app.

| App | Its Worker | Since |
|---|---|---|
| kol-vdr (`vdr.kolkrabbi.io`) | `kol-vdr-api`, the pattern (`~/dev/projects/_incoming/kol-v1dr/api/`) | 2026-12-31 |
| kol-monitor, kol-chess | ticketed to do the same | not yet |

Four routes are passed on unchanged, and their answers are a contract: a change to a path or to the shape of an answer breaks the other apps.

| Route | Answer |
|---|---|
| `POST /api/auth/signin` | `{ token, expiresAt, user: { id, email, name, avatar, prefs } }` |
| `POST /api/auth/signout` | ends the session of the request's token |
| `GET /api/me` | `{ user }`; each other request of an app's own Worker asks this whose token it is |
| `PATCH /api/me` | `{ user }` |

## The database

D1 database `kol-fxr`, id `3dfc8e68-1c2e-4525-96ae-7bbfa20bd61d`. `api/schema.sql` creates all 6 tables and is safe to run again (`IF NOT EXISTS`). A database made before accounts or versions also needs the two files in `api/migrations/` once.

| Table | A row is |
|---|---|
| `documents` | One library file of any kind: id, kind, name, `spec` (the file as the app stores it), `updated_at`, `deleted` (0 or 1), `user_id` (the owner) |
| `users` | One account: id, email (unique), name, avatar, password hash and salt, `prefs` (JSON), created time |
| `sessions` | One sign-in: the SHA-256 of its token, the user, its expiry |
| `invites` | One sign-up link: the token, created and expiry times, `used_by` once spent |
| `invite_requests` | One person asking for an invite: id, name, email (unique), created time, `handled_at` once an invite was made |
| `versions` | One saved version of a file: id, user, file, `at`, `recorded_at`, `item` (the stored file as it was) |

### The naming law and the limits

One D1 per app, named after the repo that owns it (`kol-fxr`, `kol-monitor`, `kol-mirror`, `kol-website`). Client databases stay bare (`olina`, `hrafn-dop`). D1 bills account wide, so ten databases cost what one costs, while the limits that bite are per database:

| Limit | Free | Workers Paid |
|---|---|---|
| Databases per account | 10 | 50,000 |
| Maximum database size | 500 MB | 10 GB |
| Storage per account | 5 GB | 1 TB |
| Rows read | 5M a day | 25B a month included |
| Rows written | 100k a day | 50M a month included |

Free-tier daily limits are hard errors: queries fail until midnight UTC. That is why the Worker logs intentions, never interactions, and why a version is refused within 5 minutes of the last.

## The media bucket and `/media`

R2 at `r2.kolkrabbi.io` is the shared Kolkrabbi CDN; fxr is a read only consumer and issues no keys. The CDN sends no CORS headers, and a cross-origin picture taints the canvas, so every filter and export would fail. The app therefore asks for `/media/...` on its own origin, and that path is forwarded: by the rewrite in `vercel.json` on the live host, and by the proxy in `vite.config.js` under `pnpm dev`, `pnpm dev:app` and `pnpm preview`. The app creates its media client with `proxyPath: '/media/'` (`src/App.jsx`).

## Fonts

There is no font service and no `/fonts` rewrite. The cuts are files in `public/fonts/` (`inter`, `jetbrains-mono`, `right-grotesk`, `right-grotesk-ttf`) and are served by the app's own origin.

## Where credentials live

| Credential | Where |
|---|---|
| Cloudflare and Vercel accounts | the password manager |
| Cloudflare API access | wrangler's OAuth session on each machine; no D1 token is issued |
| R2 keys | none; the app reads the public CDN host |
| Users' passwords | only as salted hashes in `users`; nobody can read one |
| A shared password for the Worker | none exists; the Worker's variables are `DB` and `ALLOWED_ORIGINS` |

Nothing in this list belongs in the repo or in a committed env file. The app is a static page: anything it can read, a visitor can read.

## Code map

| File | What it holds |
|---|---|
| `api/src/index.js` | The Worker: the 14 routes, auth, the rules above |
| `api/wrangler.toml` | Worker name, domain, the `DB` binding, `ALLOWED_ORIGINS` |
| `api/schema.sql` | The 6 tables and their indexes |
| `api/migrations/0001-accounts.sql` | Adds `user_id` to `documents` on a database made before accounts |
| `api/migrations/0002-versions.sql` | Creates `versions` on a database made before it |
| `vercel.json` | The `/media` rewrite and the page fallback |
| `vite.config.js` | The same `/media` proxy for dev and preview |
| `src/editor/library/libraryApi.js` | The app's side of every route above, and the stored session |
| `src/editor/app/WindowSignIn.jsx` | The Sign in window (Sign in, Create account, Request an invite) |
