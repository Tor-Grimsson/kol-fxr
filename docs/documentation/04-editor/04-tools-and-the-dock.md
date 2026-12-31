---
title: Tools and the Dock
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-17
description: Every tool in the dock with its fold and its key, the two actions beside them, and the keys that act on the selection.
tags:
  - project/kol-fxr
  - editor/tools
  - editor/keymap
aliases:
  - tools
  - dock
  - tool-dock
  - tools-and-the-dock
related:
  - "[[10-lyr-files|LYR files]]"
  - "[[01-the-screen|the screen]]"
  - "[[05-selection-and-the-layer-menu|selection and the layer menu]]"
  - "[[06-vector-editing|vector editing]]"
sources:
  - src/editor/shell/tools/ToolDockEditor.jsx
  - node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx
  - src/editor/state/tools.jsx
  - src/editor/state/keymap.js
  - src/editor/compose/CanvasArea.jsx
---

# Tools and the Dock

The dock floats at the foot of the canvas. It has 8 cells: Select, Frame, Pen, Rectangle, Text, then after a rule Hand, then after a rule Insert image and Crop image. Five of the cells (Select, Pen, Rectangle, Text, Hand) are split buttons: the face arms the tool, the chevron opens a fold of its siblings, and the cell shows the glyph of the member last armed. The armed tool is the accent-filled cell. After a create tool commits a layer the editor goes back to Select.

## Every tool

15 rows (14 tools and one one-shot row) in 6 folds.

<!-- tools-table:start -->
| Tool | Fold | Key | Does |
|---|---|---|---|
| Select | Select | V | Select, move, resize, rotate. Double-click a path, or a shape that can become one, to edit its nodes |
| Node select | Select | A | One-shot row. Edits the nodes of the selected path; a shape is converted to a path first |
| Frame | none | F | Drag draws a frame, white, no stroke |
| Pen | Pen | P | Click places an anchor, click and drag pulls handles. Click the first anchor to close; Enter ends the path |
| Line | Pen | L | First click sets one end, second click the other. Escape cancels |
| Rectangle | Rectangle | R | Drag draws a rectangle; Shift squares it, with a dashed diagonal across the box while it is held |
| Ellipse | Rectangle | O | Drag draws an ellipse; Shift makes a circle |
| Triangle | Rectangle | none | Drag draws a triangle |
| Polygon | Rectangle | none | Drag draws a polygon, 5 sides to start |
| Star | Rectangle | none | Drag draws a star, 5 points and ratio 0.5 to start |
| Text | Text | T | A click places a text layer that grows as you type (auto width); a drag places a fixed box. Editing starts at once |
| Kinetic type | Text | none | A click places kinetic type at 640 by 360; a drag sets the box. Offered only while the motion pack is loaded |
| Hand | Hand | H | Drag pans |
| Zoom | Hand | Z | Click zooms in at the pointer, Alt-click zooms out |
| Orbit | Hand | C | Turns the camera of a 3D layer; greyed with a reason when no layer has a camera |
<!-- tools-table:end -->

The two cells after the second rule are actions, not tools.

| Action | Key | Does |
|---|---|---|
| Insert image | `Cmd+Shift+K` | Opens the computer's file picker (images) and places the pick centred in the frame, fitted within 720 px, as a rectangle with an Image fill |
| Crop image | none | Crops the selected image fill. Greyed with a reason when nothing with an image is selected or the layer is locked |

The tool list also holds `pattern`, which has no dock cell and no key. Keys apply in the editor only (Orbit is also in Labs).

## Keys beside the tools

| Group | Key | Does |
|---|---|---|
| Edit | `Cmd+Z`, `Cmd+Shift+Z` (`Cmd+Y`) | Undo, Redo |
| Edit | `Cmd+D` | Duplicate selection; after an Option drag, repeat its step |
| Edit | `Cmd+A`, `Cmd+Shift+A` | Select the layers beside the selected one (with none, the page's outer ones), invert that selection |
| Edit | `Backspace`, `Delete` | Delete selection |
| Edit | `Cmd+F` | Find and replace in the left rail |
| Selection | `Escape` | Deselect |
| Selection | `Cmd+G`, `Cmd+Shift+G` | Group, Ungroup |
| Selection | `Shift+A`, `Cmd+Option+G` | Add auto layout, Frame selection |
| Selection | `Option` + `A`, `D`, `W`, `S`, `H`, `V` | Align left, right, top, bottom, horizontal centers, vertical centers |
| Layer | `Cmd+Shift+L`, `Cmd+Shift+H` | Toggle lock, Toggle visibility |
| Layer | `Shift+H`, `Shift+V` | Flip horizontal, Flip vertical |
| Layer | `Cmd+Shift+O` | Convert to path (a boolean is flattened) |
| Layer | `Cmd+E` | Flatten: several into one path, one shape into its path |
| Layer | `Cmd+R` | Rename, in its Layers row |
| Layer | arrows, `Shift` + arrows | Nudge 1 px, nudge 10 px |
| Layer | `]`, `[`, `Cmd+]`, `Cmd+[` | Bring to front, Send to back, Bring forward, Send backward |
| Layer | `Enter`, `Shift+Enter` | Select the layers inside a frame, group or boolean; select the group or frame a layer is in. Enter on a text or a shape opens it |
| Layer | `Tab`, `Shift+Tab` | Select the next layer, the previous one |
| Layer | `1` to `9`, `0`, `00` | Opacity 10 to 90 %, 100 %, 0 % |
| Color | `D`, `X`, `Shift+X`, `N` (or `/`) | Default fill and stroke, toggle focus between fill and stroke, swap, clear the focused paint |
| Color | `I` | Eyedropper |
| View | `G`, `Shift+R`, `W` | Grid, rulers, Preview mode |
| View | `Cmd+=`, `Cmd+-`, `Cmd+0`, `Cmd+Alt+0`, `Cmd+Shift+0`, `Cmd+1` to `Cmd+4` | Zoom in, out, to fit, to width, to selection, 100, 200, 400, 800 % |
| View | `Shift+1`, `Shift+2`, `Shift+0` | Zoom to fit, to selection, 100 % |
| View | `Cmd+\`, `Cmd+/`, `Cmd+Shift+E` | Show or hide the UI, Search, Export |
| View | `M` | Motion on or off for the selected Penrose simulation (its own run, with the pointer still acting); with two or more shapes selected it opens the Shape builder instead; on any other layer, nothing |
| View | `Shift+M` | Show or hide modulation dots |
| View | `S` or `?` | Shortcuts |

## Build notes

The 15 rows are read from `useTools` in `src/editor/shell/tools/ToolDockEditor.jsx` and the keymap in `src/editor/state/keymap.js`. The comparison script is `scripts/docs-counts/w43-tools-keys.mjs`. The tool list in `src/editor/state/tools.jsx` holds `pattern`; the keymap marks the keys `views: ['editor']`, and Orbit is also in Labs.

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/tools/ToolDockEditor.jsx` | The dock's tools, folds and the two actions |
| `node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx` | The cells and split buttons |
| `src/editor/state/tools.jsx` | `TOOLS`, `TOOL_META` (label, glyph, key), the active tool, `canOrbit` |
| `src/editor/state/keymap.js` | `SHORTCUTS`, the one source of every key |
| `src/editor/compose/CanvasArea.jsx` | The key handler (`onCommand`), the pen, line, frame and hand gestures |
