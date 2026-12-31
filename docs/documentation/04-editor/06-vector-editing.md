---
title: Vector Editing
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: Editing inside a path: how to enter and leave, the eight tools of the vector strip, points, handles and handle modes, painting areas, variable width, the Vector section, and the shape builder.
tags:
  - project/kol-fxr
  - editor/vector
  - editor/path
aliases:
  - vector-editing
  - node-edit
  - path-editing
related:
  - "[[04-tools-and-the-dock|tools and the dock]]"
  - "[[07-paints-and-stroke|paints and stroke]]"
  - "[[09-booleans-groups-and-masks|booleans, groups and masks]]"
sources:
  - node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx (VectorStrip)
  - src/editor/compose/vector/engine.js
  - src/editor/compose/vector/editStore.js
  - src/editor/compose/vector/pathMath.js
  - src/editor/compose/vector/pathMath.check.mjs
  - src/editor/compose/vector/regions.js
  - node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx (PaintLayer)
  - node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx (WidthLayer)
  - src/editor/compose/vector/widthOutline.js
  - src/editor/compose/vector/ShapeBuilder.jsx
  - src/editor/shell/properties/Vector.jsx
  - src/editor/compose/CanvasArea.jsx
---

# Vector Editing

A path is a layer of type `path` with `nodes`, each `{ x, y, in, out }` in layer-local units (`in` and `out` are the handle ends, absolute, or null for none), plus optional `holes`, `closed`, `widths` and `regions`.

![[editor-vector-edit-path-nodes-strip.png]]
*A path in edit. The middle anchor is selected (filled). The strip above the dock: Move, Lasso, Paint, Bend, Cut, Erase, More and the close button. The right rail shows Vector in place of Position and Layout.*

## Enter and leave

| Action | How |
|---|---|
| Enter | `A`; the dock's Node select; Enter with one path or one convertible shape selected (Select or Pen armed); double-click the path; the rail header's Edit object; Vector, Edit nodes |
| A shape | A rectangle, ellipse, triangle, polygon, star or line is converted to a path first, silently |
| A turned path | Its rotation is baked into the nodes, then set to 0; one undo step |
| Leave | `Escape`; the strip's close button (Done); arming a create tool; deselecting the path |

## The vector strip

It appears while a path is edited, centred 8 px above the dock, through a portal so it does not zoom. The armed tool is filled. The strip has 8 tools in 3 places: 6 on the strip, 2 under More.

| Tool | Key | Does |
|---|---|---|
| Move | none | Click an anchor to select it (Shift adds or removes); drag moves every selected node. Click a handle end to select it, drag adjusts it. Double-click an anchor: corner or smooth. Double-click a segment: a new node there. Click the first anchor of an open path: it closes. Alt-drag an anchor: pulls handles out of it |
| Lasso | none | Draw a loop; the nodes inside are selected (Shift adds) |
| Paint | none | Click an area the path's line encloses to fill it; click again to clear it |
| Bend | none | Drag a segment: it curves, the grabbed point under the pointer. Click an anchor: corner or smooth. Drag from an anchor: pulls handles out. Holding `Cmd` while Move is armed is Bend for as long as it is held |
| Cut | none | Click a segment: the path is cut there. A closed path opens; an open one becomes two paths |
| Erase | none | Click a node: it goes and the path joins across it. Click a segment: it goes (a closed path opens, an open one becomes two). Click a handle end: that handle goes |
| Shape builder | `M` (More menu) | Leaves node editing and opens the shape builder; needs two or more shapes selected |
| Variable width | `Shift+W` (More menu) | Drag out from the stroke to set its width there |

Keys inside edit, all captured before the editor's own: `Escape` leaves; arrows nudge the selected nodes 1 unit, `Shift` and arrows 10, a run within 600 ms is one undo entry; `Delete` or `Backspace` removes the selected handle, else the selected nodes (a path keeps at least 2).

## Points and handles

| Thing | Rule |
|---|---|
| Anchor | A node's point. Drawn 9 screen px, holds its size under zoom |
| Handle end | The node's `in` or `out`. Drawn as a 7 px diamond |
| Handle mode | Per node, `mode`: `none` (the two handles are independent), `angle` (the other keeps its length and turns to stay opposite), `mirror` (the other mirrors angle and length; the default) |
| Break for one drag | Alt while dragging a handle treats the mode as `none` for that drag |
| Corner radius | Per node, `radius`; the rounding is drawn along the path, the node count never changes |
| After every change | The path is re-origined so its box starts at 0,0 and the layer's x, y, w, h match the drawn curve; a live drag skips this so the origin does not jitter |
| Undo | One drag is one undo entry |

