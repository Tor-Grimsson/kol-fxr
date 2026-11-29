---
title: Camera and orbit
type: reference
status: active
updated: 2026-11-29
description: "The viewport camera that moves any 2D loop, the time shape, and the Orbit tool that turns a layer's camera by hand in 2D and 3D."
tags:
  - project/kol-fxr
  - domain/animation
  - editor/transport
aliases:
  - camera-and-orbit
  - camera-motion
  - viewport
  - orbit
  - 06-camera-motion
  - documentation/06-camera-motion/INDEX
verified: 2026-11-29
sources:
  - src/editor/lib/viewport.js
  - src/loops/contract.js
  - src/loops/registry.js
  - src/editor/state/tools.jsx
  - src/editor/state/keymap.js
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/compose/CanvasArea.jsx
  - src/editor/shell/tools/ToolDockEditor.jsx
  - src/editor/labs/Generative.jsx
  - src/editor/labs/Parts.jsx
  - src/editor/labs/Stage.jsx
  - src/loops/gl/host.js
covers:
  - the vp parameters and the time shape
  - the Orbit tool, its key, its icon, where it is on
  - the camera keys of a loop and what a drag writes
  - the per-layer Orbit switch and Settings' Grab
  - camera poses
related:
  - "[[INDEX|Motion]]"
  - "[[02-transport-and-timeline|Transport and timeline]]"
  - "[[03-keyframes-and-duration|Keyframes and duration]]"
  - "[[../05-generative/02-engines-and-schema|Engines and schema]]"
---

# Camera and orbit

Two things move a loop's view. The viewport camera is a set of parameters that spin, zoom, pulse and wobble the whole frame of a 2D loop, over time. The Orbit tool is your hand: with it armed, a drag on a layer turns that layer's own camera, and the wheel zooms it. Both are seamless: every motion is back where it started when the loop wraps.

| Part | Where it is | Key |
|---|---|---|
| Viewport camera | Animation tab of a loop layer, sections Frame and Form | none |
| Time shape | Animation tab, section Form | none |
| Orbit tool | The tool dock, in the fold that holds Hand and Zoom (icon `shape-torus`) | C |
| Orbit switch | A loop's rail, row Orbit (3D loops) or Drag (2D loops) | C (Labs) |
| Camera poses | A loop's rail, three numbered slots and Reset | none |

## Viewport camera

A 2D loop paints its whole frame in one go, so there is nothing inside it to animate. The host therefore wraps the loop's draw in a camera: a rotation, a scale, a translate to the centre. Every 2D frame is drawn through one function, `drawLoopFrame` in `src/editor/lib/viewport.js`, live and in export, so the camera is the same in both.

| Parameter | Label | Range | Step | Default | Section |
|---|---|---|---|---|---|
| `vpSpin` | Spin | -8 to 8 (rolls 0 to 4) | 1 | 0 | Frame |
| `vpZoom` | Zoom | 1 to 2.5 | 0.05 | 1 | Frame |
| `vpPulse` | Pulse | 0 to 1 | 0.05 | 0 | Form |
| `vpWobble` | Wobble | 0 to 30 degrees | 1 | 0 | Form |
| `vpRate` | Rate | 1 to 8 (rolls 1 to 4) | 1 | 1 | Form |

Spin is whole turns per loop, so the frame ends where it began. Pulse breathes the zoom with a sine; Wobble swings the rotation with a sine; Rate is how many whole cycles the pulse and the wobble make per loop. With the defaults the camera does nothing and the loop draws as it always did.

Rotating would show the canvas corners behind the loop's background. The camera adds just enough zoom to keep them covered: for a worst-case angle it zooms to at least `cos(angle) + sin(angle)` times 1.02, where the angle is 45 degrees for any spin and the wobble angle otherwise.

### Which loops carry it

| Loops | How they get the camera | Where in code |
|---|---|---|
| Shape loops and the pattern loop | The five parameters are appended to the loop's schema | `src/loops/contract.js` |
| Groups field, penrose, distress, paratype, modulator (2D, not engines) | The same five, appended | `src/loops/registry.js` (`CAMERA_GROUPS`) |
| 3D engines | Keep their own camera (see the Orbit tool) | `src/loops/gl/` |

Field loops keep their own Camera section too: Zoom (0.25 to 3), Flow (-8 to 8) and Angle (0 to 360), keys `camZoom`, `camFlow`, `camAngle`.

### The time shape

Three more parameters bend the loop's clock before the draw. They are on every loop whose clock is the loop number (2D draws and the 3D engines), except the penrose simulations and still loops, because a bent clock on a simulation is not a loop.

