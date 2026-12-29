---
title: Paints and Stroke
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The five paint kinds on a fill or a stroke, the one picker, gradient kinds, fill and stroke rows, stroke position and sides, ends, joins, corner radius, blend modes and the stroke settings window with its three modes.
tags:
  - project/kol-fxr
  - editor/paint
  - editor/stroke
aliases:
  - paints
  - stroke
  - paints-and-stroke
  - fill
related:
  - "[[01-the-screen|the screen]]"
  - "[[03-layers|layers]]"
  - "[[06-vector-editing|vector editing]]"
sources:
  - src/editor/ui/PopoverPaint.jsx
  - src/editor/ui/PopoverStroke.jsx
  - src/editor/compose/paintFill.js
  - src/editor/compose/paintSlot.js
  - src/editor/compose/gradient.js
  - src/editor/compose/gradient.check.mjs
  - src/editor/compose/gradientRaster.js
  - src/editor/compose/CanvasGradient.jsx
  - src/editor/compose/stroke.js
  - src/editor/compose/stroke.check.mjs
  - src/editor/compose/blend.js
  - src/editor/compose/blend.check.mjs
  - src/editor/compose/shape-math.js
  - src/editor/compose/shapeMath.check.mjs
  - src/editor/shell/properties/Sections.jsx
  - src/editor/shell/properties/strokeSettings.js
  - src/editor/shell/properties/Shape.jsx
---

# Paints and Stroke

A fill and a stroke are each a **paint**. A paint is a plain colour or one of four other kinds. The paint, its opacity, its eye and its minus sit in a row in the right rail's Fill or Stroke section; one picker edits every kind in every place. Stroke geometry (position, sides, ends, joins) and the stroke settings window are below.

## The paint kinds

The picker's paint row has 5 kinds. It has two tabs, Custom (edits the paint) and Libraries (colours to pick from). The kinds are the same on a fill and on a stroke; a frame's and the page's fill take 3 (Solid, Gradient, Image).

| Kind | What the picker offers |
|---|---|
| Solid | Saturation and brightness square, hue, alpha, hex, an eyedropper, swatches |
| Gradient | A kind dropdown, a bar of stops, the selected stop's colour; the direction handles are on the canvas |
| Pattern | The pattern's own parameters, live |
| Pattern with source Generator | The generator's parameters, live; offered only while the generators pack is loaded |
| Image | Choose (an upload) or Library (the Media picker); mode Fill, Fit, Crop or Tile; Tile has a size in percent |
| Video | A clip that plays with the transport; mode Fill or Fit |

The kinds replaced the old photo, pattern and loop layers ([[03-layers|layers]]). The picker lists 5 rows; Pattern covers both the pattern and the generator through its source dropdown (Pattern, Generator).

### Gradients

6 kinds: Linear, Radial, Angular, Diamond, Mesh, Freeform. Three handles in the layer's unit box define the frame, so the paint follows a resize: handle 0 is the start (the centre for radial, angular, diamond), handle 1 ends the first axis, handle 2 ends the second axis (linear ignores it). Linear and radial are SVG gradients; diamond is four quadrant gradients; angular is 360 one-degree wedges. A file with the old fields (`from`, `to`, `angle`, kinds elliptical and conical) reads as two stops and default handles.

Mesh and Freeform keep their points on the fill (`mesh`, `freeform`), made from the stops until one moves; `gradientRaster.js` draws them with KOL's `drawMesh` and `drawFreeform` into an image for the stage and the export. While the picker is open on Gradient, the canvas shows KOL's `ObjectControlGradient` in the layer's box (`CanvasGradient.jsx`): the handles, the stop flags, or a mesh's or freeform's points.

| Gesture on the stop bar | Result |
|---|---|
| Click the bar | Adds a stop there, coloured as the ramp is there |
| Drag a stop along | Moves it, one undo entry |
| Drag a stop more than 32 px off the bar | Removes it (a gradient keeps at least 2) |
| `Delete` or `Backspace` on a focused stop | Removes it |
| Left or Right on a focused stop | Moves it 1 % (Shift 10 %); a run of presses is one undo entry |

The bar is KOL's `SliderStops`; fxr keeps the stops and answers its callbacks.

### Where a paint can sit

