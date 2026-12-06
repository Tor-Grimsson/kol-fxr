---
title: Operations
type: index
status: active
updated: 2026-12-03
description: The repo's machinery, beside the subject docs: services, cloud sessions, accounts, the gates that close a piece of work, and where copied code came from.
tags:
  - project/kol-fxr
  - domain/operations
  - domain/build
aliases:
  - operations
related:
  - "[[../documentation/00-overview/INDEX|overview]]"
  - "[[01-services/INDEX|services]]"
  - "[[02-cloud-sessions/INDEX|cloud sessions]]"
  - "[[03-accounts-rollout/INDEX|accounts]]"
  - "[[04-gates/INDEX|gates]]"
  - "[[05-sources/INDEX|sources]]"
  - "[[06-the-mac-app/INDEX|the Mac app]]"
  - "[[07-archive/INDEX|archive]]"
  - "[[08-the-figma-file/INDEX|the Figma file]]"
---

# Operations

How kol-fxr is run, built, checked and shipped. The subject docs (what the app is) are in [[../documentation/00-overview/INDEX|the overview]]; this folder is the machinery around it. The stack is React 19, Vite 8, Tailwind 4 and pnpm, with the KOL packages taken from npm as an ordinary consumer (`package.json`).

## The eight entries

| # | Entry | What it holds |
|---|---|---|
| 01 | [[01-services/INDEX\|Services]] | Every service the app touches: the host, the Worker and its 14 routes, the database and its 6 tables, the media bucket, fonts, sign-in |
| 02 | [[02-cloud-sessions/INDEX\|Cloud sessions]] | Working on the repo from a claude.ai container: authorship, the branch and its handoff, deploy, house rules |
| 03 | [[03-accounts-rollout/INDEX\|Accounts]] | Bringing the database and the Worker up, the first invite, adding people, what follows an account |
| 04 | [[04-gates/INDEX\|Gates]] | What closes a piece of work: the build, the 34 checks, the docs check, the walk of the built app, where pictures and scratch go |
| 05 | [[05-sources/INDEX\|Sources]] | What was copied in from other repos, what fxr never writes back to, the KOL packages and their pins |
| 06 | [[06-the-mac-app/INDEX\|The Mac app]] | Running and building fxr as a Mac app, placing ffmpeg, rendering video to a folder as a PNG sequence, ProRes 4444 or H.264, the queue, what differs from the browser |
| 07 | [[07-archive/INDEX\|Archive]] | Every archive taken off this machine, what each holds, and where files that are not in git live |
| 08 | [[08-the-figma-file/INDEX\|The Figma file]] | The fxr--kol Figma file: its nine screens, the library part each one uses, the check that reads them against the built app, and the overrides fxr keeps |

## How do I

Every command is run from the repo root.

| I want to | Run |
|---|---|
| run the app with its Worker and Sign in | `pnpm dev` |
| run the app alone, no account server | `pnpm dev:app` |
| build it | `pnpm build` |
| look at the build | `pnpm preview` |
| run every check file | `pnpm checks` |
| check the docs | `pnpm docs:check` |
| deploy the app | push `main`: Vercel builds it (a project setting, not in the repo) |
| deploy the Worker | `pnpm api:deploy` |
| apply the schema to the live database | `pnpm api:schema` |
| mint the first invite link | `pnpm api:invite` |
| copy the app's icons in from the KOL icon package | `pnpm icons` |
| run the Mac app | `pnpm mac` |
| build the Mac app | `pnpm mac:build` |
| install the Mac app | drag `src-tauri/target/release/bundle/macos/FXR.app` into Applications |
| place ffmpeg in the Mac app | `pnpm mac:ffmpeg <path>` |

`pnpm dev` applies `api/schema.sql` to wrangler's local SQLite, starts the Worker on port 8787, then starts Vite with `VITE_FXR_API` pointed at it (`scripts/dev.mjs`). Ctrl+C stops both. With `VITE_FXR_API` unset the app keeps its library in the browser and offers no Sign in.

## Where things are

| Path | What it holds |
|---|---|
| `package.json` | The scripts above and the pinned dependencies |
| `vite.config.js` | Plugins, the dependency exclusions, the `/media` proxy in dev and preview |
| `vercel.json` | The two rewrites on the live host: `/media` to the CDN, and the single page fallback |
| `pnpm-workspace.yaml` | Which packages may run a build script, and the release-age exemption for `@kolkrabbi/*` |
| `api/` | The Worker (`api/src/index.js`), its `wrangler.toml`, `schema.sql` and `migrations/` |
| `scripts/` | `dev.mjs`, `invite.mjs`, `icons.mjs`, `docs.check.mjs`, and five generator tools |
| `src/**/*.check.mjs` | The 34 check files, listed in [[04-gates/INDEX\|gates]] |
| `_local/` | `retired/`, `tmp/`, `screenshots/` and `trash/`; gitignored. The rule is in `_local/README.md` |

## History

- 2026-11-29: rewritten as the section's front door. The old build story described a library build, a loader package and a fonts rewrite that no longer exist; its still-true parts moved to [[04-gates/INDEX|gates]].
