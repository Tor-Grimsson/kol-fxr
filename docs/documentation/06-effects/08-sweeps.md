---
title: Sweep stacks
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: Sweeps give a still filter motion: stacked moving wavefronts that modulate brightness, geometry or a reveal mask on four filters. Shapes, targets, travel, origin, presets, the loop-safe time rule and where the stack is on screen.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - sweeps
  - 05-sweeps
  - documentation/04-effects/05-sweeps
covers:
  - the sweep object and its defaults
  - shapes, targets, travel, origin
  - the five presets
  - the four filters that take sweeps
  - the sweep stack UI
sources:
  - src/filters/sweeps.js
  - src/filters/sweeps.check.mjs
  - src/filters/fxAscii.js
  - src/filters/fxHalftoneDither.js
  - src/filters/fxBitmap.js
  - src/filters/scanline.js
  - src/editor/labs/Parts.jsx
  - src/editor/shell/Properties.jsx
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[06-adding-and-editing-effects|adding and editing effects]]"
---

# Sweep stacks

A **sweep** is a wavefront that moves across a picture over the loop and changes a cell filter as it passes. It turns a still halftone into a moving one. Sweeps stack: a filter holds a list of them in `params.sweeps`, and every enabled sweep combines at each cell.

| Fact | Value |
|---|---|
| Filters that take sweeps | 4: `fx-ascii` (ASCII), `fx-halftone-dither` (Halftone Dither), `fx-bitmap` (Bitmap), `scanline` (Scanline) |
| Stored at | `layer.filters[i].params.sweeps`, an array of sweep objects |
| Shapes | 5 |
| Targets | 3 |
| Travel modes | 3 |
| Presets | 5 |
| Where it is on screen | The **Animation** tab of the effect card, as a **Motion** section, then one section per sweep |

A filter opts in with `sweeps: true` on its def, and a new stage of it starts with an empty list ([[01-filter-chain|filter chain]]).

## The sweep object

```js
{ shape, target, enabled, amount, speed, width, angle, cx, cy, travel }
```

`makeSweep(shape = 'linear', overrides)` builds one.

| Key | Meaning | Default | Range in the UI |
|---|---|---|---|
| `shape` | How the wavefront travels | `linear` | 5 shapes below |
| `target` | What it changes | `brightness` | 3 targets below |
| `enabled` | On or off | true | switch |
| `amount` | Strength on brightness or geometry. Hidden for Reveal | 0.6 | -1 to 1 |
| `speed` | Whole cycles per loop; negative runs backward | 1 | -8 to 8, step 1 |
| `width` | Band thickness, or the wavelength for Traveling wave | 0.35 | 0.05 to 1 |
| `angle` | Travel direction in degrees. Only Linear bar, Traveling wave and Radar sweep use it | 0 | 0 to 360 |
| `cx`, `cy` | The origin, as a fraction of the frame, 0,0 at the top left. Radial and radar sweeps centre on it; a linear band starts there | 0.5, 0.5 | the Origin pad, 0 to 1. Not shown for Noise drift |
| `travel` | Direction of the cycle | `forward` | 3 modes below |

## Shapes, targets, travel

| Shape | Label | |
|---|---|---|
| `linear` | Linear bar | A band crossing the frame |
| `radial` | Radial pulse | A ring from the origin outward |
| `wave` | Traveling wave | Sine stripes |
| `angular` | Radar sweep | A wedge turning about the origin |
| `noise` | Noise drift | A value-noise field whose window orbits |

| Target | Label | How sweeps combine at a cell |
|---|---|---|
| `brightness` | Brightness | Added: each sweep adds its amount times its wavefront to the cell's luma before the filter's own algorithm |
| `geometry` | Geometry | Composed: scale, offset and rotation along each sweep's direction |
| `reveal` | Reveal | The largest value wins. Below 0.5 the cell is gated off and the raw picture shows through |

| Travel | Label | |
|---|---|---|
| `forward` | Forward | Band position runs 0 to 1 |
| `reverse` | Reverse | 1 to 0 |
| `pingpong` | Ping-pong | 0 to 1 and back, on whole cycles |

## Presets

**Add motion…** in the Motion section adds a tuned sweep. The preset's amount, speed, width and angle replace the defaults.

| Preset | Shape | Target | Amount | Speed | Width |
|---|---|---|---|---|---|
| Scan | linear | brightness | 0.75 | 2 | 0.3 |
| Pulse | radial | brightness | 0.85 | 1 | 0.45 |
| Wave | wave | brightness | 0.6 | 2 | 0.25 |
| Radar | angular | brightness | 0.8 | 1 | 0.35 |
| Reveal | linear | reveal | (not used) | 1 | 0.4 |

**Add custom sweep** adds a plain `makeSweep()`.

## The loop closes

Every sweep is built so the last frame equals the first: `frame(0) === frame(1)`. Speed is a whole number of cycles per loop, Linear, Radial and Radar bands wrap, Traveling wave shifts its phase by whole turns, and Noise drift orbits through the lattice instead of scrolling. `src/filters/sweeps.check.mjs` checks all 5 shapes by 3 travel modes at u = 0 and u = 1.

## How a filter reads them

`sweepStates(params, u)` works out each enabled sweep's state for the frame, and returns null when none is enabled, so the filter takes the no-sweep path. `evalSweeps(states, nx, ny)` combines every sweep at one cell into a reused packet, with no allocation in the cell loop. `anyReveal(states)` tells the filter to draw the raw picture first. Scanline feeds the stack in as a per-mark size multiplier (`sweepMul`), on top of its own Form settings.

An older layer carried one sweep as flat keys (`animate`, `sweepShape`, and others). `sweepStates` still reads those if `params.sweeps` is missing, and the chain normalizer folds them into the array on load.

## On screen

| Part | Where |
|---|---|
| Add motion… dropdown, Add custom sweep button | The Motion section at the top of the stack |
| One section per sweep | Titled by its shape. A switch turns it on or off and a cross deletes it. Below: Shape, Target, Travel, Amount, Speed, Width, Angle, and the Origin pad |
| The component | `SweepStack` in `src/editor/labs/Parts.jsx`, used by Labs and by the Editor's effect card (`src/editor/shell/Properties.jsx`) |

## Code map

| File | Holds |
|---|---|
| `src/filters/sweeps.js` | Options, `makeSweep`, `SWEEP_PRESETS`, `sweepStates`, `evalSweeps`, `anyReveal`, `NO_SWEEP` |
| `src/filters/sweeps.check.mjs` | The loop-seam and origin check |
| `src/filters/fxAscii.js`, `fxHalftoneDither.js`, `fxBitmap.js`, `scanline.js` | The four filters with `sweeps: true` |
| `src/editor/labs/Parts.jsx` | `SweepStack` |
