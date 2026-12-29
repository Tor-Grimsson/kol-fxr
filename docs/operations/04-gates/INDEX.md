---
title: Gates
type: playbook
status: active
updated: 2026-12-29
verified: 2026-11-29
audience: internal
description: What closes a piece of work in this repo: the build, the 49 check files, the docs check, the walk of the built app, where pictures and scratch go, and the rule that nothing is deleted.
tags:
  - project/kol-fxr
  - domain/operations
  - domain/build
aliases:
  - gates
  - 04-gates
  - operations/04-gates
related:
  - "[[../INDEX|operations]]"
  - "[[../05-sources/INDEX|sources]]"
  - "[[../02-cloud-sessions/04-working-here|working here]]"
sources:
  - package.json
  - vite.config.js
  - pnpm-workspace.yaml
  - scripts/docs.check.mjs
  - .gitignore
---

# Gates

A piece of work is closed when the gates below pass and its pictures and scratch are where they belong. Each gate is one command.

| Gate | Command | Passes when |
|---|---|---|
| Build | `pnpm build` | Vite builds `dist/` without an error |
| Checks | `pnpm checks` | the check files that cover what changed exit 0; it prints `green`, or that nothing changed |
| Docs | `pnpm docs:check` | 0 findings; the docs gate is below |
| Walk | `pnpm preview` | every screen of the built app opens and the console shows 0 errors |

## 0. Prerequisites

- `pnpm install` has run. `pnpm-workspace.yaml` lets `esbuild` and `workerd` run their build scripts (`allowBuilds`); pnpm 11 stops `pnpm dev` and `pnpm build` on any package whose build script is not approved there.
- No dev server is needed for the gates. A dev server proves nothing about the build.

## 1. Build

```
pnpm build
```

`package.json` has no `sideEffects` key and must not get one. The app relies on imports that register things (the generator packs), and a `sideEffects` list tells the bundler which imports it may drop. Dev does not drop them, so only a build, then `pnpm preview`, shows the difference.

`vite.config.js` keeps five KOL packages out of the dependency optimizer (`kol-icons`, `kol-component`, `kol-framework`, `kol-brand`, `kol-theme`), because they publish JSX and `kol-icons` builds its registry with `import.meta.glob`, which only expands in source files. The two CodeMirror and Markdown groups under `include` are pre-bundled by name so the Write screen does not reload the dev server on first visit.

## 2. Checks

```
pnpm checks
```

| Command | Runs |
|---|---|
| `pnpm checks` | the checks whose files changed since each last passed on this machine |
| `pnpm checks morph` | the checks with that word in their path |
| `pnpm checks --list` | nothing; it says what would run |
| `pnpm checks --all` | every check, and it is his to ask for |

It runs every `*.check.mjs` under `src/`, sorted by path, each each in its own `node`, four at a time (`scripts/checks.mjs`). All of them run; one that fails is run again alone, since a few hold a time limit (counted in their own processor time, so a busy machine does not fail them), and what still fails is printed as `FAIL <path>` with its output, and the last line is the count. To read a passing file's output, run it alone: `node src/tooltips.check.mjs`.

The 54 files, by folder, from each file's own head:

