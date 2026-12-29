---
title: Loops and families
type: reference
status: active
updated: 2026-12-29
verified: 2026-11-29
description: The 24 loop families the registry holds, the 148 loop definitions in them, the 569 presets, the contract a loop follows and how a loop reaches the canvas today.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - loops
  - loop-layer
  - 01-loop-layer
  - 03-generative/01-loop-layer
related:
  - "[[02-engines-and-schema|Engines and schema]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[07-labs|Labs]]"
  - "[[../04-editor/03-layers|Layers]]"
  - "[[04-motion-and-look-presets|Motion and look presets]]"
  - "[[06-generate-styles|Generate styles and Line Swell]]"
  - "[[09-morph|Morph]]"
  - "[[INDEX|Generative]]"
  - "[[10-interface|Interface]]"
sources:
  - src/loops/registry.js
  - src/loops/contract.js
  - src/loops/taxonomy.js
  - src/loops/gl/catalog.js
  - src/loops/shape/cubePattern.js
  - src/packs/generators.js
  - src/editor/compose/layerModel.js
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/ui/PopoverPaint.jsx
  - src/editor/shell/MenuBar.jsx
covers:
  - the registry groups and their counts
  - the loop contract and the params folded onto every loop
  - how a loop reaches the canvas in Labs, the Randomiser, Morph and the Editor
---

# Loops and families

A loop is a picture made from parameters that repeats seamlessly. A family (the registry calls it a group) is a set of loops that share a way of drawing. A preset is one loop with its parameters set. The registry lists them all; this page counts what it holds.

## The counts

Read from the registry on 2026-11-29 by loading it and counting; Interface was added to the counts on 2026-12-29.

| What | Count |
|---|---|
| Families (registry groups, `GROUPS`) | 24 |
| Loop definitions | 148 (137 draw on a 2D canvas, 11 are 3D or shader engines) |
| Presets (`PRESETS`) | 569 |
| Generative types shown in the pickers (`GENERATIVE_TREE`) | 13 |
| Shape loops in the Simple family (`SHAPE_LOOPS`) | 26 |
| Loops held back from the randomiser (`tool: true`) | 1 (Oscilloscope, `math-expression`) |

Every one of the 148 definitions is reached by at least one preset. A type is a row in a picker and may hold several families; see [[05-hierarchy|the content hierarchy]] for the types and categories.

## The 24 families

"Type" is the row of `GENERATIVE_TREE` that lists the family. "Loops" counts definitions whose `group` is the family, so a family's presets may point at loops that live elsewhere (Math lists 8 presets of Penrose loops, see below).

| Family id | Label | Type | Loops | Presets | Draws with |
|---|---|---|---|---|---|
| `scanline` | Scanline | Scanline | 1 | 30 | canvas 2D |
| `pattern` | Pattern (shown as Rules) | Pattern | 1 | 57 | canvas 2D (`pattern-rules`) |
| `patternloop` | Pattern Loops | Pattern | 0 (presets of `pattern-rules`) | 30 | canvas 2D |
| `field` | Field | Pattern | 10 | 26 | canvas 2D |
| `shape` | Simple | Loops | 26 | 60 | canvas 2D |
| `math` | Math | Math | 10 | 72 | canvas 2D |
| `penrose` | Penrose | Penrose | 56 | 48 | canvas 2D simulations |
| `flow` | Flow | Flow | 6 | 15 | canvas 2D |
| `lettergap` | Letter gap | Letter Gap | 1 | 3 | canvas 2D |
| `lineswell` | Line Swell | Line Swell | 33 | 57 | canvas 2D |
| `interface` | Interface | Interface | 1 | 4 | canvas 2D |
| `drift` | Drift | Drift | 3 | 18 | engine |
| `gradients` | Gradients | Gradients | 1 | 22 | engine |
| `softforms` | Soft forms | Soft Forms | 1 | 12 | engine |
| `softforms3d` | Soft forms 3D | 3D Scene (Soft forms) | 1 | 6 | engine |
| `scene` | 3D scene | 3D Scene (Primitive) | 1 | 6 | engine |
| `ribbon` | Ribbon | 3D Scene | 1 | 13 | engine |
| `forms` | Forms | 3D Scene | 1 | 8 | engine |
| `environment` | Environment | 3D Scene | 1 | 3 | engine |
| `abstract` | Abstract | 3D Scene | 2 | 31 | canvas 2D |
| `optic` | Optic | none (see below) | 4 | 28 | 3 canvas 2D, 1 engine (`meshgradient`) |
| `paratype` | Para-type | none (the `misc` layer) | 1 | 22 | canvas 2D |
| `modulator` | Modulator | none (Labs Vector section) | 1 | 6 | canvas 2D |
| `distress` | Distressor | none (Labs Vector section) | 1 | 8 | canvas 2D |

