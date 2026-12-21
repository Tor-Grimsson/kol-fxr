---
title: LYR files
type: reference
status: active
updated: 2026-12-21
verified: 2026-12-21
description: "LYR, a file kind with a set size that opens locked on its one frame: how it is made, the locked view and the infinite view, Document size, and the form layers Generate and Tune put in it."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - lyr
  - lyr-file
  - document-size
sources:
  - src/lyr/lyr.js
  - src/lyr/newForm.js
  - src/lyr/formLayer.js
  - src/lyr/LyrExport.jsx
  - src/lyr/fromTune.js
  - src/editor/compose/CanvasArea.jsx
  - src/editor/shell/Canvas.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/compose/state.jsx
  - src/editor/pages/Home.jsx
related:
  - "[[INDEX|Editor]]"
  - "[[02-pages-and-frames|pages and frames]]"
  - "[[04-tools-and-the-dock|tools and the dock]]"
  - "[[../15-tuner/INDEX|Generate and Tune]]"
  - "[[../15-tuner/01-the-screen|Where the tools open]]"
  - "[[../15-tuner/08-files|Files: LYR and the old tune files]]"
  - "[[../10-export/01-the-export-window|The Export window]]"
  - "[[../15-tuner/06-export|Export of a form]]"
  - "[[../02-home-and-library/01-home|Home]]"
  - "[[../02-home-and-library/03-create-and-open-file|Create and Open file]]"
---

# LYR files

Purpose: a file kind for work on one sheet of a set size, with layers, as in Photoshop or Affinity. An LYR file is the Editor's own document holding one frame, so every Editor tool, effect and export works in it. What differs is the default view: it opens **locked** on its frame.

## What it is

| | Design file | LYR file |
|---|---|---|
| Kind (`mode`) | `editor` | `lyr` |
| Frames | As many as you draw | One, at the file's size |
| Opens | On the infinite canvas | Fitted on its frame, locked |
| Frame tool | On | Off (the key makes no frame, and the tool is put back to Select) |
| Home place | Designs | LYR |

The file stores `lyr: { w, h }` beside the usual frame and layer models. The frame's fill is white, or #fafafa in the files New from Generate and New from Tune make, and it sits at 0, 0. Its size is 1080 square for those two.

## Making one

| From | Row | Does |
|---|---|---|
| Home, Create | New LYR | Makes the file at the newest LYR file's size (1080 by 1080 the first time), named "Untitled N", and opens it; it asks nothing |
| Home, the New window | LYR, a size | Makes the file at the picked size, white or transparent ([[../02-home-and-library/03-create-and-open-file#The New window\|the New window]]) |
| Home, Create; Labs, File; main menu, Chromes | New from Generate, New from Tune | Makes an LYR file at 1080 square with one form layer and opens the tool on it ([[../15-tuner/01-the-screen|where the tools open]]) |
| One of the Library's 24 Generate examples | Opening it | Makes a new LYR file ([[../15-tuner/08-files|files]]). Tune files in the library are converted when it loads |

Document size… takes the size typed as pixels (`1080 x 1080`, `1920×1080`) or a name: 1080 square, 1920 × 1080, 1080 × 1920, A4 (2480 by 3508), A3 (3508 by 4961). The largest side is 16384.

## The locked view

The canvas fits the frame and pans only as far as the frame's edge plus a 24 px margin. A frame smaller than the view stays centred. Zoom works as everywhere, and the margin holds at any zoom. The layers rail is open, and the frame's layers list as in any file.

## View, Infinite canvas

In an LYR file the View menu has two more rows, shown only there.

| Row | Does |
|---|---|
| Infinite canvas | A check. On shows the page around the frame, for this visit; off locks again. The file always reopens locked, and the document is the same either way |
| Document size… | Asks for a size (the same names and pixels) and resizes the frame |

Document size works as Photoshop's canvas size: the frame takes the new size and its layers keep their place against the centre anchor. Going from 1080 by 1080 to 1920 by 1080 moves every layer by 420 across and 0 down. The frame's own position stays.

## Form layers

A form from Generate or Tune is a layer of the frame, with a Tune row, so the form stays editable and is never baked to a path ([[../15-tuner/07-the-tune-effect|the Tune effect]]). At amount 100 the layer paints the generator's own path, so its export equals the old Tuner screen's to the pixel. An LYR file draws the same pixels as the same layers in a design.

## It is a file like the others

An LYR file lists on Home under LYR with its own icon, sits in folders, keeps versions, syncs with the account and exports through a frame window (below). On a phone it is left out of Designs, as FX is.

## Export

File › Export… and the Export button at the top of the right Rail open KOL's frame window, set up for the file (`src/lyr/LyrExport.jsx`). Frame: Size (the presets above, or Your own), Width and Height; a change resizes the file from the centre. Color: Surface (the frame's fill) and Transparent. Format: SVG or PNG (1 px per unit), and Name. The preview shows the whole frame and its size. It writes the Editor's own SVG of the frame, so it equals the Editor's frame export (pixel difference 0). Any other file keeps the Editor's Export window ([[../10-export/01-the-export-window|the Export window]], [[../15-tuner/06-export|export of a form]]).

## Build notes

| File | What it holds |
|---|---|
| `src/lyr/lyr.js` | `MODE`, `SIZES`, `readSize`, `lyrSpec` (a new file), `lyrFrame`, `resized` (Document size) |
| `src/lyr/formLayer.js` | The form layer |
| `src/lyr/LyrExport.jsx` | The frame window an LYR file exports through |
| `src/editor/shell/Canvas.jsx` | `lockedView`: the pan held to the frame |
| `src/editor/compose/CanvasArea.jsx` | The lock on the open canvas; the frame tool put back to Select |
| `src/editor/compose/state.jsx` | `lyr`, `lyrView`, `setDocumentSize` |
| `src/editor/shell/MenuBar.jsx` | View's Infinite canvas and Document size… |
| `src/editor/pages/Home.jsx` | The LYR place and New LYR (`createLyr`) |
