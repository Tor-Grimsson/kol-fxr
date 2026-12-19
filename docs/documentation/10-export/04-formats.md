---
title: Formats
type: reference
status: active
updated: 2026-12-17
verified: 2026-11-29
description: What each export format holds: PNG, JPG, SVG, PDF and Video, with what stays vector, what is baked to pixels, what happens to motion and where alpha survives; in the Mac app Video also writes a PNG sequence, ProRes 4444 or H.264 to a folder.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - formats
  - export-formats
  - 03-formats
  - documentation/08-export/03-formats
related:
  - "[[INDEX|Export]]"
  - "[[01-the-export-window|the Export window]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[06-clocks|the clocks]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
  - "[[05-batch-record-and-output|batch, record and the output window]]"
  - "[[../06-effects/07-render-export|effect render and export]]"
covers:
  - 5 formats in the Export window
  - what is vector in an SVG
  - Video: length, rate, warm up and the sink
  - the Mac app's three file codecs
sources:
  - src/editor/shell/export/render.js
  - src/editor/shell/export/WindowExport.jsx
  - src/editor/compose/build.js
  - src/editor/shell/export/nativeSink.js
  - src/editor/shell/windows/WindowBaking.jsx
  - src/editor/compose/useComposeFile.js
  - src/editor/modes/type/textOutline.js
  - src/editor/modes/type/families.js
---

# Formats

The Export window writes 5 formats: 4 stills and one video. All of them start from the same SVG ([[02-pipeline|the pipeline]]).

| Format | File | Vector | Alpha | Motion | Scale |
|---|---|---|---|---|---|
| PNG | `.png` | No, pixels | Yes, when Frame fill is off | One instant | 0.5 to 4 |
| JPG | `.jpg` | No, pixels | No, flattened on white | One instant | 0.5 to 4 |
| SVG | `.svg` | Yes, mostly | Yes, when Frame fill is off | One instant | None |
| PDF | `.pdf` | No: one JPG on one page | No | One instant | 0.5 to 4 |
| Video | `.webm`; in the Mac app also a PNG sequence, `.mov` or `.mp4` | No, pixels | Browser: no, the fill is always painted. Mac app: PNG and ProRes yes, H.264 no | A length at a rate, rendered frame by frame (one loop by default) | 1 to 3; 1 to 8 in the Mac app |

"One instant" is the transport's moment at the click: every bound or animated value is resolved at that time and written as a fixed value. The picture does not move in a still.

## PNG

The SVG is loaded into an image and drawn onto a canvas of the frame's size times the scale, then written as PNG. With Frame fill off, the area outside the layers is transparent. Pictures that cannot be vectors (a loop, a video frame) are held at the scale first, so they are not soft: a loop's live canvas is read at that ratio when it is already there, otherwise it is redrawn.

## JPG

The PNG is drawn on a white canvas and encoded at quality 0.92. JPG has no transparency, so an unfilled frame comes out white.

## SVG

A real SVG at the frame's size. No scale applies. What stays vector and what does not:

| Layer | In the SVG |
|---|---|
| Shapes, paths, booleans, frames | Geometry, with fills, strokes, corners and gradients as SVG paints |
| Text in an outline family | One `<path>` per line, shaped with the layer's features, kerning and tracking. Needs the font parsed first, which the export awaits |
| Text in JetBrains Mono or a Google family | A `foreignObject` with live CSS: it shows in a browser, not in Illustrator or Inkscape |
| Kinetic type | The running SVG text, cloned, with the used fonts embedded as base64 `@font-face` |
| Pattern | A `<pattern>` definition |
| Generate row | Vector, never a snapshot |
| A loop that draws vector (the growing line) | Vector in a still. A video reads its live canvas instead, because the vector has none of the wave |
| Any other loop, a filtered layer, an engine layer | A PNG `<image>` of its live canvas |
| A picture | An `<image>` holding the picture as data, so the file stands alone |
| A video | One `<image>` of the clip's current frame |
| Paint through glyphs (gradient, picture) | Carried, with the stroke over it |

Because nothing is fetched when an SVG is drawn as an image, the export reads each picture once and writes it into the file. A video is not written as a clip, only its current frame.

## PDF

One page the frame's size in points, holding the frame's JPG as an image that fills the page. The scale sets the picture's resolution, not the page's size. Text in a PDF is pixels, not text.

## Video

