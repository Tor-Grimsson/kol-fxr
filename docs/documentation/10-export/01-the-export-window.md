---
title: The Export window
type: reference
status: active
updated: 2026-12-30
verified: 2026-11-29
description: The one window that writes a file out of the Editor: what to export, the format, the scale, the frame fill, the name and a preview, plus the Export section of the right rail that keeps per-layer settings.
tags:
  - project/kol-fxr
  - domain/export
  - editor/export
aliases:
  - export-window
  - the-export-window
related:
  - "[[INDEX|Export]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[03-sizing-and-aspects|sizing and aspects]]"
  - "[[04-formats|formats]]"
  - "[[05-batch-record-and-output|batch, record and the output window]]"
  - "[[06-clocks|the clocks]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
  - "[[../04-editor/01-the-screen|the Editor screen]]"
  - "[[../01-frame/06-windows|windows]]"
  - "[[../04-editor/10-lyr-files|LYR files]]"
  - "[[../15-tuner/06-export|export of a form]]"
covers:
  - 5 formats (PNG, JPG, SVG, PDF, Video)
  - 5 scales for stills, 3 for video in the browser, 8 in the Mac app
  - Video: Length, Rate, Warm up, Cancel
  - 3 contents and 2 page scopes, plus a Line Swell mark at 9 ratios
sources:
  - src/editor/shell/export/WindowExport.jsx
  - src/lyr/LyrExport.jsx
  - src/editor/shell/Windows.jsx
  - src/editor/shell/export/render.js
  - src/editor/shell/export/renderQueue.jsx
  - src/editor/shell/export/nativeSink.js
  - src/editor/shell/export/lineSwellMarks.js
  - src/generate/lineSwell/engine/export.js
  - src/editor/shell/properties/Export.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/pages/Editor.jsx
  - src/editor/ui/RightRail.jsx
---

# The Export window

![[export-window-editor.png]]
*The Export window over the Editor, opened with nothing drawn: the page, PNG at 1x, and a preview that says there is nothing to export.*

