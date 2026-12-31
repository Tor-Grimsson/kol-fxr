---
title: Selection and the Layer Menu
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-17
description: How layers are selected, moved and nudged on the canvas, snapping, and every row of the right-click menu on a layer, on a Layers row and on empty canvas.
tags:
  - project/kol-fxr
  - editor/selection
  - editor/layer-menu
aliases:
  - selection
  - layer-menu
  - right-click
related:
  - "[[01-the-screen|the screen]]"
  - "[[03-layers|layers]]"
  - "[[04-tools-and-the-dock|tools and the dock]]"
  - "[[09-booleans-groups-and-masks|booleans, groups and masks]]"
sources:
  - src/editor/compose/CanvasArea.jsx
  - node_modules/@kolkrabbi/kol-component/src/utilities/SelectionOverlay.jsx
  - src/editor/compose/tree.js
  - src/editor/compose/snap.js
  - src/editor/compose/clipboard.js
  - src/editor/shell/layers/LayerMenu.jsx
  - src/editor/shell/layers/LayersList.jsx
---

# Selection and the Layer Menu

Selection is one list of layer ids in the document store. The canvas routes every press: a handle starts a resize, a layer selects and starts a move, empty page starts a marquee. Everything the right rail shows follows that list ([[01-the-screen|the screen]]).

## Selecting

| Gesture | Result |
|---|---|
| Click a layer | Selects it; a drag of 3 px or more moves it. A layer in a group selects the group, until one of that group's layers is selected: then its neighbours are picked one by one |
| `Cmd` click a layer | Selects it straight through its groups |
| `Shift` click a layer | Adds it to the selection or takes it out |
| Double-click a group | Selects the layer under the pointer, one level in |
| `Enter`, `Shift+Enter` | Selects the layers inside every frame, group or boolean selected; selects the group or frame they are in |
| `Tab`, `Shift+Tab` | The next layer beside it down the Layers list, the one before, round the ends |
| `Cmd` click a Layers row | Adds the layer to the selection or takes it out |
| `Shift` click a Layers row | Selects every row from the last one clicked to this one |
| Drag on empty page | A marquee; with Shift it adds to the selection |
| Click empty page | Deselects; the right rail shows Page, Styles, Export |
| `Cmd+A` | The layers beside the selected one; with nothing selected, the page's frames and loose layers. Hidden and locked ones are left out |
| `Cmd+Shift+A` | The ones among those that were not selected |
| `Escape` | Deselect (an overlay or menu closes first) |
| Double-click a text, or `Enter` | Opens it with its letters selected; `Escape` ends the edit and keeps it selected |
| Double-click a path or a shape that can become one, or `Enter` | Edits its nodes ([[06-vector-editing\|vector editing]]) |
| Double-click a photo layer or a layer with an image fill | Crops it, as the dock's Crop image |
| Double-click a layer with a Generate or Repeat row | Opens that row's tool |

## Moving, nudging, snapping

| Gesture | Result |
|---|---|
| Drag a round handle inside a selected rectangle's corner | Rounds all four corners; with `Alt` held, that one ([[07-paints-and-stroke\|corner radius]]) |
| Drag | Moves the selection; every other selected layer moves with it. A group takes its new size when one of its layers has moved |
| `Shift` while moving | Holds the move level or upright |
| `Escape` while dragging | Puts the layers back, with no undo step |
| `Option` drag, then `Cmd+D` | Copies the layer, then repeats the copy at the same distance. On one of several selected, copies them all and drags the copies together, one undo |
| `Option` over another layer | Shows how far it is from the selected one, in px |
| Arrow keys | Nudge 1 px, every selected layer that is positioned and not locked |
| Shift and arrow keys | Nudge 10 px |
| Shift while drawing | Squares the drag |
| Snapping | While dragging or resizing, edges and centres snap to the other layers, the frame edges and centres and ruler guides within 6 page units. Guides draw in magenta. View, Snap to objects, guides and canvas turns it off |
| Rulers | Drag out of a ruler to make a guide. Show or hide with `Shift+R` |

The nudge coalesces: arrow presses that follow within 600 ms are one undo entry.

## The layer menu

Right-click a layer on the canvas or a row in Layers. A layer outside the selection is selected first. One menu answers both; the row's menu adds Rename.

Read from the running app on a rectangle in a frame, 22 rows in 6 groups; Tune and Form joined on 2026-12-31:

| Group | Rows |
|---|---|
| Per type | Convert to path (a shape that can become a path), Parameters, Add effect, Add motion |
| Tuner | Tune (opens [[../15-tuner/07-the-tune-effect\|Tune]] on every selected layer it can tune; greyed when there is none), Form (Generate on a new form, which Done adds to the open frame) |
| Clipboard | Copy, Cut, Paste, Paste here, Copy properties, Paste properties, Copy as SVG |
| Order | Bring to front, Send to back |
| Make | Group, Flatten, Use as mask |
| State | Hide (or Show), Lock (or Unlock), Flip horizontal, Flip vertical |
| Ops | Rename (a Layers row only), Duplicate, Delete |

Rows that depend on the layer:

| Layer | Extra or different rows |
|---|---|
| Text | Morph, Flatten text, Edit object, Save type to library |
| Boolean | Convert to path, Release boolean |
| A mask | Release mask |
| A picture (a photo layer, or a shape or path with an image fill) | Crop image, Replace image. Replace keeps the fill and puts the new image in it |
| Frame | No order rows, no Flatten or flip rows. Group, and `Cmd+Shift+G` gives its layers back. Rename frame |
| Nothing under the pointer | Undo, Redo, then Paste and Paste here |

Rules the menu keeps:

- A locked layer greys Duplicate, Delete and Cut.
- Group takes any selection; Flatten needs two or more or a boolean.
- A layer inside a frame goes back no further than just above its frame.
- Paste puts a copy in place, Paste here puts its centre at the pointer; each lands in the frame under it or on the page. The copy is one undo step.
- With the standard paste key, text copied elsewhere makes a text layer, and a picture or a video copied elsewhere lands at the canvas centre, as a dropped file does. Never while a field has the focus.
- Copy properties keeps the look only: colour, opacity, blend and every key that starts with `fill` or `stroke`. Paste properties writes those and clears the look keys the source lacks. One set is held per session.
- Copy as SVG appears for a shape or path without an image fill and puts the layer alone, at the origin, as SVG text on the system clipboard.

## Build notes

The one menu host is `LayerMenuHost` in `src/editor/shell/layers/LayerMenu.jsx`. The 22 rows were read from the running app on a rectangle in a frame.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/CanvasArea.jsx` | The pointer router, marquee, nudge, delete, the key handler |
| `node_modules/@kolkrabbi/kol-component/src/utilities/SelectionOverlay.jsx` | The selection box and handles |
| `src/editor/compose/tree.js` | Which layer a press picks, in and out of groups, a step or a point in a group's own space, the group's size |
| `src/editor/compose/InGroup.jsx` | The selection drawn over a group's layer |
| KOL's `SelectionOverlay` | The box and its handles; `distance`, the lengths `Option` shows; `area`, the box of a drag to select; `snap`, the snap lines |
| `src/editor/compose/snap.js` | Snap targets and the 6 px threshold |
| `src/editor/compose/clipboard.js` | The in-app clipboard |
| `src/editor/shell/layers/LayerMenu.jsx` | `useRows` (every row), `LayerMenuHost`, Copy and Paste properties, Copy as SVG |
| `src/editor/shell/layers/LayersList.jsx` | Row click and drag; each row is kol-component's `LayerRow` (rename in place, eye, lock, drop marks) |