Offered only when something in the export moves and the browser can encode video (Chromium, and the Mac app's WebKit). "Moves" means a binding anywhere, a loop, a kinetic row, or a photo that is a video or a webcam. Without it the Video tab is not drawn.

| Setting | What it holds |
|---|---|
| Length | Empty is one loop of the timeline, `round(loopSeconds × rate)` frames. A number is that many seconds, 1 to 600. `loopSeconds` is set in Settings (2, 4, 8, 12 or 16 s; 4 by default) |
| Rate | 24, 25, 30 or 60 frames a second, 30 by default |
| Warm up | 0 to 600 seconds the sims run before frame 0. Those frames are not written |
| Scale | 1 to 3 in the browser |

Every frame is calculated, none is captured from the screen: the clock is stepped one frame at a time and the render waits until every layer says it holds that frame ([[06-clocks|the clocks]]). Free-running sims and engines start fresh and run frame by frame, a clip follows the render's seconds, and the same file renders to the same frames. Measured 2026-11-29 with reaction diffusion rendered twice at 30 fps for 4 s: the two WebM files were byte for byte equal.

| Step | What happens |
|---|---|
| Prepare | The transport is paused, and one silent lap runs for the `smooth` bindings |
| Per frame | The clock steps by `1 / rate`, the layers draw and report, the region's SVG is drawn on a canvas at `w × scale` by `h × scale`, and the frame is encoded |
| Encode | VP9 into a WebM |
| Finish | The transport's moment and play state are put back |
| Progress | `Baking 12 / 120` in the window's foot, frames done over frames in all files. Cancel stops it within a frame |

Several frames export as several videos in one `.zip`, one after another.

![[export-window-video-length-rate.png]]
*The Video tab in the browser: Length, Rate and Warm up under Scale.*

The Output window's **Export loop (webm)** is the same `render()` for the active frame: one loop at 30 fps, no warm up, no cancel, with its own `Baking loop…` window, writing `<frame name>.webm` (`@2x` or `@3x` after it at that scale). There is one bake now, so a clip moves in both.

### In the Mac app

Video has a Codec row: PNG sequence, ProRes 4444, H.264 and WebM. WebM is the browser's path above and downloads. The other three write into a folder, one file or one numbered sequence per region, at scale 1 to 8. The Mac app's [[../../operations/06-the-mac-app/INDEX|doc]] holds the table of what each writes.

| Codec | Writes | Alpha | Needs ffmpeg |
|---|---|---|---|
| PNG sequence | `<name>-00001.png`, `-00002.png` and on | Yes, when Frame fill is off | No |
| ProRes 4444 | `<name>.mov` | Yes, when Frame fill is off | Yes |
| H.264 | `<name>.mp4`, even width and height | No: clear areas come out black | Yes |
| WebM | `<name>.webm`, downloaded | No: the fill is always painted | No |

## An animation from Type or the Tuner

Type's animation and the Tuner's moving form have a window of their own: MP4 or GIF, four sizes, two colourings, 24, 25 or 30 frames a second. Their drawing is a function of its time, so each frame is drawn at its own moment and nothing on the screen moves.

| Format | Writes | Colours | Measured, 4 s at 30 |
|---|---|---|---|
| MP4 | H.264, bitrate `w × h × rate × 0.15`, held in memory | All | 120 frames, 4.000 s |
| GIF | A palette of its own for every frame, times in hundredths of a second | 256 at most in a frame | 120 frames, 4.000 s |

## Build notes

- Formats are `FORMATS` in `src/editor/shell/export/render.js`; PNG is `svgToPngBlob`, JPG is `jpgOf`, the picture read is `inlineMedia`.
- The PDF is `pdfOf`, a PDF 1.4 file written by hand (catalog, pages, page, image, one drawing line, cross-reference table), the JPG as a DCT image.
- "Moves" is `moves()` in `render.js`; the encoder gate is `VideoEncoder`. Video encodes with Mediabunny's `CanvasSource`, bitrate `w × h × rate × 0.1`.
- The Output window's loop is `bakeLoop` (plan 77 1.21).

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/export/render.js` | `FORMATS`, `STILL_FORMATS`, `RATES`, `regionFile`, `jpgOf`, `pdfOf`, `render`, `webmSink`, `moves`, `inlineMedia` |
| `src/editor/shell/export/WindowClip.jsx` | The clip's window, shared by Type and the Tuner |
| `src/editor/shell/export/clip.js` | `exportClip`, `clipTime`, `gifSink` |
| `src/editor/shell/export/gif.js` | `gifWriter`: the GIF format |
| `src/editor/shell/export/nativeSink.js` | The Mac app's sink: PNG sequence, ProRes 4444, H.264 |
| `src/editor/shell/export/WindowExport.jsx` | Which formats a target offers and the video gate |
| `src/editor/compose/build.js` | The SVG: `textLayerSvg`, `kineticLayerSvg`, `loopLayerSvg`, `photoLayerSvg` |
| `src/editor/compose/useComposeFile.js` | `drawSvgToCanvas` for the compose hook's stills and Record |
| `src/editor/modes/type/textOutline.js` | `textOutlinePaths`, `warmTextFonts`, `textLayerFont` |
| `src/editor/modes/type/families.js` | `isOutlineFamily` |
| `src/editor/shell/windows/WindowBaking.jsx` | The `Baking loop…` window and `bakeLoop` (the Output window's loop, through `render`) |
