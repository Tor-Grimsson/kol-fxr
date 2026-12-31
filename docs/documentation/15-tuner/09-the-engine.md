---
title: The Tuner's engine
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: "The engine behind System and the Tuner: this repo's own source in src/tune/engine/, where it was ported from, its two check files, the two readers of an SVG and the effect scale stamp."
tags:
  - project/kol-fxr
  - domain/architecture
  - domain/generative
aliases:
  - tuner-engine
sources:
  - src/tune/engine/index.js
  - src/tune/engine/system.js
  - src/tune/engine/tuner.js
  - src/tune/engine/construct.js
  - src/tune/engine/guides.js
  - src/tune/engine/harmonies.js
  - src/tune/engine/specs.js
  - src/tune/engine/parity.check.mjs
  - src/tune/engine/canvas.check.mjs
  - src/tune/tune.js
  - src/tune/TunePanel.jsx
related:
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
---

# The Tuner's engine

The engine is the code that makes the forms. Settings go in; SVG paths, labels and numbers come out. It has no screen of its own and no colour. System, and the built-in crescent, run anywhere, including outside a browser. The Tuner reads an SVG (laid out in a page) or traces an image (on a canvas), so those need a browser.

## Where it came from

It was ported from the reorganized Line Swell canvas in kol-branding (the canvas's file of 2026-11-21): each function as it stands there, split by tool, with no window global, geometry only. kol-branding was only read; nothing in fxr writes back to it. The 151 library marks come from the same canvas, copied 2026-11-29 ([[05-sources-and-library|sources and the library]]). The settings tables are that canvas's own panels, as they stood.

## Two readers of an SVG

An SVG of several parts can be read two ways. The setting `svgByPart` says which.

| Reader | Used when | Does |
|---|---|---|
| By part | `svgByPart: true`, every form made from 2026-11-29 on | Each part that starts with its own `M` is measured alone, and the 8000 points of the reading are shared between the parts |
| The older reading | `svgByPart: false`, every form saved before then | Every part is measured on the whole path so far, as the package the engine replaced read it |

A form saved before 2026-11-29 has no stamp, so on opening it gets `svgByPart: false` and keeps the older reading for good, so it looks as it did. Reset keeps whichever it is. A new form is stamped `true`.

## The effect scale stamp

`effect` was 0 to 100 in the old package and is 0 to 1 in the engine. Settings saved from now on carry `effectScale: 1`. Settings with no stamp were saved on the old scale: on opening they are divided by 100 (clamped to 0 to 100 first) and stamped. The panel shows the share as a percent ([[03-the-tuner|the Tuner]]). The same door takes in a form from a file, a Tune row, a letter, and a saved form chosen in the Tune rail's menu. It also renames `unit` to `ladderUnit` and `drift` to `curveDrift`.

## The roll stamp

A roll sets every measure, the bar and the foot too, and one in five goes past zero ([[02-system|System]]). Generate's settings carry `rollAll: true`. A form saved on a roll before 2026-12-31 has no stamp, so on opening it gets `rollAll: false` and keeps the roll it was drawn on until another is picked (`systemSettings` in `src/tune/tune.js`).

## History

- 2026-11-19: the canvas's settings panels extracted into settings tables, which an earlier package carried and fxr consumed.
- 2026-11-29: the engine ported into this repo; the package left. The parity check proves the port against the package's digests.
- 2026-11-29: the Tuner became a screen of its own.
- 2026-12-31: `x`, `axisAt` and `footAt` go past zero, and a roll sets the bar and the foot, which the port had caught in a comment.

## Build notes

The engine is this repo's own source, in `src/tune/engine/`. It was ported from the file `docs/documentation/05-logo-shapes/_files/canvas-organized/project/line-swell.js`. The library marks come from that canvas's `svg-library.js`. The settings in `specs.js` are that canvas's own panels.

### The files

| File | Lines | Holds |
|---|---|---|
| `src/tune/engine/index.js` | 9 | The engine's one door: everything the screen imports |
| `src/tune/engine/system.js` | 100 | System: `system`, `systemMeasures`, `systemDrag`, `systemSeeds` (the 24 rolls) |
| `src/tune/engine/tuner.js` | 818 | The Tuner: the reader, the fit, the ladder, the corners, the curves, the comb, the readout lines; `tunerPresets`, `tunerDefaults`, `tunerVectors` |
| `src/tune/engine/construct.js` | 214 | Shapes on a harmonic grid, and the recipe language System writes in |
| `src/tune/engine/guides.js` | 62 | `grid`, `gridScore`, `keylines`, `GRIDS` |
| `src/tune/engine/harmonies.js` | 31 | The 15 harmonies and their divisions |
| `src/tune/engine/specs.js` | 23 | The settings tables: `systemSpec` (29), `tunerAdvancedSpec` (32), `tunerSpec` (8, the canvas's simple board), `systemSeedsSpec` (7), `systemHelp` |
| `src/tune/engine/util.js` | 18 | Small number helpers |
| `src/tune/engine/paritySets.js` | 55 | The 50 and 50 settings sets the parity check draws |
| `src/tune/engine/parity.fixture.json` | 373 | The digests those sets drew before the port |
| `src/tune/engine/parity.check.mjs` | 54 | The parity check |
| `src/tune/engine/canvas.check.mjs` | 112 | The canvas's own checks |

The panels in the app use `tunerAdvancedSpec` as the one board; `tunerSpec` is not mounted.

### The two check files

Run them in node. `pnpm checks` runs both with the rest of the repo's `*.check.mjs` files.

```
node src/tune/engine/parity.check.mjs
node src/tune/engine/canvas.check.mjs
```

| Check | Holds |
|---|---|
| `parity.check.mjs` | 200 sets: System's 50, and the Tuner's 50 drawn on 3 forms (the built-in crescent, an SVG read as vectors, an image traced from pixels). A digest of each is compared with what the earlier package drew before the port. 192 are the same; 8 differ on purpose (effect read as 0 to 1: crescent and the traced image, sets 20, 28, 36, 44). The SVG form through the older reader is 50 of 50 the same, and through the new reader all 50 differ on purpose. System and the crescent are drawn live; the two forms that need a browser are compared with digests recorded in Chrome |
| `canvas.check.mjs` | The canvas's own checks, run on this engine: `check-system` (180 cases of `join` flip against union with 0 stray or missing; random 1's axis with 0 unfilled samples; the 6 handles each move only their own measure, 6 of 6; and at rest read their own value, 6 of 6), `check-comb` (4 rows: worst height error under 0.06%), then measured rows on the crescent (0 radii off the ladder; the bezier joints; 500 random settings combinations drawn without an empty form or a message, 0 failed). The rows that need a picture or an SVG in a page are not held here |

Both print their last line, `parity.check: green` and `canvas.check: all green`.

### Readers and the stamp in code

`tunerVectors` in `src/tune/engine/tuner.js` holds the two readers. The `svgByPart` stamp and the `effectScale` stamp are set in `engineSettings` in `src/tune/tune.js`, the one door every form passes through.

### Code map

| File | What it holds |
|---|---|
| `src/tune/engine/` | The engine ([[#The files\|the table above]]) |
| `src/tune/tune.js` | `engineSettings` (the two stamps and the renames), `boardView` (one engine run per visit, cached), `resultOf` |
| `src/tune/TunePanel.jsx` | `TUNER_START` (stamps new forms with `effectScale: 1` and `svgByPart: true`), the effect percent |
| `src/tune/inks.js` | The canvas's six palettes: the rolls' ink on paper, and the cover of an old tune file |

### History in code

- 2026-11-19: the panels extracted into the tables of `specs.js`, carried by the package `@kolkrabbi/kol-tuner` 0.1.0.
- 2026-11-29: the engine ported into `src/tune/engine/`.
