---
title: Keyframes and duration
type: reference
status: active
updated: 2026-12-03
description: "A track and its keys: how one is made, moved and deleted on the timeline, how a value is read between keys, and the duration a 3D layer runs at."
tags:
  - project/kol-fxr
  - domain/animation
  - editor/transport
aliases:
  - keyframes-and-duration
  - keyframes
  - layer-duration
verified: 2026-11-29
sources:
  - src/editor/params/resolve.js
  - src/editor/params/easing.js
  - src/editor/pages/Editor.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx
  - src/editor/labs/Params.jsx
  - src/editor/morphScreen/stage.js
  - src/loops/gl/phase.js
  - src/loops/gl/host.js
  - src/loops/gl/catalog.js
covers:
  - the shape of a track and a key
  - adding, moving and deleting a key on the dock
  - how a value between two keys is read
  - the Duration parameter and how it becomes whole cycles
related:
  - "[[INDEX|Motion]]"
  - "[[02-transport-and-timeline|Transport and timeline]]"
  - "[[01-camera-and-orbit|Camera and orbit]]"
  - "[[../07-parameters-and-binding/02-binding-and-sources|Binding and sources]]"
  - "[[../07-parameters-and-binding/03-response-and-expression|Response and expression]]"
---

# Keyframes and duration

A keyframe track makes one parameter of one layer change over the loop. Duration is a different thing: it sets how fast a 3D layer's own animation runs against the loop, in whole cycles.

## A track and its keys

A track is a parameter that holds a list of keys instead of one value. It lives on the layer, beside the parameter's own value. Each key has a place in the loop (0 to 1, shown on the dock in seconds as that times the loop length), a value, and the curve of the segment that leaves it.

Before the first key the value is the first key's; after the last it is the last key's. Numbers blend. Hex colours of the form `#rrggbb` blend channel by channel. Anything else (a palette name, a choice from a list) holds the earlier key's value until the next key.

| Easing | Curve |
|---|---|
| `linear` | Straight |
| `ease` | Slow in, slow out (CSS ease) |
| `in` | Slow start |
| `out` | Slow end |
| `in-out` | Slow start and end |
| `hold` | The value stays until the next key, then jumps |

A key can also carry a four-number curve in place of a name. The dock writes every key it makes as `linear` and has no easing control; a key's easing is what the file holds.

## How a track begins

| From | What is written |
|---|---|
| A parameter's bind dot, Keyframes | A track of two keys, at 0 and at 1, both holding the parameter's present value |
| The dock's Add a key at the head, on a layer with no track | A track on Rotation, one key at the head, holding the layer's rotation |
| Add motion on a layer's menu | Selects the layer and pins the timeline, so Add a key can start one |
| Morph | Its own track, one key for each step (see [[../05-generative/INDEX\|Generative]]) |

A parameter shows its dot only when dots are on (M, or Settings), or when it is already bound.

## On the dock

The Editor feeds the dock one row per layer, and under it one row for each further track.

| Gesture | Result |
|---|---|
| Add a key at the head | A key at the playhead on the selected layer's first track, valued where the track already is there |
| Press on a lane of a layer that has keys | A key at that time, valued where the track already is |
| Drag a key | Moves it in time; the file is written when you let go |
| Alt and press on a key | Deletes it. The last key of a track cannot be deleted, because a track with no keys is a broken binding |
| Press or drag on the ruler | Moves the playhead |

The dock draws a key as a small diamond; a selected layer's clip is lit. A lane press on a layer that has no track does nothing. A locked layer cannot take a first track.

Type's Animate keeps its keys in its own shape, a track per parameter with keys in seconds ([[../14-type/07-animate-and-code|Type's Animate]]).

## Duration

Some 3D engines have a Duration parameter: how long, in seconds, their own animation takes to go round once. The loop has one length for everything, and the loop must close, so a layer has to run a whole number of its own cycles in one loop.

| Loop | Parameter | Range | Default |
|---|---|---|---|
| 3D scene | Duration (s) | 2 to 30, step 0.5 | 8 |
| Ribbon | Duration (s) | 4 to 30, step 0.5 | 12 |

The cycles are the loop length divided by the duration, rounded, and never less than 1:

| Loop length | Duration | Cycles per loop |
|---|---|---|
| 4 s | 8 s | 1 (a layer cannot run slower than the loop) |
| 4 s | 1 s | 4 |
| 16 s | 8 s | 2 |
| 12 s | 5 s | 2 (2.4 rounds down) |

The layer's phase is then the loop position times the cycles, wrapped to 0 to 1, so the pose at the end equals the pose at the start. It applies to engines driven by seeking (the 3D scene, Forms, Environment and Ribbon). Only the 3D scene and Ribbon read a Duration, so Forms and Environment run one cycle per loop; the engines that run free or by phase read no cycle count.

## Build notes

### A track, as stored

A track is a parameter whose value is a binding of kind `track`.

```js
{ bind: 'track', keys: [{ t: 0, v: 0, easing: 'linear' }, { t: 1, v: 90, easing: 'linear' }] }
```

| Field | Meaning |
|---|---|
| `t` | Where the key sits in the loop, 0 to 1 |
| `v` | The value at that key |
| `easing` | The curve of the segment that leaves this key |

The value between two keys is read by `resolveTrack` in `src/editor/params/resolve.js`. The six easing names are in `src/editor/params/easing.js`.

### How a track begins, as built

The bind dot's Keyframes row is in `src/editor/labs/Params.jsx`. Morph's own track is `morphT`.

### On the dock, as built

The rows are built by `EditorTimeline` in `src/editor/pages/Editor.jsx`.

### Duration, as built

The 3D scene is `scene3d`, Ribbon is `ribbon`. The cycles are `max(1, round(loop length / duration))` (`layerCycles` in `src/loops/gl/phase.js`). The phase is `(u times cycles) mod 1`, applied by `driveEngine` in `src/loops/gl/host.js`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/params/resolve.js` | `resolveTrack`, `resolveValue`, how a binding becomes a value |
| `src/editor/params/easing.js` | The six easing names and their curves |
| `src/editor/pages/Editor.jsx` | The Editor's rows, Add a key, lane press, key move and delete |
| `node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx` | The drawing of keys and the gestures it reports |
| `src/editor/labs/Params.jsx` | The bind dot and its Keyframes row |
| `src/editor/morphScreen/stage.js` | `morphTimeline`, Morph's rows |
| `src/loops/gl/phase.js` | `layerCycles`, `layerPhase` |
| `src/loops/gl/host.js` | `driveEngine`, which applies the cycles |
| `src/loops/gl/catalog.js` | The Duration parameter on the 3D scene and Ribbon |