Notes on the table:

- The Loops column sums to 148 by the loop's own `group`. The Penrose family holds 55 simulations plus Game of Life (`life-game`, added to Reaction & Life), 56 in all. Eight of the Penrose simulations are listed under Math (Aizawa, Thomas, Hopf, Clifford, Apollonian, Alpha shape, Barabasi Albert, Maurer rose), which is why Penrose shows 48 presets and Math 72.
- Pattern, Pattern Loops and Field share the type Pattern, with Rules for `pattern`. Pattern Loops has no loop of its own: its presets drive the same `pattern-rules` loop.
- The Abstract pieces are simulations: they step by the clock, 60 steps a second, so a 60 Hz and a 120 Hz screen play them alike.
- The 3D Scene type holds six families: Primitive (`scene`), Ribbon, Forms, Environment, Abstract and Soft forms (`softforms3d`).
- Optic, Para-type, Modulator and Distressor are not Generative types. Optic is listed under Effects, Pattern in Labs; Para-type belongs to `MISC_TREE`; Modulator and Distressor are the two entries of Labs' Vector section.
- Simple holds two loops on the Atlas cube mechanism, both under Grids. Cube lattice (`cube-lattice`) is the boards' full control set on a clock that always closes. Cube pattern (`cube-pattern`) is Atlas Pattern 06 with its 13 controls: its clocks run free at the board's rates on fxr's clock, and Loop snaps them to whole cycles of the transport's loop length (at margin 0 with whole cubes it also tiles side to side). It draws with the Cube lattice's drawing, and a check holds it to the board pixel for pixel.
- Line Swell holds 33 loops: 25 forms (Swell, Blinds, Warp, Radial, Moire, Pinch, Flow, Rotor, Vortex; the Gen page's Sun, Steps, Keys, Hex, Ridge, Glyph, Pulse, Telescope, Taper, Dash, Piano shape half and Piano shape; the Image page's Upload, Relief and Inverted; Gradient) and 8 moving or still boards (Wave loop, Keys loop, Spikes, Ribbon, Center bars, Capsules, Band, Manual home). See [[06-generate-styles|Generate styles and Line Swell]].
- Interface is one loop whose picture is a whole board of widgets; the board is on the layer (`board`). See [[10-interface|Interface]].

## The 11 engines

An engine loop (`kind: 'engine'`) is a 3D or shader scene. It has no `draw` function; the engine host builds it. How they run is in [[02-engines-and-schema|Engines and schema]].

| Loop id | Family | Engine | Drive | Loop length (s) |
|---|---|---|---|---|
| `drift-air`, `drift-water`, `drift-cloth` | drift | `drift` | phase | 8 |
| `iridescent` | gradients | `iridescent` | dt | 8 |
| `softforms` | softforms | `softforms` | dt | 8 |
| `softforms3d` | softforms3d | `softforms3d` | dt | 8 |
| `scene3d` | scene | `scene` | seek | 8 |
| `meshgradient` | optic | `mesh` | dt | 8 |
| `forms3d` | forms | `forms` | seek | 8 |
| `environment` | environment | `environment` | seek | 8 |
| `ribbon` | ribbon | `ribbon` | seek | 12 |

## What a loop is

A 2D loop is a plain object kept next to its draw code.

| Field | Meaning |
|---|---|
| `id`, `label`, `group` | The id, the name in menus, the family. |
| `kind` | `'2d'` (the default) or `'engine'`. |
| `duration` | Seconds for one loop at the default tempo. |
| `params` | The schema: one entry per control, see [[02-engines-and-schema|Engines and schema]]. |
| `draw(ctx, u, w, h, params)` | Paints the whole frame for `u` between 0 and 1. A pure function of `u`, so the loop scrubs, loops and exports. |
| `camera`, `cameraKeys`, `orbit` | Optional: how Orbit (key C) reaches the picture. |
| `tool` | True for an instrument such as Oscilloscope; the randomiser skips it. |

The registry then adds shared params once, at load:

| Fold | Params added | Added to |
|---|---|---|
| Time shape | Time, Speed, Phase (`vpTime`, `vpSpeed`, `vpPhase`) | every definition except Penrose and the still ones |
| Viewport camera | Spin, Zoom, Pulse, Wobble, Rate (`vpSpin`, `vpZoom`, `vpPulse`, `vpWobble`, `vpRate`) | the 26 shape loops, `pattern-rules`, and the field, Penrose, distress, paratype and modulator groups (2D only) |
| Orbit | an `orbit` toggle | every definition that has a drag rig |
| 3D zoom | the camera distance or field of view, relabelled 3D zoom | the 3D engines |

