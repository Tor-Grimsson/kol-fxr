---
title: Kinetic type
type: reference
status: active
updated: 2026-12-03
description: "Kinetic type: compositions of animated text elements on paths, grids and rings. The presets, the elements, the knobs, the morph, and how it exports."
tags:
  - project/kol-fxr
  - domain/typography
  - domain/animation
  - editor/text-layer
aliases:
  - kinetic-type
  - 02-kinetic-type
  - 07-type-family/02-kinetic-type
  - documentation/07-type-family/02-kinetic-type
verified: 2026-11-29
sources:
  - src/kinetic/KineticType.js
  - src/kinetic/presets.js
  - src/kinetic/knobs.js
  - src/kinetic/animations.js
  - src/kinetic/features.js
  - src/kinetic/fonts.js
  - src/kinetic/paths.js
  - src/editor/modes/type/morph.js
  - src/editor/labs/Kinetic.jsx
  - src/editor/shell/properties/Parameters.jsx
  - src/editor/compose/KineticElementOverlay.jsx
  - src/editor/compose/build.js
  - src/editor/compose/layerModel.js
  - src/editor/compose/state.jsx
  - src/editor/shell/MenuBar.jsx
covers:
  - the engine, the composition, the elements
  - the preset catalogue and its counts
  - the Generate, Style and Animation tabs
  - motion layers, grouping, the canvas editor, morph
  - export
related:
  - "[[INDEX|Type layers]]"
  - "[[01-text-layer|Text layer]]"
  - "[[03-para-type|Para Type]]"
  - "[[../08-motion/INDEX|Motion]]"
  - "[[../04-editor/03-layers|Layers]]"
---

# Kinetic type

Kinetic type is a composition of animated text. You pick a preset, and it gives you one or more elements, each a line of text laid out on a path, a grid, spokes or rings and moving in a loop. Every motion is a function of the loop number, so it closes when the loop wraps.

| What | Where |
|---|---|
| Add one as a layer | Tools, Type, Kinetic type, a category, a preset |
| Add one to a layer | Add effect, Layer effects, Kinetic type; on a text layer it takes the layer's words |
| Edit it | The right rail, tabs Generate, Style and Animation |
| The Type screen | A different thing: [[../14-type/INDEX\|Type]] |

On the File screen a kinetic is not a layer type of its own: adding one makes a rectangle with a Kinetic type row, and the row holds the composition. The rest of this page speaks of the layer.

## The composition

A composition is a background and a list of elements, saved as one block on the layer. An element has its own text, font, colour, arrangement, variable axes, OpenType features and motion. Picking a preset replaces the whole composition; Reset in the rail goes back to the preset's own.

The engine draws each glyph as its own SVG text element, because canvas cannot set variable axes per glyph. It measures advances in the browser, puts each glyph on its place, and computes the motion from the loop number; nothing runs on its own clock.

## Presets

90 presets. The picker has three dropdowns: Type, Category, Preset.

| Type | Categories (presets) | Presets |
|---|---|---|
| Type | Radial 4, Rings 3, Path 3 | 10 |
| Kinetic | Angular 1, Array 3, Closed 4, Composite 2, Curves 8, Custom 1, Elements 8, Lines 2, Morph 6, On path 4, Orbit 3, Reveal 8, Scenes 6, Sweep 5, Wave 7, Weight 9, Width 3 | 80 |

## The rail

**Generate**

| Control | What it does |
|---|---|
| Type, Category, Preset | Pick a preset |
| Elements | A row for each element: a tick, its number, its text, its group tag, Duplicate element, Delete element (the last one stays). Tick two or more and Group or Ungroup appear. Add element and the move up and move down buttons sit under the list |
| Edit on canvas | Opens the canvas editor (below) |
| Text | The selected element's words |
| Theme, Invert, Text color | A colour theme for the background and text, and a text colour for every element |
| Randomize preset, Randomize all, Reset to defaults | Roll within the category, roll every knob of the selected element, or go back to the preset |
| Color, Type, Motion, All elements | Roll only that scope; All elements rolls every element |
| Seed | The seed the rolls use |

**Style**: knobs for the selected element, in sections. **Animation**: Motion layers, then the motion knobs.

| Section | Knobs |
|---|---|
| Text | Background, Fill, Font, Italic, Case (Aa, AA, aa, Tt), Font size (8 to 1200), Letter spacing (-10 to 400), Align, Copies (1 to 24) |
| Arrangement | Arrangement, then the knobs of that arrangement: Spokes, Rings, Inner radius, Radius, Twist, Grow, Turns, Amplitude, Frequency, Rows, Columns; Paragraph (Flow or Contain), Show path |
| Position | X and Y, -1 to 1 |
| Axes | One slider for each variable axis of the element's font |
| OpenType | A multiple choice of 10 features |
| Morph | Morph outlines, Mode, Cut B face, Cut B width, Cut B weight, Curve, the curve's control points, Blend, Seed |
| Motion layers | Tabs 1, 2, 3 and so on, Add motion layer, Delete motion layer |
| Motion | Motion, Cycles (1 to 8), Amount, Glyph phase, Axis, Field, Stagger, Spin (-8 to 8) |

