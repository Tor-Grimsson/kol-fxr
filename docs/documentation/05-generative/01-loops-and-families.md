---
title: Loops and families
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: The 25 loop families the registry holds, the 234 loop definitions in them, the 645 presets, the contract a loop follows and how a loop reaches the canvas today.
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
  - "[[11-finish|Finish]]"
sources:
  - src/loops/registry.js
  - src/loops/contract.js
  - src/loops/taxonomy.js
  - src/loops/gl/catalog.js
  - src/loops/lib/shapes.js
  - src/loops/shape/cubePattern.js
  - src/loops/shader/shaderPass.js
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

Read from the registry on 2026-11-29 by loading it and counting; Interface was added to the counts on 2026-12-29 and Physarum on 2026-12-30; the presets were counted again on 2026-12-31.

| What | Count |
|---|---|
| Families (registry groups, `GROUPS`) | 25 |
| Loop definitions | 234 (222 draw on a 2D canvas, 12 are 3D or shader engines) |
| Presets (`PRESETS`) | 645 listed, and 33 more that are out of the pickers and still open (see below) |
| Generative types shown in the pickers (`GENERATIVE_TREE`) | 13 |
| Shape loops in the Simple family (`SHAPE_LOOPS`) | 26 |
| Loops held back from the randomiser (`tool: true`) | 1 (Oscilloscope, `math-expression`) |

Every one of the 234 definitions is reached by at least one preset. A type is a row in a picker and may hold several families; see [[05-hierarchy|the content hierarchy]] for the types and categories.

## The 25 families

"Type" is the row of `GENERATIVE_TREE` that lists the family. "Loops" counts definitions whose `group` is the family, so a family's presets may point at loops that live elsewhere (Math lists 17 presets of Penrose loops, see below).

| Family id | Label | Type | Loops | Presets | Draws with |
|---|---|---|---|---|---|
| `scanline` | Scanline | Scanline | 1 | 30 | canvas 2D |
| `pattern` | Pattern (shown as Rules) | Pattern | 1 | 57 | canvas 2D (`pattern-rules`) |
| `patternloop` | Pattern Loops | Pattern | 0 (presets of `pattern-rules`) | 30 | canvas 2D |
| `field` | Field | Pattern | 10 | 26 | canvas 2D |
| `shader` | Shader | Shader | 8 | 13 | one shader pass each |
| `shape` | Simple | Loops | 26 | 60 | canvas 2D |
| `math` | Math | Math | 10 | 81 | canvas 2D |
| `penrose` | Penrose | Penrose | 118 | 98 | canvas 2D simulations, 1 engine (`physarum`) |
| `flow` | Flow | Flow | 6 | 15 | canvas 2D |
| `lettergap` | Letter gap | Letter Gap | 1 | 3 | canvas 2D |
| `lineswell` | Line Swell | Line Swell | 33 | 57 | canvas 2D |
| `interface` | Interface | Interface | 1 | 8 | canvas 2D |
| `drift` | Drift | Drift | 3 | 13 | engine |
| `gradients` | Gradients | Gradients | 1 | 22 | engine |
| `softforms` | Soft forms | Soft Forms | 1 | 12 | engine |
| `softforms3d` | Soft forms 3D | 3D Scene (Soft forms) | 1 | 6 | engine |
| `scene` | 3D scene | 3D Scene (Primitive) | 1 | 9 | engine |
| `ribbon` | Ribbon | 3D Scene | 1 | 12 | engine |
| `forms` | Forms | 3D Scene | 1 | 8 | engine |
| `environment` | Environment | 3D Scene | 1 | 3 | engine |
| `abstract` | Abstract | 3D Scene | 2 | 31 | canvas 2D |
| `optic` | Optic | Optic, in the Type list only | 4 | 28 | 3 canvas 2D, 1 engine (`meshgradient`) |
| `paratype` | Para-type | none (the `misc` layer) | 1 | 9 | canvas 2D |
| `modulator` | Modulator | none (Labs Vector section) | 1 | 6 | canvas 2D |
| `distress` | Distressor | none (Labs Vector section) | 1 | 8 | canvas 2D |

