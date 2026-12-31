---
title: The export pipeline
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: How a click becomes a file: regions, the SVG that build.js writes for each, how that SVG becomes a PNG, JPG or PDF, how a video is rendered frame by frame through one render() into a sink, and the older single-file path in useComposeFile.js.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - pipeline
  - export-pipeline
  - 01-pipeline
  - documentation/08-export/01-pipeline
related:
  - "[[INDEX|Export]]"
  - "[[01-the-export-window|the Export window]]"
  - "[[03-sizing-and-aspects|sizing and aspects]]"
  - "[[04-formats|formats]]"
  - "[[05-batch-record-and-output|batch, record and the output window]]"
  - "[[06-clocks|the clocks]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
  - "[[07-parity|render and export parity]]"
  - "[[../06-effects/07-render-export|effect render and export]]"
  - "[[../03-files-and-accounts/03-the-portable-file|the portable file]]"
covers:
  - regions and targets
  - the layer to SVG dispatch in build.js
  - render(), regionFrames() and the sink
  - useComposeFile.js and its handlers
  - the shared download and zip helpers
sources:
  - src/editor/shell/export/render.js
  - src/editor/compose/build.js
  - src/editor/params/transport.js
  - src/editor/params/clock.js
  - src/editor/compose/useComposeFile.js
  - src/editor/shell/windows/WindowBaking.jsx
  - src/editor/lib/download.js
  - src/editor/lib/zipStore.js
  - src/editor/lib/previewScale.js
---

# The export pipeline

The Editor has no single live canvas to photograph. Every layer is its own element, so an export rebuilds the picture from the file's layers as one SVG and then either saves it (SVG) or draws it onto a canvas and reads the pixels back (PNG, JPG, PDF, video). Two routes do this today, and a video, whichever door it comes through, is one render.

## What happens

**A still.** Every animated or bound value is fixed at the moment you press Export, so a file written mid-play is one instant. Text fonts and pictures are read into the file first, so nothing comes out blank or in a system font. The frame's fill is resolved to a real colour. Then the SVG is written. PNG draws it at the scale you pick. JPG draws that on white and saves it. PDF puts the JPG on one page. SVG is the file itself. One file downloads as itself, several as one zip.

**A video.** The playhead is paused, and one silent lap of the loop runs first so smoothed bindings come out the same each time. Then the clock steps one frame at a time, waits until every layer has drawn that frame, and writes it. Warm up frames are stepped and not written. Cancel stops it within a frame. When it ends the playhead goes back as it was. In the browser the result is a WebM held in memory; the Mac app writes to disk ([[../../operations/06-the-mac-app/INDEX|the Mac app]]). The Output window's Export loop (webm) is the same render for the active frame: one loop at 30 fps, no warm up, no cancel, writing the frame's name as a `.webm` (with `@2x` or `@3x` after it at that scale).

**What one picture is.** The Export window and the right rail ask for one of these:

| Target | One picture of |
|---|---|
| Frame | The active frame at its size, with its fill, corners and stroke |
| Selection | The selected layers in their bounds, no fill. One selected frame is that frame |
| Every frame | One picture for each frame on this page, or on every page |
| A layer, in the right rail | One layer in its bounds, or one frame |
| The page, in the right rail with nothing selected | Every frame and loose layer in their bounds, the page's paint under them |

A file with no frames has one built-in stage, and every target gives that stage.

## What the SVG holds

The SVG's width and height are the real output pixels, and its page space is 1080 wide, the space the layers sit in. Each layer type becomes:

| Layer type | Becomes |
|---|---|
| `frame` | The frame's fill box, corners and stroke, and its paint. A picture, clip, pattern, generator or shader fill exports as the layer it draws as, cut to the frame's corners, in the page's picture and in the frame's own |
| `pattern` | A `<pattern>` definition and a rect, anchored at the layer's origin |
| `photo` | An `<image>` with its crop clip; a video is the live clip's current frame drawn to a canvas and embedded; a filtered photo is its live canvas |
| `shape`, `path`, `bool` | Real geometry: `rect`, `ellipse`, polygon, line, the path, the boolean's collapsed path, with fills and strokes as paints |
| `text` | One path per line from the parsed font (outlines); a `foreignObject` only when no outline font is warm |
| `group` | A `<g>` that recurses into its children |
| `loop`, `misc` | In a render, every loop on screen is read off its live canvas and embedded as an `<image>`. In a still, a loop that draws vector (the growing line) is written as vector; a raster loop is read off its live canvas when that is at the export's size, else redrawn to a canvas first |
| `kinetic` | A clone of the running SVG text subtree, with the used fonts inlined as base64 `@font-face` |
| `repeat` | The source layer's own export, once per copy, inside the copy's matrix |
| `generate` | Real vector: the ground rectangle and one path |

