---
title: Canvas-2D tier
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The 32 Canvas-2D filters, the first tier of the chain: the def contract, runChain, the Amount mix, still stages and the shared pixel caches.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - canvas-tier
  - 02-canvas-tier
  - documentation/04-effects/02-canvas-tier
covers:
  - the Canvas-2D filter def contract
  - runChain, runFx, glFx and the per-source caches
  - the Amount dry/wet mix
  - still stages
  - the files that hold the 32 filters
sources:
  - src/filters/fxCore.js
  - src/filters/index.js
  - src/filters/glass.js
  - src/filters/scanline.js
  - src/filters/dither.js
  - src/filters/fxRadar.js
  - src/filters/fxAscii.js
  - src/filters/fxHalftoneDither.js
  - src/filters/fxBitmap.js
  - src/filters/fxEffects.js
  - src/filters/fxSlicer.js
  - src/filters/fxBlocks.js
  - src/filters/fxMedia.js
  - src/filters/fxGrowth.js
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[02-effects-catalog|effects catalog]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[07-render-export|render and export]]"
  - "[[08-sweeps|sweeps]]"
---

# Canvas-2D tier

The Canvas-2D tier is 32 filters that draw into a 2D canvas. It runs first in the chain, its output feeds the Pixi batch, and that feeds any GL engine ([[01-filter-chain|filter chain]]). The menu entries for these 32 are in [[02-effects-catalog|effects catalog]].

## Which filters are in it

| Group | Filters |
|---|---|
| Glass, Scanline, Dither | `glass`, `scanline`, `dither` |
| Seven radar-style filters | `fx-chromatic`, `fx-edge`, `fx-posterize`, `fx-pixelsort`, `fx-mirror`, `fx-kaleido`, `fx-threshold` |
| The cell-grid trio, all take sweeps | `fx-ascii`, `fx-halftone-dither`, `fx-bitmap` |
| Slicer pair | `fx-slice-wave`, `fx-riso` |
| Blocks, Media motion, Growing line | `fx-blocks`, `fx-media`, `fx-growth` |
| 14 rack filters | `fx-hsl`, `fx-hsv`, `fx-brightness`, `fx-contrast`, `fx-rgb`, `fx-invert`, `fx-sepia`, `fx-grayscale`, `fx-enhance`, `fx-blur`, `fx-pixelate`, `fx-solarize`, `fx-emboss`, `fx-noise` |

Count: 3 + 7 + 3 + 2 + 3 + 14 = 32. The setting grammar is the one in [[../07-parameters-and-binding/01-schema-and-controls|schema and controls]].

## Amount

Most filters carry an **Amount**: a range from 0 to 100, default 100. It is the dry and wet mix: how much of the processed result is blended over the original. It is a blend dial, so a seeded Randomize leaves it alone ([[../05-generative/INDEX|generative]] has the rolls).

## Still stages

A stage that cannot change from one frame to the next is not redrawn. A filter is still while none of its motion settings are on and no sweep is stacked, and a filter that never moves is always still. A still stage keeps its pixels, so every later stage keeps its pixel cache instead of re-reading a full frame. A chain that cannot change leaves the clock and paints once per edit.

A bound setting changes its value every tick, so a modulated stage repaints without counting as moving.

## Filters worth knowing

| Filter | What it does |
|---|---|
| `fx-blocks` | The frame is a grid of square blocks. Each rolls one fate: Drop, Displace, Chromatic or Channel noise. Thin row bands then tear. The pattern is a hash of block, seed and the step in the loop, so it reshuffles a whole number of times per loop and matches at u = 0 and u = 1 |
| `fx-media` | The picture moves: tile, drift, spin, zoom, tilt and a perspective swing. It is `first: true`, so it is always stage 0 and every later stage works on the moving picture. It is a stage rather than a layer property because the fitted source is cached for stills and export snapshots the chain's canvas |
| `fx-noise` | The one animated filter in the rack. The grain is a deterministic hash whose seed steps a whole number of times per loop (Flicker, 0 to 12, default 8). Flicker 0 is one frozen grain and a still stage |
| `fx-slice-wave` | The picture cut into columns by rows; a band travelling across zooms each cell about its centre. Seamless in `u` |
| `fx-riso` | Two inks over paper, split by tone, each on its own screen: dots, or a Gray-Scott maze |
| `fx-growth` | One closed line grows over the picture and packs tighter where it is darker. The same engine is the generator Flow, Growth, Growing line. It exports as one SVG path |
| `dither` | Gray-Scott reaction-diffusion seeded from the picture's luma. A simulation pool per layer, keyed on the stage, free-running and not rewound by seeking |
| `scanline` | Marks sized by the source's luma; carries a Preset (`look`) and takes sweeps |

