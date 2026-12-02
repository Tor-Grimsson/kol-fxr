---
title: The account
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: Signing in, joining by invite, the profile and invite links; what syncs to the account and when, the merge rule, what never syncs, what happens signed out; and what the worker stores (14 routes, 6 tables).
tags:
  - project/kol-fxr
  - editor/persistence
  - integration/cloudflare
aliases:
  - account
  - sign-in
  - sync
related:
  - "[[INDEX|files and accounts]]"
  - "[[01-a-file|a file]]"
  - "[[02-saving-and-versions|saving and versions]]"
  - "[[05-settings-and-theme|settings and theme]]"
  - "[[06-storage-map|the storage map]]"
  - "[[../02-home-and-library/02-folders-trash-and-search|folders, Trash and search]]"
  - "[[../../operations/01-services/INDEX|services]]"
  - "[[../../operations/03-accounts-rollout/INDEX|accounts rollout]]"
covers:
  - the Sign in window
  - sign-up by invite
  - sync, merge and what stays local
  - the worker's routes and tables
sources:
  - src/App.jsx
  - src/editor/app/WindowSignIn.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/files/account.js
  - src/editor/library/libraryApi.js
  - src/editor/library/mergeRemote.js
  - src/editor/library/mergeRemote.check.mjs
  - src/editor/library/LibraryProvider.jsx
  - src/editor/shell/windows/Profile.jsx
  - src/editor/nav/AccountMenu.jsx
  - src/editor/ui/HomeRail.jsx
  - src/editor/pages/Home.jsx
  - src/editor/files/versions.js
  - src/editor/files/places.js
  - src/editor/lib/appSettings.js
  - api/src/index.js
  - api/schema.sql
  - api/wrangler.toml
---

# The account

An account puts your library on a server so a second browser sees the same files. You can use every screen without one: the library is the browser's own until you sign in. The server is a small Cloudflare worker, `fxr-api.kolkrabbi.io`, with one D1 database. Deploying it is in [[../../operations/01-services/INDEX|services]] and [[../../operations/03-accounts-rollout/INDEX|accounts rollout]]; this doc says what the app does with it.

## Turning it on

The app calls `setLibraryApi(import.meta.env.VITE_FXR_API)` once (`src/App.jsx` line 14). With `VITE_FXR_API` unset, nothing syncs and the Sign in window says "Accounts are not configured on this build." (`WindowSignIn.jsx`).

## Signing in and joining

Sign-up is by invite only. The Sign in window (`src/editor/app/WindowSignIn.jsx`, a window in the kolbox look) has three sides.

| Side | Title | Fields | Button | Link at the foot |
|---|---|---|---|---|
| Sign in | Sign in | Email, Password | Sign in | "Don't have an account? Sign up": goes to Create account when the address has an invite, else to Request an invite |
| Create account | Create account | Name, Email, Create Password, Confirm Password | Create | "Already have an account? Sign in" |
| Request an invite | Request an invite | Name, Email | Request | "Already have an account? Sign in" |

| Check | Message |
|---|---|
| Passwords differ | The passwords do not match. |
| Under 8 characters | The password needs at least 8 characters. |
| Wrong email or password | Wrong email or password. |
| Request sent | Request sent. |

### How the window opens

| Way in | Result |
|---|---|
| Home's account chip, signed out, menu row Sign in… | Sign in (`pages/Home.jsx`, `accountMenu`; the chip is `nav/AccountMenu.jsx` on `ui/HomeRail.jsx`) |
| The `kolbox:sign-in` event | Signed out: the window. Signed in: the question "Sign out? Your files stay on this device." with a Sign out button (`app/SettingsHost.jsx`) |
| An invite link, `/join?invite=<token>` | Create account |
| `/join` with no invite | Request an invite |
| `/signin` | Sign in |
| `/account` | Home, no window; the Profile is in Settings |

`/signin`, `/join` and `/account` are old addresses; `src/App.jsx` (lines 22 to 30) rewrites them to Home with `?signin` or `?invite`, which `SettingsHost` turns into the window. Closing the window spends the link (`clearLink`).

### The session

