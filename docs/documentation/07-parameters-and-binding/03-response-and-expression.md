---
title: Response and expression
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: What happens to a source's signal before it moves a slider (invert, smooth, curve, range, in that order), the Modulation card that sets them, and the expression language with its full prelude, plot and examples.
tags:
  - project/kol-fxr
  - editor/params
  - editor/modulation
  - domain/animation
aliases:
  - response-and-expression
  - 03-response-and-expression
  - documentation/05-parameters-binding/03-response-and-expression
covers:
  - the response pipeline and its defaults
  - the transform keys
  - the Modulation card
  - the expression prelude
sources:
  - src/editor/params/resolve.js
  - src/editor/params/expr.js
  - src/editor/lib/sandbox.js
  - src/editor/params/sources.js
  - src/editor/labs/Params.jsx
  - src/editor/labs/Generative.jsx
related:
  - "[[INDEX|parameters and binding]]"
  - "[[02-binding-and-sources|binding and sources]]"
  - "[[01-schema-and-controls|schema and controls]]"
---

# Response and expression

A source gives a number from 0 to 1. Before that number moves a slider it is shaped by the binding's **transform**, always in the same order. This doc is the order, the controls for it, and the expression language that is one of the sources.

## The response, in order

`resolveMod` runs the same four steps on every `mod` binding. Each step does nothing at its default, so a binding with no transform keys is the raw source mapped onto the range.

| Step | Key | Default | What it does |
|---|---|---|---|
| 1 Invert | `invert` | off | `1 - x` |
| 2 Smooth | `smooth` | 0 | A lag: each frame moves the value `1 - min(0.95, smooth)` of the way to the new reading. 0 is raw, 0.95 is heavy |
| 3 Curve | `curve` | 1 | `x ^ curve`. Above 1 it hugs the low end, below 1 the high end |
| 3b Response | `points` | none | A drawn curve (KOL `Bezier` points, 0 to 1, y down): the value is the curve's height at x (`responseAt`). Presets: linear, ease in, ease out, ease in-out, steps (`RESPONSES`) |
| 4 Range | `range` | the row's `[min, max]` | Maps 0..1 onto `[lo, hi]`: `lo + (hi - lo) * x`. The two ends can be typed in either order, so a range can run backward |

More keys belong to particular sources: `rate`, `phase`, `bpm` and `beats` for the six LFOs, `salt` and `roll` for Dice, `scale` and `speed` for Noise, `image` for Image (rate is cycles per loop, phase is an offset of 0 to 1), `cc` for MIDI, and `expr` for Expression.

Smoothing remembers the last value per binding, keyed on the binding object itself, so rewriting a binding resets it. A frame-by-frame bake of a clip gets a private store (`makeSmoothingState()`, passed as `ctx.smoothState`) so it neither starts from the live value nor moves it.

## The Modulation card

