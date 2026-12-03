---
title: Sweep stacks
type: reference
status: active
updated: 2026-12-03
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

A **sweep** is a wavefront that moves across a picture over the loop and changes a cell filter as it passes. It turns a still halftone into a moving one. Sweeps stack: a filter holds a list of them, and every enabled sweep combines at each cell.

| Fact | Value |
|---|---|
| Filters that take sweeps | 4: ASCII (`fx-ascii`), Halftone Dither (`fx-halftone-dither`), Bitmap (`fx-bitmap`), Scanline (`scanline`) |
| Shapes | 5 |
| Targets | 3 |
| Travel modes | 3 |
| Presets | 5 |
| Where it is on screen | The **Animation** tab of the effect card, as a **Motion** section, then one section per sweep |

A new stage of one of these filters starts with an empty list ([[01-filter-chain|filter chain]]).

## What a sweep has

| Setting | Meaning | Default | Range in the UI |
|---|---|---|---|
| Shape | How the wavefront travels | Linear bar | 5 shapes below |
| Target | What it changes | Brightness | 3 targets below |
| On or off | | on | switch |
| Amount | Strength on brightness or geometry. Hidden for Reveal | 0.6 | -1 to 1 |
| Speed | Whole cycles per loop; negative runs backward | 1 | -8 to 8, step 1 |
| Width | Band thickness, or the wavelength for Traveling wave | 0.35 | 0.05 to 1 |
| Angle | Travel direction in degrees. Only Linear bar, Traveling wave and Radar sweep use it | 0 | 0 to 360 |
| Origin | A point as a fraction of the frame, 0,0 at the top left. Radial and radar sweeps centre on it; a linear band starts there | 0.5, 0.5 | the Origin pad, 0 to 1. Not shown for Noise drift |
| Travel | Direction of the cycle | Forward | 3 modes below |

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

Every sweep is built so the last frame equals the first. Speed is a whole number of cycles per loop, Linear, Radial and Radar bands wrap, Traveling wave shifts its phase by whole turns, and Noise drift orbits through the lattice instead of scrolling. A check covers all 5 shapes by 3 travel modes at the start and the end of the loop.

## How a filter reads them

When no sweep is enabled the filter takes its plain path. Otherwise every enabled sweep is combined at each cell, and a Reveal sweep tells the filter to draw the raw picture first. Scanline feeds the stack in as a per-mark size multiplier, on top of its own Form settings.

An older layer carried one sweep as flat keys. Those are still read if the sweep list is missing, and they are folded into the list on load.

## On screen

| Part | Where |
|---|---|
| Add motion… dropdown, Add custom sweep button | The Motion section at the top of the stack |
| One section per sweep | Titled by its shape. A switch turns it on or off and a cross deletes it. Below: Shape, Target, Travel, Amount, Speed, Width, Angle, and the Origin pad |

## Build notes

### The sweep object

Stored at `layer.filters[i].params.sweeps`, an array of sweep objects. A filter opts in with `sweeps: true` on its def.

```js
{ shape, target, enabled, amount, speed, width, angle, cx, cy, travel }
```

`makeSweep(shape = 'linear', overrides)` builds one. The keys match the table above: `shape` defaults `linear`, `target` defaults `brightness`, `cx` and `cy` are the origin, `travel` defaults `forward`. Shapes: `linear`, `radial`, `wave`, `angular`, `noise`. Targets: `brightness`, `geometry`, `reveal`. Travel: `forward`, `reverse`, `pingpong`. **Add custom sweep** adds a plain `makeSweep()`.

### How a filter reads them, as built

`sweepStates(params, u)` works out each enabled sweep's state for the frame, and returns null when none is enabled. `evalSweeps(states, nx, ny)` combines every sweep at one cell into a reused packet, with no allocation in the cell loop. `anyReveal(states)` tells the filter to draw the raw picture first. Scanline feeds the stack in as `sweepMul`. `sweepStates` reads the old flat keys (`animate`, `sweepShape`, and others) if `params.sweeps` is missing, and the chain normalizer folds them into the array on load.

`src/filters/sweeps.check.mjs` checks all 5 shapes by 3 travel modes at u = 0 and u = 1 (`frame(0) === frame(1)`).

### On screen, as built

The component is `SweepStack` in `src/editor/labs/Parts.jsx`, used by Labs and by the Editor's effect card (`src/editor/shell/Properties.jsx`).

### Code map

| File | Holds |
|---|---|
| `src/filters/sweeps.js` | Options, `makeSweep`, `SWEEP_PRESETS`, `sweepStates`, `evalSweeps`, `anyReveal`, `NO_SWEEP` |
| `src/filters/sweeps.check.mjs` | The loop-seam and origin check |
| `src/filters/fxAscii.js`, `fxHalftoneDither.js`, `fxBitmap.js`, `scanline.js` | The four filters with `sweeps: true` |
| `src/editor/labs/Parts.jsx` | `SweepStack` |
