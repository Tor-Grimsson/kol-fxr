---
title: Signals and cables
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: What travels on a Monitor cable, the four signal types and the scalar range, which modules are sources and which are outputs, and how a cable is made and listed.
tags:
  - project/kol-fxr
  - editor/monitor
aliases:
  - monitor-signals
  - cables
related:
  - "[[INDEX|Monitor]]"
  - "[[01-the-screen|the screen]]"
  - "[[02-modules|modules]]"
  - "[[04-patches-as-files|patches as files]]"
covers:
  - the four signal types
  - the scalar range and the gate rule
  - how CV meets a knob
  - cables and the Patch table
sources:
  - src/monitor/hooks/signals.js
  - src/monitor/hooks/usePatchRouting.jsx
  - src/monitor/hooks/transport.js
  - src/monitor/rack/RailRack.jsx
  - src/monitor/modules/registry.js
---

# Signals and cables

A cable carries one signal from an output jack on one module to an input jack on another. Everything on a cable is one of four types.

## The four signal types

| Type | Value it carries | Made by |
|---|---|---|
| `scalar` | A number, signed, clamped to -100 to 100 | `scalar(n)` |
| `color` | `{ r, g, b, a }` | `color(r, g, b, a)` |
| `points` | A list of points, with optional edges: geometry to draw | `points(arr, edges)` |
| `pen` | A draw style: thickness, dash, gap, opacity, cap, lofi, color, fill (defaults `1.5`, `0`, `0`, `100`, `round`, `0`, none, off) | `pen(props)` |

The registry labels each jack it lists with one of seven words: `scalar`, `color`, `points`, `pen`, `any`, `scalar|color`, `scalar|points`. A jack that says `any` (Output's inputs a to d) takes any of the four. The rack enforces no type rule on a connection, so the Patch table shows each port's type next to its name and does not filter by it.

## The scalar rule

A scalar sits between -100 and 100, and 0 is neutral.

| Kind | Range | Used for |
|---|---|---|
| Unipolar | 0 to 100 | mix, opacity, density, clock and gate, VCA gain |
| Bipolar | -100 to 100, centred on 0 | LFO, attenuverter outputs, Maths channels |

A gate is a scalar read by threshold: a unipolar gate is high above 50, a bipolar source is high above 0.

A knob with a CV input merges the two with `readCv`. Its three modes:

| Mode | Result |
|---|---|
| `offset` (default) | `knob + cv`, clamped to 0 to 100 for a unipolar knob or -100 to 100 for a bipolar one |
| `attenuate` | `(knob / 100) * cv` |
| `replace` | `cv` alone |

A color or points signal read as a scalar becomes a number: a color is its luminance (`0.2126 r + 0.7152 g + 0.0722 b`, times 100), points are their count.

## Sources and outputs

Cables flow from sources through processors to outputs. By the registry's own descriptions:

| Role | Modules |
|---|---|
| Sources of control | The 12 Control modules: Clock, Clk Div, LFO, Envelope, Sequencer, Constant, Logic, Comparator, S&H, Pen, Joystick, Expr |
| Sources of picture | The 14 Generators: RGB Osc, Waveform, Gen 3D, Noise, Ramp, SMX3, LineGen, Radial, Modulator, Gen Lofi, Gen Hifi, Dither, SVG, Life |
| Processors | The 22 Math modules, from Mult and VCA to Magneto, Kaleido, S2V and V2S (scalars to points and back) |
| Outputs | The 8 Display modules |

Of the display modules, Output ("the final render destination", 4 layers fed by inputs a, b, c and d, and a pen input) and Raster ("last-stop pixel display") are terminal: they have no output jack. Slit-Echo and Recorder list inputs and no outputs too. Scope, Scope+ and Monitor are readouts of a signal: 2-channel displays. Console mixes 4 channels with two send and return buses and has its own display canvas. Recorder records the patch's output to WebM video, realtime or offline, at 720p to 4K, at 30 or 60 fps.

## Making a cable

A cable is made on the rack by pressing an output jack and then an input jack. A cable held after the first press lets go on a press anywhere that is not a jack. An input takes one cable: a second cable to the same input replaces the first. An output can feed any number of inputs.

The Patch table on the right rail makes and removes cables without touching the jacks. The plus in its head (or `P`) opens an add row: pick From module and its port, pick To module and its port, press Add cable. Each cable is listed as `From out → To in`; the x removes it. A module is named by its label, with a running number when the rack holds two of one kind (`Mult 1`, `Mult 2`). Two virtual modules, Stage CV and Monitor, are listed too when registered.

| Control | Where | Values |
|---|---|---|
| Cable visibility | Cables dropdown on the right rail, dock tool, `O` | On, Trans, Off |
| Cable lock | Lock button on the right rail, dock tool, `C` | locked or not |

A cable is stored as `{ fromModuleId, fromPort, toModuleId, toPort }`. It names modules by id, so a saved patch keeps every module's id ([[04-patches-as-files|patches as files]]).

## Running

`Space` toggles the patch's clocks: the modules upstream of every `clk`, `trig` or `gate` input that have no input of their own ([[01-the-screen|the screen]]). The patch also keeps which modules are on.

## Build notes

### Detail moved from the text

- The four types are defined in `src/monitor/hooks/signals.js` (`SIGNAL_TYPES`).

### Code map

| File | What it holds |
|---|---|
| `src/monitor/hooks/signals.js` | The four types, `scalar`, `color`, `points`, `pen`, `readScalar`, `readCv` |
| `src/monitor/hooks/usePatchRouting.jsx` | Cables: add, remove, load, pending output, the per-module connected inputs |
| `src/monitor/hooks/transport.js` | `toggleTransport`: what a tap of `Space` flips |
| `src/monitor/rack/RailRack.jsx` | The Patch table's registry and routing, handed to KOL's `RailRack` |
| `src/monitor/modules/utility/JackSocket.jsx` | A jack |
| `src/monitor/modules/utility/PatchCableOverlay.jsx` | Drawing the cables over the rack |