## The Vector section

While at least one node is selected, the right rail shows Vector where Position and Layout stood.

| Control | Sets |
|---|---|
| Align row (six buttons) | Lines the selected nodes up with each other; needs two or more nodes ("Select two or more nodes") |
| X, Y | The selected node's place on the page; with several selected a field reads Mixed only where they differ, and typing moves them all there |
| Three handle-mode buttons | No mirroring, Mirror angle, Mirror angle and length (sets `mode`, and brings the node's other handle into line) |
| Corner radius | The selected nodes' `radius`; several that differ read Mixed |

## Paint, regions and width

| Feature | Stored as | Rule |
|---|---|---|
| Paint | `layer.regions = [{ x, y, color }]` | A region is a seed point inside an area plus a colour. The area is found again from the path each time it draws, so it follows the nodes; a seed outside every area draws nothing. A press fills with the path's fill colour (light grey `#D9D9D9` if the path has none) |
| Variable width | `layer.widths = [{ at, w }]` | `at` is the segment index plus the position inside it, `w` the full width there. A width point shows a dot on the line and one on each edge: drag an edge dot to change the width, the middle dot to slide it along, Alt-click to remove it. The ends keep the stroke's weight unless a point sits on one. A path with widths is drawn and exported as the outline of the stroke, filled |
| Width profile | the same `widths` | The stroke settings window writes the Uniform, Taper and Lens profiles into it ([[07-paints-and-stroke\|paints and stroke]]) |

## The shape builder

`M` (or More, Shape builder) with two or more overlapping shapes or paths selected shows the areas they cut each other into.

| Gesture | Result |
|---|---|
| Drag across areas | They become one shape; a press on one area makes that area its own shape |
| Alt-click an area | It is removed |
| `Escape`, `Enter` or `M` | Leaves |

Every gesture rewrites the selected layers as plain paths, one per area left, in one undo entry. The merged shape takes the paint of the area the drag began on. With fewer than two shapes selected `M` says "Shape builder needs two or more shapes selected" (as a toast, when asked from the strip).

## What the maths is checked by

A check asserts: the box of a path is the drawn curve's (20 random paths, open and closed, within 0.05); a bent segment's grabbed point moves by exactly the drag; a cut of a closed 4-node ring is one open path and of an open path two, and an erased segment opens a ring; a width point of 40 on a 400-long weight-2 stroke is 40 in the middle and 2 at the ends; a corner radius of 20 on a 100 square draws an arc of radius 20 and keeps 4 nodes; a taper profile is full width at the start and 0 at the end, and flipped it reverses; a rounded node between a straight side and a curved one meets both at a tangent.

## Build notes

- Undo is `beginTransaction` and `commitTransaction`; the rounding is drawn by `pathD`.
- The paint areas come from paper.js, through `src/editor/compose/boolean-ops.js`.
- Run the check with `node src/editor/compose/vector/pathMath.check.mjs`.

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx` | The overlay: anchors, handles, every tool's gestures, the keys |
| `node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx (VectorStrip)` | The strip and its More menu |
| `src/editor/compose/vector/engine.js` | fxr's engine object handed to KOL's `PathNodeOverlay` as `engine`: the edit store, bend, cut, erase, regions and widths |
| `src/editor/compose/vector/editStore.js` | The edit state (`layerId`, `tool`, `sel`, `handle`), `HANDLE_MODES`, `otherHandle` |
| `src/editor/compose/vector/pathMath.js` | `pathD`, `pathBounds`, `splitSegment`, `smoothNode`, `bendSegment`, `cutPath`, `eraseSegment`, `normalizePathRings` |
| `src/editor/compose/vector/pathMath.check.mjs` | The maths as assertions |
| `src/editor/compose/vector/regions.js` | `loopsOf`, `toggleRegion`, the painted areas |
| `node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx (PaintLayer)` | The Paint tool's overlay |
| `node_modules/@kolkrabbi/kol-component/src/organisms/PathNodeOverlay.jsx (WidthLayer)`, `widthOutline.js` | The Variable width tool, the width outline, `PROFILES` |
| `src/editor/compose/vector/ShapeBuilder.jsx` | The shape builder: its geometry and gestures; the areas are drawn by KOL's `OverlayRegions` |
| `src/editor/shell/properties/Vector.jsx` | The Vector section |
| `src/editor/compose/CanvasArea.jsx` | `enterNodeEdit`, `directSelect`, the A and Enter keys, the shape builder host |
