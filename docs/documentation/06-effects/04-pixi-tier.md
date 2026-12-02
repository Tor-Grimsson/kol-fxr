---
title: Pixi GPU tier
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: The 35 Pixi filters, the second tier of the chain: the data and engine split, the one persistent Pixi application, the lazy load through the effects pack and the async compositing that keeps a drag from re-running the GPU pass.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - pixi-tier
  - 03-pixi-tier
  - documentation/04-effects/03-pixi-tier
covers:
  - the 35 Pixi filters by group
  - defs, adapter and pipeline
  - the lazy load through fx().loadPixiPipeline()
  - runPixiPass and the supersede pattern
sources:
  - src/filters/pixi/defs.js
  - src/filters/pixi/adapter.js
  - src/filters/pixi/pipeline.js
  - src/packs/effects.js
  - src/editor/compose/LayerRenderer.jsx
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[02-effects-catalog|effects catalog]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[07-render-export|render and export]]"
---

# Pixi GPU tier

The Pixi tier is 35 filters from the `pixi-filters` library, run on the GPU. It comes after the Canvas-2D chain and before any GL engine. It is the one tier that is **asynchronous**, and the one where several stages run together as one batch. The entries are in [[02-effects-catalog|effects catalog]].

## The 35 by group

`group` in each def is the rack category the Effects menu puts it under (`FX_RACK_GROUPS` in `src/editor/compose/inspectors/effectCategories.js`, through `pixiGroup`).

| Menu category | Count | Filters |
|---|---|---|
| Color adjustments | 7 | Adjustment, HSL Adjustment, Color Gradient, Color Map, Color Overlay, Color Replace, Multi Color Replace |
| Blur/Sharpen | 6 | Radial Blur, Zoom Blur, Motion Blur, Kawase Blur, Tilt Shift, Backdrop Blur |
| Distortion | 4 | Displacement Map, Twist, Bulge/Pinch, Shockwave |
| Artistic effects | 8 | ASCII Grid, Cross Hatch, Dot Screen, CRT, Old Film, Glitch, RGB Split, Simplex Noise |
| Lighting | 5 | Bloom, Advanced Bloom, Glow, God Ray, Simple Lightmap |
| Stylize | 4 | Bevel, Drop Shadow, Outline, Reflection |
| Utility | 1 | Convolution |

7 + 6 + 4 + 8 + 5 + 4 + 1 = 35, matching the 35 `id:` entries in `src/filters/pixi/defs.js`. Every id starts `filter-`.

## Three files

| File | Role |
|---|---|
| `src/filters/pixi/defs.js` | Data only: `{ id, label, kind: 'pixi', group, params }` for each. It imports no Pixi code, so it stays in the main bundle and the menu can list the filters at once |
| `src/filters/pixi/adapter.js` | `createPixiFilter(type, params, displacementSprite, dims)`: the switch from a stage to a `pixi-filters` instance. It imports `pixi.js` and `pixi-filters` |
| `src/filters/pixi/pipeline.js` | Runs the adapter on one persistent Pixi application. Exports `applyPixiStack(sourceCanvas, stack)` |

Param keys are the library's own, so the adapter spreads them straight into the constructors. A few are flat in the defs and nested again in the adapter: displacement `scaleX` and `scaleY`, RGB Split `redX` and `blueX`, Drop Shadow `offsetX` and `offsetY`, the centre `centerX` and `centerY` (0 to 1, scaled to pixels per filter), Multi Color Replace `fromN` and `toN`. Parameters called `time` or `speed` sit on the Animation tab.

## Loaded when first needed

`adapter.js` and `pipeline.js` are the only modules that import Pixi, so they are a separate chunk. `LayerRenderer.jsx` reaches them through the effects pack: `runPixiPass` calls `fx().loadPixiPipeline()`, and `src/packs/effects.js` holds the `import('../filters/pixi/pipeline.js')`. Without the pack the chain would have no filters at all.

## One persistent application

`getApp()` in `pipeline.js` makes one Pixi `Application` the first time and reuses it (a new application per render leaks GL contexts). Each `applyPixiStack` call:

1. Resizes the renderer to the source and clears the stage.
2. Builds throwaway textures and sprites from the source canvas.
3. Chains the filter instances with `sprite.filters`.
4. Extracts a fixed `w` by `h` frame, so glows, shadows and blooms clip at the edge like any canvas instead of growing the layer.
5. Destroys every filter, sprite and texture. The application and its GL context stay.

After the first await the body runs to the end without another, so two layers never interleave on the shared stage. Displacement Map is special: a multi-octave noise canvas is built and its sprite put behind the main one.

## Compositing is asynchronous

The Pixi pass returns a promise, but the layer paints synchronously. `runPixiPass` in `LayerRenderer.jsx` bridges them:

| Case | What it does |
|---|---|
| Cache hit (same key) | Blits the cached result onto the layer canvas now |
| Cache miss | Snapshots the canvas as it stands before Pixi, starts `applyPixiStack`, and keeps the last good result (or the pre-Pixi picture) on screen. A `pending` token drops a result that was superseded; `forceDraw` repaints when a fresh one lands |

The key (`pixiSig`) is the upstream source, each enabled Canvas-2D and Pixi stage's id and params, and the size and pixel ratio. It leaves out x and y on purpose: dragging a layer repaints the canvas and re-blits the cached result, and does not run the GPU pass. A layer with no width (`layer.w == null`) gets no Pixi stages.

## Code map

| File | Holds |
|---|---|
| `src/filters/pixi/defs.js` | The 35 defs, `PIXI_FILTERS` |
| `src/filters/pixi/adapter.js` | `createPixiFilter` |
| `src/filters/pixi/pipeline.js` | `applyPixiStack`, `getApp`, the displacement noise map |
| `src/packs/effects.js` | `loadPixiPipeline` |
| `src/editor/compose/LayerRenderer.jsx` | `pixiFor`, `pixiSig`, `runPixiPass` |
| `src/editor/compose/filterChain.js` | `pixiStages` |
