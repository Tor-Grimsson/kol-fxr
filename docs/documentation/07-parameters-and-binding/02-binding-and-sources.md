---
title: Binding and sources
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: How a slider is bound: the three shapes a value takes, the bind dot and its 17-row menu, the 39 registered sources (36 offered), typing a number or a formula into the value box, the Modulate and Inputs rows, and the audio, MIDI and gamepad backends.
tags:
  - project/kol-fxr
  - editor/params
  - editor/modulation
  - domain/animation
aliases:
  - binding-and-sources
  - 02-binding-and-sources
  - documentation/05-parameters-binding/02-binding-and-sources
covers:
  - the value model
  - the bind dot and its menu
  - the source table
  - direct input on the value
  - Modulate and Inputs rows
  - audio, MIDI and gamepad input
sources:
  - src/editor/params/resolve.js
  - src/editor/params/sources.js
  - src/editor/params/transport.js
  - src/editor/params/audioBands.js
  - src/editor/params/midi.js
  - src/editor/params/gamepad.js
  - src/editor/params/dotVisibility.js
  - src/editor/labs/Params.jsx
  - src/editor/shell/windows/WindowFile.jsx
  - src/editor/shell/windows/WindowSettings.jsx
  - src/editor/state/keymap.js
related:
  - "[[../21-fx/01-the-screen|The FX screen]]"
  - "[[INDEX|parameters and binding]]"
  - "[[01-schema-and-controls|schema and controls]]"
  - "[[03-response-and-expression|response and expression]]"
  - "[[../08-motion/INDEX|motion]]"
---

# Binding and sources

A parameter's stored value is one of three shapes. `isBinding(v)` (an object with a string `bind`) tells a binding from a constant.

```js
42                                                   // a constant
{ bind: 'track', keys: [{ t, v, easing }, ...] }     // keyframes over loop time 0 to 1
{ bind: 'mod', source, transform }                   // a live source, shaped, mapped onto a range
```

`resolveValue(value, ctx, layer)` is the identity for a constant, so a layer with no bindings costs nothing. For a binding it returns the value for this frame. `ctx` is `{ t, mouse, stage, epoch }` from the transport (`transport.getCtx()`): `t` is the loop phase from 0 to 1, `mouse` is the pointer over the window from 0 to 1, `stage` is the pointer in canvas pixels, `epoch` bumps on stop and rewind.

Bindings sit on a layer's own props and on a filter stage's `params`; `resolveLayer` flattens both before the renderer sees them. A bound parameter inside a Layer Effect's `params` (`layer.effects`) is not among the places `hasBindings` and `resolveLayer` read.

## The bind dot

![[bound-parameter-flow-line-count.png]]
*Labs, Flow, Generate tab: Line count is bound to LFO, sine. Its slider is replaced by a box showing the live value, and its dot is filled. The other rows are constants with hollow dots.*

The dot is a ring at the right end of a slider row.

| State | Looks | When it shows |
|---|---|---|
| Constant | Hollow ring | Only while modulation dots are on |
| Bound | Filled in the accent | Always, so a moving value is never silent |

Modulation dots are off until you turn them on, and the choice is kept.

| Switch | Where |
|---|---|
| Key `M` | The Editor and Labs |
| View, Show / hide modulation dots | The Editor's menu bar |
| Settings, Defaults, Modulation dots | The Editor's Settings window |

A `color` row has no dot. Every `range` row has one.

### The menu

Clicking the dot opens a menu 220 wide of 23 rows. It only picks; shaping is on the Modulation card ([[03-response-and-expression|response and expression]]). The tooltip says Modulate, or Modulated and the source once bound.

| Row | Does |
|---|---|
| Constant | Unbinds. The value freezes at what it resolved to |
| Keyframes | Writes a flat two-key track at the current value. The timeline edits it, and with it open the value's diamond sets keys one at a time ([[../08-motion/03-keyframes-and-duration\|keyframes]]) |
| 14 sources | Time, Mouse X, Mouse Y, Pointer over layer X, Pointer over layer Y, LFO sine, LFO triangle, LFO square, Expression, Audio level, Audio bass, Audio mid, Audio high, MIDI CC. Each writes `{ bind: 'mod', source, transform: { range: [min, max] } }`, the row's own range |
| Joystick | The 16 pad sources as one row. It binds `pad-leftX`; Learn on the Modulation card re-points it |