The window that writes a picture, a PDF or a video out of the Editor. It is the same window for a frame, a selection, or every frame, and it writes one file or one `.zip` of several. Opening it: the blue **Export** button at the top of the right rail (in the Editor, and in Labs and Morph, where it opens this window on the built-in stage; the wave mark's menu rows Export PNG and Export loop (webm) are unchanged), or **Export…** in the File menu. It is a window on the shared frame, so it drags and closes like the others ([[../01-frame/06-windows|windows]]). What it remembers while the app is open: the content, the format, the scale, the fill, the pages scope, and for Video the length, rate, warm up and codec. The name is never kept. In the browser Video is a WebM. The Mac app adds a codec and a folder, see [[../../operations/06-the-mac-app/INDEX|the Mac app]].

## In an LYR file

When the open file is LYR, both doors open a different window: KOL's frame window, set up for the file (`src/lyr/LyrExport.jsx`, routed by `ExportWindow` in `src/editor/shell/Windows.jsx`). The rest of this page is the window of every other file.

| Section | Control | What it does |
|---|---|---|
| Frame | Size | 1080 square, 1920 × 1080, 1080 × 1920, A4, A3, or Your own |
| Frame | Width, Height | A change resizes the file from the centre (`setDocumentSize`) |
| Color | Surface | The frame's fill |
| Color | Transparent | Leaves the surface out |
| Format | SVG or PNG | PNG at 1 pixel to the unit |
| Name | Text | Starts as the file's name |

The preview shows the whole frame and its size. It writes the Editor's own SVG of the frame (`regionSvg`), so it equals the Editor's frame export; measured, pixel difference 0. See [[../04-editor/10-lyr-files|LYR files]].

## The controls

| Control | What it offers | Notes |
|---|---|---|
| Content | `Frame: <name>`, `Selection` or `Selection (n)`, `Every frame (n)` | Only what the file has is listed (below) |
| Pages | `This page`, `All pages` | Shown only when Content is Every frame and the file has more than one page |
| Name | A text field with the extension beside it | Starts as the frame's name; see names below |
| Format | `PNG`, `JPG`, `SVG`, `PDF`, `Video` | Video appears only when something moves and the browser can encode it |
| Scale | `@0.5x`, `@1x`, `@2x`, `@3x`, `@4x` for stills; `@1x`, `@2x`, `@3x` for video (`@1x` to `@8x` for the Mac app's PNG, ProRes and H.264) | Each row also reads the pixel size, `@2x / 2160 × 2700`. Hidden for SVG |
| Length | A number of seconds, 1 to 600. Empty (it reads `One loop`) is one loop of the timeline | Video only |
| Rate | `24`, `25`, `30`, `60` frames a second, `30` by default | Video only |
| Warm up | Seconds the sims run before the first frame, 0 to 600, `0` by default. Those frames are not written | Video only |
| Frame fill | A switch, on by default | Shown for a picture that has a frame. For Video, only in the Mac app's PNG, ProRes and H.264: a WebM always paints the fill |
| Reset | Content to the frame, PNG, 1x, fill on, the name back | Footer, left |
| Cancel, Export | Footer, right | Export is off while there is nothing to write or a file is being made. While a video is rendering, Cancel stops it within a frame and the window stays open; otherwise Cancel closes the window |

The preview column holds the first file as the SVG the export will write, on a checker, the count of files (`1 file` or `n files in one .zip`), and the pixel size. For SVG the size is the frame's own, `W × H`; for the rest it is the frame times the scale. A one-line note under it says what the format is: `Vector: text as outlines, photos written into the file.`, `One page the frame's size, its picture at the scale you pick.` or `Pixels at the scale you pick.` For Video it follows Length and Rate: `One loop of the timeline, rendered frame by frame.`, or with a length typed, `10 s at 30 fps, 300 frames, rendered frame by frame.`. While a video renders the foot reads `Baking 12 / 120`, frames done over frames in all files.

## What Content lists

| Row | Appears when | Writes |
|---|---|---|
| `Frame: <name>` | Always. `Frame` when the file has no frames, `Page` when it has frames and none is active | The active frame (the selected one, else the frame of the selected layer, else the first) |
| `Selection`, `Selection (n)` | Something is selected, unless the selection is only the active frame | The selected layers in their bounds, on nothing. One selected frame writes as that frame |
| `Every frame (n)` | The file has more than one frame | One file per frame, on this page or on all pages |
| `Mark: <effect>` | A Line Swell is on the selection (an effect row, or a Labs loop of a form); with nothing selected, any layer's | The mark alone in a frame: PNG or SVG only, and a Frame group in place of Scale and Frame fill (below) |

When several files are written they go into one `.zip` named by the Name field. Inside, each file is called `<name> 01 <frame name>`, `<name> 02 …`. With all pages and more than one page, a frame's name leads with its page's name so two `Frame 1` stay two files. The names are cleaned for a file system: `\ / : * ? " < > |` become `-`, runs of spaces collapse and the name is cut at 80 characters. A scale other than 1 on a picture adds `@2x` to the file name; Video never does.

### A Line Swell mark at a ratio

The reorganized Line Swell canvas's export frame, as a Content row. The mark is drawn as the effect draws it, held still, and framed by the canvas's own export.

| Control | Values | What it does |
|---|---|---|
| Ratio | 1:1, 4:5, 3:5, 9:16, 2:3, 5:4, 3:2, 5:3, 16:9 | The frame, 1080 on its short side |
| Fit | 0.2 to 1 | How much of the short side the mark's longest side takes |
| Foreground | a colour, the mark's ink to start | The mark |
| Surface | a colour, the mark's ground to start | The frame; hidden while Transparent is on |
| Transparent | on or off | Leaves the surface out |

An effect row's mark is the canvas's own drawing, with the source the canvas resolved for that layer (its outline, letter or photo). A Labs loop's letter is the editor's outline font, a library mark the library's.

## What each format does with the controls

| Format | Scale | Frame fill | Writes |
|---|---|---|---|
| PNG | 0.5 to 4 | On or off. Off leaves the frame transparent | `.png` |
| JPG | 0.5 to 4 | On or off. JPG has no alpha, so the picture is flattened on white | `.jpg`, quality 0.92 |
| SVG | None | On or off | `.svg`, vector |
| PDF | 0.5 to 4 (the picture's resolution) | On or off | `.pdf`, one page the frame's size |
| Video | 1 to 3 | Always painted | `.webm`, a length at a rate (one loop by default) |

![[export-window-video-length-rate.png]]
*The Export window on Video in the browser: Length empty (One loop), Rate 30, Warm up 0.*

The detail of each is in [[04-formats|formats]]; what a video reproduces is in [[06-clocks|the clocks]].

## The Export section of the right rail

Select a layer or a frame, or select nothing for the page, and the right rail has an **Export** section with a plus. It keeps export settings with the layer, the way Figma does, and writes them with one button.

| Part | What it does |
|---|---|
| Plus (Add export) | Adds a setting: PNG at 1x, then the next scale up that is not taken |
| Scale | `0.5x`, `1x`, `2x`, `3x`, `4x`. Not shown for SVG |
| Format | `PNG`, `JPG`, `SVG`, `PDF` (no Video: a loop belongs to the frame, not to one layer) |
| Suffix | Written after the name. Empty, a scale other than 1 writes `@2x` |
| A press on a setting | Picks it: the setting carries the rail's highlight, one picked row at a time over Fill, Stroke and Export ([[../04-editor/07-paints-and-stroke\|paints and stroke]]) |
| Minus | Removes the setting |
| Export `<name>` | Writes the item once per setting; several files go in one `.zip` |

On a layer or a frame the settings are saved in the file and undone like any edit. A frame exports with its own fill; a layer in its own bounds, on nothing. On the page (nothing selected) one picture per setting is written of the whole page, every frame and loose layer in their bounds, with the page's paint under them. The page's settings last only for the session. Two settings that would write the same name get ` 2`, ` 3` added.

## Other doors to a file

| Door | Where | Doc |
|---|---|---|
| Output window | Window menu, Left rail, Output: Aspect, scale and a split button for PNG, loop, Record and Batch | [[05-batch-record-and-output\|batch, record and the output window]] |
| Batch export… | File menu | the same |
| Open output window | File menu, and the Preview button (play icon) at the top of the right rail | the same |
| Export as file… | File menu: the document itself | [[../03-files-and-accounts/03-the-portable-file\|the portable file]] |
| Type's SVG and Glyphs export | The Type screen | [[../14-type/08-files-glyphs-and-export\|Type's files]] |
| A form from Generate or Tune | An LYR file's frame window; Export animation… for a moving form | [[../15-tuner/06-export\|export of a form]] |

## Build notes

- The Export… menu row opens the `export` window (`src/editor/shell/MenuBar.jsx`). File names are cleaned by `safeName` in `render.js`.
- Line Swell marks (plan 76 W4.4): the canvas's frame is `exportMark`. An effect row's mark is `rowDrawing` (`src/generate/lineSwell/index.js`) with the source the canvas resolved for that layer, from `ringCache` and `imageSamplers` in `src/editor/generate/generateCore.js`. `src/generate/lineSwell.export.check.mjs` holds the 9 ratios to 1080 on the short side and the SVG to the canvas's, string for string.
- Right rail settings are saved as `layer.exports`, one `{ format, scale, suffix }` per row. The page's settings are a `Map` in `Export.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/export/WindowExport.jsx` | The window: targets, pages scope, name, format tabs, scale, fill, preview, progress, Export and Reset |
| `src/editor/shell/export/render.js` | `FORMATS`, `SCALES`, `RATES`, `regionsOf`, `targetsOf`, `regionSvg`, `regionFile`, `render`, `webmSink`, `pdfOf`, `writeFiles`, `safeName`, `inlineMedia`, `moves` |
| `src/editor/shell/export/lineSwellMarks.js` | The Line Swell marks on the selection, drawn still and framed; `src/generate/lineSwell/engine/export.js` is the frame |
| `src/editor/shell/export/nativeSink.js`, `renderQueue.jsx` | The Mac app's sink and render queue; unused in the browser |
| `src/editor/shell/properties/Export.jsx` | The right rail's Export section and its per-layer settings; each setting is KOL's `RowPickGroup` |
| `src/editor/shell/MenuBar.jsx` | `Export…`, `Batch export…`, `Open output window` in the File menu |
| `src/editor/pages/Editor.jsx` | Wires the Export and Preview buttons at the top of the right rail (`ui/RightRail.jsx` draws them) |
