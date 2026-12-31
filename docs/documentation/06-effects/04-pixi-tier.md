---
title: Pixi GPU tier
type: reference
status: active
updated: 2026-12-31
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

The Pixi tier is 35 filters from the Pixi filter library, run on the GPU. It comes after the Canvas-2D chain and before any GL engine. It is the one tier that is **asynchronous**, and the one where several stages run together as one batch. The entries are in [[02-effects-catalog|effects catalog]].

## The 35 by group

Each filter sits under the category the Effects menu puts it in. Every id starts `filter-`.

| Menu category | Count | Filters |
|---|---|---|
| Color adjustments | 7 | Adjustment, HSL Adjustment, Color Gradient, Color Map, Shader Color Overlay, Color Replace, Multi Color Replace |
| Blur/Sharpen | 6 | Radial Blur, Zoom Blur, Motion Blur, Kawase Blur, Tilt Shift, Backdrop Blur |
| Distortion | 4 | Displacement Map, Shader Twist, Bulge/Pinch, Shockwave |
| Artistic effects | 8 | ASCII's Grid style, Cross Hatch, Dots' Screen style, CRT, Old Film, Glitch, RGB Split, Simplex Noise |
| Lighting | 5 | Glow and its Bloom and Advanced Bloom styles, God Ray, Simple Lightmap |
| Stylize | 4 | Bevel, Drop Shadow, Shader Outline, Reflection |
| Utility | 1 | Convolution |

7 + 6 + 4 + 8 + 5 + 4 + 1 = 35.


## Settings

Setting names are the library's own. Settings called time or speed sit on the Animation tab.

## Loaded when first needed

The Pixi code is a separate download. It loads the first time a layer with a Pixi stage is drawn, so the menu can list the filters at once and the editor starts without it.

## One persistent application

Pixi runs on one application that is made the first time and reused, since a new one per render would leak GL contexts. Each pass:

1. Resizes the renderer to the source and clears the stage.
2. Builds throwaway textures and sprites from the source canvas.
3. Chains the filters.
4. Extracts a fixed frame the size of the layer, so glows, shadows and blooms clip at the edge like any canvas instead of growing the layer.
5. Destroys every filter, sprite and texture. The application and its GL context stay.

Two layers never interleave on the shared stage. Displacement Map is special: a multi-octave noise canvas is built and put behind the main picture.

## Compositing is asynchronous

The Pixi pass finishes later, but the layer paints at once.

| Case | What happens |
|---|---|
| The same inputs as last time | The cached result is drawn onto the layer now |
| New inputs | The layer keeps the last good result (or the picture as it stood before Pixi) on screen while the pass runs. A result that was superseded is dropped, and the layer repaints when a fresh one lands |

The cache key is the upstream picture, each enabled Canvas-2D and Pixi stage's filter and settings, and the size and pixel ratio. It leaves out x and y on purpose: dragging a layer repaints the canvas and redraws the cached result, and does not run the GPU pass. A layer with no width gets no Pixi stages.

## Build notes

### The 35 by group, counted

`group` in each def is the rack category the Effects menu puts it under (`FX_RACK_GROUPS` in `src/editor/compose/inspectors/effectCategories.js`, through `pixiGroup`). 7 + 6 + 4 + 8 + 5 + 4 + 1 = 35, matching the 35 `id:` entries in `src/filters/pixi/defs.js`.

### Three files

| File | Role |
|---|---|
| `src/filters/pixi/defs.js` | Data only: `{ id, label, kind: 'pixi', group, params }` for each. It imports no Pixi code, so it stays in the main bundle and the menu can list the filters at once |
| `src/filters/pixi/adapter.js` | `createPixiFilter(type, params, displacementSprite, dims)`: the switch from a stage to a `pixi-filters` instance. It imports `pixi.js` and `pixi-filters` |
| `src/filters/pixi/pipeline.js` | Runs the adapter on one persistent Pixi application. Exports `applyPixiStack(sourceCanvas, stack)` |

Param keys are the library's own, so the adapter spreads them straight into the constructors. A few are flat in the defs and nested again in the adapter: displacement `scaleX` and `scaleY`, RGB Split `redX` and `blueX`, Drop Shadow `offsetX` and `offsetY`, the centre `centerX` and `centerY` (0 to 1, scaled to pixels per filter), Multi Color Replace `fromN` and `toN`. Parameters called `time` or `speed` sit on the Animation tab.


### Loaded when first needed

`adapter.js` and `pipeline.js` are the only modules that import Pixi, so they are a separate chunk. `LayerRenderer.jsx` reaches them through the effects pack: `runPixiPass` calls `fx().loadPixiPipeline()`, and `src/packs/effects.js` holds the `import('../filters/pixi/pipeline.js')`. Without the pack the chain would have no filters at all.

### One persistent application

`getApp()` in `pipeline.js` makes one Pixi `Application` the first time and reuses it. Each `applyPixiStack` call: resizes the renderer to the source and clears the stage; builds throwaway textures and sprites from the source canvas; chains the filter instances with `sprite.filters`; extracts a fixed `w` by `h` frame; destroys every filter, sprite and texture. After the first await the body runs to the end without another, so two layers never interleave on the shared stage.

### Compositing is asynchronous

`runPixiPass` in `LayerRenderer.jsx` bridges the promise and the synchronous paint. On a cache hit (same key) it blits the cached result onto the layer canvas now. On a miss it snapshots the canvas as it stands before Pixi, starts `applyPixiStack`, and keeps the last good result on screen. A `pending` token drops a superseded result; `forceDraw` repaints when a fresh one lands. The key is `pixiSig`: the upstream source, each enabled Canvas-2D and Pixi stage's id and params, and the size and pixel ratio. A layer with `layer.w == null` gets no Pixi stages.

### Code map

| File | Holds |
|---|---|
| `src/filters/pixi/defs.js` | The 35 defs, `PIXI_FILTERS` |
| `src/filters/pixi/adapter.js` | `createPixiFilter` |
| `src/filters/pixi/pipeline.js` | `applyPixiStack`, `getApp`, the displacement noise map |
| `src/packs/effects.js` | `loadPixiPipeline` |
| `src/editor/compose/LayerRenderer.jsx` | `pixiFor`, `pixiSig`, `runPixiPass` |
| `src/editor/compose/filterChain.js` | `pixiStages` |
