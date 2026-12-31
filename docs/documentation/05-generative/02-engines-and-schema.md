---
title: Engines and schema
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: How a 2D loop draws and how a 3D engine is built, driven and torn down, how a layer's duration maps to the one transport loop, and the schema grammar every loop declares its controls in.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - engines
  - schema-params
  - 04-engines-and-schema
  - 03-generative/04-engines-and-schema
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[03-scoped-randomise|Scoped randomise]]"
  - "[[../07-parameters-and-binding/01-schema-and-controls|Schema and controls]]"
  - "[[../08-motion/INDEX|Motion]]"
  - "[[INDEX|Generative]]"
  - "[[11-finish|Finish]]"
sources:
  - src/loops/gl/host.js
  - src/loops/gl/phase.js
  - src/loops/gl/catalog.js
  - src/loops/gl/primitiveShapes.js
  - src/loops/field/camera.js
  - src/editor/params/schema.js
  - src/editor/lib/viewport.js
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/labs/Parts.jsx
  - src/editor/params/rolls.check.mjs
covers:
  - 2D draw versus engine loops
  - the engine host contract and teardown
  - per-layer duration
  - the param schema grammar and the three rail tabs
  - the camera params and pose slots
---

# Engines and schema

Two kinds of loop exist. A 2D loop is a function that paints a canvas. An engine loop is a 3D or shader scene that a host builds, steps and destroys. Both declare their controls as a schema, and one rail draws them.

## 2D loops and engine loops

| | 2D loop | Engine loop |
|---|---|---|
| Count | 136 | 12 |
| How it paints | `draw(ctx, u, w, h, params)`, run after every render | an engine object on its own canvas, driven by the host |
| Time | `u` from 0 to 1, from the transport | `u` or `dt` depending on its drive mode |
| Camera | folded `vp*` params, or the field camera | its own, with Orbit |
| Loaded | with the registry | lazily, the first time one mounts |

The registry holds only data for engines: groups, definitions, presets and schemas. The heavy host module is the only one that loads the 3D engines, so they stay out of the first load.

## The engine host

The host adapts each engine to one contract. The layer renderer calls it for each engine layer.

| Call | What it does |
|---|---|
| `createEngine(def, canvas)` | builds the engine for `def.engine` (`drift`, `iridescent`, `softforms`, `softforms3d`, `scene`, `forms`, `environment`, `ribbon`, `mesh`, `physarum`), registers it under the layer id, starts its orbit controls disabled |
| `applyParams(def, engine, params)` | pushes the layer's flat params into the engine, and nudges flat shaders from the stage pointer |
| `driveEngine(def, engine, { u, dt })` | produces one frame, by the drive mode below |
| `destroyEngine(engine)` | disposes the engine, then calls `forceContextLoss` on its renderer; a throw is logged and ignored so deleting a layer cannot blank the screen |
| `setCameraDrag(def, engine, on)` | turns the engine's orbit controls on while the Orbit tool is armed |
| `hostAction(layerId, 'resetCamera')` | the one action panels send to a live engine |

Lifecycle: the engine is built when the layer mounts and rebuilt when its `loopId` changes (a family swap gets a fresh canvas, because a lost WebGL context cannot be reused). Params are re-applied and one frame is driven on every render. The browser caps live WebGL contexts at about 16, which is why teardown releases the context at once.

| Drive mode | Meaning | Loops |
|---|---|---|
| `phase` | `renderAtPhase(u)`, deterministic | the 3 Drift loops |
| `seek` | `seek(u)` then one frame | `scene3d`, `forms3d`, `environment`, `ribbon` |
| `dt` | free running by `dt`, 0 while paused so a param edit still repaints | `iridescent`, `softforms`, `softforms3d`, `meshgradient`, `physarum` |

### Physarum

262,144 agents (512 by 512) that lay a trail and follow it, from kol-lofi-ani, on raw WebGL2 with no three.js. It is listed under Penrose, Reaction & Life, and takes that family's mask knobs. It has five presets, one for each way it moves: network, weave, streams, cells and haze; a letter is picked in the Shape section, not by a preset.

