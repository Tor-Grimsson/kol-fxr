---
title: Batch, record and the output window
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: The three other ways out of the Editor: Batch export (aspects by scales into one zip), live Record from the Output window, and the chromeless output page at /output for screen recording.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - batch-and-record
  - batch-export
  - output-window
  - 04-batch-and-record
  - documentation/08-export/04-batch-and-record
related:
  - "[[INDEX|Export]]"
  - "[[01-the-export-window|the Export window]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[03-sizing-and-aspects|sizing and aspects]]"
  - "[[04-formats|formats]]"
  - "[[06-clocks|the clocks]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
covers:
  - the Output window (aspect, scale, 4 actions)
  - the Batch export window (7 aspects by 3 scales)
  - live record
  - the /output page
sources:
  - src/editor/shell/windows/WindowOutput.jsx
  - src/editor/shell/windows/WindowBatchExport.jsx
  - src/editor/shell/windows/WindowBaking.jsx
  - src/editor/compose/useComposeFile.js
  - src/editor/OutputView.jsx
  - src/App.jsx
  - src/editor/lib/zipStore.js
---

# Batch, record and the output window

These three predate the [[01-the-export-window|Export window]] and still work from the compose hook ([[02-pipeline|the pipeline]]). They write from the live frame, at the aspects you pick, not from the selection.

## The Output window

Window menu, Left rail, Output. A small window on the left rail.

| Control | What it holds |
|---|---|
| Aspect | The 7 aspects; Custom is listed only while it is the frame's |
| Export scale | `@1x`, `@2x`, `@3x`, each reading its size, `@2x / 2160 × 2700` |
| Export PNG (split button) | Writes the PNG at the scale. Its chevron opens four rows |
| Open output window | Opens the output page below in a new tab |

The chevron's rows:

| Row | What it does |
|---|---|
| Export PNG | `<frame>.png`, `<frame>@2x.png` at 2 and `@3x` at 3: the frame's name, as Export loop names its `.webm` |
| Export loop (webm) | Renders one loop of the active frame at 30 fps through `render()` ([[02-pipeline#Steps for a video\|the pipeline]]), with the `Baking loop…` window (`done / total` and a bar), writing `<frame name>.webm` (`@2x` or `@3x` after it at that scale; plan 77 1.21). Not dismissible, and it has no cancel. The Export window's Video has Length, Rate, Warm up and Cancel; this row has none of them |
| Record, then Stop recording | Live record, below |
| Batch export | Opens the Batch export window |

Closing the Output window stops a recording that is running, and the file is written.

## Batch export

File menu, Batch export…, or the Output window's chevron. One window.

| Control | What it holds |
|---|---|
| Aspects | 7 ticks (`1:1`, `4:5`, `3:5`, `9:16`, `5:4`, `5:3`, `16:9`), each with its size. The frame's aspect starts ticked, `1:1` when the frame is Custom |
| Scale | 3 ticks: `@1x`, `@2x`, `@3x`. `@1x` starts ticked |
| Count | `n files`, or `Exporting 3/12…` while it runs |
| Export all | Renders every ticked aspect at every ticked scale |

The most it writes is 7 × 3 = 21 PNGs. While it runs the window cannot be closed.

What it does (`runBatchExport`):

1. Pauses the transport, so every size shows the same instant, and puts it back after.
2. For each job calls `renderComposePngBlob(aspectId, scale)`. The aspect reframes the 1080-wide page space (layers keep their coordinates); the size comes from the aspect's table.
3. Names each `compose-<aspect>@<n>x.png` with the colon written as `x` (`compose-9x16@2x.png`) and bundles all of them into `compose-batch-<time>.zip`.

The zip is written by `lib/zipStore.js`: store only, no compression (a PNG is already compressed), a CRC32 per entry, no Zip64. The file has a `demo()` self-check that asserts known CRCs and the exact byte offsets of a fixed two-file zip.

## Record

`onRecordStart(scale)` records what is happening on screen in real time: the transport running, a parameter being moved. It needs `MediaRecorder`. It is the other way to a video: a render calculates every frame on a stepped clock, Record captures whatever the live clock does ([[06-clocks|the clocks]]).

| Part | What it does |
|---|---|
| Surface | A canvas at `canvasW × k` by `canvasH × k`. The aspect and size are frozen at the start; layers and palette stay live |
| Pump | Each animation frame the live layers are resolved at the live transport, written as an SVG and drawn on the canvas |
| Capture | `canvas.captureStream(30)` into a `MediaRecorder`, `video/webm;codecs=vp9`, then vp8, then plain `video/webm`, whichever the browser supports first |
| File | `compose-live-<w>x<h>-<time>.webm` on stop |

It is wall-clock, not frame-locked: a heavy picture can drop below 30 fps because every frame goes through an SVG decode. For a clean capture use the output page.

| | Render (Export window Video, Output's loop row) | Record |
|---|---|---|
| Time | A clock stepped one frame at a time | The live transport, on the wall clock |
| Cadence | Offline, every frame, none dropped; a slow machine takes longer | Wall clock, may drop |
| Free-running sims | Calculated frame by frame, from a fresh start, the same every render | Captured as they run |
| A video clip | The frame at the render's second, decoded from the file | Captured playing |
| Length and rate | One loop or 1 to 600 s at 24, 25, 30 or 60 | Whatever you record, sampled at 30 |
| Result | The same file gives the same frames | Whatever happens while recording |

## The output page

`/output` is a page of its own (`OutputView.jsx`, a real path, not a hash address): the composition full screen on a black backdrop with no editor around it, the transport playing. It is for recording with the system's own capture.

| Part | What it does |
|---|---|
| Open output window | Writes the document as one snapshot in `localStorage` under `kol:output-snapshot` (`{ page, version, spec }`, the same envelope as a saved settings file), then opens `?view=output` in a new tab |
| `?view=output` | An older link. `App.jsx` redirects it to `/output` |
| `?open=<id>` | Opens that saved library file instead of the snapshot. Meant for the cover generator: `OutputView.jsx` says so, but the script it names is not in `scripts/` |
| Draft | Autosave is off here, so the page never writes over the Editor's draft |

The snapshot is taken when you press the button and does not follow later edits. Press it again after changing the file.

On a phone (under 768) the page opens in place, not in a new tab, as `/output?back=<the screen's address>` (the phone file view's Device button the same, with `?open=`). A round close button at the top right goes back to that screen; a home-screen app has no tab to close (plan 79 3.1).

## Code map

| File | What it holds |
|---|---|
| `src/editor/shell/windows/WindowOutput.jsx` | The Output window and its four rows |
| `src/editor/shell/windows/WindowBatchExport.jsx` | The Batch export window and its job list |
| `src/editor/shell/windows/WindowBaking.jsx` | `WindowBaking`, `bakeLoop` (calls `render`), the host |
| `src/editor/compose/useComposeFile.js` | `runBatchExport`, `renderComposePngBlob`, `onRecordStart`, `onRecordStop`, `openOutputWindow`, `OUTPUT_SNAPSHOT_KEY` |
| `src/editor/OutputView.jsx` | The output page: `OutputCanvas`, `OutputStage` |
| `src/App.jsx` | The `/output` route and the `?view=output` redirect |
| `src/editor/lib/zipStore.js` | The zip writer |