2 + 14 + 1 = 17. The registry's labels use a comma ("LFO, sine", "Pad, Left stick X"), on the dot's menu and the Learn row alike. Picking Audio or MIDI also asks the browser for the microphone or MIDI access (`ensure`), on the click.

## The sources

The source registry holds every source. A source is a function from the frame's context to a number from 0 to 1; `sampleSource` clamps its result to that range (anything not finite is 0). The resolver then maps it onto the row's range. **33 are registered, 3 of them hidden, so 30 are offered.** The rows below are in registry and menu order.

| Id | Menu label | Signal | Live |
|---|---|---|---|
| `time` | Time | The loop phase, `ctx.t` | no |
| `mouseX` | Mouse X | Pointer across the window | no |
| `mouseY` | Mouse Y | Pointer down the window | no |
| `layerX` | Pointer over layer X | Pointer across this layer's box, clamped. 0.5 until the pointer has entered the canvas, or when Interactions is off | no |
| `layerY` | Pointer over layer Y | The same, vertically | no |
| `lfo-sine` | LFO, sine | A sine over the loop. Rate (cycles per loop) and Phase come from the binding | no |
| `lfo-triangle` | LFO, triangle | A triangle wave | no |
| `lfo-square` | LFO, square | A square wave | no |
| `lfo-saw` | LFO, saw | Falls from 1 to 0 each cycle | no |
| `lfo-ramp` | LFO, ramp | Rises from 0 to 1 each cycle | no |
| `lfo-hold` | LFO, sample and hold | A new seeded random each cycle, held | no |
| `dice` | Dice | One seeded roll per letter of Generate's sheet (`ctx.index`, `ctx.seed`); a layer rolls on its id. `salt` keeps two bound settings apart, `roll` rolls them all again | no |
| `noise` | Noise | Smooth noise across the letters (`scale`) and over time (`speed`, per second) | no |
| `image` | Image | The luma of a picture (`transform.image`) under the letter's place on the sheet (`ctx.place`); a layer reads the picture's middle. With no picture of its own it reads the screen's (`ctx.picture`: FX's source light). Mid grey until it has loaded | no |
| `expr` | Expression | A formula over loop seconds ([[03-response-and-expression\|response and expression]]) | yes |
| `audio-level` | Audio, level | Overall loudness of the audio input | yes |
| `audio-bass` | Audio, bass | The lowest 4 percent of the spectrum | yes |
| `audio-mid` | Audio, mid | 4 to 25 percent | yes |
| `audio-high` | Audio, high | 25 percent to the top | yes |
| `midi` | MIDI CC | The last value seen on the CC number in the binding (`transform.cc`) | yes |
| `pad-leftX` | Pad, Left stick X | Axis from -1..1 mapped to 0..1 | yes |
| `pad-leftY` | Pad, Left stick Y | Axis | yes |
| `pad-rightX` | Pad, Right stick X | Axis | yes |
| `pad-rightY` | Pad, Right stick Y | Axis | yes |
| `pad-LT` | Pad, L2 (trigger) | Analog button 6, 0..1 | yes |
| `pad-RT` | Pad, R2 (trigger) | Analog button 7 | yes |
| `pad-a` | Pad, A (south) | Button 0, 0 or 1 | yes |
| `pad-b` | Pad, B (east) | Button 1 | yes |
| `pad-x` | Pad, X (west) | Button 2 | yes |
| `pad-y` | Pad, Y (north) | Button 3 | yes |
| `pad-L1` | Pad, L1 (bumper) | Button 4 | yes |
| `pad-R1` | Pad, R1 (bumper) | Button 5 | yes |
| `pad-leftAngle` | Pad, Left stick angle | The stick's angle as a turn, 0..1 | yes |
| `pad-leftForce` | Pad, Left stick push | How far it is pushed, 0..1 | yes |
| `pad-rightAngle` | Pad, Right stick angle | The same for the right stick | yes |
| `pad-rightForce` | Pad, Right stick push | The same for the right stick | yes |
| `audio` | (hidden) | Old alias of `audio-level` | yes |
| `padX` | (hidden) | Old alias of the left stick X | yes |
| `padY` | (hidden) | Old alias of the left stick Y | yes |

Count: 5 (time and pointer) + 6 (LFO) + 3 (Dice, Noise, Image) + 1 (Expression) + 4 (Audio) + 1 (MIDI) + 16 (pad) = 36 offered, plus 3 hidden aliases = 39. The pad rows are reached through Joystick on the dot's menu; the menu itself shows 20 + Joystick.

