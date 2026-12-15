---
title: Sources
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: What was copied into this repo from other repos, where each came from and when, what changed on the way in, the KOL packages still read from npm, and the rule that fxr never writes back.
tags:
  - project/kol-fxr
  - domain/operations
aliases:
  - sources
  - 05-sources
  - operations/05-sources
related:
  - "[[../INDEX|operations]]"
  - "[[../04-gates/INDEX|gates]]"
sources:
  - src/App.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
  - src/typelab/TypeScreen.jsx
  - src/tune/engine/index.js
  - src/tune/engine/canvas.check.mjs
  - src/tune/LibraryPicker.jsx
  - public/tune/svg-library.json
  - src/generate/lineSwell/engine/index.js
  - src/generate/lineSwell.organized.fixture/boards.json
  - src/generate/lineSwell.first.fixture/source.js
  - src/generate/lineSwell/waveOrganism.js
  - src/generate/lineSwell.motion.check.mjs
  - src/monitor/hooks/useLibraryStore.js
  - node_modules/@kolkrabbi/kol-hardware/src/frames/ModuleFrame.jsx
  - scripts/icons.mjs
  - package.json
---

# Sources

Several folders of this repo started as a copy of code in another repo. Once copied, the code is fxr's own and is changed here. Nothing flows the other way: fxr never writes to the repo a folder came from. The dates are the ones the files themselves carry; where a file names no date for the copy, the cell says so.

## The rule

| Rule | Meaning |
|---|---|
| Never written back | fxr does not write under kol-ds-ui, kol-branding, kol-foundry or kol-monitor, or any repo but this one. A change the origin should have is raised to it, not made there |
| Copied code is fxr's | A copied folder is edited here, in fxr's style and on fxr's frame. It is not kept in step with its origin |
| The KOL packages are pinned | Exact versions, no linking, bumped only on his word |
| A copy keeps its note | The head of the copied file names the origin and what changed; a new copy does the same |

## What was copied in

