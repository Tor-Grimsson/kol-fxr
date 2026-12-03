---
title: Sizing and aspects
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: How output pixels are decided: a frame's own size, the 7 fixed aspects plus Custom (short side 1080), the scale (0.5 to 4 in the Export window, 1 to 3 for browser video and in the Output and Batch windows, 1 to 8 for the Mac app's video) and where each one is offered.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - sizing
  - aspect
  - aspects
  - "@Nx"
  - 02-sizing
  - documentation/08-export/02-sizing
related:
  - "[[INDEX|Export]]"
  - "[[01-the-export-window|the Export window]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[05-batch-record-and-output|batch, record and the output window]]"
  - "[[07-parity|render and export parity]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
covers:
  - 8 aspect entries (7 with a size, Custom without)
  - 4 scale lists (5, 3, 3 and 8 values)
sources:
  - src/editor/shell/aspects.js
  - src/editor/shell/export/render.js
  - src/editor/shell/export/WindowExport.jsx
  - src/editor/shell/windows/WindowOutput.jsx
  - src/editor/shell/windows/WindowBatchExport.jsx
  - src/editor/shell/windows/WindowSettings.jsx
  - src/editor/shell/properties/Canvas.jsx
  - src/editor/lib/appSettings.js
---

# Sizing and aspects

Output pixels are a size times a scale. The size is the frame's own (what you drew or picked), the scale is chosen when you export. An aspect is a ready-made size.

## The aspects

There are 8 aspects, and 7 of them have a size. The short side is 1080 in every one. Custom has no size: its size is whatever the frame is.

| Aspect | Width × height (px) | Shape |
|---|---|---|
| 1:1 | 1080 × 1080 | Square |
| 4:5 | 1080 × 1350 | Portrait, the default |
| 3:5 | 1080 × 1800 | Portrait |
| 9:16 | 1080 × 1920 | Portrait |
| 5:4 | 1350 × 1080 | Landscape |
| 5:3 | 1800 × 1080 | Landscape |
| 16:9 | 1920 × 1080 | Landscape |
| Custom | the frame's own | Any |

Where an aspect is offered:

| Place | What it lists | What it does |
|---|---|---|
| File menu, Aspect | All 8, the current one checked | Sets the frame's aspect |
| Frame inspector, the title's menu | The 7 sizes, `1:1` with `1080×1080` as a tag, the one matching the frame checked | Sets the frame's size |
| Settings, Default aspect | The 7 (Custom is filtered out) | The aspect a new file starts at; the value is `4:5` out of the box |
| Output window | The 7, and Custom only while it is the frame's | Sets the aspect, then exports at it |
| Batch export window | The 7 as ticks, each with its size | Each ticked aspect is one picture |

The [[01-the-export-window|Export window]] has no aspect row. It writes the frame as it is.

## A frame's size

A frame drawn on the page has a width and a height in page units and a `density`, pixels per page unit (1 unless set). Its export size is `round(w × density)` by `round(h × density)`. The frame inspector's W and H show those export pixels. Loose layers written as a selection, a layer or a page take the bounds they fill, rounded, at density 1. In a file with no frames the one built-in stage has the aspect's size.

The SVG always lays out in a page space 1080 wide, or the frame's own width when it has one. The height keeps the exact ratio, never a rounded one, so the picture has no 1 px gap (see [[07-parity|parity]]).

## The scale

| Place | Values | Label |
|---|---|---|
| Export window, a still | 0.5, 1, 2, 3, 4 | `@2x / 2160 × 2700` (scale, then the size it gives) |
| Export window, Video (browser) | 1, 2, 3 | the same |
| Export window, Video in the Mac app (PNG sequence, ProRes 4444, H.264) | 1 to 8 | the same |
| Right rail, Export section | 0.5, 1, 2, 3, 4 | `2x` |
| Output window | 1, 2, 3 | `@2x / 2160 × 2700` |
| Batch export window | 1, 2, 3, each a tick | `@1x`, `@2x`, `@3x` |

The scale multiplies the frame's pixels: a 1080 × 1350 frame at `@2x` is 2160 × 2700. SVG has no scale. In the compose hook only 1, 2 and 3 count, and any other value is read as 1. Pictures baked inside the SVG (a loop, a video frame) are held at the scale so they stay sharp. A still redraws a loop at that ratio; a render lifts the loop's live canvas to it and reads that canvas.

A file name gets `@2x` after the name when the scale is not 1 and the format is a picture. A 0.5 scale gives `@0.5x`. The Mac app's memory at the large scales is in [[../../operations/06-the-mac-app/INDEX|the Mac app]].

## Build notes

### Counts

| What | Count | Read from |
|---|---|---|
| Aspect entries | 8 | `ASPECTS` |
| Aspects with a size | 7 | `PRESET_SIZES` |
| Scales for a still in the Export window | 5 | `SCALES` in `render.js` |
| Scales for Video, browser | 3 | `VIDEO_SCALES` in `WindowExport.jsx` |
| Scales for Video in the Mac app | 8 | `MAC_SCALES` in `WindowExport.jsx` |
| Scales in the Output and Batch windows | 3 | `[1, 2, 3]` |
| Batch matrix | 7 × 3 = 21 files at most | the two windows |

- The aspects are `ASPECTS` (8) and `PRESET_SIZES` (7) in `src/editor/shell/aspects.js`. The default aspect `4:5` is in `appSettings.js`.
- A frame's export size is `round(w × density)` by `round(h × density)`, from `frameRegion` in `render.js`. The page space is `CANVAS_W` (1080), or `viewW` for a frame.
- Baked pictures use `snapScale = min(4, max(2, (outW / vw) × rasterScale))` (`snapScaleOf` in `build.js`).

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/aspects.js` | `ASPECTS`, `PRESET_SIZES` |
| `src/editor/shell/export/render.js` | `SCALES`, `frameRegion` (size times density), `boundsRegion` |
| `src/editor/shell/export/WindowExport.jsx` | `VIDEO_SCALES`, `MAC_SCALES` and the scale labels |
| `src/editor/shell/windows/WindowOutput.jsx` | The Output window's aspect and scale |
| `src/editor/shell/windows/WindowBatchExport.jsx` | The batch matrix |
| `src/editor/shell/windows/WindowSettings.jsx` | Default aspect |
| `src/editor/shell/properties/Canvas.jsx` | The frame's size presets and `density` |
| `src/editor/compose/build.js` | `snapScaleOf`, the `viewBox` quotient |
