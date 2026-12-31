---
title: Paints and Stroke
type: reference
status: active
updated: 2026-12-31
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
  - src/editor/shell/properties/PaintStack.jsx
  - src/editor/shell/properties/paintOrder.js
  - src/editor/shell/properties/paintOrder.check.mjs
  - src/editor/shell/properties/rowPick.js
  - src/editor/shell/properties/strokeSettings.js
  - src/editor/shell/properties/Shape.jsx
---

# Paints and Stroke

A fill and a stroke are each a **paint**. A paint is a plain colour or one of five other kinds. The paint, its opacity, its eye and its minus sit in a row in the right rail's Fill or Stroke section; one picker edits every kind in every place. Stroke geometry (position, sides, ends, joins) and the stroke settings window are below.

## The paint kinds

The picker's paint row has 6 kinds. It has two tabs, Custom (edits the paint) and Libraries (colours to pick from). The kinds are the same on a fill and on a stroke; a frame's fill takes the same kinds as a rectangle's, and the page's takes Solid alone. A page saved with a gradient or a picture still draws it, and its picker keeps that kind beside Solid until it is changed.

| Kind | What the picker offers |
|---|---|
| Solid | Saturation and brightness square, hue, alpha, hex, an eyedropper, swatches |
| Gradient | A kind dropdown, a bar of stops, the selected stop's colour; the direction handles are on the canvas |
| Pattern | The pattern's own parameters, live; see The pattern grid below |
| Pattern with source Generator | The generator's parameters, live; offered only while the generators pack is loaded |
| Image | Choose (an upload) or Library (the Media picker); mode Fill, Fit, Crop or Tile; Tile has a size in percent |
| Video | A clip that plays with the transport; mode Fill or Fit |
| Shader | One of the eight shader pieces and its own settings; Clouds and Water caustic have a Preset row first; a piece with a Transform shows a ring on the canvas, one with only a centre a point. Offered only while the generators pack is loaded |

The kinds replaced the old photo, pattern and loop layers ([[03-layers|layers]]). Pattern covers both the pattern and the generator through its source dropdown (Pattern, Generator). The eight shaders are not in the Generator's Type list; they are the Shader kind.

### The pattern grid

| Row | What it does |
|---|---|
| Shape | Any shape of the one library: Diamond, Circle, Square, Triangle, Hexagon, Plus and Ring are its basic ones |
| Shape size | The shape against its cell, 10 to 400 percent |
| Clip to cell | Cuts each shape at the edge of its own cell; shown only while Shape size is over 100 |
| Softness | Blurs the marks, in pixels |
| Layout | Grid; Brick, every other row half a cell along; Hex, the same with the rows closer |
| Offset X, Offset Y | Moves the grid, in percent of a cell |
| Stroke color, Stroke width | A stroke round each shape, in pixels |

With none of them set a pattern draws as it did before they came. A mark that reaches over the tile's edge comes in at the other side, so the tile has no seam.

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

A layer's own fill and stroke are the bottom row of each list. The plus in the Fill or Stroke header adds a row above at once, with no menu; `fills` and `strokes` hold the rows, bottom first, each `{ color, opacity, hidden, paint }`. Rows are listed top first as Figma lists them, each with the eye and a minus. The own row's minus, with rows above it, takes the lowest row's place.

| Control | Sets |
|---|---|
| Colour swatch, hex, opacity | The paint and its alpha; a non-solid paint shows a swatch and its name instead (Linear, Radial, Angular, Diamond, Mesh, Freeform, Pattern, Shader, Generator, Image, Video) |
| Eye | Hides the row |
| Minus | Removes the row |
| Styles (header) | Applies or saves a colour style; styles belong to the file |

While a fill's handles are on the canvas (its picker open on a gradient, or on a shader with a ring or a point), the layer's selection frame, corners and size label are hidden. A fill with no handle keeps the frame.

### Picking a row and dragging it into order

| Gesture | Result |
|---|---|
| Press anywhere on a Fill, Stroke or Export row | Picks it. The picked row carries a highlight from one edge of the rail to the other. One row is picked at a time over the three sections |
| Press anywhere else | Lets the pick go. A picker or a menu that the row opened does not |
| Point at a row in a list of two or more | A grip shows in the rail's left margin |
| Drag the grip | Moves the row. The dragged row dims and a line shows where it lands. The order is saved in the layer, one undo step |
| Up or Down on a focused grip | Moves the row one place |

The own row takes part: a row dragged to the bottom becomes the layer's own fill or stroke, and the own one moves up into the list. The stroke's weight, position and sides stay with the layer. With several layers selected the drag writes every one of them. A frame's Fill rows are picked and not dragged, because a frame's hidden fill is kept for the session and not in the frame; its Stroke rows drag.