| Part | The code |
|---|---|
| Token | 32 random bytes, valid 90 days (`SESSION_MS`, `api/src/index.js` line 45); the worker stores only its SHA-256 |
| Kept in the browser | `kol.fxr.library-session`: `{ base, token, expiresAt, user }`. Never the password. A reload restores it when `base` equals the API and it has not expired (`libraryApi.js`, `restoreSession`) |
| On restore | Hydrates the library and refreshes the user from `GET /api/me`, so a profile edited elsewhere shows |
| Sign out | Removes the stored session, calls `POST /api/auth/signout`, keeps every local file. A 401 anywhere also signs out |
| Password | At least 8 characters; PBKDF2-SHA256, 100,000 rounds (`PBKDF2_ITERATIONS`, line 47) |

### Profile and invites

Signed in, the Settings window's first sections are Profile and Invites (`shell/windows/Profile.jsx`); the phone's Settings carries the same.

| Row | Does |
|---|---|
| Picture | Pick an image: it is cropped to a 256 px square webp and saved. Click the picture to remove it. The worker refuses a data URL over 200,000 characters (`AVATAR_MAX`) |
| Name | Saved on Enter or on leaving the field; the worker keeps 80 characters |
| Email | Shown, not editable |
| New invite link | Makes a one-use link good for 7 days (`INVITE_MS`, line 46) and shows it to copy; nothing is emailed |
| Requests | Each open request from Request an invite is listed with an Invite button that turns it into its own link |

## What syncs

The account holds your library files, nothing else of yours except their versions. The app writes it in two ways.

**Push.** Each explicit write sends one change to the account after the local write, and does not wait: add, update, rename, set cover, duplicate (a put) and remove (a delete). Autosave's write is one of these. A failed push logs a warning and is reconciled by the next merge; a 401 signs you out (`LibraryProvider.jsx`, `push`). Write, Monitor, Type and the Tuner push the same put on their own saves.

**Pull.** The library is fetched and merged when you sign in or sign up (`open`), when a stored session is restored on load, and whenever a screen mounts its provider under a session (`LibraryProvider.jsx`, the effect on `session`). The merged library is written to storage at once, so Home and the Library show the account's files when sign-in returns.

Versions go up one row each when kept, and any made signed out or offline go up at the next sign-in (`versions.js`, `uploadPendingVersions`).

### The merge rule

`mergeRemote(local, rows)` in `src/editor/library/mergeRemote.js`, per kind and per file id, comparing `updatedAt` (else `savedAt`):

| Case | Result |
|---|---|
| Local only | Kept, and pushed up |
| Remote only, live | Added locally |
| Both, remote newer | Remote copy replaces the local |
| Both, local newer | Local kept, and pushed up |
| Same stamp | Local kept, nothing sent |
| Remote deleted, remote tombstone newer | Dropped locally |
| Remote deleted, local newer | Local kept, and pushed up (the delete is undone) |
| A shipped file or a Home example (`shipped` or `sample`) | Kept locally, never sent |
| A name matching a walk script's save (`Plan08 `, `Sync A <13 digits>`, `Morph W <13 digits>`) | Never merged in; removed from the account |

The worker repeats the rule on its side: a put older than the stored row changes nothing, and a row belongs to its owner (`PUT /api/documents/:id`). The check beside the rule, `src/editor/library/mergeRemote.check.mjs`, covers the merge and the version merge (`mergeVersions`: one row per id, newest first, 30 at most); it passes.

The first account that signs up claims every row that has no owner, the library from before accounts (`api/src/index.js`, in the sign-up branch).

### What never syncs

| What | Why, and where |
|---|---|
| The Editor's and Labs's drafts | The draft is the browser's safety copy; the worker's own header says the draft autosave never reaches it |
| Shipped files, and your renames and removals of them | `shipped` files and `ship:` ids are skipped (`isShippedOp`); the overrides are `kol.editor.library.shipped.v2` |
| Type samples and Tuner examples | Never in the library (`library/files.js`) |
| Home's examples | Marked `sample` (kept by the library's validator since plan 77 1.3), skipped by push and merge; see [[01-a-file|a file]] |
| The theme (`kol-theme`) | A browser key |
| Workspaces, the dock's height, the chrome, rulers, recent searches, the Type canvas layers, Write's viewer state | Browser keys, listed in [[06-storage-map|the storage map]] |

