---
title: Render and export parity
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The rules that make a downloaded file match what the retina canvas shows: raster scaling, the exact viewBox quotient, pattern anchoring, font warming and transport time resolved at the click.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - parity
  - render-export-parity
  - 06-parity
  - documentation/08-export/06-parity
related:
  - "[[INDEX|Export]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[03-sizing-and-aspects|sizing and aspects]]"
  - "[[06-clocks|the clocks]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
covers:
  - raster snapshot scaling
  - the exact viewBox
  - pattern anchoring
  - font warming
  - click time resolution
sources:
  - src/editor/compose/build.js
  - src/editor/compose/useComposeFile.js
  - src/editor/shell/export/render.js
  - src/editor/lib/previewScale.js
  - src/editor/params/clock.js
  - src/editor/params/transport.js
---

# Render and export parity

These are the rules that keep a file the same as the canvas.

| Rule | What it does |
|---|---|
| Raster scaling | A picture baked inside the SVG (a 2D loop, a video frame) is held at a sharper scale, so it stays sharp when the SVG is scaled. A render lifts every 2D loop's live canvas to that scale and reads it, so the file is the picture the canvas draws; a still reads the canvas when it is already that size, else redraws |
| Full resolution | Live canvases that an export reads (effected and engine layers) are lifted to full preview resolution first, then dropped back, until every layer says it is drawn at that ratio. A render and every still do this |
| A frame is done when its layers say so | A render reads a frame only after every layer that draws to a canvas reports it holds it, never after a fixed wait. A slow machine gets the same frames, slower |
| One clock | A render steps one clock, so free-running sims and engines give the same frames on every render of the same file ([[06-clocks\|the clocks]]) |
| Exact page height | The height keeps the exact ratio, never rounded. A rounded height let the default scaling paint a 1 px transparent gutter |
| Pattern anchoring | A pattern's tile is anchored at the layer's own origin, as the canvas anchors its background |
| Fonts first | Text fonts are read, kinetic fonts are fetched and still pictures are read before the SVG is built. A cold cache would write system fonts and blank pictures |
| Time at the click | Every bound value is resolved at the moment you press the button, so a loop that reads the live playhead and a bound value never show two different times in one file. A render uses each frame's own time |
| Media as data | A picture is written into the SVG as data. An SVG drawn as an image fetches nothing |
| Frame of any size | A frame of any size, with corners, a stroke, a turn and a clip, is written in its own units |

The Mac app draws with WebKit, not Chromium: the same file renders to the same frames in each, but their edges differ by up to 64 levels on anti-aliased pixels, measured 2026-11-29 ([[../../operations/06-the-mac-app/INDEX|the Mac app]]).

The sizes these protect are in [[03-sizing-and-aspects|sizing and aspects]]; the flow they run in is [[02-pipeline|the pipeline]].

## Build notes

These rules live in `build.js`, `useComposeFile.js` and `shell/export/render.js`. The original table, with where each is:

| Rule | What it does | Where |
|---|---|---|
| Raster scaling | A picture baked inside the SVG (a 2D loop, a video frame) is held at `snapScale = min(4, max(2, (outW / vw) × rasterScale))` device pixels per unit, so it stays sharp when the SVG is scaled. A render lifts every 2D loop's live canvas to that ratio and reads it, so the file is the picture the canvas draws; a still reads the canvas when it is already that size, else redraws | `build.js`, `snapScaleOf`; `lib/previewScale.js`, `liftLoops` |
| Full resolution | Live canvases that an export reads (effected and engine layers) are lifted to full preview resolution first, then dropped back, until every layer says it is drawn at that ratio. The compose hook, a render and the stills written by the Export window all do this | `lib/previewScale.js`, `atFullRes` |
| A frame is done when its layers say so | A render reads a frame only after every layer that draws to a canvas reports it holds it, never after a fixed wait. A slow machine gets the same frames, slower | `params/clock.js`, `framesDrawn`; `params/transport.js`, `renderSteps` |
| One clock | A render steps one clock, so free-running sims and engines give the same frames on every render of the same file | [[06-clocks\|the clocks]] |
| Exact viewBox | The height is `vw × (canvasH / canvasW)`, never rounded. A rounded height let the default meet scaling paint a 1 px transparent gutter | `build.js`, `buildLayersSvg` |
| Pattern anchoring | A pattern's tile is anchored at the layer's origin (`x` and `y` of the layer), as the canvas anchors its background | `build.js`, `patternLayerSvg` |
| Fonts first | Text fonts are parsed (`warmTextFonts`), kinetic fonts are fetched (`warmFontCss`) and still pictures are read (`warmImageSrcs` or `inlineMedia`) before the SVG is built, which is synchronous. A cold cache would write system fonts and blank pictures | `useComposeFile.js`, `render.js` |
| Time at the click | Every bound value is resolved against `transport.getCtx()` inside the handler, not when the component rendered, so a loop that reads the live transport and a bound value never show two different times in one file. A render passes each frame's own context | `useComposeFile.js` `buildArgs`; `render.js` `regionSvg`, `regionFrames` |
| Media as data | A picture is written into the SVG as a data URL. An SVG drawn as an image fetches nothing | `render.js`, `inlineMedia` |
| Frame of any size | `viewW` and `edge` let a frame of any size, with corners, a stroke, a turn and a clip, be written in its own units | `build.js`, `buildLayersSvg` |

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/build.js` | `buildLayersSvg`, `snapScale`, the viewBox, `patternLayerSvg` |
| `src/editor/compose/useComposeFile.js` | `buildArgs`, `warmExportFonts`, `warmImageSrcs` |
| `src/editor/shell/export/render.js` | `regionSvg`, `inlineMedia` |
| `src/editor/lib/previewScale.js` | `atFullRes`, `liftLoops` |
| `src/editor/params/clock.js`, `transport.js` | The stepped clock and `renderSteps` |
