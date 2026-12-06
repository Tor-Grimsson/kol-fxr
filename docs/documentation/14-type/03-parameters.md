---
title: Parameters
type: reference
status: active
updated: 2026-12-04
description: "The 13 parameters that shape every letter, with group, range, step and default, the locks on a row and on a letter, Randomise and Reset."
tags:
  - project/kol-fxr
  - domain/typography
  - editor/params
aliases:
  - parameters
  - type-parameters
verified: 2026-11-29
sources:
  - src/typelab/params.js
  - src/typelab/RailSections.jsx
  - src/typelab/FontWindow.jsx
  - src/typelab/TypeScreen.jsx
  - src/typelab/engine/letters.js
  - src/typelab/layout.js
covers:
  - the 13 parameters and their ranges
  - locks on a row and on a letter
  - Randomise and Reset
related:
  - "[[INDEX|Type]]"
  - "[[../07-parameters-and-binding/INDEX|parameters and binding]]"
---

# Parameters

A letter in Type is not a shape someone drew. It is a centre line (a skeleton of knots) and a handful of numbers. Move a number and every letter that uses it redraws. The numbers are in font units: 1000 to the em, the Glyphs defaults.

They sit in the Font window (Font settings, in the file title's menu and the File menu) on its Metrics, Shape and Spacing tabs: these 13, and the nib's 3 (see [[04-the-nib|the nib]], which are on the Shape tab). In Animate they are also in the right rail, under Tracks and Clip.

A letter can hold its own Weight, Contrast and Width, and its own side-bearings, over the font's: typed in the letter's section of the right rail, kept in the project as `own`. Every other letter keeps the font's. An outline letter has no centre line for the three to act on, so its section does not draw them.

| Parameter | Key | Group | Min | Max | Step | Default | What it moves |
|---|---|---|---|---|---|---|---|
| ascender | `ascender` | Metrics | 600 | 950 | 1 | 781 | The top of the tall letters (b, d, f, h, k, l) |
| cap height | `capHeight` | Metrics | 500 | 850 | 1 | 684 | The cap height line. The engine draws no capitals, so it moves the line, the recipe and the Glyphs export |
| x-height | `xHeight` | Metrics | 300 | 700 | 1 | 488 | The height of the lowercase body |
| descender | `descender` | Metrics | -350 | -80 | 1 | -195 | The foot of g, j, p, q and y |
| overshoot | `overshoot` | Metrics | 0 | 30 | 1 | 8 | How far round letters rise above the x-height and sink below the baseline |
| weight | `weight` | Shape | 16 | 220 | 1 | 62 | The pen's full width on a vertical stroke |
| contrast | `contrast` | Shape | 0 | 0.9 | 0.01 | 0.74 | How much thinner a horizontal stroke is than a vertical one (the thin width is the weight times one minus contrast, never under 8) |
| width | `width` | Shape | 0.6 | 1.6 | 0.01 | 0.81 | The width of the counters (the space inside round letters) |
| roundness | `roundness` | Shape | 0 | 1 | 0.01 | 0.85 | A round letter's shape: 1 is an ellipse, 0 is squarer |
| arch | `arch` | Shape | 0.4 | 0.95 | 0.01 | 0.7 | The height, as a share of the x-height, where the arch of n, m and r leaves the stem, and where h's stroke leaves it |
| aperture | `aperture` | Shape | 0.1 | 0.9 | 0.01 | 0.5 | How far a, c, e, r and s are open (on e, how high the swash's shoulder sits) |
| slant | `slant` | Shape | -12 | 20 | 0.5 | 0 | The lean, in degrees |
| side-bearing | `sidebearing` | Spacing | 0 | 160 | 1 | 31 | The space left on each side of a letter's ink |

A new file's defaults are TG Dylgjur's (the foundry's face) at 1000 units: its ascender, cap height, x-height, descender and side-bearing as measured, and weight, contrast, width and roundness read off its h, l and o. Its `hello` is 1733 units wide; the new file's is 1802.

A step of 1 is the code's default when `PARAMS` gives none. Typed values are clamped to the range (`clampParam`). A project saved before a parameter existed reads that parameter's default; the file is not rewritten.

## Where the numbers are stored

In the project, `params`: an object of the 16 numbers, and two more keys that are not in `PARAMS`: `nib` (a boolean, the letter's nib switch) and `ends` (`flat`, `round` or `square`, the letter's end). The project's JSON is in [[08-files-glyphs-and-export|files, Glyphs and export]].

## Locks

| Lock | What it holds | Stored as |
|---|---|---|
| A row's lock (the padlock at the right of a parameter row, on the Font window's Shape tab only) | The parameter keeps its value when you press Randomise. It does not stop you moving the slider | `paramLocks` in the project: `{ <key>: true }` |
| A letter's lock ("Lock `<letter>`", the switch under Randomise and Reset on the Shape tab) | That one letter keeps the numbers it had when you locked it, while the others change. It needs a letter in work | `locks` in the project: `{ <character>: { ...the params at that moment } }` |

A locked letter is drawn with its saved copy of all the parameters, including its nib. A letter's own numbers go over either.

## Randomise and Reset

| Button | What it does |
|---|---|
| Randomise | Gives every parameter in Shape and Spacing a random value inside its range, rounded to its step. The five Metrics rows, any row with its lock on, and the three nib numbers while the Nib switch is off stay as they are. The Nib switch and Ends are not touched |
| Reset | Puts all of `params` back to the defaults above. That also turns the Nib switch off and clears Ends. Locks stay |

Both are also rows in the search's Commands group ("Randomise parameters", "Reset parameters").

In Animate, a parameter that has a track writes a key at the playhead instead of changing the value for the whole letter. See [[07-animate-and-code|Animate and Code]].

## Build notes

The parameters are `PARAMS` in `src/typelab/params.js` (16 entries). The layout asks `paramsFor(ch, params, locks, own)` for each character (`src/typelab/layout.js`). Randomise is `randomParams` in `params.js`, Reset `resetParams` in `TypeScreen.jsx`; `src/typelab/typelab.check.mjs` holds the nib numbers still on 50 rolls with the switch off, and the default `hello` within 5% of Dylgjur's (1733 units, measured with `_local/retired/014-dylgjur/dylgjur.mjs`; the font is not read by the check).

### Code map

| File | What it holds |
|---|---|
| `src/typelab/params.js` | `PARAMS`, `GROUPS`, `defaults()`, `clampParam()`, `UPM` (1000) |
| `src/typelab/RailSections.jsx` | The rows and sliders, and the letter's own numbers |
| `src/typelab/FontWindow.jsx` | The tabs, row locks, Randomise, Reset and the letter lock |
| `src/typelab/TypeScreen.jsx` | `setParam`, `randomise`, `resetParams`, `toggleParamLock`, `toggleLock` |
| `src/typelab/engine/letters.js` | Where each parameter is read: `measures`, `archStroke`, `apertureAngle` |
| `src/typelab/layout.js` | `paramsFor`: a letter's lock choosing its numbers, its own numbers over them |