A knob shows only when it applies: Spokes only on Radial, Rows and Columns only on Array. An element in a group takes size, offset, align, italic, fill and the weight axis as one.

### Counts

| What | Count | Items |
|---|---|---|
| Arrangements | 11 | Line, Arc, Sine, Zigzag, Spiral, Circle, Ellipse, Custom, Array, Radial, Rings |
| Motions | 9 | None, March, Orbit, Axis wave, Glyph wave, Cascade, Sweep, Sweep weight, Sweep shift |
| Fields | 5 | Horizontal, Vertical, Diagonal, Radial, Angular |
| OpenType features | 10 | Ligatures, Discretionary ligatures, Small caps, Case-sensitive forms, Oldstyle figures, Tabular figures, Fractions, Swashes, Stylistic set 1, Stylistic set 2 |
| Fonts | 4 | Inter and Malromur (the outline families of the [[01-text-layer\|text layer]]), Rot, Gullhamrar |

Rot has width 64 to 172 and weight 100 to 900. Gullhamrar has weight 300 to 900. Inter is 100 to 900; Malromur 300 to 900. The knob's range follows the selected element's font.

A custom arrangement has points you drag in a small box that has the layer's proportions; the curve through them is the same one the engine walks.

## Motion layers

An element has a first motion and any number of extra ones. They stack: displacement adds, scale and opacity multiply, axes merge. The tabs in Motion layers select which one the Motion knobs write. March and Orbit move text along the path by whole turns of its length. Axis wave sends a pulse through the word along a variable axis. Sweep, Sweep weight and Sweep shift send a wavefront across the frame in the chosen Field; each glyph reads the front at its own place and answers with scale and opacity, with its weight axis, or with a shift off the path.

## Edit on canvas

With Edit on canvas on, the layer's own elements can be handled on the stage.

| Gesture | Result |
|---|---|
| Click an element | Selects it (and in the rail) |
| Click empty frame | Deselects |
| Drag an element | Moves it; grouped elements move together |
| Drag a corner | Scales the font size, in proportion |
| Escape or Enter | Leaves the mode |

## Morph

With Morph outlines on (not on Radial or Rings), glyphs are drawn as outlines and blended between two cuts of one font. Cut A is the element's own axes. Cut B is a second set of axes of the same font, or a face of a different font (outlines that do not match pop to the nearer one at the middle).

| Choice | Values |
|---|---|
| Mode | Morph paths, Fade A and B, Random for each letter |
| Curve | Flat, Linear, Reverse, Ease in-out, Expo in, Expo out, Logarithmic, Sine wave, Custom (a Bezier, set by P1 X, P1 Y, P2 X, P2 Y) |

The blend can be driven by a bind dot: the Morph blend row on the Animation tab, shown while any element has morph on, sets one value for them all.

Any other knob can be modulated too. A knob lives inside the composition, where a bind dot cannot reach, so its binding is kept on the layer, not in the composition, and applied each frame without changing what is saved.

## Export

The live SVG is saved as it stands, placed at the layer's bounds, with the fonts inside the file. It is vector at any scale. If the font cache is not warm yet the glyphs fall back to a system face in the file, not on screen.

## Build notes

- Engine: `src/kinetic/KineticType.js`. On the File screen a kinetic is a rectangle with a Kinetic type row (layer model 3, `src/editor/compose/layerModel.js`); the code that draws it is the old kinetic layer.
- A composition is `{ bg, instances[] }`, stored as one block on the layer (`comp`). The glyph draw and motion run in `renderAt(u)`.
- The preset count is read from `KINETIC_PRESETS` in `src/kinetic/presets.js`.
- Edit on canvas is `src/editor/compose/KineticElementOverlay.jsx`; morph outlines are `src/editor/modes/type/morph.js`.
- A knob's binding is stored under a key of the form `kin:<element number>:<knob key>` and written back into the composition each frame.
- Export is `kineticLayerSvg` in `src/editor/compose/build.js`: the host's `<svg>` is cloned, and the fonts go in as inline base64 `@font-face` rules.

### Code map

| File | What it holds |
|---|---|
| `src/kinetic/KineticType.js` | The engine: `setComposition`, `resize`, `renderAt`, `getInstanceRect`, `hitTest`, `dispose` |
| `src/kinetic/presets.js` | The 90 presets, `KINETIC_TREE`, `mergeInstance` |
| `src/kinetic/knobs.js` | The knobs and their gates, random rolls, the knob bridges |
| `src/kinetic/animations.js` | The nine motions |
| `src/kinetic/paths.js` | The path arrangements |
| `src/kinetic/features.js` | The ten OpenType features |
| `src/kinetic/fonts.js` | The four fonts, loading, the export font cache |
| `src/editor/modes/type/morph.js` | Morph outlines, modes and curves |
| `src/editor/labs/Kinetic.jsx` | The rail body (Generate, Style, Animation) |
| `src/editor/shell/properties/Parameters.jsx` | Mounts the rail body in the Editor |
| `src/editor/compose/KineticElementOverlay.jsx` | Edit on canvas |
| `src/editor/compose/build.js` | `kineticLayerSvg` |
| `src/packs/motion.js` | Registers kinetic type with the Editor |
