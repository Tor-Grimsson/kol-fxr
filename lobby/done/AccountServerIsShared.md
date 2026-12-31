# fxr's account server signs people in to other apps: log it

**Staged:** 2026-12-31 · from a kol-vdr session (`~/dev/projects/_incoming/kol-v1dr`)
**Change:** docs only: one section in two docs

---

## The problem, in one case

`docs/operations/01-services/INDEX.md` and `docs/operations/03-accounts-rollout/INDEX.md` describe `kol-fxr-api` as fxr's alone. Since 2026-12-31 kol-vdr (https://vdr.kolkrabbi.io) signs in through it, and kol-monitor and kol-chess have tickets to do the same. A change to those routes, made with only fxr in mind, now locks people out of another app.

kol-vdr's server, `kol-vdr-api` (`~/dev/projects/_incoming/kol-v1dr/api/`), is the pattern. It has no users: a Worker service binding, `[[services]] binding = "ACCOUNTS" service = "kol-fxr-api"`, passes `POST /api/auth/signin`, `POST /api/auth/signout` and `GET`/`PATCH /api/me` on unchanged, and each other request asks `/api/me` whose token it is. As the call is from server to server, fxr's `ALLOWED_ORIGINS` does not change. Its D1 holds only the app's own rows, by `user_id`.

## The fix

Log in the services doc that the four routes above are used by other apps, name `kol-vdr-api`, and say that their answers (`{ token, expiresAt, user: { id, email, name, avatar, prefs } }` and `{ user }`) are a contract. In the accounts doc: one email and password for every app, a session per app, and the name and picture changed in one app change in all. Invites are still made in fxr only.

## Rejected alternative

Letting each app's page call `fxr-api` itself: every new app would then need its address in fxr's `ALLOWED_ORIGINS` and a deploy of fxr's server.

## Definition of done

- [ ] The services doc names the apps that use the server and the routes they rely on
- [ ] The accounts doc says one account is for every app

## ✅ RESOLUTION: 2026-12-31

Written (plan 126 2.2). `docs/operations/01-services/INDEX.md`, The routes other apps rely on: the apps, the service binding, the four routes and their answers as a contract. `docs/operations/03-accounts-rollout/INDEX.md`, One account for every app: one email and password, a session per app, name and picture shared, invites in fxr only. Docs only, no release.