A preset is `{ id, label, loop, sub, params }`. `sub` is its category. `presetParams(preset)` returns the loop's defaults overlaid with the preset's values; it is a full reset, never a difference.

## How a loop reaches the canvas

A preset lands on a layer as one flat patch: `loopGroup`, `presetId`, `presetLabel`, `loopId`, then every param as a plain property (`presetLayerPatch` in the registry). Everything downstream (bind dots, keyframes, rolls, presets) reads `layer[key]`.

| Screen | How the loop gets there | What holds it |
|---|---|---|
| Labs | A row in the left rail or a preset in the Preset stepper calls `setOnly('loop', patch)`. The stage holds one loop layer; a pick swaps it. | one `loop` layer |
| Randomiser | Generate then a generator row; `firstPresetPatch` of the type. | one `loop` layer, not saved as a draft |
| Morph | A step is a copy of a loop's params; the stage holds one loop layer. | one `loop` layer |
| Editor, Tools menu | Tools, Generative, type, category, preset calls `addLayer('loop', patch)`. | under layer model 3 (`LAYER_MODEL = 3`) the layer is a rectangle whose fill is `{ type: 'pattern', source: 'loop', params }` |
| Editor, Fill | In a fill's picker choose Pattern, then the source Generator; its parameters appear inside the paint. | the same fill |
| Editor, Effects | Effects, Generate, Motion opens the Motion window of Line Swell loops; Apply adds a loop layer. | the same fill |

So in the Editor a loop is a paint on a shape, clipped to the shape's outline and live. `FILL_TYPES` is `photo`, `pattern`, `loop`; `FILL_SOURCES` is `pattern` and `loop`. Labs, the Randomiser and Morph never convert: they draw the `loop` layer directly. The renderer draws a `loop` layer with `drawLoopFrame` for a 2D loop and mounts an engine canvas for an engine loop.

The loop picker, the Generative submenu of Tools and Labs' left rail all read `GENERATIVE_TREE`. Pick a preset, and the same patch is written.

## History

- 2026-12-29: the Interface family joins, one loop and four presets.
- 2026-11-29: the Cube pattern joins Simple, Grids (plan 76 W5): one loop and one preset.
- 2026-11-29: rewritten from `01-loop-layer`. The old loop pickers were not the mounted ones; they left the tree with plan 77 W1.

## Build notes

### Code map

| File | Holds |
|---|---|
| `src/loops/registry.js` | `GROUPS`, `PRESETS`, `loopById`, `presetsInGroup`, `presetParams`, `presetLayerPatch`, the folds |
| `src/loops/contract.js` | the loop contract, `loopDefaults`, the viewport fold on shape and pattern loops |
| `src/loops/taxonomy.js` | `GENERATIVE_TREE`, `MISC_TREE`, `PICKER_TREE`, `LEGACY_GROUP_LABELS` |
| `src/loops/about.js` | a one-line basis for each loop, shown behind the info button |
| `src/loops/shape/presets.js` | `SHAPE_LOOPS` (26), `SHAPE_PRESETS` |
| `src/loops/shape/cubePattern.js` | the Cube pattern: its clocks, Loop, and the 13 controls; draws with `drawCubeLattice` in `cubeLattice.js` |
| `src/loops/field/presets.js` | the 10 field loops |
| `src/loops/penrose/presets.js` | 55 simulations (15 in `protos/`, 40 in `round2/`) |
| `src/loops/math/presets.js` | the Math loops and presets |
| `src/loops/flow/presets.js` | Flow and Letter gap |
| `src/loops/interface/presets.js` | the Interface board and its presets |
| `src/loops/gl/catalog.js` | `GL_GROUPS`, `GL_LOOPS`, the engine presets |
| `src/generate/lineSwell/labs.js` | the 33 Line Swell loops and their 57 presets |
| `src/packs/generators.js` | registers the generators pack into the editor core |
| `src/editor/compose/layerModel.js` | `LAYER_MODEL`, `FILL_TYPES`, `FILL_SOURCES`, `fillOf` |
| `src/editor/ui/PopoverPaint.jsx` | the Fill picker's Pattern body with the Generator source |
| `src/editor/shell/MenuBar.jsx` | the Tools, Generative submenu and `addGenerative` |


The renderer is `src/editor/compose/LayerRenderer.jsx`. The Cube pattern is held to the board by `src/loops/shape/cubePattern.check.mjs`. The old pickers were `LoopPicker.jsx` and `LoopFields.jsx`; the mounted one is Labs' `Generative.jsx`. The registry is `src/loops/registry.js`.
