---
title: Export
type: reference
status: active
updated: 2026-12-21
verified: 2026-12-21
description: "How a form is exported now: an LYR file's frame window, Export animation… for Generate's move, and the old export frame's sizes."
tags:
  - project/kol-fxr
  - domain/export
aliases:
  - tuner-export
sources:
  - src/lyr/LyrExport.jsx
  - src/editor/shell/Windows.jsx
  - src/tune/exportFrame.js
  - src/editor/shell/tune/TuneMode.jsx
  - src/lyr/fromTune.js
  - src/tune/tunerFiles.js
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[../10-export/01-the-export-window|The Export window]]"
  - "[[../04-editor/10-lyr-files|LYR files]]"
---

# Export

Purpose: how a form leaves the app now that the Tuner screen and its own export window are retired. A form is a layer in an LYR file, so it exports as any layer does.

## The form as a file

| What | How |
|---|---|
| A still (SVG or PNG) | The frame window of an LYR file: File › Export… or the Export button at the top of the right Rail ([[../10-export/01-the-export-window|the Export window]]). The frame's fill is the surface, the form is the layer |
| The size | The LYR file's size, 1080 by 1080 for a converted tune file, or the size it was made at ([[../04-editor/10-lyr-files|LYR files]]) |
| Colours | The form layer's fill and the frame's fill, set as for any layer. A converted tune file takes the old export frame's foreground and surface |
| Use in a new design | Not a separate step: the form is already a layer of an Editor file |

An LYR export equals the old screen's export of the same settings, to the pixel. A form layer at amount 100 paints the generator's own path, the one the screen drew, not the united outline of its rings ([[07-the-tune-effect|the Tune effect]]). This holds for New from Generate, the 24 examples and converted files. A vector effect on the layer, or a row saved before the path was kept, paints the rings instead.

## The frame window

In an LYR file the window is KOL's `WindowExportFrame`, set up for the file (`src/lyr/LyrExport.jsx`), the same frame window the Tuner screen had. Any other file keeps the Editor's Export window.

| Section | Control | What it does |
|---|---|---|
| Frame | Size | 1080 square, 1920 × 1080, 1080 × 1920, A4, A3, or Your own |
| Frame | Width, Height | The frame's pixels. A change resizes the file from the centre (Document size) |
| Color | Surface | The frame's fill |
| Color | Transparent | Leaves the surface out |
| Format | SVG or PNG | PNG is at 1 pixel to the unit |
| Name | A text field | Starts as the file's name |

The preview shows the whole frame and its size. The file written is the Editor's own SVG of the frame, and the PNG is that SVG, so it equals the Editor's frame export (measured: pixel difference 0). See [[../10-export/01-the-export-window|the Export window]].

## Export animation

Generate's Move (To roll and Seconds, [[01-the-screen|where the tools open]]) makes a loop. **Export animation…** in the right Rail's title menu opens the clip window, on once To roll is set.

| Control | Options | Default |
|---|---|---|
| Format | MP4 (H.264), GIF | MP4 |
| Size | 1:1, 4:5, 9:16, 16:9 | 1:1 |
| Colours | Black on white, White on black | Black on white |
| Frames a second | 24, 25, 30 | 30 |

The length is Move's Seconds, and a loop's last frame runs on into its first. A 2 second loop at 30 frames a second is 60 frames. See [[../10-export/04-formats|formats]].

## The old export frame

The Tuner's own export window offered 9 ratios (the short side 1080: 1:1, 4:5, 3:5, 9:16, 2:3, 5:4, 3:2, 5:3, 16:9) with a fit of 0.7 and the colours #1e1e1e on #fafafa. Its sizes and colours are kept as the defaults of the conversion of an old tune file ([[08-files|files]]). `src/tune/WindowExportFrame.jsx`, fxr's wrapper of it, is no longer mounted; KOL's component is what an LYR file uses.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/exportFrame.js` | `RATIOS`, `FRAME_START`, `frameSvg`, `framePng`: the frame's maths, now read by the conversion |
| `src/tune/move.js` | `moveClip`: a clip's frames |
| `src/editor/shell/tune/TuneMode.jsx` | Opens the clip window from the title menu (`toClip`) |
| `src/lyr/fromTune.js` | The old export frame's size and colours carried into an LYR file |
| `src/lyr/LyrExport.jsx` | The frame window of an LYR file |
| `src/editor/shell/Windows.jsx` | `ExportWindow`: routes the `export` window to it when the open file is LYR |