The pick is not saved with the file. The same row draws a colour that belongs to no layer (Labs' simulation colours): the swatch, the hex, the percent, the eye and the pick, with no grip and no minus.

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
| The round handles | Inside a selected rectangle's corners | A drag rounds all four corners, with `Alt` held the dragged one alone; 0 to half the shorter side, one undo step |
| Independent corners | Appearance | One field per corner (top left, top right, bottom left, bottom right), stored as `radii` |
| A node's radius | Vector section | Per node on a path; the rounding is drawn along the path, the node count does not change |
| Star | Appearance | Count (3 to 12) and Ratio (10 to 95 percent) |
| Polygon | Appearance | Count (3 to 12) |
| Ellipse | Appearance | Arc start, Arc sweep, Arc ratio: a pie, an arc or a ring. On the canvas three handles set the same: Start turns the arc, Sweep opens it, Ratio opens the hole from the centre |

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
| Paint order | The top fill dragged to the bottom becomes the own fill with its opacity, eye, paint and style, and back again; two rows above the own row swap without writing it; a stroke's weight is not written |

## Build notes

### Stored as

| Kind | Stored as |
|---|---|
| Solid | `color` (or `stroke`), with `fillOpacity`, `fillHidden` |
| Gradient | `fill: { type: 'gradient', kind, stops, handles }` |
| Pattern | `fill: { type: 'pattern', source: 'pattern', params }` |
| Pattern with source Generator | `fill: { type: 'pattern', source: 'loop', params }` |
| Shader | the same as a Generator, with `loopGroup: 'shader'` in `params`, so an older build opens it as a Generator |
| Image | `fill: { type: 'image', src, mode, ... }` |
| Video | `fill: { type: 'video', src, mode, ... }` |

### In code

- Gradient kinds are `GRADIENT_KINDS` in `src/editor/compose/gradient.js`.
- The 5 places are named in `src/editor/compose/paintSlot.js`: `fill`, `stroke` (`strokePaint`), `fills:i`, `strokes:i`, and `param:key`, a gradient on a generator's colour (`<key>Paint`, [[../05-generative/02-engines-and-schema|Engines and schema]]). Rows are `fills` and `strokes`, bottom first, each `{ color, opacity, hidden, paint }`.
- A drag writes one patch, `orderPatch(layer, list, slots)` in `src/editor/shell/properties/paintOrder.js`: the slots bottom first, the first one the own row. A hidden row that becomes the own row takes `hidden` into its paint too, so it still draws nothing.
- `PaintStack` goes around a section's rows and `PaintRowFrame` around each row; the drag is KOL's `usePointerSort`. The wash, the press and the grip are KOL's `RowPickGroup`; the pick's state is in `rowPick.js`, named `<layer id>:<slot>` (`<layer id>:exports:<i>` for an export setting). The highlight is `--kol-accent-tint`, the picked fill of KOL's OptionRow in kolbox.
- A colour with no layer: `<PaintSlotRow solid pickId="..." kind={label} color opacity onColor onOpacity hidden actions={theEye} />`. `solid` draws the colour row with the solid picker, and outside a `PaintStack` nothing drags.
- Stroke settings: `strokeAlign`, `strokeWidth`, `strokeSides`, `strokeMode`. `src/editor/compose/stroke.js` is the one geometry for the canvas and the export; `BRUSHES` is there too.
- Independent corners are stored as `radii`; a node's radius is drawn by `pathD`.
- `BLEND_MODES` is in `src/editor/compose/blendModes.js`. Object blend is `src/editor/compose/blend.js`, checked by `blend.check.mjs`.
- The checks are `src/editor/compose/stroke.check.mjs`, `gradient.check.mjs`, `shapeMath.check.mjs` and `blend.check.mjs`, in the same folder, and `src/editor/shell/properties/paintOrder.check.mjs`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/ui/PopoverPaint.jsx` | The one picker: kinds, Solid, Gradient, Pattern, Image, Video bodies, Libraries tab |
| `src/editor/ui/paintHost.jsx` | `usePaint`: fxr's paint handed to KOL's `PickerFill`, a body for each kind (`gradient`, `media`, `pattern`, `shader`) |
| `src/editor/ui/shaderRows.js` | A shader piece's settings as RailTweaks rows, and a row's write back |
| `src/editor/modes/pattern/render.js` | The pattern's tile; `gridOf` and `patternTileHeight` for the grid's rows |
| `src/editor/ui/PopoverStroke.jsx` | The stroke settings window: KOL's `Stroke variant="settings"`, with fxr's brush drawings |
| `src/editor/shell/properties/Sections.jsx` | `PaintSlotRow`, `PaintRows`, `PaintField`, `StrokeLine`, `promoteFill`, `promoteStroke` |
| `src/editor/shell/properties/PaintStack.jsx` | `PaintStack`, `PaintRowFrame`: a section's rows in order, each in KOL's `RowPickGroup` |
| `src/editor/shell/properties/paintOrder.js` | `slotsOf`, `movedSlots`, `orderPatch`: a list's order, read and written |
| `src/editor/shell/properties/rowPick.js` | The one picked row of the rail, kept for the session |
| `src/editor/shell/properties/strokeSettings.js` | The window's value and its writes |
| `src/editor/shell/properties/Shape.jsx` | Star, polygon and ellipse arc fields |
| `src/editor/compose/ShapeHandles.jsx` | The same values as handles on the canvas |
| `src/editor/compose/paintFill.js` | `PAINT_TYPES`, the CSS and SVG form of a paint |
| `src/editor/compose/paintSlot.js` | `paintAt`, `paintPatch`, `paintDraws` |
| `src/editor/compose/gradient.js` | `GRADIENT_KINDS`, `gradientOf`, `colorAt`, `gradientSvg`, `gradientT` |
| `src/editor/compose/gradientRaster.js` | Mesh and freeform paints drawn by KOL's painters |
| `src/editor/compose/CanvasGradient.jsx` | The on-canvas controls of a gradient, and a shader's ring or point: KOL's `ObjectControlGradient` |
| `src/editor/compose/stroke.js` | Position, sides, ends, joins, `PATH_ENDS`, dynamic and brush strokes |
| `src/editor/compose/blend.js` | Object blend |
| `src/editor/compose/shape-math.js` | Shape outlines, arcs, stars |