| Parameter | Label | Range | Default |
|---|---|---|---|
| `vpTime` | Time | Linear, Ease, Ping-pong, Steps, Bounce, Drift | Linear |
| `vpSpeed` | Speed | 1 to 8 whole loops per cycle | 1 |
| `vpPhase` | Phase | 0 to 1, a rotation of the loop | 0 |

## The Orbit tool

Orbit is a mode of the viewport, not a setting of one layer. While it is armed the stage does not select, move or create (`CanvasArea` returns early for Orbit, Zoom and Hand), so a drag cannot be taken for a move.

| Fact | Value |
|---|---|
| Name and icon | Orbit, `shape-torus` |
| Key | C, in the Editor and in Labs |
| Where in the dock | The fold with Hand and Zoom |
| When it is available | Only while the file has a loop with a camera rig; otherwise the row is dimmed and says "Orbit turns a 3D layer; there is none here" |
| In Labs | C flips Settings, row Grab (C); the stage's tool follows it |

In the Editor, C sets the tool when a rig exists (`canOrbit` in `src/editor/state/tools.jsx`). In Labs the tool is a mirror of the Grab setting: Grab on means Orbit.

### What a drag writes

Each loop names its camera keys. With Orbit armed, the layer's own canvas takes the pointer (`useCameraKeysDrag` in `src/editor/compose/LayerRenderer.jsx`):

| Gesture | Writes | Notes |
|---|---|---|
| Drag sideways | The loop's yaw (or its angle) | A full 360 degree or 2 pi range wraps; any other range clamps |
| Drag up or down | The loop's pitch | Only loops that have a pitch (3D) |
| Wheel | The loop's distance or zoom | One undo step after 400 ms idle; does nothing on a loop with no zoom key |

A whole drag is one undo step. A loop with only a yaw never gets a pitch written.

### Which keys a loop has

| Kind of loop | Keys | What you can do |
|---|---|---|
| 3D loops that name `cameraKeys` (the math surface and curves, four math attractors and topologies, Soft forms 3D) | yaw, pitch, dist | Drag turns, wheel zooms |
| Field and pattern loops (2D) | `camAngle` is yaw, `camZoom` is dist | Drag turns, wheel zooms |
| Shape loops | `vpZoom` is dist only | Wheel zooms; there is no angle to turn (`vpSpin` is a rate) |
| Engines with their own orbit controls | The engine's controls | Drag and wheel go to the engine, not to parameters |

The mapping is `resolveCameraKeys` in `src/loops/registry.js`. The hint on the rail says which of the three a loop has: "Press C, then drag to orbit the camera and scroll to zoom", "Press C, then drag to rotate and scroll to zoom", or "Press C, then scroll to zoom".

### The Orbit and Drag switch

Every loop with a rig has a hidden `orbit` parameter that defaults on. The rail shows it as a row: Orbit (C) on a 3D loop, Drag (C) on a 2D one. Turning it on also turns Settings, Grab on. Turning it off lets one loop opt out while the tool stays armed for the others. A GL filter that has orbit controls (Rutt-Etra, for one) has its own row, Camera drag, on its effect card.

### Camera poses

A loop whose camera has parameters shows three numbered buttons and Reset. An empty slot saves the current camera values. A filled slot recalls them. Shift and click overwrites a filled slot. Reset puts every camera parameter back to its default and, on an engine loop, asks the live engine to reset its own controls through `hostAction(layerId, 'resetCamera')`. Poses are stored on the layer as `_camSlots`. The code is `CameraPoseSlots` in `src/editor/labs/Parts.jsx`.

## Code map

| File | What it holds |
|---|---|
| `src/editor/lib/viewport.js` | `VP_PARAMS`, `TIME_PARAMS`, `applyViewport`, `warpTime`, `drawLoopFrame` |
| `src/loops/contract.js` | Appends the camera to shape and pattern loops |
| `src/loops/registry.js` | Appends the camera and the time shape to the other groups, `resolveCameraKeys`, the `orbit` switch |
| `src/editor/state/tools.jsx` | The tool list, Orbit's icon and key, `canOrbit` |
| `src/editor/state/keymap.js` | The key C (`tool-orbit`) |
| `src/editor/compose/LayerRenderer.jsx` | `useCameraKeysDrag`, the drag and wheel rig |
| `src/editor/shell/tools/ToolDockEditor.jsx` | Orbit's row in the dock, dimmed without a rig |
| `src/editor/labs/Stage.jsx` | Labs: the tool follows Settings, Grab |
| `src/editor/labs/Generative.jsx` | The camera hint, the Orbit and Drag rows |
| `src/editor/labs/Parts.jsx` | `CameraPoseSlots` |
| `src/loops/gl/host.js` | `hostAction`, `setCameraDrag`, the engines' host |