## Build notes

### The def contract

```js
{
  id, label,
  animated,        // false means it never moves, so it drops off the transport clock
  params,          // the parameter schema, see the parameters section
  apply(ctx, src, w, h, p, u),
  // optional
  stillKey(params), sweeps: true, first: true, inputs: [...]
}
```

| Argument | Meaning |
|---|---|
| `ctx` | The destination context, already scaled so 1 unit is 1 CSS pixel |
| `src` | A canvas holding the fitted source at `w` by `h`. The host builds a new canvas when the picture, fit or size changes, so filters key their caches on the canvas itself |
| `p` | The stage's resolved params, plus an `id` that is stable per layer and stage, so a simulation never shares state between layers |
| `u` | Transport time as a loop phase from 0 to 1 |

A filter here has no `kind` field.

### The files

| File | Filters |
|---|---|
| `src/filters/glass.js` | `glass` |
| `src/filters/scanline.js` | `scanline` |
| `src/filters/dither.js` | `dither` |
| `src/filters/fxRadar.js` | `fx-chromatic`, `fx-edge`, `fx-posterize`, `fx-pixelsort`, `fx-mirror`, `fx-kaleido`, `fx-threshold` |
| `src/filters/fxAscii.js`, `fxHalftoneDither.js`, `fxBitmap.js` | `fx-ascii`, `fx-halftone-dither`, `fx-bitmap` |
| `src/filters/fxSlicer.js` | `fx-slice-wave`, `fx-riso` |
| `src/filters/fxBlocks.js` | `fx-blocks` |
| `src/filters/fxMedia.js` | `fx-media` |
| `src/filters/fxGrowth.js` | `fx-growth` |
| `src/filters/fxEffects.js` | 14 rack filters |

### Shared plumbing in `src/filters/fxCore.js`

| Export | Role |
|---|---|
| `runChain(ctx, src, w, h, stages, u)` | Runs the Canvas-2D stages in order. Each stage but the last draws into a pooled intermediate canvas at the source's own backing size; the last draws into `ctx`. An empty chain draws `src` straight through |
| `runFx(ctx, src, w, h, processor, params, amount)` | Runs a per-pixel processor over cached ImageData, applies Amount, and blits through a scratch canvas |
| `glFx(ctx, src, w, h, body, uniforms, amount, aux)` | The same processor idea as a fragment shader over the source's pixels, then the same Amount mix. `glass.js`, `fxBlocks.js`, `fxEffects.js` and `fxRadar.js` use it |
| `buffersFor(src)` | A per-canvas ImageData cache: base pixels read once, the output buffer reused |
| `registerSourceCache`, `invalidateSource(src)` | Every cache keyed on a canvas registers here, so a canvas whose pixels changed under the same identity can be dropped. `invalidateSource` also bumps a generation on the canvas |
| `sinHash2`, `intHash2` | The two deterministic 2D hashes the filters share |
| `mixSourceOver(ctx, src, w, h, amount)` | Amount for filters that draw marks rather than buffers: paints the source back over the result at `1 - amount` |
| `AMOUNT_PARAM` | The shared Amount param: range 0 to 100, default 100, `noRandom: true` |
| `stillOf(def, params)`, `stillUnless(...keys)` | The still-stage rule |

### The still rule

A def says a stage is still with `stillKey(params)`: it returns a key while its output is frozen and null while it moves. `stillUnless('flicker')` is the usual form. `animated: false` is shorthand for a stage that never moves. Two things read this one rule: `runChain` (keeps a still intermediate's pixels and does not invalidate them) and the layer's transport subscription (`chainAnimated` in `src/editor/compose/LayerRenderer.jsx`).

### Code map

| File | Holds |
|---|---|
| `src/filters/index.js` | The registry: `FILTERS` joins every tier |
| `src/filters/fxCore.js` | `runChain`, `runFx`, `glFx`, the caches, Amount, the still rule |
| `src/filters/sweeps.js` | The sweep rig the four sweep filters share ([[08-sweeps\|sweeps]]) |
| `src/editor/compose/LayerRenderer.jsx` | The hosts that call `runChain` ([[07-render-export\|render and export]]) |