An LFO's cycle is its Rate (cycles per loop) or, with Sync on, `beats` beats at `bpm` in seconds of the host's clock (`ctx.seconds`, else the loop in the transport's seconds): 120 BPM and one beat is half a second.

**Live** sources change without the clock or the mouse moving. While one is bound and active, the transport keeps notifying every frame even if paused, so a bound slider follows the input without pressing play.

## Direct input on the value

The number box at a slider's end takes a number or a formula, no dot needed.

| You type | Result |
|---|---|
| A number | A constant, and the box is a slider again |
| A formula that compiles, such as `wave(t*2)` | Binds the `expr` source, keeping the row's range |
| Anything else | Ignored; the box keeps what it showed |

While a row is bound the slider is replaced by a text box: it shows the formula for an Expression binding, or the live value for any other source, and re-reads each frame.

## The Modulate and Inputs rows

Two sections on the Animation tab bind several rows at once, without opening a dot. Both skip any range that has `animatable: false`, no `min` or `max`, or a key containing "seed".

| Section | Rows | What a pick writes |
|---|---|---|
| Modulate | One dropdown per range row: Off, Breathe, Sweep, Jitter | A `mod` binding over plus or minus 20 percent of the span around the current value: Breathe is LFO sine at rate 1, Sweep is LFO triangle at rate 1, Jitter is LFO square at rate 8. Whole cycles, so it loops. Off sets the value back to the middle of its range. A row bound some other way reads Custom |
| Inputs | A plus (Add input) adds a row; each row has a source dropdown (Off, Mouse X, Mouse Y, Mic, Beat, LFO) and a dropdown for which parameter it drives | Mic is `audio-level`, Beat is `audio-bass`, LFO is `lfo-sine`. The first row defaults to Mouse X. A generator's own shortlist of parameters comes first, marked with a star |

## The input backends

The live sources read three browser inputs. None connects until something is bound to it and the bind click asks, and each reads 0 if it is not available, so a bound row simply holds still.

| Input | How it is turned on | Notes |
|---|---|---|
| Audio | Binding an Audio source asks for the mic. Or the **File** window (Window, Left rail, File), the **Audio** row: Off, Mic or File | Needs `https` or localhost for the mic (the File window says "Mic needs https or localhost"). A file is played aloud on a loop through the analyser |
| MIDI | Binding MIDI CC | Web MIDI, control change messages only, any channel, hot-plug aware. `learnCC()` waits for the next knob, or gives up after 10 seconds |
| Gamepad | None needed | The browser lists a pad only after its first input. `learnGamepad()` waits for a button press or an axis moving half its range, or gives up after 10 seconds |

Audio details: 512-point FFT. Level is the loudness of the waveform; bass, mid and high are the average of three frequency ranges. Values rise at 0.5 per frame and fall at 0.12, so a bound slider reacts to a hit and does not strobe. The audio file input is on screen as the File window's Audio row.

## Build notes

The dots choice is stored in `localStorage` as `kol-editor-show-dots`. Source registry: `src/editor/params/sources.js`. Backends: `src/editor/params/audioBands.js`, `midi.js`, `gamepad.js`. The Audio row is in `src/editor/shell/windows/WindowFile.jsx`. The bound box re-reads each frame through `useTransportCtx`.

### Code map

| File | Holds |
|---|---|
| `src/editor/params/resolve.js` | `isBinding`, `hasBindings`, `resolveValue`, `resolveLayer`, `resolveLayersDeep`, the keyframe and response code |
| `src/editor/params/sources.js` | The registry: `registerSource`, `getSources`, `sampleSource`, `anyLiveSourceActive` |
| `src/editor/params/transport.js` | `transport.getCtx()` and the clock the sources read |
| `src/editor/params/audioBands.js`, `midi.js`, `gamepad.js` | The three input backends and the two learn functions |
| `src/editor/params/dotVisibility.js` | The Modulation dots switch (`toggleDots`, `useBindDots`) |
| `src/editor/labs/Params.jsx` | `BindDot` (the picker, on KOL's `ParamBindDot` since plan 90 2.1), `RangeRow` (direct input), `ModulateList`, `InputList` |
| `src/editor/shell/windows/WindowFile.jsx` | The Audio row |
