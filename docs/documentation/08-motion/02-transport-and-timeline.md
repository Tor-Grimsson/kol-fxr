---
title: Transport and timeline
type: reference
status: active
updated: 2026-12-03
description: "The transport bar and the timeline dock: every control and its key, the loop length, which screens mount them and how they open, and the reset a stop gives."
tags:
  - project/kol-fxr
  - domain/animation
  - editor/transport
aliases:
  - transport-and-timeline
  - transport
  - timeline
  - 05-parameters-binding/04-transport-and-timeline
verified: 2026-11-29
sources:
  - src/editor/params/transport.js
  - src/editor/params/clock.js
  - node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx
  - src/editor/pages/Editor.jsx
  - src/editor/pages/Morph.jsx
  - src/editor/pages/Labs.jsx
  - src/editor/labs/Transport.jsx
  - src/editor/randomiser/RailRandomiser.jsx
  - src/typelab/TypeScreen.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/params/timelinePinned.js
  - src/editor/params/Timeline.jsx
  - src/editor/state/keymap.js
  - src/editor/shell/Canvas.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/Canvas.jsx
  - src/editor/shell/export/render.js
covers:
  - the transport bar, each control, its key, the loop length and its default
  - the timeline dock, what it shows and how it opens
  - the screens that mount each
  - the reset epoch
related:
  - "[[INDEX|Motion]]"
  - "[[01-camera-and-orbit|Camera and orbit]]"
  - "[[03-keyframes-and-duration|Keyframes and duration]]"
  - "[[../07-parameters-and-binding/02-binding-and-sources|Binding and sources]]"
  - "[[../10-export/INDEX|Export]]"
  - "[[../10-export/06-clocks|the clocks]]"
  - "[[../14-type/07-animate-and-code|Type's Animate]]"
  - "[[../01-frame/03-dock-and-timeline|Dock and timeline]]"
---

# Transport and timeline

The transport is the clock's controls: play, pause, rewind, stop, the time, the loop switch and the loop length. The timeline dock is the clock's picture: a ruler, a playhead, and a row for each layer with its keys. They are two parts, mounted separately, and one clock sits under both.

![[motion-timeline-dock-with-transport.png]]
*The Editor with Window, Timeline and Window, Left rail, Transport chosen: the transport bar stands on the dock's top edge, the dock is 200 high.*

## The clock

One clock serves the Editor, Labs, Morph and the Randomiser. The position runs from 0 to 1 over the loop and wraps at the loop length. Live it follows the browser's frame and the wall clock; in a render it is stepped one frame at a time.

| Fact | Value |
|---|---|
| Loop length at start | Settings, Loop length (4 seconds unless changed), in Labs and the Editor |
| Loop on at start | Yes |
| Loop length, set in Settings | Row Loop length: 2, 4, 8, 12 or 16 s. It sets the clock when you pick it, and Labs and the Editor apply it again when they open |
| Loop length, typed in the bar | Any number above 0; a bad value goes back to what it was |
| Changing the length | The head keeps its place inside the loop, not its seconds |
| Position readout | Seconds with two decimals, as "0.00 s" |

## The transport bar

Drawn as a rail of slots.

| Control | Label | What it does | Key |
|---|---|---|---|
| Play | Play | Starts the clock; lit while playing | Space |
| Pause | Pause | Holds the clock where it is; lit while paused | Space |
| Rewind | Rewind | Back to 0, keeps playing or paused. The Type screen calls it To the start | none |
| Stop | Stop | Pauses and goes to 0 | none |
| Time | none | The position in seconds | none |
| Loop | Loop | Turns the clock's looping on or off; lit when on | none |
| Loop length | Loop / 4 s | A field: type a number of seconds, Enter or leave the field to commit | none |
| Timeline | Timeline | Shows or hides the dock; only drawn where the screen passes it (Morph, Type) | none |
| More | varies | Extra slots a screen adds (Labs adds Undo, Redo, Output, File and Collapse or Expand navigation) | Labs: Shift and backslash for the last |

