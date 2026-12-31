---
title: Pages and Frames
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: A file holds pages, a page holds frames and loose layers, a layer sits in the frame under its centre; what each is, how to make, rename, move and size them.
tags:
  - project/kol-fxr
  - editor/pages
  - editor/frames
aliases:
  - pages-and-frames
  - frames
  - pages
related:
  - "[[10-lyr-files|LYR files]]"
  - "[[01-the-screen|the screen]]"
  - "[[03-layers|layers]]"
  - "[[08-auto-layout|auto layout]]"
sources:
  - src/editor/compose/frame.js
  - src/editor/compose/FrameChrome.jsx
  - src/editor/compose/state.jsx
  - src/editor/pages/Editor.jsx
  - src/editor/shell/properties/Canvas.jsx
  - src/editor/shell/aspects.js
---

# Pages and Frames

A file holds one or more **pages**. A page is an unbounded board with a colour around its objects. On a page you draw **frames**, the artboards that export, and **layers**; a layer that sits in a frame carries that frame's id. A new file is one empty page: no frame is added for you.

## Pages

| Thing | Where | Rule |
|---|---|---|
| The list | Pages in the left rail | With one page the section is a title and a plus; with more it lists one row each. A row opens its page |
| Add page | The plus | Adds an empty page after the last, named `Page N`, and opens it |
| Row menu | Right-click a row | Copy link to page, Rename, Duplicate, Move up, Move down, Delete |
| Duplicate | Row menu | A copy named `<name> copy` with new ids, right after the page, opened |
| Move up, Move down | Row menu | One place in the list; greyed on the first or last page |
| Delete | Row menu | Removes the page and its layers; greyed while it is the only page. The undo entry names it |
| Copy link to page | Row menu | A link that opens this file on this page |
| Find | Pages' search button, `Cmd+F` | Searches every page's layers; Enter opens the layer's page and selects it; `Escape` closes it from the field or the canvas |
| Page colour | Right rail with nothing selected | The colour (or a paint) around the frames; its eye hides it |

A page holds its name, its colour and its layers. An older file with no pages opens as one page holding everything. Pages are part of undo and of the draft.

## Frames

A frame is a top-level layer of type `frame`, with a place, a size, a colour, a fill opacity, a name and a density. Every layer drawn over a frame belongs to it; it stays a top-level layer in the page's flat list, so the canvas edits it as any other.

| Thing | How | Rule |
|---|---|---|
| Draw a frame | Frame tool (`F`), drag | White fill, no stroke |
| Name | Double-click the label above the frame | Enter or leaving the field commits, Escape cancels. The default label reads Frame |
| Move | Drag the label or the frame | A frame moves with its layers |
| Resize | The four corner handles, or W and H in the rail | W and H are export pixels: the page size times `density` |
| Turn | Rotation in the rail, or the corner zones | The frame turns about its centre and its members turn with it |
| Which frame a layer is in | The frame under the layer's centre when it is drawn, pasted or dropped | A layer added with no place lands centred in the active frame |
| Active frame | The selected frame, else the frame of the selected layer, else the first | Rulers, guides, zoom fit, the size controls and export read it |
| Nesting | Frames do not nest | Auto layout on a selection of layers wraps them in a new frame |
| Order | Drag rows in Layers | A row can go into a frame, above or below a row; a frame moves as a block with its members |
| Mask | Right-click, Use as mask | A frame masks with its box |

### Size

The frame's title in the right rail opens a menu: Section and Group greyed, Frame checked, then the seven preset sizes. A pick sets W and H.

| Preset | W | H |
|---|---|---|
| 1:1 | 1080 | 1080 |
| 4:5 | 1080 | 1350 |
| 3:5 | 1080 | 1800 |
| 9:16 | 1080 | 1920 |
| 5:4 | 1350 | 1080 |
| 5:3 | 1800 | 1080 |
| 16:9 | 1920 | 1080 |

### The frame's right rail

Header: the word Frame, no actions. Then Position (the aligns work against the page's other frames and are off when the frame is alone), Layout (W, H, Constrain proportions, a sizing row when auto layout applies, Clip content, on unless turned off), Auto layout, Appearance (hide, blend, opacity, corner radius, corners), Fill (the frame's own colour with fill rows above it; the picker offers the kinds a rectangle's does), Stroke (rows, position, weight, sides), Effects, Export.

## File models

| Model | What it is | On load |
|---|---|---|
| Frame model 3 | The file holds pages, each with frames | A file saved as model 2 has its frames and opens as one page |
| Older (no frames) | One built-in frame | The layers are wrapped in one frame at the page's origin with the old stage's size, its fill, opacity and name; the layers keep their coordinates |

The saved file carries a mark for model 3, and is never converted twice.

## Build notes

- The link in Copy link to page is `?open=<file>&page=<id>#/editor`.
- A page is `{ id, name, color, layers }` in the editor and is stamped onto each layer as `pageId` in the saved file.
- A frame is `{ x, y, w, h, color, fillOpacity, name, density }`; every layer drawn over it carries `frameId`.
- W and H are export pixels: the page size times `density`.
- The 7 presets are read from `PRESET_SIZES` in `src/editor/shell/aspects.js`.
- The frame model is `FRAME_MODEL` 3; the saved file carries `frameModel: 3`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/frame.js` | Frame defaults, `toFramesDoc`, `activeFrameOf`, `frameAt`, `placeInList`, the pages helpers (`toPages`, `pagesSpec`, `everyFrameOf`), `placePaste` |
| `src/editor/compose/FrameChrome.jsx` | The outline, corner handles and name label |
| `src/editor/compose/state.jsx` | `addPage`, `renamePage`, `duplicatePage`, `movePage`, `deletePage`, frame writes |
| `src/editor/pages/Editor.jsx` | The Pages list and the page menu rows |
| `src/editor/shell/properties/Canvas.jsx` | The rail for the page and for a frame, the size menu |
| `src/editor/shell/aspects.js` | `PRESET_SIZES` |