Notes on the table:

- The Loops column sums to 234 by the loop's own `group`. The Penrose family holds 116 simulations plus Game of Life (`life-game`) and Physarum (`physarum`), both added to Reaction & Life, 118 in all. Seventeen of the Penrose simulations are listed under Math: five attractors, two of topology, seven of geometry and three parametric, named below. Seven more are out of the pickers. That is why Penrose shows 105 presets, 12 of them Physarum's, and Math 81.
- Pattern, Pattern Loops and Field share the type Pattern, with Rules for `pattern`. Pattern Loops has no loop of its own: its presets drive the same `pattern-rules` loop.
- The Abstract pieces are simulations: they step by the clock, 60 steps a second, so a 60 Hz and a 120 Hz screen play them alike.
- The 3D Scene type holds six families: Primitive (`scene`), Ribbon, Forms, Environment, Abstract and Soft forms (`softforms3d`).
- Optic, Para-type, Modulator and Distressor are not Generative types. Optic is listed under Effects, Pattern in Labs, and is the last type in the Type list of a layer or a fill (`PICKER_TREE`); Para-type belongs to `MISC_TREE`; Modulator and Distressor are the two entries of Labs' Vector section.
- Shader holds the eight shaders of the user's pictures (`src/loops/shader/`): Fractal noise, Moire, Clouds, Water caustic, Concentric patterns, Moving gradient, Nebula and Glowing wave. Each piece is a category, so a list names it once, and its first preset is the piece as its picture opens. Clouds also holds Overcast, Cumulus, Storm and Mist, and Water caustic holds Caustics: the presets Drift had under those names, made again on the shaders. Each has the rows of its picture, so no Time, Shape or camera rows are added; Clouds has eight more: Wind, Direction, Softness, Grain, Mouse (its centre is the pointer while that is over the layer), Second bend (Drift's own cloud field, which its four presets use), Sheen (the white where the bend is strongest) and Evolve (how far the noise travels in a loop). Water caustic has Grain and Fine veins (Drift's own Caustics, which its preset uses). They start where they change nothing, so an older file draws as it did. A colour with an opacity is `{ color, opacity }` (type `colorOpacity`), a ramp is a list of stops `{ pos, color, opacity }` (type `ramp`), and a Transform is the four numbers `atX`, `atY`, `atR` and `atA`. The Labs rail and the Editor's Fill picker, under its own kind Shader ([[../04-editor/07-paints-and-stroke|Paints and Stroke]]), draw the same KOL rows for those two types, and a fill's Generator leaves the family out (`FILL_TREE`). Moire and Concentric patterns have no phase and stand still.
- Simple holds two loops on the Atlas cube mechanism, both under Grids. Cube lattice (`cube-lattice`) is the boards' full control set on a clock that always closes. Cube pattern (`cube-pattern`) is Atlas Pattern 06 with its 13 controls: its clocks run free at the board's rates on fxr's clock, and Loop snaps them to whole cycles of the transport's loop length (at margin 0 with whole cubes it also tiles side to side). It draws with the Cube lattice's drawing, and a check holds it to the board pixel for pixel.
- Line Swell holds 33 loops: 25 forms (Swell, Blinds, Warp, Radial, Moire, Pinch, Flow, Rotor, Vortex; the Gen page's Sun, Steps, Keys, Hex, Ridge, Glyph, Pulse, Telescope, Taper, Dash, Piano shape half and Piano shape; the Image page's Upload, Relief and Inverted; Gradient) and 8 moving or still boards (Wave loop, Keys loop, Spikes, Ribbon, Center bars, Capsules, Band, Manual home). See [[06-generate-styles|Generate styles and Line Swell]].
- Interface is one loop whose picture is a whole board of widgets; the board is on the layer (`board`). See [[10-interface|Interface]].

## The simulations by name

The Penrose family as the pickers list it, and the simulations that Math lists.

| Category | Simulations |
|---|---|
| Packing | Packing + Lloyd, Circle packing (growing), Quadtree subdivision, D3-force, SDF container |
| Growth | Differential curve growth, Space colonization, Diffusion-limited aggregation, L-system / fractal branch |
| Fields | Boids / flocking, Flow field, Reaction-diffusion (Gray-Scott), Clifford attractor (SDF-clipped) |
| Layered | Layered (pack × flow), Layered, predator and prey (A and B), Triggered growth (click) |
| Reaction and Life | Game of Life, FitzHugh-Nagumo, Seashell growth front, Biomechanical tropism, Phyllotaxis spiral fill, Lenia, SmoothLife, BTW sandpile, Forest fire, μNCA, DyNCA, Asymptotic Lenia, Flow Lenia, Glaberish, Open L-system oracle, Stochastic specimens, Signal wave, NoiseNCA, Steerable NCA, Isotropic NCA, Oregonator BZ reaction, Lengyel-Epstein, Anisotropic Schnakenberg, Sandpile identity, OFC earthquake, Manna sandpile, Physarum (12 presets) |
| Flow and Dynamics | Stam stable fluids, SPH fluid, Chladni membrane, Kuramoto-Sivashinsky chaos, Figure-8 choreography, Plummer core collapse, Chemotaxis Physarum, Competitive Physarum, Lattice Boltzmann wake, Vortex particles, Shallow water resonance, Tidal disruption, Jeans collapse, Roche lobes, Slime mould memory, Ginzburg-Landau vortices, Halftone spirals, Ripple tank |
| Pattern and Signal | Vicsek bands, MIPS / living droplet, Flame fractal, Buddhabrot, Wilson LERW / UST, Eden growth, Damped harmonograph, MST medial axis vein, Active nematics, Chiral swimmers, Orbit trap, Kaleidoscopic IFS, Bifurcation tree, Small-world rewiring, Random graph giant, Explosive percolation, Node graph, Bessel drumhead, Invasion percolation, Gaussian free field, First-passage percolation |
| Form and Geometry | Hyperbolic Droste spiral, Apollonius diagram, Curve shortening flow, Repulsive curves, Hat monotile 2023, Penrose P3 rhombs, Willmore agate, Tangent-angle strands, Vortex sheet roll-up, Travelling density, Truchet arcs, Quasicrystal waves, Kolam |
| Math, Attractors | Aizawa trail, Thomas cyclic, Rössler fold, Standard map, Sprott-Linz threads |
| Math, Topology | Hopf fibration, Clifford torus 4D |
| Math, Geometry | Apollonian gasket, Alpha-shape sweep, Barabási-Albert, Power diagram, Hyperbolic {p,q} tiling, Schottky pearls, Ford circles |
| Math, Parametric | Maurer rose, Lissajous knot, Detuned Lissajous |

### Out of the pickers

Seven simulations are in no picker, menu, search, shuffle or dev list. Their code, loops and ids stay, so a saved file or an address that names one opens and draws as it did.

| Preset id | Name | Why |
|---|---|---|
| `pen-r2-phys-01-peristaltic` | Peristaltic slime mould | turned off in the review of 2026-12-30 |
| `pen-r2-phys-04-dlahybrid` | Coral and veins | the same |
| `pen-r2-geom-04-dualgrowth` | Delaunay dual growth | the same |
| `pen-r2-act-05-runtumble` | Run and tumble | the same |
| `pen-r2-topo-01-torusknot` | Torus knot rope | a real shape in 3D scene now (`scene-rope`) |
| `pen-r2-topo-04-toruslink` | Torus link ribbons | the same (`scene-link`) |
| `pen-r2-topo-05-dehntwist` | Dehn twist | the same (`scene-dehn`) |

Twenty-one presets more left the pickers on 2026-12-31, each because it was another letter, shape or seed of a preset that stays. A preset is another behaviour: two presets of one loop that differ only in the shape, the glyph, the font, the weight, the text or the seed are one. Each still opens by its id with the settings it had.

| Loop | Left | Stays | Why |
|---|---|---|---|
| Physarum (`physarum`) | 7: filament, wispy ghosts, dense ink, nervous jitter, spokes, italic scribble, edge lit | 5: Physarum network (`physarum-full`), weave, streams (`physarum-rivers`), cells, haze (`physarum-dissolve`) | eleven of the twelve were words or letters in TG faces; the five are the five ways it moves, with no letter. A letter is picked in the Shape section |
| Para-type (`paratype-glyph`) | 13: one for each letter (`paratype-o` to `paratype-t`) | the 9 styles | a letter is the Glyph setting in the rail |
| Ribbon (`ribbon`) | 1: Cascade | 12 | Puddle on another seed |

A family retires a preset by handing it to the registry in its own list, each entry marked `retired: true` (`RETIRED` in `round2/presets-rest.js`, then `PENROSE_RETIRED`; `PHYSARUM_RETIRED` and `GL_RETIRED_BY_GROUP` in `gl/catalog.js`; `PARATYPE_RETIRED`). The registry is the one place that reads the mark: a retired preset is left out of `PRESETS` and `presetsInGroup`, and `presetById` and `groupOfPreset` still find it, in the family it was listed in. Drift's Clouds, Cumulus, Storm, Mist and Caustics are retired this way: a file that holds one draws and edits as it did, and Drift's Style row offers Clouds or Caustics only on such a layer.

Every simulation keeps moving, fills the frame until a Shape is picked, answers the pointer and takes a press as an event. Ten of them are 3D maths drawn on the flat canvas (Aizawa trail, Thomas cyclic, Rössler fold, Sprott-Linz threads, Lissajous knot, Hopf fibration, Clifford torus 4D, Torus knot rope, Torus link ribbons, Dehn twist): each says `is3d: true` and names its view settings in `cameraKeys`, and no other simulation has camera settings. Physarum runs 262,144 agents on the graphics card; the slime moulds in Flow and Dynamics are small ones on the canvas.

What the eye sees in a simulation's drawing (smoothing, glow, gradient, grain, colour steps) has a setting in its Finish section, on the pieces that draw it. [[11-finish|Finish]] lists the five against every simulation, and the settings a piece leaves out because they would do nothing there (Seed on a piece with no chance in it, Resolution on one that never reads it).

## The 12 engines

An engine loop (`kind: 'engine'`) is a 3D or shader scene. It has no `draw` function; the engine host builds it. How they run is in [[02-engines-and-schema|Engines and schema]].

| Loop id | Family | Engine | Drive | Loop length (s) |
|---|---|---|---|---|
| `drift-air`, `drift-water`, `drift-cloth` | drift | `drift` | phase | 8 |
| `iridescent` | gradients | `iridescent` | dt | 8 |
| `softforms` | softforms | `softforms` | dt | 8 |
| `softforms3d` | softforms3d | `softforms3d` | dt | 8 |
| `scene3d` | scene | `scene` | seek | 8 |
| `meshgradient` | optic | `mesh` | dt | 8 |
| `physarum` | penrose | `physarum` | dt | 8 |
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
| Time shape | Time, Speed, Phase (`vpTime`, `vpSpeed`, `vpPhase`) | every definition except Penrose, Shader and the still ones |
| Viewport camera | Spin, Zoom, Pulse, Wobble, Rate (`vpSpin`, `vpZoom`, `vpPulse`, `vpWobble`, `vpRate`) | the 26 shape loops, `pattern-rules`, and the field, Penrose, distress, paratype and modulator groups (2D only) |
| Shape | Shape, and Glyph, SVG code, Font, Weight when they apply (`maskShape`, `maskGlyph`, `maskSvg`, `maskFont`, `maskWeight`) | every definition that has no Shape section of its own, except the Interface board, Line Swell, Para-type and Shader; see Shapes below |
| Orbit | an `orbit` toggle | every definition that has a drag rig |
| Motion (added by the Penrose host, not the registry) | Motion, Speed (`motion`, `simSpeed`) | the 116 Penrose simulations; see [[04-motion-and-look-presets\|Motion and look presets]] |
| 3D zoom | the camera distance or field of view, relabelled 3D zoom | the 3D engines |

### Shapes

Shapes are one library, above the engines (`src/loops/lib/shapes.js`). Every loop, fill and effect that asks for a shape reads it, and any loop can be joined to one.

| Group | Shapes | The id a file holds |
|---|---|---|
| Source | None, Glyph, Custom SVG (pasted markup); Image for a field read from a picture | `none`, `glyph`, `custom`, `image` |
| Basic | Circle, Triangle, Square, Hexagon, Star, Blob, Ring, Diamond, Plus, Bar | the name in lower case |
| Abstract | the four SVGs in `src/loops/lib/shapes/` | `abstract:<file name>` |
| Library | the 151 saved marks of `public/tune/svg-library.json`, the ones the Tuner reads | `mark:<name>` |
| Buckets | every SVG file in the media buckets that can be listed | `svg:<address>` |

Library and Buckets are read when a picker first opens, and a list that cannot be read is left out without an error. A bucket shape carries its own address, so a file that uses one opens with no list read.

The picker is one control (`ShapePicker` in `src/editor/labs/Params.jsx`, on any select marked `picker: 'shape'`): the Editor's field button with the shape's picture, which opens a window beside the row (KOL's `PopoverPanel`) with a title, a close, a search and picture tiles two to a row, a group after a group. The pattern layer and the pattern fill offer the groups they can draw at once: Basic and Abstract, and Custom SVG on the layer.

How a loop takes its shape:

| Loop | What the shape does | Keys |
|---|---|---|
| The 116 Penrose simulations and Physarum | it grows inside the shape | `shape`, `glyph`, `customSvg`, `font`, `weight` |
| `pattern-rules` | the shape is the tile | `shape`, with `glyphChar`, `glyphFamily`, `glyphWeight`, `customSvg` |
| `dot-warp`, `math-relief` | the shape is the field they read (Source), softened or inverted | `fieldSource`, with `fieldImage`, `customSvg`, `fieldSoften`, `fieldInvert` |
| Every other loop, 2D or engine, but Interface, Para-type, Line Swell and Shader | the drawn frame is cut by the shape; what lies outside is clear, so the frame's ground shows | `maskShape`, `maskGlyph`, `maskSvg`, `maskFont`, `maskWeight` |

The cut is made in one place for each kind of loop: `drawLoopFrame` (`src/editor/lib/viewport.js`) for a 2D loop, and the engine layer for a GL loop, which copies its frame out and cuts the copy, so an export reads the cut frame. A letter, a Library mark or a bucket file arrives a moment after it is picked; until then the frame is drawn whole.

Old ids open. The pattern loop's `prim:diamond`, `prim:plus` and `prim:bar` are `diamond`, `plus` and `bar`. Its `prim:circle`, `prim:square`, `prim:triangle`, `prim:hexagon` and `prim:star` had other outlines than the basic shapes of those names: a saved pattern keeps its own outline, and the picker shows it as its namesake.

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

- 2026-12-31: Clouds and Water caustic are one piece each, the shaders. Drift's five presets of the same names left the pickers and still open, and Drift opens on Aurora.
- 2026-12-31: plan 120, shapes. One shape library and one picker in place of three lists; a Shape section on every loop but the Interface board, Line Swell and Para-type; the Library's marks and the buckets' SVG files as shapes. Twenty-one presets that were a letter, a shape or a seed of another left the pickers and still open: Physarum shows five, Para-type its nine styles, Ribbon twelve.
- 2026-12-31: plan 120, the host. Every Penrose simulation has a Motion switch and a Speed in its Motion section, and M flips Motion. Seven presets left the pickers and still open: the four turned off in the review and the three torus pieces that are shapes in 3D scene now.
- 2026-12-30: plan 120, the pieces. Every simulation whose maths is 3D is marked `is3d` and carries `cameraKeys`, so the camera tool (C) turns it: Rössler fold, Sprott-Linz threads and Lissajous knot gained view yaw, view pitch and view distance, beside the seven that had them. Lissajous knot is drawn as one round tube, worked out for every pixel. Schottky pearls bounce off each other. Chiral swimmers has ring size, ring offset, rotation and a "pointer drives" choice. Bifurcation tree counts on a grid the size of Resolution. Sprott-Linz threads starts at a quarter of its old pace. Standard map and Vortex particles fade to nothing, so a hidden colour is gone.
- 2026-12-30: 21 of the new simulations are coloured per pixel on the graphics card (`crisp.js`), and with no Shape every simulation reaches the edge of the frame, with no dotted border.
- 2026-12-30: 60 simulations more from kol-lofi-ani, Node graph and Physarum; all 20 territories of the research now run whole. The loop counts here had missed 16 loops and were read again from the registry.
- 2026-12-30: Physarum joins Penrose, Reaction & Life (plan 119 2.2): one engine loop and twelve presets.
- 2026-12-29: the Interface family joins, one loop and four presets.
- 2026-11-29: the Cube pattern joins Simple, Grids (plan 76 W5): one loop and one preset.
- 2026-11-29: rewritten from `01-loop-layer`. The old loop pickers were not the mounted ones; they left the tree with plan 77 W1.

## Build notes

### Code map

| File | Holds |
|---|---|
| `src/loops/registry.js` | `GROUPS`, `PRESETS`, `loopById`, `presetsInGroup`, `presetParams`, `presetLayerPatch`, the folds |
| `src/loops/contract.js` | the loop contract, `loopDefaults`, the viewport fold on shape and pattern loops |
| `src/loops/lib/shapes.js` | the one shape library: the shapes and their groups, old ids, paths, masks, the Library and bucket store, the cut and its settings |
| `src/loops/lib/shapes.check.mjs` | the check: one module, the old lists gone, every old id opens, Shape on every loop but the four named |
| `src/loops/presets.check.mjs` | the check: no two shown presets of a loop differ only in shape, glyph, font, weight, text or seed, and the 26 that left still open |
| `src/loops/lib/source.js` | a shape or a picture as a field (`sourceParams`, `sourceField`), for `dot-warp` and `math-relief` |
| `src/loops/taxonomy.js` | `GENERATIVE_TREE`, `MISC_TREE`, `PICKER_TREE`, `LEGACY_GROUP_LABELS` |
| `src/loops/about.js` | a one-line basis for each loop, shown behind the info button |
| `src/loops/shape/presets.js` | `SHAPE_LOOPS` (26), `SHAPE_PRESETS` |
| `src/loops/shape/cubePattern.js` | the Cube pattern: its clocks, Loop, and the 13 controls; draws with `drawCubeLattice` in `cubeLattice.js` |
| `src/loops/field/presets.js` | the 10 field loops |
| `src/loops/shader/presets.js` | the eight Shader loops and their presets |
| `src/loops/shader/shaderPass.js` | what the eight share: the Transform, the ramp, the colours, the noise, the grain and Mouse |
| `src/loops/penrose/presets.js` | 116 simulations: 15 in `protos/`, 101 in `round2/`, five for each of the 20 territories of [[../18-research/2026-04-24-territories\|the research notes]] and Node graph |
| `src/loops/penrose/round2/presets-rest.js` | the last 61 as loops and presets; each file says its own category and the knobs that act without a restart |
| `src/loops/penrose/crisp.js` | colours a simulation's small grid once for every pixel of the layer, on the graphics card; a formula piece is worked out whole there |
| `src/loops/penrose/round2/trail.js` | the fading picture of a simulation that draws points or strokes each step (Standard map, Vortex particles): it fades to clear, never to a dark veil |
| `src/loops/penrose/host.js` | turns a simulation into a loop: its clock, its steps, the pointer, and the shared settings (Shape, Motion, Speed, Mouse, Color) |
| `src/loops/penrose/host.check.mjs` | the check: every simulation has Motion and Speed and they act on a stepped clock, the seven retired presets are in no list and still resolve, M and Shift+M are held once |
| `src/loops/penrose/sims.check.mjs` | the check: a simulation draws, keeps moving, answers the pointer and a press, and runs in a mask |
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