| Part | How it works |
|---|---|
| A step | each agent reads the trail at three points ahead, turns to the strongest and moves; it deposits; the trail blurs and fades |
| Steps | 60 a second of the clock (`stepper`), all of them in a render, at most 4 a draw live |
| Start | seeded by Seed; a stop, a rewind or a render starts the growth again, and so does a change of Shape, Glyph, SVG code, Font, Weight, Italic, Seed, Resolution or the frame's ratio. Every other knob acts live |
| Shape | None is an endless field: what leaves one side comes in at the other. A glyph, a pasted SVG or any shape of the one library ([[01-loops-and-families\|Loops and families]], Shapes) is a wall |
| Resolution | the trail's long side in pixels, whatever the layer's size; Sensor reach and Step size are in these pixels |
| Colours | the ground, the accent where the trail is thin, the foreground where it is strong; Show edge draws the mask's outline in the accent |
| Finish | Diffusion (how far the trail blurs each step: its smoothing) and Gain (how strong the trail reads: its gradient's strength) sit in the Finish section with Resolution, under the names and values they had in Trail. Gradient midpoint is where on the ramp the accent sits, 0.5 at the start. Glow is how much of the accent a thin trail takes: 1 at the start, 0 leaves only the strong threads ([[11-finish\|Finish]]) |
| Pointer | near, the agents turn to it; a press scatters them. Mouse turns both off |

### 3D scene: the shapes

The Primitive dropdown is the one list of 3D shapes (`src/loops/gl/primitiveShapes.js`). It has two groups, with a divider between them.

| Group | Entries | Stored on the layer as |
|---|---|---|
| Built shapes | Cube, Sphere, Torus, Torus knot, Torus link, Dehn twist, Cone, Cylinder, Icosahedron, Octahedron, Dodecahedron, Model | `primitive`: the shape's id |
| The bucket's models | every `glb`, `gltf`, `obj` and `stl` file under `kol-3d/` in the Media bucket (`r2`), by file name | `primitive`: `mesh:<the file's address>` |

- Model is the file in `meshSrc` (the Stanford bunny by default), so a saved file opens as it did.
- The bucket is read once, when a rail first draws the dropdown. The list needs no sign-in. If it cannot be read, the second group is left out and nothing is logged.
- A bucket model carries its own address, so a file that uses one opens without the list.

| Shape | Settings | How it is built |
|---|---|---|
| Torus knot | P winds, Q winds, Rope width, Stripes (0 is none) | three.js's knot, 320 steps along; the stripes run along the rope |
| Torus link | P winds, Q winds, Ribbon width, Tube, Roll | `gcd(p, q)` closed ribbons on one torus, each a flat ellipse in section with a smooth normal; the ribbons go from Color to Second color |
| Dehn twist | Twist, Collar, Tube, Stripes, Twist swings | a smooth torus, 192 by 96 steps; the stripes are sheared round the tube by Twist turns over the ring |

- Stripes are painted by the material from a `stripe` attribute on the geometry, so the surface keeps smooth normals and the scene's one material. The Normal material and Wireframe show none, and their rows hide.
- Roll and Twist swings count whole steps a loop, so the loop closes. Twist starts full, swings to the other hand and back.
- The Dehn twist's stripes always meet at the cut. A stripe pattern only closes when Twist times the stripe pairs is a whole number, so the stripes carry the nearest whole number: over the ring they follow Twist, and in a short collar at the cut (7 percent of the ring either side) they bend by the rest, at most half a pair. Half way between two whole numbers the collar fades from one to the next. No wedge is drawn.
- The flat pieces these came from (`r2-topo-01-torusknot`, `r2-topo-04-toruslink`, `r2-topo-05-dehntwist`) had their own camera, spin and pointer settings. Here those are the scene's: Orbit, Motion and the camera.

| Preset | Id |
|---|---|
| Knot rope | `scene-rope` |
| Torus link | `scene-link` |
| Dehn twist | `scene-dehn` |

### Effects on an engine layer

A chain of canvas effects can sit on an engine layer: the engine's canvas is copied each frame into the chain's source, and the engine canvas stays on top at zero opacity so Orbit still lands on it. The effect tiers are in [[../06-effects/INDEX|Effects]].

## Per-layer duration

The transport has one loop length. An engine layer may carry a `duration` param (default 8 s, Ribbon 12 s). The layer then runs a whole number of its own cycles per transport loop: `layerCycles(duration, loopSeconds)` is `max(1, round(loopSeconds / duration))`, and `layerPhase(u, cycles)` is `(u * cycles) mod 1`. A duration longer than the loop clamps to one cycle, so the loop point always closes. Both functions are free of the 3D engines, so the rail can use them. Only the `seek` engines apply it in `driveEngine`.

## The schema grammar

Each loop lists `params`; the rail draws them and `loopDefaults` reads their defaults. One entry:

| Key | Meaning |
|---|---|
| `key`, `label`, `type`, `default` | the property on the layer, its name, its control, its start value |
| `type` | `range`, `color`, `select`, `segmented`, `toggle`, `text` |
| `min`, `max`, `step` | range bounds and snap |
| `options` | `{ value, label }` list for `select` and `segmented` |
| `liveOptions` | for a `select` whose list arrives later: a store (`subscribe`, `get`) the rail reads in place of `options`; a `{ divider: true }` entry separates groups |
| `picker` | `'shape'` on a `select`: the rail draws the shape picker, with pictures, in place of a dropdown; `liveOptions` is then the Library and bucket store, read when the picker opens, and `svgKey` names the param that holds pasted markup |
| `when(layer)` | shows the param only while true, such as a star-only setting |
| `tab` | `generate`, `style` or `anim`; absent means `style` |
| `section` | group header inside a tab; neighbours with one section share a header. Shape, Motion, Interaction, Color and Finish are also sections of the desk's one list, and a setting that names one lands there |
| `rail` | the section of the desk's one list a setting lands in, where `section` does not say it (every loop's Shape settings) |
| `collapsed` | true on any param of a section draws that section closed |
| `rMin`, `rMax` | the span Randomize rolls a range inside |
| `noRandom` | structural params that a roll must not touch |
| `animatable` | whether a bind can drive it; true for range and color by default |
| `role` | for a color: `bg` or another role, used by the theme and the background toggle |

Three rules shape what a person sees:

- On the Labs desk a loop's rail is one list of sections (Preset, Shape, the piece's own, Motion, Interaction, Color, Finish, Effects: `RAIL_SECTIONS`, [[07-labs|Labs]]); a phone, the Editor and Morph keep the three tabs.
- The three tabs of a loop's rail are Generate, Style and Animation. A loop with fewer than 3 Generate params gets its form params moved there: what makes the picture (form, field, geometry, count) goes to Generate, what colours it stays in Style.
- There is no limit on how many settings a loop shows: a setting is there when it acts on the picture. The cap of 12 rows to a tab is gone (plan 120, 2026-12-31).
- A param that is a binding object (a source, an expression or a track of keys) is never overwritten by a roll; see [[03-scoped-randomise|Scoped randomise]].

## Camera

| Camera | Params | Applies to |
|---|---|---|
| Viewport camera | `vpSpin` (-8 to 8), `vpZoom` (1 to 2.5), `vpPulse`, `vpWobble`, `vpRate` | shape, `pattern-rules`, field, Penrose, distress, paratype, modulator |
| Field camera | `camZoom` (0.25 to 3), `camFlow` (-8 to 8), `camAngle` (0 to 360) | the field loops; Zoom and Angle sit in Generate, and Angle is dropped on the radial ones (rings, moire, halftone) |
| 3D camera | `cameraKeys` yaw, pitch, distance (Soft forms 3D uses `camTheta`, `camPhi`, `camDist`) | the 3D engines, with the toggle Orbit |

The Orbit tool (key C, named Grab in Settings) drags the camera and the wheel zooms. A loop with a drag rig carries its own `orbit` toggle; Settings, Grab stays the master. On the Animation tab, a 2D loop shows Drag (C) under Interaction and a 3D loop shows Orbit (C) and its 3D zoom under 3D.

Camera poses are three numbered slots under the camera params (`_camSlots` on the layer). A press recalls a saved slot or saves an empty one, Shift press overwrites, Reset returns the camera params to their defaults and asks a live engine to reset its rig.

## A gradient on a colour

Every colour of a piece is solid or one of the Editor's gradients (Linear, Radial, Angular, Diamond, Mesh, Freeform). The paint is kept beside the colour, under `<key>Paint`, so Solid brings the old colour back. A theme, a palette, a preset or Reset makes the colour solid; the dice leave it alone.

| Piece | How it is drawn |
|---|---|
| a simulation | the piece draws in five marker colours, and `unkey` (`penrose/crisp.js`) turns each pixel's share of a marker into that colour's gradient, at its place in the frame. The shared painter and Physarum read the gradient at the pixel themselves |
| a flat piece | drawn once with its painted colours black, and once more for each with that one white, with the clock held; what lies between the two is where the colour stands, and its gradient goes there (`drawPaintedLoop`, `lib/paintedLoop.js`, at the one frame call `drawLoopFrame`). `paintKeys` on the def names its colours, five at most; `paintTrail` marks a piece whose colours stay in a trail of its own; `paintParams` gives the settings its colour rows act under (Line Swell's palette) |
| a small grid enlarged (µNCA, DyNCA, Seashell, Reaction-diffusion) | `paintedGrid` (`penrose/crisp.js`) colours cell by cell, then mixes |
| 3D scene, Forms, Environment, Ribbon | laid on the object, across the front of its own box, so it turns with it (`gl/paint3d.js`). Ribbon's backdrop lies over the frame |

Drift, Mesh gradient, Iridescent, both Soft Forms, two abstract pieces and one optic piece have no colour rows, so no gradient. A generator inside a Fill keeps solid colours. A shape's own older Fill setting is off while one of its colours holds a gradient. A Crossfade morph keeps each step's gradients; a shape morph draws the shape between in each step's own gradients and fades from one to the other. Droste and Apollonius diagram make their own hues: their gradient is the Finish section's ([[11-finish|Finish]]).

## History

- 2026-12-31: a GL loop takes a Shape: the engine layer copies its frame out and cuts the copy. Physarum's twelve presets are five (plan 120 1.2, 1.4).
- 2026-12-30: the 3D scene's shapes in one list, Torus link and Dehn twist as real surfaces, the bucket's models as a second group (plan 120 1.3).
- 2026-12-30: Physarum (plan 119 2.2).
- 2026-11-29: rewritten from `04-engines-and-schema`; the panel it described is replaced by the Labs rail.

## Build notes

### Code map

| File | Holds |
|---|---|
| `src/loops/gl/host.js` | the engine host: create, apply, drive, destroy, `hostAction`, `setCameraDrag` |
| `src/loops/gl/phase.js` | `layerCycles`, `layerPhase` |
| `src/loops/gl/primitiveShapes.js` | the 3D shapes: the list and its store, the bucket's models, the Torus link and Dehn twist maths |
| `src/loops/gl/primitiveShapes.check.mjs` | the one list, the three presets, and that the Dehn twist's stripes meet at every twist |
| `src/loops/gl/catalog.js` | the 8 GL families, 12 definitions, their presets and schemas |
| `src/loops/gl/` (`*Engine.js`) | the engines: Drift, Iridescent, SoftForms, SoftForms3D, Primitive, Forms, Environment, Ribbon, Gradient, and Physarum (its shaders in the same file) |
| `src/loops/field/camera.js` | the field camera schema and `makeCam` |
| `src/editor/lib/viewport.js` | `VP_PARAMS`, `TIME_PARAMS`, `drawLoopFrame` |
| `src/editor/params/schema.js` | `visibleParams`, `paramTab`, `paramSection`, `isAnimatable`; `RAIL_SECTIONS`, `railSection`, `railGroups` for the desk's one list |
| `src/editor/compose/LayerRenderer.jsx` | `EngineLoopLayer` and the 2D loop layer |
| `src/editor/labs/Parts.jsx` | `CameraPoseSlots` and the per-loop extras on the Labs rail |
| `src/editor/params/rolls.check.mjs` | the 12-row rule over every preset |


The 12-row check is `src/editor/params/rolls.check.mjs`. The engine host is lazily loaded with `import('../loops/gl/host.js')` and is the only file that imports three.js. The engine catalog is `src/loops/gl/catalog.js`; the phase maths is in `src/loops/gl/phase.js`. The renderer is `src/editor/compose/LayerRenderer.jsx` (`EngineLoopLayer`). The camera pose slots are in `src/editor/labs/Parts.jsx`.