A layer has 4 places a paint can sit: the own fill, the own stroke, a fill row and a stroke row. A picker opened on any of them writes there, for every selected layer at once.

## Fill and stroke rows

A layer's own fill and stroke are the bottom row of each list. The plus in the Fill or Stroke header adds a row above; `fills` and `strokes` hold the rows, bottom first, each `{ color, opacity, hidden, paint }`. Rows are listed top first as Figma lists them, each with the eye and a minus. The own row's minus, with rows above it, takes the lowest row's place.

| Control | Sets |
|---|---|
| Colour swatch, hex, opacity | The paint and its alpha; a non-solid paint shows a swatch and its name instead (Linear, Radial, Angular, Diamond, Mesh, Freeform, Pattern, Generator, Image, Video) |
| Eye | Hides the row |
| Minus | Removes the row |
| Styles (header) | Applies or saves a colour style; styles belong to the file |

Every stroke shares the layer's width, position and sides. The stack draws bottom first: the own fill, each fill row, the own stroke, each stroke row. A painted stroke draws the paint over the stroke's reach, masked by the stroke itself.

## Stroke position, sides and weight

The Stroke section's second line holds the position dropdown, the weight, the Stroke settings button and Individual sides.

| Setting | Values | Where it applies |
|---|---|---|
| Position (`strokeAlign`) | Inside, Center, Outside | A rectangle, an ellipse, a frame, and a closed path. An unset rectangle, ellipse or frame reads Inside, a path reads Center. An open path has only Center |
| Weight (`strokeWidth`) | a number | Every layer with a stroke |
| Individual sides (`strokeSides`) | Top, Right, Bottom, Left | A rectangle and a frame; folds back to one weight |
| Inside or outside on a closed path | twice the weight, clipped or masked | A path draws these by clipping to the shape or masking it out |

One stroke geometry serves the canvas and the export, so the two cannot disagree.

## Corner radius

| Control | Where | Rule |
|---|---|---|
| Corner radius | Appearance | One value for a rectangle, frame, polygon and the shapes the engine rounds |
| Independent corners | Appearance | One field per corner (top left, top right, bottom left, bottom right), stored as `radii` |
| A node's radius | Vector section | Per node on a path; the rounding is drawn along the path, the node count does not change |
| Star | Appearance | Count (3 to 12) and Ratio (10 to 95 percent) |
| Polygon | Appearance | Count (3 to 12) |
| Ellipse | Appearance | Arc start, Arc sweep, Arc ratio: a pie, an arc or a ring |

## Blend modes

Appearance's drop button opens the layer's blend mode. 6 modes: Normal, Multiply, Screen, Overlay, Soft light, Difference. A separate verb, Vector, Blend, steps one shape into another (Illustrator's Object Blend); a ring blended into a disc loses its hole step by step.

## The stroke settings window

The button with sliders beside the Stroke row opens Stroke settings, a window beside the right rail. Which rows show depends on the layer.

| Row | Values | Shown for |
|---|---|---|
| Basic, Dynamic, Brush tabs | the stroke's `strokeMode` | A path or a boolean only |
| Style | Solid, Dashed, Dotted | Basic and Dynamic modes |
| Width profile | Uniform, Taper, Lens (and Custom once points were dragged), with a flip button | A path with 2 or more nodes, in every mode (a brush multiplies it in). Writes the same `widths` the Variable width tool writes |
| End points | Start point and End point, each: None, Line arrow, Triangle arrow, Reversed triangle, Circle arrow, Diamond arrow, Round, Square (8) | An open path, not in Brush mode |
| Join | Miter, Round, Bevel | Basic and Dynamic modes |
| Miter angle | degrees, default 28.96 | Greyed unless Join is Miter |

A Brush stroke hides Style, End points and Join, which it does not draw. A path's ends read the line cap when unset (a path's cap is round). A path's join reads Round when unset, other layers Miter.

### Dynamic and Brush

| Mode | Settings | What it does |
|---|---|---|
| Dynamic | Frequency, Wiggle, Smoothen (each 0 to 100; defaults 20, 20, 50) | Redraws the centre line by hand. A stored seed makes the same path and values draw the same line. Dash, ends, join and the width profile draw on the moved line |
| Brush | Brush, Direction (Forward, Reverse); for scatter brushes Gap (default 20) and Wiggle (default 0) | Draws a brush along the centre line, its width the stroke weight. Dash, ends and join do not apply |