| Folder here | Came from | When | What changed on the way in |
|---|---|---|---|
| `src/` (the Editor and the frame) | kol-ds-ui, the design editor package, version 0.49.1, its source | 2026-11-27 (header of `src/App.jsx`) | Became this repo's own source under the kolbox style. The editor before kolbox waits in `_local/retired/061-local-editor/`. The package is no longer a dependency (`.kol/llm-context/ARCHITECTURE.md` section 2) |
| `src/writer/` | kol-ds-ui, `apps/folio/src/folio` | 2026-11-28 (header of `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx`) | Folio's Frame, Masthead and search were cut; shelves and documents are fxr's library (`fxrClient.js`); routes are fxr's hash (`route.jsx`); laid out again on the Editor's frame |
| `src/typelab/` | kol-foundry, `tools/kol-typelab`: its engine and canvas | the screen is dated 2026-11-28 (header of `src/typelab/TypeScreen.jsx`); the copy's own date is not recorded | The lab's own workspace frame stayed behind; the screen sits on the Editor's frame; a project is a library file of kind type, no longer the lab's own browser key |
| `src/tune/engine/` | kol-branding, the reorganized Line Swell canvas, in `05-logo-shapes` | 2026-11-29 (header of `src/tune/engine/index.js`) | Ported as pure functions: settings in, SVG paths, labels and numbers out; no React, no colour. Replaced the old tuner package. Differences from that package are listed in `src/tune/engine/parity.check.mjs` (effect is 0 to 1; an SVG of several parts is read part by part) |
| `src/tune/engine/canvas.check.mjs` | kol-branding, `05-logo-shapes/_files/checks` (the canvas's System and comb checks) | 2026-11-29 (its header) | Carried as functions of an engine, run on fxr's engine |
| `public/tune/svg-library.json` | kol-branding, `docs/documentation/05-logo-shapes/_files/canvas-organized/project/svg-library.js` | 2026-11-29 (the file's own `source` field) | Copied as it is into JSON: 151 marks (flow, piano, pshape, radial), fetched the first time From the library... opens |
| `src/generate/lineSwell/engine/` | kol-branding, `05-logo-shapes/_files/canvas-organized/project/line-swell.js`, the reorganized Line Swell canvas | 2026-11-29 (plan 76 W4.2, headers of each module) | Verbatim in one module per family. The board's pixel read-back is the first port's field scan; the canvas's workarounds (the saved-settings copies, the slots in browser storage, the renames, switches as buttons) are left behind, and the five offset boards take direct values |
| `src/generate/lineSwell.organized.fixture/` | the same folder: `line-swell.js`, `wave-organism.js`, and `boards.json` read from its boards by `spec/build.mjs` | 2026-11-29 | The reference the engine and export checks run against |
| `src/generate/lineSwell.first.fixture/` | fxr's first port (`source.js`, until 2026-11-29 the engine in `lineSwell/`) and the spec it shipped with | 2026-11-19, moved 2026-11-29 | Read by the checks only, so a file saved on the first engine is held to draw as it did |
| `src/generate/lineSwell/waveOrganism.js` | the same canvas, `wave-organism.js` | not recorded in the file | Verbatim; the wrapper became a module with the same three drawings |
| `src/generate/lineSwell.motion.fixture/` | kol-ds-ui, `_tmp/2026-11-19-line-swell/live-motion/project` | not recorded (the origin folder is dated 2026-11-19) | Copied as the reference the motion check compares against; it is test data, not app code |
| `src/monitor/` | kol-monitor, the rack | 2026-11-28 (headers of `src/monitor/hooks/useLibraryStore.js`) | The sheet is kolbox's one sheet; a patch is an fxr library file, not Monitor's own list; module pages and seeded starters were left out; `modules/utility/ModuleFrame.jsx` is lifted from Monitor's `modules/utility/Module.jsx` |

The originals Monitor's copy left out are in `_local/retired/063-monitor-copy-left-out/`.

## What `pnpm icons` copies

`scripts/icons.mjs` copies the fxr identity set (touch icons, favicon, share image) out of the installed `@kolkrabbi/kol-icons` into `public/touch-icons/`, `public/favicon/` and `public/og/`. A new mark is drawn in kol-ds-ui and arrives on the next bump of that package.

## The KOL packages read from npm

Nothing is copied here: these are installed, pinned to an exact version in `package.json`, and read from `node_modules/@kolkrabbi/`. `pnpm-workspace.yaml` exempts `@kolkrabbi/*` from the release-age delay.

| Package | Pinned | Held as | Files in `src/` that import it |
|---|---|---|---|
| `@kolkrabbi/kol-component` | 0.381.0 | devDependency | 215 |
| `@kolkrabbi/kol-icons` | 0.74.1 | devDependency | 43 |
| `@kolkrabbi/kol-hardware` | 0.11.1 | devDependency | 16 |
| `@kolkrabbi/kol-framework` | 0.74.1 | devDependency | 7 (and `vite.config.js`) |
| `@kolkrabbi/kol-theme` | 0.227.0 | devDependency | 4, stylesheets |
| `@kolkrabbi/kol-media-client` | 0.7.0 | devDependency | 2 |
| `@kolkrabbi/kol-brand` | 0.2.0 | devDependency | 1 |
| `@kolkrabbi/kol-search` | 0.3.0 | dependency | 1 |

The counts are files under `src/` whose text names the package, `index.html` and `vite.config.js` included where noted. The line between what fxr takes from the design system and what it owns is held by `src/ownership.check.mjs` ([[../04-gates/INDEX|gates]]).

| Rule for the packages | |
|---|---|
| Pinned exact | no `^` or `~` on a `@kolkrabbi/*` line; a bump is `pnpm add <package>@<x.y.z> --save-exact` |
| No linking | no `link:` or `file:` in `package.json`; the version on npm is the version used |
| Bumped on his word | not for a plan's sake; the move is reported as old and new versions |

## Code map

| File | What it holds |
|---|---|
| `src/App.jsx` | The head that says the Editor is this repo's source |
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` | The head naming Folio as the writer's origin |
| `src/typelab/TypeScreen.jsx` | The head naming the foundry's type lab |
| `src/tune/engine/index.js` | The head naming the reorganized canvas |
| `src/tune/engine/parity.check.mjs` | The listed differences from the old tuner package |
| `src/generate/lineSwell/engine/core.js` | The head naming the reorganized canvas and what changed |
| `src/monitor/hooks/useLibraryStore.js` | The head saying what Monitor's library became |
| `public/tune/svg-library.json` | The 151 marks and their `source` field |
| `scripts/icons.mjs` | The identity set copy |
| `package.json` | The pins |
