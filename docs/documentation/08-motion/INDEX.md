---
title: Motion
type: index
status: active
updated: 2026-12-03
description: "How things move: the camera and the Orbit tool, the transport and the timeline dock, keyframes and per-layer duration."
tags:
  - project/kol-fxr
  - domain/animation
  - editor/transport
aliases:
  - motion
  - 06-camera-motion
  - camera-motion
verified: 2026-11-29
sources:
  - src/editor/params/transport.js
  - node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx
  - src/editor/lib/viewport.js
  - src/editor/state/tools.jsx
related:
  - "[[01-camera-and-orbit|Camera and orbit]]"
  - "[[02-transport-and-timeline|Transport and timeline]]"
  - "[[03-keyframes-and-duration|Keyframes and duration]]"
  - "[[../07-parameters-and-binding/INDEX|Parameters and binding]]"
  - "[[../10-export/INDEX|Export]]"
  - "[[../14-type/07-animate-and-code|Type's Animate]]"
  - "[[../01-frame/03-dock-and-timeline|dock, transport and timeline]]"
  - "[[../01-frame/02-rails|rails]]"
---

# Motion

Everything that moves in the Editor, Labs and Morph runs on one clock, the transport. A loop is a number from 0 to 1 that wraps; every generator, every keyframe track and every video layer reads it. This section covers the clock and its controls, the timeline dock that shows it, the camera that moves a loop's view, and the keys you set on a parameter.

The Type screen keeps its own clock in Animate. It uses the same two parts (the transport bar and the timeline dock) on its own state; see [[../14-type/07-animate-and-code|Type's Animate]]. The transport bar and the dock are parts of the frame: [[../01-frame/03-dock-and-timeline|dock, transport and timeline]] says which screen mounts them, and [[../01-frame/02-rails|rails]] the rails they sit in.

## The docs

| Doc | What it holds |
|---|---|
| [[01-camera-and-orbit\|Camera and orbit]] | The viewport camera on 2D loops (Spin, Zoom, Pulse, Wobble, Rate), the time shape, the Orbit tool in 2D and 3D, camera poses |
| [[02-transport-and-timeline\|Transport and timeline]] | Every transport control and its key, the loop length, where the transport and the dock are mounted, what the dock shows, what an export does with the clock |
| [[03-keyframes-and-duration\|Keyframes and duration]] | A track and its keys, adding, moving and deleting a key, the easings, per-layer duration |

## Build notes

### Where things are

| Folder or file | What it holds |
|---|---|
| `src/editor/params/` | The clock (`transport.js`), bindings (`resolve.js`), easings (`easing.js`) |
| `node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx` | The transport bar |
| `node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx` | The timeline dock |
| `src/editor/lib/viewport.js` | The viewport camera and the time shape |
| `src/loops/gl/` | The 3D engines' host, and the per-layer cycle maths |
| `src/editor/pages/` | `Editor.jsx`, `Morph.jsx` and `Labs.jsx`, which mount the transport and the dock |
