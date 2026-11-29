---
title: Deploy
type: reference
status: active
created: 2026-10-09
updated: 2026-11-29
verified: 2026-11-29
description: The cloud builds and verifies; Vercel ships main; the Worker and the database schema ship from a local machine
tags:
  - project/kol-fxr
  - domain/workflow
  - domain/build
  - audience/agency-internal
aliases:
  - cloud-deploy
related:
  - "[[INDEX|Cloud sessions]]"
  - "[[02-branch-and-handoff|Branch and handoff]]"
  - "[[../INDEX|Operations]]"
  - "[[../01-services/INDEX|Services]]"
  - "[[04-working-here|Working here]]"
  - "[[../04-gates/INDEX|Gates]]"
  - "[[../03-accounts-rollout/INDEX|Accounts]]"
sources:
  - package.json
  - vercel.json
  - api/wrangler.toml
  - api/schema.sql
  - api/src/index.js
  - scripts/dev.mjs
---

# Deploy

Nothing is published to npm from this repo (`package.json` is `private`). Two things deploy, and a cloud container can do neither: it has no Vercel or Cloudflare credentials.

| What | How it ships | Who |
|---|---|---|
| The app (`fxr.kolkrabbi.io`) | Vercel builds `main` on push (a project setting; `vercel.json` holds only the rewrites) | the user's push ([[02-branch-and-handoff\|Handoff]]) |
| The Worker (`fxr-api.kolkrabbi.io`), `api/src/index.js` | `pnpm api:deploy` | locally, after the push |
| The database tables, `api/schema.sql` | `pnpm api:schema` | locally, before the Worker if both changed |
| An older database | `pnpm api:migrate` once for accounts; `pnpm api:versions` for versions (it also deploys the Worker) | locally |
| The first account after a fresh database | `pnpm api:invite` | locally; see [[../03-accounts-rollout/INDEX\|Accounts]] |

## In the cloud

- Run the gates in [[../04-gates/INDEX|Gates]]: `pnpm build`, `pnpm checks`, `pnpm docs:check`, all green before the last commit.
- Verify on the built bundle: `pnpm preview`, not `pnpm dev`.
- `pnpm dev` starts the app and a local Worker together. `pnpm dev:app` runs the app alone, with no Sign in.
- A change under `api/` is checked in Node against a stub `env` (the Worker is a plain `export default { fetch }`), never by deploying.
- No `@kolkrabbi/*` bump unless the plan asks for one. A bump is `pnpm add <package>@<x.y.z> --save-exact`.
- The live app finds the Worker through `VITE_FXR_API`, set in the Vercel project.

## Handoff

The session's last message says, after the git steps: whether the Worker or the schema changed (so whether `pnpm api:schema` or `pnpm api:deploy` is owed), and which `@kolkrabbi/*` versions moved.

## Code map

| File | What it holds |
|---|---|
| `package.json` | The `api:*` scripts and the exact pins |
| `vercel.json` | What Vercel serves besides the build |
| `api/wrangler.toml` | The Worker's name, domain and database binding |
| `api/schema.sql` | The tables `pnpm api:schema` applies |
| `scripts/dev.mjs` | What `pnpm dev` starts |