### What travels in the account's prefs

Since plan 77 1.5 the account's `prefs` column (merged key by key by `PATCH /api/me`) holds two things besides the files.

| Key | What | How it syncs |
|---|---|---|
| `prefs.places` | Folders, which folder a file is in, what a file keeps, Trash and stars (`files/places.js`) | Every change is stamped `at` and goes up while signed in; at sign-in the newer side wins whole (`files/placesSync.js`). Two devices changed offline keep the later one's places |
| `prefs.settings` | The app settings (`kol-editor-settings`) | `App.jsx` hands the account to the settings store: at sign-in the account's copy lands and wins, an account with none takes this browser's, every change goes up |

## Signed out

The library is the browser's, in `kol.editor.library.v3`. Every screen works. Saves stay local; versions are kept in the browser; Sign in is a menu row, never a gate. Signing in later merges the two copies as above, so work made offline goes up. Sign out leaves every file on the device ("Your files stay on this device.").

## What the worker stores

`api/src/index.js` serves 14 routes over 6 tables in D1 (`api/schema.sql`), as the file's header lists them. CORS allows the app's origin and any localhost port.

| Route | Does | Needs a session |
|---|---|---|
| `POST /api/auth/signin` | Email and password, returns token and user | No |
| `POST /api/auth/signup` | Invite, email, name, password; the invite is spent in the same batch | No, needs an invite |
| `POST /api/auth/signout` | Ends the session the request carries | No |
| `POST /api/invite-requests` | Anyone asks for an invite; one open request per email, at most 200 open (`REQUESTS_MAX`) | No |
| `GET /api/me` | The signed-in user | Yes |
| `PATCH /api/me` | `{ name?, avatar?, prefs? }` | Yes |
| `POST /api/invites` | Mints a sign-up token, 7 days | Yes |
| `GET /api/invite-requests` | The open requests | Yes |
| `POST /api/invite-requests/:id/invite` | Mints a link for that request and closes it | Yes |
| `GET /api/documents` | The user's rows, tombstones included | Yes |
| `PUT /api/documents/:id` | Upsert `{ kind, name, spec, updatedAt }`; an older put is a no-op | Yes |
| `DELETE /api/documents/:id` | Tombstone: `deleted = 1`; the file's versions are deleted | Yes |
| `GET /api/versions?file=:id` | That file's versions, newest first | Yes |
| `PUT /api/versions/:id` | One version; the same id twice is a no-op, the newest 30 a file are kept, none within 5 minutes of another | Yes |

| Table | Holds |
|---|---|
| `documents` | `id`, `kind` (the slot, `preset` for files), `name`, `spec` (the file as JSON), `updated_at`, `deleted`, `user_id` |
| `users` | `id`, `email` (unique), `name`, `avatar`, the password hash and salt, `prefs`, `created_at` |
| `sessions` | `token_hash`, `user_id`, `expires_at` |
| `invites` | `token`, `created_at`, `expires_at`, `used_by` |
| `invite_requests` | `id`, `name`, `email` (unique), `created_at`, `handled_at` |
| `versions` | `id`, `user_id`, `file_id`, `at`, `recorded_at`, `item` |

## Code map

| File | What it holds |
|---|---|
| `src/App.jsx` | `setLibraryApi`, the old account addresses, the `account` handed to the editor |
| `src/editor/app/WindowSignIn.jsx` | The Sign in window, three sides |
| `src/editor/app/SettingsHost.jsx` | Opens the window; the sign-out question |
| `src/editor/files/account.js` | The host account's reads: `sessionUser`, `signOut` |
| `src/editor/library/libraryApi.js` | The session, sign in and up, profile, invites, the D1 backend |
| `src/editor/library/mergeRemote.js` | The merge rule and `mergeVersions`; check beside it |
| `src/editor/library/LibraryProvider.jsx` | Push on each verb, pull on a session |
| `src/editor/shell/windows/Profile.jsx` | Profile and Invites |
| `src/editor/nav/AccountMenu.jsx`, `src/editor/ui/HomeRail.jsx` | The account chip and its menu |
| `api/src/index.js`, `api/schema.sql`, `api/wrangler.toml` | The worker, its tables, its binding |