| Folder | File | What it holds |
|---|---|---|
| `src/` (2) | `middots.check.mjs` | No middot in `src/` with comments taken out, but the drawn characters it lists (ASCII ramps, the pixel font's glyph, a kinetic preset's set text); `--plant` catches 4 of 4 |
|  | `tooltips.check.mjs` | A tooltip only on a control with no name of its own: every `Tooltip`, its local wrappers and every `title=` read with Vite's JSX parser; fails on a tip over words (plan 77 W9) |
| `src/editor/color/` (1) | `palette.check.mjs` | A seed rolls the same palette twice; a roll's colours are one palette; a theme resolves as it did before |
| `src/editor/compose/` (8) | `autoLayout.check.mjs` | Auto layout's acceptance lines |
|  | `blend.check.mjs` | Blend maths |
|  | `cameraDrag.check.mjs` | Camera drag reaches the picture a picture-filled shape draws (`CHAIN_KEYS`), and the engine canvases swallow the press as it bubbles |
|  | `effectChain.check.mjs` | A Layer Effects binding resolves, the render tiers, Camera drag, `effectHost`, the dock's tracks (`layerTracks`) |
|  | `gradient.check.mjs` | Colour at a position on a ramp, handles, gradient SVG |
|  | `layerModel.check.mjs` | The migration to layer model 3 |
|  | `shapeMath.check.mjs` | Shape maths, the arc cases |
|  | `stroke.check.mjs` | Stroke and expand stroke geometry |
| `src/editor/compose/vector/` (1) | `pathMath.check.mjs` | 20 random curved paths: the box is the drawn curve's within 0.05 of a dense sampling; cut, bend, erase, point in polygon |
| `src/editor/files/` (2) | `openFile.check.mjs` | Every kind of file opens on its own screen, through the one open path (plan 77 1.2) |
|  | `placesSync.check.mjs` | Folders, Trash and stars with the account: the newer side wins whole (plan 77 1.5) |
| `src/editor/home/` (1) | `docCover.check.mjs` | A document cover's first lines: frontmatter stripped, line endings |
| `src/editor/lib/` (1) | `stillUpload.check.mjs` | Every image the Editor takes from a file goes through the 2048 webp downscale, none raw (plan 77 1.14) |
| `src/editor/library/` (1) | `mergeRemote.check.mjs` | The merge of the account's rows with the local library: newest wins, tombstones |
| `src/editor/morph/` (2) | `buildMorph.check.mjs` | The morph build over a parameter schema |
|  | `shape.check.mjs` | The Shape engine, on a 2D context stub |
| `src/editor/nav/` (1) | `spaces.check.mjs` | One list of screens, read by the rail, the search's Pages and the main menu (plan 77 1.8) |
| `src/editor/params/` (4) | `clock.check.mjs` | The render clock: a render steps exactly 1 / fps, each frame callback runs once per step, cancel works in both modes, time never runs backward across a render, hidden and shown waits |
|  | `clockReads.check.mjs` | No file in `src/loops`, `src/filters`, `src/kinetic` or `src/editor/compose` reads time on its own: 0 direct reads, all through `clock.js` |
|  | `rolls.check.mjs` | At most 12 knobs per rail tab and at most 10 non-colour values moved by Randomize all, on every preset of every loop |
|  | `schemas.check.mjs` | Every range slider's default sits in its range on the step grid, and every slider has a label |
| `src/editor/shell/export/` (1) | `render.check.mjs` | One stepping loop and one video encoder in `src/`, and 0 fixed waits in the files a render runs through |
| `src/editor/tabs/` (1) | `tabs.check.mjs` | The document tabs' moves: open, close to a neighbour, reopen in place, step (plan 77 10.1) |
| `src/filters/` (1) | `sweeps.check.mjs` | Every sweep shape and travel closes at u = 1; the origin moves the band |
| `src/generate/` (10) | `ascii.check.mjs` | The ASCII style: ramp order, vector only, 120 by 160 in 100 ms |
|  | `controls.check.mjs` | Randomness, smoothing, round ends: zero is identity, one seed is one picture |
|  | `field.check.mjs` | The field kit's sources against their formulas; Steps = 4 gives 4 values |
|  | `letter.check.mjs` | The letter mask: no mark's centre outside the letter; loads Right Grotesk Black |
|  | `lineSwell.check.mjs` | Every Line Swell form draws at its board's defaults; every preset draws its reference path |
|  | `lineSwell.engine.check.mjs` | Line Swell's engine against his reorganized canvas: shared boards string for string, the old loops unchanged, the new forms, tiles and slots (plan 76 W4) |
|  | `lineSwell.export.check.mjs` | A Line Swell mark at each of the 9 ratios: 1080 on the short side, the SVG his export frame writes (plan 76 4.4) |
|  | `lineSwell.motion.check.mjs` | Line Swell's motion in Labs against the canvas's live engine, read from the fixture folder beside it |
|  | `lineSwell.photoMark.check.mjs` | A Line Swell mark from a photo layer: the exported path maps back onto the canvas's (plan 77 5.3) |
|  | `stipple.check.mjs` | Stipple keeps its spacing: no two dots closer than 0.7 of Spacing |
| `src/loops/` (4) | `growth/growth.check.mjs` | The growing line grows, stays in the frame, never crosses itself |
|  | `life/life.check.mjs` | The Game of Life step matches known patterns |
|  | `math/pendulum.check.mjs` | The pendulum wave's maths |
|  | `shape/cubePattern.check.mjs` | The Cube pattern against Atlas Pattern 06: 0 px at 10 times, no jump on a control change, the tile and the loop (plan 76 W5) |
| `src/tune/engine/` (2) | `canvas.check.mjs` | The Line Swell canvas's own System and comb checks, run on fxr's engine |
|  | `parity.check.mjs` | The engine draws the 50 System and 50 Tuner sets the old engine package drew, but for the listed differences |
| `src/typelab/` (1) | `typelab.check.mjs` | Type: the nib's numbers roll only with the nib on; a removed named nib; a font read in; the recipe writes a knot's own nib (plan 77 W1) |
| `src/typelab/engine/` (1) | `stroke.check.mjs` | The nib's checks: stroke expansion, cross sections, contours |
| `src/` (2 more) | `controls.check.mjs` | Every control is KOL's: a plain button, select, input or textarea outside `scripts/controls.allow.json` fails |
|  | `pressAway.check.mjs` | Which presses let go of the field in focus (plan 90 3.7) |
| `src/deck/` (3) | `deck.check.mjs` | A deck of 3 slides goes out as PPTX, SVG and `.deck.json`, and the JSON reads back to the same deck |
|  | `deckOps.check.mjs` | The deck's own edits |
|  | `layouts.check.mjs` | The starter layouts: 8, unique, every layer inside the stage, every colour the deck's ramp |
| `src/docs/` (1) | `names.check.mjs` | The Names and icons doc against the app: every screen and part has its block, label, icon and lingo table |
| `src/editor/compose/` (1 more) | `background.check.mjs` | A background layer opens as a rectangle at its frame's box (plan 95 1.1) |
| `src/loops/` (1 more) | `moves.check.mjs` | Every preset changes over its loop or is marked `still` (plan 105 3.1); shaders, Penrose and the Distressor are counted, not judged |