Paint is carried through text: a gradient or picture through glyphs, a stroke over it. There is no `logo` type: a logo is a `shape` of kind `logo`. A layer with a content row (a picture fill, a pattern, a Motion or Kinetic row) is first expanded into the layers that draw it, so the export goes the same way as the canvas. A mask layer draws nothing; its target is wrapped in a clip of the mask's outline. A frame that clips cuts its layers to its outline; a turned frame is drawn turned about its centre in the box that holds it.

How a filtered or GL layer's live canvas is captured, and why a layer must be mounted to export its effects, is in [[../06-effects/07-render-export|effect render and export]].

## Build notes

| Path | Used by | Entry points |
|---|---|---|
| Regions | The [[01-the-export-window\|Export window]] and the right rail's Export section | `regionsOf`, `regionFile`, `render`, `writeFiles` in `shell/export/render.js` |
| The compose hook | The Output window, Batch export, Record, the Randomiser's Download and Labs | `onExportPng`, `runBatchExport`, `onRecordStart` in `compose/useComposeFile.js` |

Both call the same `buildLayersSvg`. Everything below it (what each layer type becomes) is shared.

### Regions: what one picture is

A region is one picture: a name, its layers moved to its own origin, its size in pixels, its fill. `regionsOf(state, target)` turns a target into regions (an empty list when there is nothing to write).

| Target | Where it comes from | Region |
|---|---|---|
| `frame` | The Export window | The active frame: its members, its size times its `density`, its fill, its corners and stroke |
| `selection` | The Export window | The selected layers in their bounds, no fill. One selected frame is that frame |
| `frames`, `frames:all` | The Export window | One region per frame on this page, or on every page |
| `layer:<id>` | The right rail's Export section | One layer in its bounds, or one frame |
| `page` | The right rail with nothing selected | Every frame and loose layer in their bounds, the page's paint under them |

A file with no frames (`frameMode` off) has one built-in stage, and every target gives that stage.

### Steps for a still

1. `regionSvg(region, { palette, aspect, fill, rasterScale })` resolves every animated or bound value at the transport's current moment (`resolveLayersDeep(expandLayersDeep(...), transport.getCtx())`), so a file written mid-play is one instant.
2. It awaits `warmTextFonts` (text needs its font parsed into outlines), and the motion pack's `warmFontCss` when a kinetic row is present.
3. `inlineMedia` fetches each still picture, in a layer or in a fill, once and keeps it as a data URL. An SVG drawn as an image fetches nothing, so without this a picture would come out blank. Clips are left as they are (a still draws a clip's current frame; a render decodes the clip's frame from the file, see [[06-clocks|the clocks]]). The webcam is never a file.
4. The frame's or page's fill is resolved to a real colour (a `var(--kol-*)` token is read off the document), and a picture or gradient paint is inlined the same way.
5. `buildLayersSvg` writes the SVG.
6. PNG: `svgToPngBlob(svg, scale)` from `@kolkrabbi/kol-component` loads the SVG into an image and draws it at the scale. JPG: that PNG is drawn on a white canvas and encoded at 0.92. PDF: the JPG is written into one page. SVG: the string is the file.
7. `writeFiles` downloads one file as itself, several as one `.zip` (`makeZip` from `lib/zipStore.js`, `downloadBlob` from `lib/download.js`).

A still and a video both run inside `atFullRes`, which lifts Settings, Preview resolution from half back to full until every layer canvas says it is drawn at the full ratio, then drops it back. The Export window wraps its stills, `render()` wraps itself, and the compose hook's handlers are wrapped in it.

### Steps for a video

`render({ regions, fps, seconds, warmUp, scale, fill, palette, aspect, names, sink, onProgress, signal })` in `render.js` is the one seek and encode loop in the app. The Export window's Video and the Output window's Export loop both call it. `render.check.mjs` counts one stepping loop and one video encoder in `src/`.

