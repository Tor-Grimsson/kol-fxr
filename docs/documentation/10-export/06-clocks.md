---
title: The three clocks
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: A render steps one clock, so transport time, free-running sims, engines and video clips are all worked out frame by frame and the same file gives the same frames; what that clock is, what a render resets, how a clip is read and what Record is still for.
tags:
  - project/kol-fxr
  - domain/export
  - editor/transport
aliases:
  - clocks
  - the-three-clocks
  - animate-vs-freeze
  - 05-clocks
  - documentation/08-export/05-clocks
related:
  - "[[INDEX|Export]]"
  - "[[01-the-export-window|the Export window]]"
  - "[[02-pipeline|the pipeline]]"
  - "[[04-formats|formats]]"
  - "[[05-batch-record-and-output|batch, record and the output window]]"
  - "[[07-parity|render and export parity]]"
  - "[[../08-motion/02-transport-and-timeline|transport and timeline]]"
  - "[[../11-media/INDEX|media]]"
covers:
  - the render clock and its steps
  - what a render resets and what it restores
  - free-running sims, engines and clips in a render
  - when a frame is read
sources:
  - src/editor/params/clock.js
  - src/editor/params/transport.js
  - src/editor/shell/export/render.js
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/compose/clipFrame.js
  - src/editor/compose/build.js
  - src/editor/params/schemas/photo.js
  - src/editor/params/clock.check.mjs
  - src/editor/params/clockReads.check.mjs
  - src/editor/shell/export/render.check.mjs
---

# The three clocks

The name is the doc's old one. Today a **render has one clock**. A file can still hold three kinds of motion (keyframes and bound values, loops that take their phase from `u`, sims and clips that keep their own state), but a render does not leave any of them to the wall. It steps one clock by exactly one frame, and everything that draws takes its time from it. The same file gives the same frames, every time.

| What moves | In a render | Live and in Record |
|---|---|---|
| Keyframes and bound values | Resolved at the frame's `t` | Resolved at the transport's `t` |
| Loops that take their phase from `u` | `u` is `t`, one seamless 0 to 1 over the loop | The same, live |
| Free-running sims and engines (reaction diffusion, penrose, anything that integrates `dt`) | Calculated frame by frame: `dt` is exactly 1 over the rate, from a fresh start | Run in real time on the wall clock |
| A video clip | The frame at the render's second, decoded from the file | The element plays |

## The one clock

One clock is the time source for everything that draws. Live it is the wall clock and the browser's frame callback. In a render it is stepped: it stops, moves by exactly one frame each step, and runs every waiting frame callback once. When the render ends the clock goes back to the wall, continuing from where the render stopped, never backward.

A render's time is a whole origin plus `n` steps on a 1/1024 ms grid, so the gap between two steps is bit for bit the same in every render. Nothing that draws reads the browser's own clocks.

## What a render does to the transport

The transport is the master clock live: a phase `t` from 0 to 1 that wraps every `loopSeconds` (set in Settings: 2, 4, 8, 12 or 16 s; 4 by default). A render goes like this:

| Step | What happens |
|---|---|
| Start | Pauses the transport, goes home and seeks to `from` (0 for a render). Going home starts a **new epoch**, so every sim on screen restarts |
| Each frame | Steps the clock once. `t` is the phase at the start plus the render's seconds over `loopSeconds`; the transport reads as playing, so `dt` is the step and never 0 |
| Wait | Until every layer that draws to a canvas says it holds this frame. No fixed wait: a slow machine takes longer and gets the same frame |
| End | The clock is the wall's again, the phase and the play state are put back. The epoch stays the new one |

An epoch counter is bumped by stop, rewind and a render, never by pause. Pause holds every sim where it is. On a new epoch the free-running 2D sims, the GL engines (Iridescent, Soft forms, Mesh, the synth filters, distortion, refract) and a clip's position start again. A sim with no seed knob (abstract reaction diffusion, Turing, reaction diffusion dither) seeds from the layer's id, which the file keeps, so it starts the same way each time. Randomise rolls and new layer ids still use chance; they are not frames.

Warm up runs the sims for the seconds you set before frame 0. Those frames are stepped and built but not drawn or written.

## Clips

`trimIn`, `trimOut`, `playbackRate`, `videoLoop` and `videoMuted` are not animatable: they shape the clip's own playback window. In a render the clip's element is paused and its frame is worked out as `trimIn + (s × speed) mod (trimOut − trimIn)`, with `s` the render's seconds. That frame is **decoded from the file** (one decoder per file) and drawn by every host that shows a clip: the plain clip, the filtered clip and the GL filter on a clip. A hidden window cannot stall it. Live, the element plays as it always did. Both bakes behave alike: the Export window's Video and the Output window's Export loop are the same `render()`.

A decoder and the element can pick different colour matrices. On the one untagged SD clip tried, a flat area read 239, 238, 127 from the element and 241, 232, 122 from the decoder, measured 2026-11-29.

## Which to use

| You want | Use |
|---|---|
| A file that gives the same frames every time, free-running sims included | Video in the Export window, or the Output window's Export loop |
| A frame rate, a length or a warm up of your choosing | Video in the Export window |
| A performance as it happens: you move a control, the pointer drives a layer | Record, or the output page with the system's own capture ([[05-batch-record-and-output|batch, record and the output window]]) |

## History

- 2026-11-29: a render was one clock of three. It paused the transport, so `dt` was 0 and a free-running sim showed one frame `N` times; a clip held one frame in the Export window and moved only in the Output window's loop. Record was the only way to capture a running sim. Plan 75 moved the bake onto one stepped clock.

## Build notes

- The clock is `src/editor/params/clock.js`: `now()`, `dt()` and `frame(fn)` stand in for `performance.now`, `requestAnimationFrame` and `Date.now`.

| Part | What it does |
|---|---|
| `beginRender({ fps })` | Stops the clock. Callbacks waiting on the browser move to the render's queue |
| `step()` | Moves time by exactly `1 / fps` and runs every queued frame callback once |
| `endRender()` | Hands the clock back to the wall, continuing from the render's last time, never backward |
| `stamp()` | The wall date, always. For file names, ids and UI timing, never for drawing |
| `wallFrame()` | The browser's real next frame, for waits outside a render. A zero timer while the page is hidden |

- `clockReads.check.mjs` counts 0 direct reads of the browser's clocks in `src/loops`, `src/filters`, `src/kinetic` and `src/editor/compose`.
- The transport is `src/editor/params/transport.js`; a render is `renderSteps({ fps, frames, from, warm, signal })`.
- A clip's frame is `clipFrameAt` in `src/editor/compose/clipFrame.js` (Mediabunny over WebCodecs).

### Code map

| File | What it holds |
|---|---|
| `src/editor/params/clock.js` | `now`, `dt`, `frame`, `stamp`, `wallFrame`, `beginRender`, `step`, `endRender`, and the readiness calls a render waits on (`hostDraws`, `drawn`, `framesDrawn`) |
| `src/editor/params/transport.js` | The transport, `getEpoch`, and `renderSteps`, the driver |
| `src/editor/shell/export/render.js` | `regionFrames` and `render`: the frames of a render and the one loop that writes them |
| `src/editor/compose/LayerRenderer.jsx` | How each host draws, reports its frame and seeks a clip (`seekClip`) |
| `src/editor/compose/clipFrame.js` | `clipFrameAt`, `shownFrame`: a clip's frame from the file |
| `src/editor/params/schemas/photo.js` | The clip's knobs |
| `src/editor/params/clock.check.mjs`, `clockReads.check.mjs`, `src/editor/shell/export/render.check.mjs` | The checks that hold the above |
