---
title: Render and export
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: How a layer's effects reach the screen and the export: the host that draws each kind of layer with a chain, the preview resolution, the live-canvas snapshot export takes, and how Layer Effects are written into an SVG.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - render-export
  - 07-render-export
  - documentation/04-effects/07-render-export
covers:
  - the renderer's host per layer type
  - Settings, Preview resolution
  - export as a snapshot of the live canvas
  - Layer Effects in the export
sources:
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/compose/build.js
  - src/editor/compose/rasterizeLayer.js
  - src/editor/lib/previewScale.js
  - src/editor/compose/layerEffects.js
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[09-layer-and-vector-effects|Layer Effects and Vector effects]]"
  - "[[../10-export/02-pipeline|export pipeline]]"
---

# Render and export

Shader effects are drawn live on a canvas per layer. Export does not run the chain again: it **takes a snapshot of that live canvas**. So the rule for export is that the layer must be on screen. The rest of the export is in [[../10-export/02-pipeline|export pipeline]].

## Which layers get a chain

A layer is drawn through its chain only when it has an enabled stage. Otherwise it draws plainly.

| Layer | Chain | What draws it |
|---|---|---|
| A photo (with a picture or a webcam, not cropped) | Canvas-2D and or Pixi stages, no engine | The filtered photo |
| A photo (same) | ends in a GL engine | The engine layer |
| A shape, path, boolean, text or generate layer | Canvas-2D and or Pixi stages | Its own SVG, drawn to a canvas as the source |
| A 2D loop | ends in a GL engine | The engine layer, with the loop's live canvas as the source |
| A 2D loop | Canvas-2D and or Pixi stages | Its own canvas, as the source |
| A GL engine loop | stages | The loop's own canvas, which carries the chain |
| Any | no enabled stage | The plain layer |

A cropped photo ignores filters and draws as a plain photo. A layer without a width gets no chain.

**Sources.** A photo uses a fitted source canvas, rebuilt when the picture, fit or size changes. A 2D loop draws into a reused source canvas each frame. A shape, path, text or boolean layer is drawn from its own SVG and cached, so editing an effect's settings never redraws it; only a content edit does. Then the chain runs: Canvas-2D, then Pixi, then the engine ([[03-canvas-tier|canvas tier]], [[04-pixi-tier|Pixi tier]], [[05-gl-engine-tier|GL engine tier]]).

**Staying off the clock.** A layer follows the transport only when its chain can change or its source is live. A still layer repaints once per edit. A late source or a late Pixi result repaints, and unrelated renders do not.

## Preview resolution

Every effect canvas is drawn at its size times a pixel ratio, up to 2. **Settings, Display, Preview resolution** is **Full** or **Half** (default Full). Half is a quarter of the pixels for every CPU stage, read-back and upload, and the browser scales the canvas up. It is for recording pixel-heavy effects. The 3D engines read the same setting.

**Export is always full.** An export lifts the ratio to full, waits until every layer canvas says it is drawn at the full ratio, runs, and drops back to Half.

## Export: a snapshot of the live canvas

A layer with an enabled stage is taken from its live canvas, turned into a PNG, and written into the export as an image at the layer's place.

| Layer | What is snapshotted |
|---|---|
| Filtered photo | The live chain canvas, with any terminal GL stage in it. A cropped photo falls through to the plain photo path |
| Filtered non-photo, including 2D loops | The same canvas; the group wrap still applies opacity, blend and rotation, because the canvas holds the content unrotated |
| GL engine loop | The live canvas |
| Unfiltered 2D loop | In a render, always the live canvas, lifted to the export's ratio first, so a sim that steps once per draw steps once per frame. In a still, the live canvas when it is already at the export's size, else drawn again |
| Unfiltered shape, path, text | Real SVG, not a picture |
| Kinetic type | Vector: the live engine's SVG is written out |
| Growing line (the filter, and the generator) | One SVG path in a still. In a render, the live canvas |

The snapshot is taken at least 2 times and at most 4 times the layer's size. If no canvas is found (the layer is not mounted) the effect is missing from the file.