1. The transport is paused (put back after, playing or paused as it was). For each region, one after another, `sink.open({ width, height, fps, frames, name, alpha })` is called. `frames` is `round(seconds × fps)`, `seconds` one loop of the timeline or 1 to 600. `alpha` is true when Frame fill is off or the region has no fill.
2. `regionFrames` runs one silent lap of the loop first, for the `smooth` bindings, so every frame is the same on every render.
3. `renderSteps` (in `params/transport.js`) steps [[06-clocks|the one clock]] once per frame, and waits until every layer that draws to a canvas says it holds that frame. Warm up frames are stepped and built first, and not written.
4. Each frame: `regionSvg` builds the region's SVG at the stepped time, and it is drawn on one canvas at `round(w × scale)` by `round(h × scale)`. A 2D loop on screen is read off its live canvas, lifted to the ratio the export needs, never drawn a second time, so a sim that steps once per draw steps once per frame.
5. `sink.write(canvas, index)` is awaited. The canvas is the same object every frame and is redrawn once `write` resolves, so a sink reads it before it returns.
6. `sink.close()` after the last frame; what it returns goes into the result. A cancel or an error calls `sink.abort()` instead. Cancelling is an `AbortSignal` and stops within a frame.

The browser's sink is `webmSink()`: VP9 in a WebM held in memory by Mediabunny, bitrate `w × h × fps × 0.1`, resolving to `{ name, blob }`. `mp4Sink()` is the same sink writing H.264 in an MP4, for the clips of Type and Generate. The Mac app hands `render()` its own sink that writes to disk ([[../../operations/06-the-mac-app/INDEX|the Mac app]]).

The Output window's **Export loop (webm)** goes through the same `render()` (`bakeLoop` in `WindowBaking.jsx`): the active frame, one loop at 30 fps, no warm up, no cancel, writing `<frame name>.webm` (`@2x` or `@3x` after it at that scale; plan 77 1.21).

### The compose hook

`useComposeFile()` holds the older single-picture handlers. Its `region` is the active frame (or the page's loose layers, or the built-in stage), and `buildArgs()` resolves that region's layers at the click.

| Handler | What it does | Who calls it |
|---|---|---|
| `onExportPng(scale)` | `<frame>.png`, the frame's name (`regionsOf(state, 'frame')`, as the loop's bake names its `.webm`), `@2x` or `@3x` after it; scale is 1, 2 or 3, anything else is 1 | Output window, Randomiser Download (at 2), Labs |
| `renderComposePngBlob(aspectId, scale)` | One PNG as a blob for a given aspect | `runBatchExport` |
| `runBatchExport(jobs, onProgress)` | The aspect by scale matrix into one `.zip` | Batch export window |
| `onRecordStart(scale)`, `onRecordStop()` | Live recording | Output window |
| `onSaveSettings`, `onLoadSettings` | The document as the portable `<name>.kol.json` (`files/portable.js`, media inside it), tagged `kol-design-editor`, version 1 | The File window's Save to file and Load from file (the document, not pixels) |
| `openOutputWindow()` | Writes the snapshot and opens the output page | File menu, Preview button |

`<time>` is `Date.now()` in base 36. The wrapped `buildLayersSvg` in this file first inlines each layer's still `src` (`inlineSrcs`), then calls the one in `build.js`.

- The SVG is written by `buildLayersSvg({ layers, palette, aspect, customRatio, canvasW, canvasH, rasterScale, fill, fillOpacity, viewW, edge, fillPaint })` in `src/editor/compose/build.js`; `layerToSvg` dispatches on each layer's `type`. A content row is expanded by `expandLayersDeep`; a clipping frame is `kol-frame-clip`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/export/render.js` | Regions, the targets, `regionSvg`, `regionFile`, `regionFrames`, `render`, `webmSink`, `pdfOf`, `inlineMedia`, `writeFiles` |
| `src/editor/params/transport.js`, `clock.js` | `renderSteps` and the stepped clock a render runs on |
| `src/editor/shell/windows/WindowBaking.jsx` | `bakeLoop`: the Output window's Export loop and its progress window |
| `src/editor/compose/build.js` | `buildLayersSvg`, `layerToSvg` and one writer per layer type, `mediaBox`, `downloadComposeSvg`, `downloadComposePng` |
| `src/editor/compose/useComposeFile.js` | The compose hook: PNG, batch, record, output snapshot, the settings file |
| `src/editor/lib/download.js` | `downloadBlob`: object URL, anchor click, revoke |
| `src/editor/lib/zipStore.js` | `makeZip`: a store-only `.zip` writer with a CRC32 per entry and a `demo()` self-check |
| `src/editor/lib/previewScale.js` | `atFullRes(fn)`: lifts the live canvases to full resolution while an export runs |
