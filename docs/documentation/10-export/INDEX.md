---
title: Export
type: index
status: active
updated: 2026-12-03
description: Everything the Editor writes out as a file: the Export window, the pipeline behind it, sizing and aspects, the formats, batch, record and the output page, the clocks and parity.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - export
  - export-pipeline
  - 08-export
  - documentation/08-export/INDEX
related:
  - "[[01-the-export-window|the Export window]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[03-sizing-and-aspects|sizing and aspects]]"
  - "[[04-formats|formats]]"
  - "[[05-batch-record-and-output|batch, record and the output window]]"
  - "[[06-clocks|the clocks]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
  - "[[07-parity|render and export parity]]"
  - "[[../04-editor/INDEX|the Editor]]"
  - "[[../11-media/INDEX|media]]"
  - "[[../14-type/08-files-glyphs-and-export|Type's files]]"
  - "[[../15-tuner/06-export|export of a form]]"
  - "[[../01-frame/06-windows|windows]]"
---

# Export

The Editor writes out a picture, a PDF, a vector file or a video. The front door is the **Export** window: the blue Export button at the top of the right rail (in the Editor, Labs and Morph), or Export… in the File menu. Behind it, one SVG is built from the file's layers and turned into each format. Batch, Record and the output page at `/output` are older doors that still work. The Export, Batch export and Output windows are windows of the frame, listed in [[../01-frame/06-windows|windows]].

| Doc | What it covers |
|---|---|
| [[01-the-export-window\|The Export window]] | In an LYR file, the frame window; every control: content, pages, name, 5 formats, 5 scales, frame fill, and for Video length, rate and warm up; preview; the right rail's Export section |
| [[02-pipeline\|The export pipeline]] | Regions, the steps for a still and for a video, what each layer type becomes in the SVG, the compose hook |
| [[03-sizing-and-aspects\|Sizing and aspects]] | The 7 aspects and Custom, a frame's size, the scales (to 8 in the Mac app) and where each is offered |
| [[04-formats\|Formats]] | PNG, JPG, SVG, PDF and Video (WebM; in the Mac app also a PNG sequence, ProRes 4444, H.264): what is vector, alpha, motion |
| [[05-batch-record-and-output\|Batch, record and the output window]] | Aspects by scales into a zip, live Record, the `/output` page |
| [[06-clocks\|The three clocks]] | One clock in a render: what a render steps, resets and reads, and what Record is still for |
| [[07-parity\|Render and export parity]] | The rules that make a file match the canvas |

The Mac app, the same Editor in its own window, writes video to a folder and keeps rendering when its window is hidden: [[../../operations/06-the-mac-app/INDEX|the Mac app]].

Two other screens write files of their own and have their own docs: [[../14-type/08-files-glyphs-and-export|Type's SVG and Glyphs export]] and [[../15-tuner/06-export|export of a form]]. The document itself as a file is in [[../03-files-and-accounts/03-the-portable-file|the portable file]].

## Build notes

Behind the window, one SVG is built from the file's layers (`src/editor/compose/build.js`) and turned into each format by `src/editor/shell/export/render.js`. The document as a file is `.kol.json`.

### Where things are

| Path | What it holds |
|---|---|
| `src/editor/shell/export/` | `WindowExport.jsx` (the window), `render.js` (regions, formats, `render`), `nativeSink.js` and `renderQueue.jsx` (the Mac app's) |
| `src/editor/params/` | `clock.js` and `transport.js`: the stepped clock and `renderSteps` |
| `src/editor/shell/properties/Export.jsx` | The right rail's Export section |
| `src/editor/compose/build.js` | The SVG builder |
| `src/editor/compose/useComposeFile.js` | The compose hook: PNG, loop, batch, record, output snapshot |
| `src/editor/shell/windows/` | `WindowOutput.jsx`, `WindowBatchExport.jsx`, `WindowBaking.jsx` |
| `src/editor/shell/aspects.js` | The aspects and their sizes |
| `src/editor/OutputView.jsx` | The `/output` page |
| `src/editor/lib/` | `download.js`, `zipStore.js`, `previewScale.js` |
