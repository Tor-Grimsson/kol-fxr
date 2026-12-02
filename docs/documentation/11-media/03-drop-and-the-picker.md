---
title: Drop and the picker
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: Dragging a file from the computer onto the stage, Insert image, and the Media picker window that places a library file as a layer, a fill or a paint.
tags:
  - project/kol-fxr
  - editor/media
aliases:
  - media-picker
  - os-drag-drop
  - drag-and-drop
related:
  - "[[INDEX|Media]]"
  - "[[02-media-on-a-shape|media on a shape]]"
  - "[[04-the-media-library|the media library and its proxy]]"
  - "[[01-the-media-screen|the Media screen]]"
covers:
  - OS file drop on the stage
  - Insert image
  - the media picker window and its six call sites
sources:
  - src/editor/compose/CanvasArea.jsx
  - src/editor/shell/windows/WindowMediaPicker.jsx
  - src/editor/shell/windows/InsertImage.jsx
  - src/editor/ui/PopoverPaint.jsx
  - src/editor/shell/Properties.jsx
  - src/editor/shell/properties/Parameters.jsx
  - src/editor/shell/generate/GeneratorWindow.jsx
  - src/editor/labs/Effect.jsx
  - src/editor/labs/LabsWindows.jsx
---

# Drop and the picker

## Dropping a file

Drop an image or a video from the computer onto the stage and it becomes a rectangle with that picture or clip as its paint, at the drop point (`addDroppedFile` in `CanvasArea.jsx`). The first image or video in the drop is taken; other files are ignored.

| Part | What happens |
|---|---|
| Accepted | A file whose type starts with `image/` or `video/` |
| Size | The box takes the media's own proportions, fitted inside 60 percent of the frame, at least 8 px, centred on the drop and kept inside the frame |
| Image | Becomes a data URL, long side 2048 at most, webp at 0.85 (GIF and SVG untouched). It travels with the file |
| Clip | Becomes a `blob:` URL; the bytes are saved in IndexedDB under the layer's id so the clip survives a reload |
| Fit | `cover` |
| Dropped elsewhere | A file dropped anywhere in the editor outside the stage lands at the frame's centre. Without this the browser would open the file and the tab would leave the app |
| Library drag | The app's own library items drag in with the type `application/x-kol-library` and take priority over a file |

Tools, Insert image (`Shift+Cmd+K`) opens the computer's file picker for one image and places it contained to 720 px and centred (`InsertImage.jsx`). It stores the file as it is, without the 2048 limit.

## The media picker

A window titled **Media** that reads the same client as the [[01-the-media-screen|Media screen]] and hands a library file to wherever asked. `pickMedia({ accept, layerId, fill, place })` opens it from anywhere on the screen and resolves with `{ url, contentType, kind }`, or null on cancel.

| Part | What it holds |
|---|---|
| Bucket | A dropdown of the buckets, as on the screen |
| Crumbs | The bucket, then each folder |
| Views | Columns (the default, one column per folder level then the pick's preview), Rows, Grid. Under 768 none of them: one level at a time (Back in the list and the path), each row 56 high with a 40 picture, the pick lit in the accent tint and shown in a preview over the footer, a second tap on it is Use; the window takes the display's height (plan 79 2.2) |
| Search | An icon opening a field, `Search this bucket`: finds by name in place |
| Row size | A slider, 48 to 192 in steps of 8, the size of the tiles |
| Filter, Display settings | Shown dimmed, each with a tooltip saying it lives in the Library |
| Foot | The picked key or `Select a file`, `Cancel` and `Use` |

A click picks (a folder opens). `Use`, Enter or a double click takes it; `Use` is live only when the file's kind is one the caller accepts (`image` or `video`), and dimmed with a reason otherwise. It is read-only: no upload, no delete.

| Where it is called | What the pick does |
|---|---|
| Fill picker, `Library…` (`PopoverPaint.jsx`) | Writes the Image or Video paint's source, and switches the kind to the file's |
| Inspector, Fill (`Properties.jsx`) | `fill: true`: the pick becomes that layer's Image or Video paint |
| Layer parameters, `Library` (`Parameters.jsx`) | Sets the layer's source |
| Generator window (`GeneratorWindow.jsx`) | An image for the generator, `place: false` |
| Labs source card, `From library`, and Labs' File window (`labs/Effect.jsx`, `LabsWindows.jsx`) | Sets the Labs layer's source |
| No target | A new rectangle with the picture as its paint, contained to 720 px and centred |

The URL is run through `proxied()` before it is stored, so a canvas that draws it is not tainted ([[04-the-media-library|the media library]]).

## Code map

| File | What it holds |
|---|---|
| `src/editor/compose/CanvasArea.jsx` | `addDroppedFile`, the stage's drop, the window-level drop |
| `src/editor/shell/windows/InsertImage.jsx` | Insert image and its key |
| `src/editor/shell/windows/WindowMediaPicker.jsx` | The picker window, `level()`, `pickMedia`, the host that places the pick |
| `src/editor/ui/PopoverPaint.jsx` | `Choose…` and `Library…` on the Image and Video paints |