## Layer Effects in the export

Layer Effects are not snapshots. The same SVG filter the screen uses is written into the export, and the layer points at it. A PNG export draws that SVG. Vector effects change the outline before it is written, so they export as real geometry ([[09-layer-and-vector-effects|Layer Effects and Vector effects]]).

## Build notes

### Hosts, by layer type

`LayerRenderer` (`src/editor/compose/LayerRenderer.jsx`) picks a host by layer type, then by whether the layer has an enabled chain. It splits the chain into its tiers first ([[01-filter-chain|filter chain]]).

| Layer | Chain | Host |
|---|---|---|
| `photo` (with a picture or a webcam, not cropped) | Canvas-2D and or Pixi stages, no engine | `FilteredPhotoLayer` |
| `photo` (same) | ends in a GL engine | `EngineFilterLayer` |
| `shape`, `path`, `bool`, `text`, `generate` | Canvas-2D and or Pixi stages | `EffectedLayer`, with the layer's own SVG as the source |
| `loop` or `misc`, a 2D loop | ends in a GL engine | `EngineLoopFilterLayer` |
| `loop` or `misc`, a 2D loop | Canvas-2D and or Pixi stages | `EffectedLayer` |
| `loop` or `misc`, a GL engine loop | stages | `EngineLoopLayer`, which carries the chain |
| any | no enabled stage | the plain host (`PhotoLayer`, `ShapeLayer`, `PathLayer`, `LoopLayer` and so on) |

A cropped photo is one with `imgW` set. A shape, path, text or bool layer is rasterised from its own SVG by `rasterizeLayer`, cached by `sourceKey`. The chain runs as `runChain`, then `runPixiPass`, then the engine feed. A host subscribes to the transport only when `chainAnimated` (which asks each stage's still rule) says the chain can change, or its source is live. The redraw signature includes the layer, the time, the pixel ratio, the source and the identity of the Pixi result.

### Preview resolution, as built

`previewDpr()` in `src/editor/lib/previewScale.js` is `min(2, devicePixelRatio)`, and halved when the setting `previewRes` is Half. `atFullRes(fn)` lifts the ratio to full, waits until every layer canvas says it is drawn at the full ratio, runs the export, and drops back to Half. The three.js engines read the same setting for their own pixel ratio.

### The snapshot, as built

`src/editor/compose/build.js` builds the export SVG. A layer with an enabled stage (`hasEnabledFilters`) is taken from its mounted canvas:

```
document.querySelector(`canvas[data-layer-id="${layer.id}"]`)
  -> canvas.toDataURL('image/png')
  -> <image href="..." x y width height/>
```

The functions are `photoLayerSvg` (filtered photo), `layerToSvgBody` (filtered non-photo, including 2D loops) and `loopLayerSvg` (loops). A render lifts unfiltered 2D loops to the export's ratio with `liftLoops`. The snapshot's own resolution is `snapScale` (`snapScaleOf` in `build.js`), at least 2 and at most 4. If no canvas is found the snapshot branches fall through to the plain paths.

### Layer Effects in the export, as built

`effectsFilter(layer, size, origin)` in `src/editor/compose/layerEffects.js` writes the `<filter>`, `build.js` puts it in `<defs>`, and the layer gets `filter="url(#...)"`.

### Code map

| File | Holds |
|---|---|
| `src/editor/compose/LayerRenderer.jsx` | The hosts, `chainFor`, `pixiFor`, `runPixiPass`, `chainIntoFeed`, `chainAnimated` |
| `src/editor/compose/rasterizeLayer.js` | The SVG-to-canvas source for vector layers |
| `src/editor/lib/previewScale.js` | `previewDpr`, `usePreviewDpr`, `atFullRes`, `liftLoops` |
| `src/editor/compose/build.js` | `photoLayerSvg`, `layerToSvgBody`, `loopLayerSvg`, the filter defs |
| `src/editor/compose/layerEffects.js` | `effectsFilter` |