8 brushes: stretch brushes Taper, Blob, Ribbon, Chisel pull one shape along the whole path; scatter brushes Dot, Dash, Cross, Leaf drop a mark every Gap px, each moved off the line by up to the Wiggle. Neither mode changes the nodes.

## What the checks hold

| Check | Holds |
|---|---|
| Stroke | A 100 square of weight 10 reaches 110 across at Center, 100 at Inside, 120 at Outside, by its outset and by its ring; join on a variable-width stroke at a corner |
| Gradient | A black to white linear fill reads under 20 at the left and over 235 at the right; radial is 0 at the centre and 1 on the edge; old fields read as two stops; angular wedges are within one 8-bit level; each kind writes a frame |
| Shape maths | An ellipse's arc: the whole ellipse, a 270 degree sweep and a ring have the areas the fields say |
| Blend | Blending a ring to a disc in 5 steps loses the hole step by step; the other way it grows from nothing |

## Build notes

### Stored as

| Kind | Stored as |
|---|---|
| Solid | `color` (or `stroke`), with `fillOpacity`, `fillHidden` |
| Gradient | `fill: { type: 'gradient', kind, stops, handles }` |
| Pattern | `fill: { type: 'pattern', source: 'pattern', params }` |
| Pattern with source Generator | `fill: { type: 'pattern', source: 'loop', params }` |
| Image | `fill: { type: 'image', src, mode, ... }` |
| Video | `fill: { type: 'video', src, mode, ... }` |

### In code

- Gradient kinds are `GRADIENT_KINDS` in `src/editor/compose/gradient.js`.
- The 4 places are named in `src/editor/compose/paintSlot.js`: `fill`, `stroke` (`strokePaint`), `fills:i` and `strokes:i`. Rows are `fills` and `strokes`, bottom first, each `{ color, opacity, hidden, paint }`.
- Stroke settings: `strokeAlign`, `strokeWidth`, `strokeSides`, `strokeMode`. `src/editor/compose/stroke.js` is the one geometry for the canvas and the export; `BRUSHES` is there too.
- Independent corners are stored as `radii`; a node's radius is drawn by `pathD`.
- `BLEND_MODES` is in `src/editor/compose/blendModes.js`. Object blend is `src/editor/compose/blend.js`, checked by `blend.check.mjs`.
- The checks are `src/editor/compose/stroke.check.mjs`, `gradient.check.mjs`, `shapeMath.check.mjs` and `blend.check.mjs`, in the same folder.

### Code map

| File | What it holds |
|---|---|
| `src/editor/ui/PopoverPaint.jsx` | The one picker: kinds, Solid, Gradient, Pattern, Image, Video bodies, Libraries tab |
| `src/editor/ui/PopoverStroke.jsx` | The stroke settings window: KOL's `Stroke variant="settings"`, with fxr's brush drawings |
| `src/editor/shell/properties/Sections.jsx` | `PaintSlotRow`, `PaintRows`, `PaintField`, `StrokeLine`, `promoteFill`, `promoteStroke` |
| `src/editor/shell/properties/strokeSettings.js` | The window's value and its writes |
| `src/editor/shell/properties/Shape.jsx` | Star, polygon and ellipse arc fields |
| `src/editor/compose/paintFill.js` | `PAINT_TYPES`, the CSS and SVG form of a paint |
| `src/editor/compose/paintSlot.js` | `paintAt`, `paintPatch`, `paintDraws` |
| `src/editor/compose/gradient.js` | `GRADIENT_KINDS`, `gradientOf`, `colorAt`, `gradientSvg`, `gradientT` |
| `src/editor/compose/gradientRaster.js` | Mesh and freeform paints drawn by KOL's painters |
| `src/editor/compose/CanvasGradient.jsx` | The on-canvas gradient controls, KOL's `ObjectControlGradient` |
| `src/editor/compose/stroke.js` | Position, sides, ends, joins, `PATH_ENDS`, dynamic and brush strokes |
| `src/editor/compose/blend.js` | Object blend |
| `src/editor/compose/shape-math.js` | Shape outlines, arcs, stars |
