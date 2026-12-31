---
title: Accounts
type: playbook
status: active
updated: 2026-12-31
verified: 2026-11-29
audience: internal
description: Bringing the database and Worker up for accounts, making the first account, adding people by invite, signing in from Home, and what follows an account and what does not.
providers:
  - cloudflare
  - vercel
tags:
  - project/kol-fxr
  - domain/operations
  - provider/cloudflare
aliases:
  - accounts rollout
  - 03-accounts-rollout
  - operations/03-accounts-rollout
related:
  - "[[../INDEX|operations]]"
  - "[[../01-services/INDEX|services]]"
  - "[[../../documentation/03-files-and-accounts/INDEX|files and accounts]]"
sources:
  - api/src/index.js
  - api/schema.sql
  - api/migrations/0001-accounts.sql
  - api/migrations/0002-versions.sql
  - scripts/invite.mjs
  - src/App.jsx
  - src/editor/app/WindowSignIn.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/shell/windows/Profile.jsx
  - src/editor/library/libraryApi.js
---

# Accounts

An account is a name, an email and a password held by the Worker. Nobody signs up without an invite link. Signing in makes the library sync across machines; signed out, the app works from the browser alone.

| Step | Command | Touches |
|---|---|---|
| 1 | `pnpm api:migrate` (once, only on a database older than accounts) | live database: adds `user_id` to `documents` |
| 2 | `pnpm api:schema` | live database: creates every missing table |
| 3 | `pnpm api:deploy` | the live Worker at `fxr-api.kolkrabbi.io` |
| 4 | push `main` | Vercel builds the app that talks to the Worker |
| 5 | `pnpm api:invite` | live database: one sign-up link, printed |

`pnpm api:versions` is the shortcut for a database older than versions: it runs `api/migrations/0002-versions.sql` and then deploys the Worker.

## 0. Prerequisites

- wrangler signed in to the Cloudflare account that holds `kol-fxr` ([[../01-services/INDEX|services]]).
- `VITE_FXR_API=https://fxr-api.kolkrabbi.io` set in the Vercel project. Without it the app shows accounts as not configured.
- A local run needs nothing: `pnpm dev` applies the schema to a local database and starts the Worker itself (`scripts/dev.mjs`).

## 1. Bring the database up to date

On a database that already holds `documents` from before accounts:

```
pnpm api:migrate
```

Run it once. A second run fails with "duplicate column name: user_id", which is harmless. Then, on any database:

```
pnpm api:schema
```

Every statement is `IF NOT EXISTS`, so it is safe to repeat. A new database needs only this step.

## 2. Deploy the Worker, then the app

```
pnpm api:deploy
```

Push `main` straight after, so the live app and the Worker change together.

## 3. Make the first account

The first account has no one to invite it.

```
pnpm api:invite
```

It writes one row into `invites` and prints `https://fxr.kolkrabbi.io/join?invite=...` (one use, 7 days). Open it: the address lands on Home and the Sign in window opens on Create account (`src/App.jsx` turns `/join` into Home with a query, `SettingsHost.jsx` opens the window). Enter name, email and a password of 8 characters or more, twice. That account takes every file that had no owner, which is the whole library from before accounts.

## 4. Add someone

Two ways, both from a signed-in account:

| Way | How |
|---|---|
| Make a link yourself | Open Settings (Cmd+comma), the Settings tab, section Invites, New invite link. Copy the link and send it; nothing is emailed |
| Answer a request | The person opens Sign in, then Sign up, then Request an invite, and sends name and email. Their request shows in the same Invites section; press Invite to turn it into a link |

A link works once and lasts 7 days. An account sees only its own files.

## 5. Sign in from Home

| Where | What it does |
|---|---|
| Home, the account chip at the foot of the left rail, Sign in... | Opens the Sign in window |
| The window's three sides | Sign in (email, password), Create account (from an invite link), Request an invite (name, email) |
| An old address: `/signin`, `/join`, `/account` | Redirect to Home and open the window (`/account` only goes Home) |
| Sign out | The same chip, once signed in: its menu shows the name, the plan and Sign out. The files stay on this device |

A session lasts 90 days and is kept in this browser under `kol.fxr.library-session`: the token and the user, never the password.

## 6. What follows the account, and what does not

| Follows the account | Does not |
|---|---|
| Every library file of every kind, with its versions (newest 30 a file) | The draft autosave: it stays in the browser |
| Name and picture (Settings tab, Profile) | The theme (`kol-theme`) and the app settings (`kol-editor-settings`): both stay per browser |
| The account's invites and open requests | The session itself: each browser signs in on its own |

The `users` table has a `prefs` column and `PATCH /api/me` accepts it, but the app sends only name and picture today, so no preference travels with the account.

### One account for every app

The account is for every KOL app that signs in through `kol-fxr-api` (kol-vdr since 2026-12-31): one email and one password. A session is per app: signing in to one app does not sign the others in. The name and the picture changed in one app change in all. Invites are made in fxr only. The routes the other apps rely on: [[../01-services/INDEX|services]], The routes other apps rely on.

## 7. Verification

- `https://fxr-api.kolkrabbi.io/api/me` with no token answers `{"error":"unauthorized"}`.
- Signed out, Home shows only what is in this browser; signed in, the account's files come back.
- The same invite link opened a second time says "this invite link is used or expired".

## Code map

| File | What it holds |
|---|---|
| `scripts/invite.mjs` | Mints an invite straight into the database (`--local` for the local one), prints the link |
| `api/src/index.js` | Sign up, sign in, invites and requests |
| `src/App.jsx` | The old account addresses and where they now go |
| `src/editor/app/SettingsHost.jsx` | Opens the Sign in window on `?signin` or `?invite=` |
| `src/editor/app/WindowSignIn.jsx` | The Sign in window |
| `src/editor/shell/windows/Profile.jsx` | Profile (picture, name, email) and Invites |
| `src/editor/library/libraryApi.js` | The session and every call to the Worker |