![[modulation-card-flow-line-count.png]]
*The Animation tab of Labs, Flow, with Line count bound to LFO, sine: the Inputs row, the Modulation card (Range 12 to 120, the row's own range, then Invert, Smooth, Curve, Rate, Phase), and the Modulate list, which reads the same binding as Breathe.*

The Animation tab lists every row bound to a source in a **Modulation** section (on a generative layer's Animation tab). Keyframe bindings are not listed here; they live in the timeline ([[../08-motion/INDEX|motion]]). Each bound row is its name, its source, and:

| Control | Key | Range | Shown for |
|---|---|---|---|
| Range, two boxes with "to" | `range` | any numbers | every source |
| Invert, Off or On | `invert` | | every source |
| Smooth | `smooth` | 0 to 0.95, step 0.05 | every source |
| Curve | `curve` | 0.25 to 4, step 0.05 | every source |
| Rate | `rate` | 0.25 to 16, step 0.25 | the six LFOs |
| Phase | `phase` | 0 to 1, step 0.01 | the six LFOs |
| Sync, then Tempo and Beats | `bpm`, `beats` | 30 to 240; 0.25 to 16 | the six LFOs; Rate hides while Sync is on |
| Roll again | `roll` | | Dice |
| Scale, Speed | `scale`, `speed` | 0.02 to 2; 0 to 4 | Noise |
| Picture, Choose or a drop | `image` | | Image |
| Response, a preset list and the curve | `points` | | every source |
| Expression box, plot, example list | `expr` | | Expression |
| Learn | `cc`, or the source | | MIDI CC, and any pad source |

Learn on MIDI reads **MIDI, CC n** or **MIDI, no CC yet** beside it; pressing it says "Move a knob…" until a CC arrives, or 10 seconds pass. On a pad source it says "Move a control…" and re-points the binding to the stick or button touched ([[02-binding-and-sources|binding and sources]]). Every control writes the binding's `transform` through the same `setProp` as any slider.

The Editor's effect card has no Modulation card, because it draws no bind dot ([[../06-effects/06-adding-and-editing-effects|adding and editing effects]]).

## Expressions

An Expression binding holds a formula in `transform.expr`. It is compiled once per distinct string (`compileExpr`) with `new Function`, no parser, and cached.

```
wave(t*2)         a sine, two cycles a second
saw(t)*0.8        a ramp up to 0.8
bass*2 + 0.1      driven by the microphone
```

**Time.** `t` is in **seconds**. The transport's phase is 0 to 1, so the Expression source passes `t = phase * loop seconds`. Every period-1 oscillator (`wave`, `saw`, `tri`, `pulse`, `ease`, `bell`, `step`) repeats each second, so with a whole-number loop length they wrap seamlessly at the loop point.

**Output.** The formula's result is read as a 0..1 signal, clamped to 0..1, then goes through the response above like any other source. A value outside 0..1 is clipped before the range maps it.

### The prelude

| Group | Names |
|---|---|
| Time | `t`, `s`, `time` (all the same, in seconds) |
| Audio, 0 to 1 | `level`, `bass`, `mid`, `high`. 0 while audio is off ([[02-binding-and-sources\|binding and sources]]) |
| Range variables | `min` is the number 0 and `max` is the number 1. They are not the `Math` functions; use `clamp` where a pick is wanted |
| Constants | `PI`, `TAU`, `PHI`, `E`, `SQRT2`, `SQRT3`, `SQRT5`, `LN2`, `LN10`, `DEG` (radians per degree) |
| Math | `sin cos tan asin acos atan atan2 sinh cosh tanh abs sign floor ceil round trunc sqrt cbrt exp log log2 log10 pow hypot` |
| Helpers | `frac(x)`, `mod(a, b)` (always positive), `clamp(x, a, b)`, `lerp(a, b, u)`, `smooth(u)` (smoothstep) |
| Oscillators, 0..1 | `wave(x)` sine, `saw(x)` ramp, `tri(x)` triangle, `pulse(x, w)` width `w` default 0.5, `ease(x, c)` triangle to the power `c` (default 2), `bell(x)`, `step(x, k)` `k` steps (default 4) |
| Random | `rand()`, a new random number on every sample |

### Safety and failure

| Case | Result |
|---|---|
| The text does not compile, or does not evaluate to a number | `ok: false`; the binding reads 0. A half-typed formula does no harm |
| A runtime fault, or a result that is not a finite number | The last good value for that formula, or 0 before one exists |
| A formula uses `level`, `bass`, `mid`, `high` or `rand` | Flagged `usesLive`: it is sampled every frame, even while paused |
| Browser globals (`window`, `document`, `fetch`, `localStorage`, `navigator` and 14 others) | Shadowed, so a formula in a shared file cannot reach them. This hides the names; it is not a real sandbox, and the code says so |

### The plot and the examples

Under the Expression box the card draws the formula across one loop (`ExprPlot`): dashed lines at 0 and 1, the curve in 200 samples, and an accent playhead that moves with the loop. It redraws every frame, so an audio or random formula moves. Below it are eight examples; clicking one fills the box.

| Formula | Label |
|---|---|
| `wave(t*2)` | Fast sine |
| `saw(t)*0.8` | Ramp to 80 |
| `tri(t*0.5)` | Slow bounce |
| `pulse(t, 0.3)` | PWM 30% |
| `ease(t*2, 4)` | Fast + punchy |
| `bell(t)` | Bell curve |
| `step(t, 4)` | 4 steps |
| `rand()` | Noise |

A formula typed straight into a slider's number box binds the same way ([[02-binding-and-sources#Direct input on the value|binding and sources]]).

## Build notes

`resolveMod` and `makeSmoothingState` are in `src/editor/params/resolve.js`. The card, `ModulationList`, is in `src/editor/labs/Params.jsx` and mounted by `src/editor/labs/Generative.jsx`. `compileExpr` is in `src/editor/params/expr.js`. The shadowed globals are in `src/editor/lib/sandbox.js`.

### Code map

| File | Holds |
|---|---|
| `src/editor/params/resolve.js` | `resolveMod` (the four steps), `makeSmoothingState` |
| `src/editor/params/expr.js` | `compileExpr`, `isValidExpr`, the prelude |
| `src/editor/lib/sandbox.js` | `SHADOWED_GLOBALS` |
| `src/editor/params/sources.js` | The `expr` source, which feeds seconds in |
| `src/editor/labs/Params.jsx` | `ModulationList`, `ModulationEditor`, `ExprPlot`, the example list |
| `src/editor/labs/Generative.jsx` | Mounts the card on the Animation tab |