Counted: 54, equal to `find src -name '*.check.mjs'`. A check added under `src/` joins `pnpm checks` by its name alone; this table is updated in the same change.

Most checks load a module through Vite's own loader, because the app's source imports without file extensions.

## 3. The docs gate

```
pnpm docs:check
```

Run on the whole vault it prints findings as `file:line  rule  what`, then a count per rule, and exits 1 on any. Run on a folder it skips the coverage rule: `node scripts/docs.check.mjs docs/operations`.

| Rule | It finds |
|---|---|
| `dead-path` | A backticked path under one of the code folders (`src/`, `public/`, `scripts/`, `api/` and the two others the script lists), or a root config file, that does not exist. Skipped for a record kept as written (see below) |
| `links` | A wikilink or embed that resolves to nothing (`broken-link`), has no display text (`bare-link`), or a sibling in `related:` that does not list the doc back (`one-way-related`) |
| `frontmatter` | A missing `title`, `type`, `status`, `updated` or `tags`; an unknown type or status; a tag outside the closed set or without `project/kol-fxr`; an H1 that is not the title; a playbook without `## N.` sections |
| `structure` | A folder with docs and no `INDEX.md`; numbering with a gap or a repeat; a folder mixing subfolders and loose docs; a name that is not kebab-case with a number prefix |
| `coverage` | A route, a switcher tile or a storage key named nowhere in the vault; a storage-map key that is in no file under `src/` (whole vault only) |
| `retired-word` | A middot, an emoji, an em or en dash as punctuation, "DS" for the design system, or a retired name from the script's own list, outside a research folder and a History section. Skipped entirely for a record kept as written (see below) |

A record kept as written is a doc with `status: archived` whose filename starts with an ISO date (the three 2026-07 records in `18-research`). `dead-path` and `retired-word` skip it, because it describes the code of its day. Every other rule still reads it.

Flags: `--rule=<name>` runs one rule, `--json` prints JSON, `--root=<dir>` reads another repo's layout. Exit 2 means a bad argument.

## 4. Walk the built app

```
pnpm build
pnpm preview
```

`pnpm preview` serves `dist/` with the same `/media` proxy as dev. Open the address it prints, with the browser console open, and visit each screen by its address:

| Screen | Address |
|---|---|
| Home | `#/home` |
| File | `#/editor` |
| Media | `#/media` |
| Library | `#/library` |
| Labs | `#/labs` |
| Morph | `#/morph` |
| Randomiser | `#/randomiser` |
| Write | `#/write` |
| Type | `#/type` |

On each: the screen draws, one real action works (open a file, change a parameter, press Play), and the console stays empty. The Dev page (`#/dev`) exists only under a dev server and is not part of the walk.

## 5. Pictures and scratch

| What | Where | Rule |
|---|---|---|
| A picture for him to look at | `_local/screenshots/` | numbered, kebab-case, in order (`144-tuner-effect-percent.png`); gitignored, because a picture can show an account's face |
| A picture a doc needs | `docs/documentation/<section>/_assets/` | a copy, never a move; a descriptive name unique across the vault |
| Scratch of a task: briefs, notes, verification output, working pictures | `_local/tmp/NNN-<what>/` | gitignored; nothing is emptied from here, what can go moves to `_local/trash/` first on his word; never the repo root |
| Code, assets and docs taken out of the tree | `_local/retired/NNN-<what>/` | gitignored; kept |

## 6. Nothing is deleted

A file, folder, asset or block of code that leaves the tree moves to `_local/retired/NNN-<what>/` (the next number up), and the move is said where it went. Nothing is removed with `rm`. `_local/trash/` takes a thing only after he has said so for it, and emptying it is his. A doc that leaves the vault moves to `_local/retired/074-docs-retired/` with its folders kept.

## 7. Verification

- `pnpm build` ends without an error.
- `pnpm checks` ends with `green`, or says nothing a check covers has changed.
- `pnpm docs:check` prints `docs: ok` for the whole vault.
- The walk shows 0 console errors on all 11 screens.
- The repo root holds no screenshot and no scratch file.

## Code map

| File | What it holds |
|---|---|
| `package.json` | The `build`, `preview`, `checks` and `docs:check` scripts |
| `scripts/docs.check.mjs` | The docs gate and its six rules |
| `vite.config.js` | The dependency exclusions the build relies on, the `/media` proxy for preview |
| `pnpm-workspace.yaml` | `allowBuilds` for `esbuild` and `workerd` |
| `.gitignore` | `_local/` (the old `_tmp/` and `_screenshots/` stay listed so a stray one is never committed) |
| `src/**/*.check.mjs` | The 49 check files in the table above |