Space is one key with two jobs. In the Editor a tap on Space (pressed and released without a drag) plays or pauses; holding Space and dragging the stage pans it. In Labs and Morph Space plays and pauses. In Type, Space plays and pauses only in Animate. Play, Pause, Rewind and Stop have no key of their own; the keymap has no entry for them.

## Where each is mounted

| Screen | Transport bar | Timeline dock | How it opens |
|---|---|---|---|
| Editor | Optional, on the dock's top edge | Optional | Window, Timeline pins the dock; Window, Left rail, Transport shows the bar (and pins the dock if it is not up). Add motion on a layer's menu pins it too. The dock is also up whenever any layer carries a track |
| Labs | Always, in the shell's toolbar | None | Always on |
| Morph | Only while the dock is hidden | On, starts down under 768 px wide | The bar's Timeline slot, Window, Timeline, or the dock's own button |
| Type, Animate tab | On the dock's top edge | On | The Animate tab opens both; Design closes them |
| Randomiser | A row in the right rail (Play, Pause, Loop field, Stop, Rewind) and loop chips 2s, 4s, 8s, 16s | None | Always |

Checked in the running app: Editor with the timeline pinned, a dock 200 high with the bar above it; Labs, the bar and no dock; Morph, a dock 200 high with Play and Timeline; Type in Animate, the dock and the bar.

The Editor's dock is up when a layer has a track, or the Morph rail is up, or the pin is on. A saved workspace remembers both the pin and the bar. The dock's panel button unpins and puts the dock away for the session, even when a track holds it up; Window, Timeline brings it back. The Morph rail's dock always stays up.

## The timeline dock

The full width of the canvas. It draws and reports; each screen feeds it its own rows. It is 200 high, 480 when expanded.

| Part | What it is |
|---|---|
| Play | Plays or pauses; its icon is the action a press takes |
| Add a key at the head | A diamond. Adds a key on the selected layer; disabled, with the tip "Select a layer to key", when there is none |
| Seconds and Milliseconds | Two joined fields for the position; type a value and press Enter |
| Loop | Loop on or off for the whole clock |
| Title and count | The file's name and "n layers" |
| Keyframes | A label |
| Fit the loop | Back to 100 %; disabled while the whole loop is in view |
| Zoom the lanes | 100 %, 200 %, 400 %, one press to the next; at 200 and 400 % the window follows the head |
| Expand the timeline | 200 to 480 high and back |
| Timeline | The panel button at the right; closes the dock |
| Ruler | Seconds ticks; press or drag to move the head |
| Rows | One row per layer in reading order, with its type icon, name, an eye and a lock; a layer's further tracks sit under it, named by their parameter. A track is a keyed value of the layer or a keyed setting of one of its effects or Layer Effects; its keys are written back where it lives |
| Clip | A bar the length of the loop in each lane, named after the layer and the parameter with a slash (`Rectangle / rotation`); lit with the row |
| Keys | A diamond on the lane for each key of the track |
| Playhead | The accent line and the head on the ruler |

On Morph the first row of a morph holds its steps, each key labelled with the step's name; pressing a label opens that step for editing, and a chevron folds the morph's other tracks.

What a press on a lane does is in [[03-keyframes-and-duration|Keyframes and duration]].

## The reset

Stop and Rewind each start a new run, and so does the start of a render. Pause does not. Anything that holds state across frames starts again on a new run, so a pause holds a simulation where it is and a stop gives a fresh run.

| What | On a stop or a rewind |
|---|---|
| Reaction diffusion | Reseeds |
| Penrose simulations | Start again |
| GL engines and GL filters that run on their own time (Iridescent, Soft forms, Mesh, the synth filters, distortion, refract) | Reset their time and buffers |
| Math spinner and orbits | Clear their trail |
| Video layers | Jump to their trim start |

Every bound layer gets the time, the mouse, the stage and the run number each frame; that is what the bindings resolve against ([[../07-parameters-and-binding/02-binding-and-sources|Binding and sources]]).

## Export

