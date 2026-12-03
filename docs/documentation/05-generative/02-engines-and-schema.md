---
title: Engines and schema
type: reference
status: active
updated: 2026-12-03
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
sources:
  - src/loops/gl/host.js
  - src/loops/gl/phase.js
  - src/loops/gl/catalog.js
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
| Count | 136 | 11 |
| How it paints | `draw(ctx, u, w, h, params)`, run after every render | an engine object on its own canvas, driven by the host |
| Time | `u` from 0 to 1, from the transport | `u` or `dt` depending on its drive mode |
| Camera | folded `vp*` params, or the field camera | its own, with Orbit |
| Loaded | with the registry | lazily, the first time one mounts |

The registry holds only data for engines: groups, definitions, presets and schemas. The heavy host module is the only one that loads the 3D engines, so they stay out of the first load.

## The engine host

The host adapts each engine to one contract. The layer renderer calls it for each engine layer.

| Call | What it does |
|---|---|
| `createEngine(def, canvas)` | builds the engine for `def.engine` (`drift`, `iridescent`, `softforms`, `softforms3d`, `scene`, `forms`, `environment`, `ribbon`, `mesh`), registers it under the layer id, starts its orbit controls disabled |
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
| `dt` | free running by `dt`, 0 while paused so a param edit still repaints | `iridescent`, `softforms`, `softforms3d`, `meshgradient` |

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
| `when(layer)` | shows the param only while true, such as a star-only setting |
| `tab` | `generate`, `style` or `anim`; absent means `style` |
| `section` | group header inside a tab; neighbours with one section share a header |
| `collapsed` | true on any param of a section draws that section closed |
| `rMin`, `rMax` | the span Randomize rolls a range inside |
| `noRandom` | structural params that a roll must not touch |
| `animatable` | whether a bind can drive it; true for range and color by default |
| `role` | for a color: `bg` or another role, used by the theme and the background toggle |

Three rules shape what a person sees:

- The three tabs of a loop's rail are Generate, Style and Animation. A loop with fewer than 3 Generate params gets its form params moved there: what makes the picture (form, field, geometry, count) goes to Generate, what colours it stays in Style.
- No tab shows more than 12 rows, a closed section counting as one. A check walks every preset to hold this.
- A param that is a binding object (a source, an expression or a track of keys) is never overwritten by a roll; see [[03-scoped-randomise|Scoped randomise]].

## Camera

| Camera | Params | Applies to |
|---|---|---|
| Viewport camera | `vpSpin` (-8 to 8), `vpZoom` (1 to 2.5), `vpPulse`, `vpWobble`, `vpRate` | shape, `pattern-rules`, field, Penrose, distress, paratype, modulator |
| Field camera | `camZoom` (0.25 to 3), `camFlow` (-8 to 8), `camAngle` (0 to 360) | the field loops; Zoom and Angle sit in Generate, and Angle is dropped on the radial ones (rings, moire, halftone) |
| 3D camera | `cameraKeys` yaw, pitch, distance (Soft forms 3D uses `camTheta`, `camPhi`, `camDist`) | the 3D engines, with the toggle Orbit |

The Orbit tool (key C, named Grab in Settings) drags the camera and the wheel zooms. A loop with a drag rig carries its own `orbit` toggle; Settings, Grab stays the master. On the Animation tab, a 2D loop shows Drag (C) under Interaction and a 3D loop shows Orbit (C) and its 3D zoom under 3D.

Camera poses are three numbered slots under the camera params (`_camSlots` on the layer). A press recalls a saved slot or saves an empty one, Shift press overwrites, Reset returns the camera params to their defaults and asks a live engine to reset its rig.

## History

- 2026-11-29: rewritten from `04-engines-and-schema`; the panel it described is replaced by the Labs rail.

## Build notes

### Code map

| File | Holds |
|---|---|
| `src/loops/gl/host.js` | the engine host: create, apply, drive, destroy, `hostAction`, `setCameraDrag` |
| `src/loops/gl/phase.js` | `layerCycles`, `layerPhase` |
| `src/loops/gl/catalog.js` | the 8 GL families, 11 definitions, their presets and schemas |
| `src/loops/gl/` (`*Engine.js`) | the engines: Drift, Iridescent, SoftForms, SoftForms3D, Primitive, Forms, Environment, Ribbon, Gradient |
| `src/loops/field/camera.js` | the field camera schema and `makeCam` |
| `src/editor/lib/viewport.js` | `VP_PARAMS`, `TIME_PARAMS`, `drawLoopFrame` |
| `src/editor/params/schema.js` | `visibleParams`, `paramTab`, `paramSection`, `isAnimatable` |
| `src/editor/compose/LayerRenderer.jsx` | `EngineLoopLayer` and the 2D loop layer |
| `src/editor/labs/Parts.jsx` | `CameraPoseSlots` and the per-loop extras on the Labs rail |
| `src/editor/params/rolls.check.mjs` | the 12-row rule over every preset |


The 12-row check is `src/editor/params/rolls.check.mjs`. The engine host is lazily loaded with `import('../loops/gl/host.js')` and is the only file that imports three.js. The engine catalog is `src/loops/gl/catalog.js`; the phase maths is in `src/loops/gl/phase.js`. The renderer is `src/editor/compose/LayerRenderer.jsx` (`EngineLoopLayer`). The camera pose slots are in `src/editor/labs/Parts.jsx`.