A render drives the transport frame by frame. The clock steps exactly one frame of time per frame; the position follows it from the phase at the start, and the transport reads as playing so every sim gets a real time step. Each frame waits until every layer that draws to a canvas says it holds that frame, and a cancel stops it within a frame. Afterwards the phase and the play state are put back; the run number stays the new one. A render defaults to one loop at 30 frames a second (4 s is 120 frames) and can be 1 to 600 s at 24, 25, 30 or 60. The sizes, formats and the clocks in full are in [[../10-export/INDEX|Export]] and [[../10-export/06-clocks|the clocks]].

## Build notes

### The clock, as built

`transport` in `src/editor/params/transport.js`, a thin layer over the KOL hardware transport. The position is `t`. The tick runs on `clock.frame` from `src/editor/params/clock.js`, the one time source for everything that draws. The render steps with `renderSteps({ fps, frames, from, warm, signal })`, and waits on `framesDrawn`. The run number is the epoch; Stop, Rewind and the start of a render each bump it. `getCtx()` hands every bound layer `{ t, mouse, stage, epoch }`.

### The bar, as built

`AppFloatNav` in `node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx`. In the Editor Space is handled in `node_modules/@kolkrabbi/kol-component/src/organisms/Canvas.jsx` (`onSpaceTap` set in `src/editor/shell/Canvas.jsx`); in Labs and Morph in `src/editor/pages/Labs.jsx` and `src/editor/pages/Morph.jsx`.

### Where each is mounted, as built

| Screen | Code |
|---|---|
| Editor | `src/editor/pages/Editor.jsx` (`EditorTimeline`) |
| Labs | `src/editor/pages/Labs.jsx`, `src/editor/labs/Transport.jsx` |
| Morph | `src/editor/pages/Morph.jsx` |
| Type, Animate tab | `src/typelab/TypeScreen.jsx` |
| Randomiser | `src/editor/randomiser/RailRandomiser.jsx` |

The Editor's gate is `useTimelineUp` in `src/editor/params/Timeline.jsx`: a layer has a track, or the Morph rail is up, or the pin is on. The pin is the stored key `kol-editor-timeline-pinned` (`src/editor/params/timelinePinned.js`), written `1` when on. The dock's panel button calls `dismissTimeline`.

### The dock, as built

`TimelineDock` in `node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx`. A track is read by `layerTracks` in `src/editor/params/resolve.js`.

### The reset, as built

| What | Code |
|---|---|
| Reaction diffusion | `src/loops/optic/reaction.js` |
| Penrose simulations | `src/loops/penrose/host.js` |
| GL engines and GL filters | `src/loops/gl/host.js`, `src/filters/gl/host.js` (`resetEngine`) |
| Math spinner and orbits | `src/loops/math/spinner.js`, `src/loops/math/orbits.js` |
| Video layers | `src/editor/compose/LayerRenderer.jsx` |

### Code map

| File | What it holds |
|---|---|
| `src/editor/params/transport.js` | The clock, its hooks, the epoch, the pointer inputs, `renderSteps` |
| `src/editor/params/clock.js` | The time source: `now`, `dt`, `frame`, and the render's `beginRender`, `step`, `endRender` |
| `node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx` | The transport bar |
| `node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx` | The timeline dock |
| `src/editor/labs/Transport.jsx` | Labs' bar and `useClock`, the clock as the screens read it |
| `src/editor/pages/Editor.jsx` | `EditorTimeline`: the dock fed with the layers, and the bar over it |
| `src/editor/pages/Morph.jsx` | The Morph dock and the bar that stands in while it is hidden |
| `src/editor/randomiser/RailRandomiser.jsx` | The Randomiser's clock (`useClock`) handed to KOL's `RailRandomiser`, which draws the transport row and loop chips |
| `src/typelab/TypeScreen.jsx` | Type's own clock, bar and dock in Animate |
| `src/editor/params/timelinePinned.js` | The pin, stored and shared |
| `src/editor/params/Timeline.jsx` | `useTimelineUp`, the gate |
| `src/editor/shell/MenuBar.jsx` | Window, Timeline and Window, Left rail, Transport |
| `src/editor/shell/export/render.js` | `render`: the video export that steps the clock |
