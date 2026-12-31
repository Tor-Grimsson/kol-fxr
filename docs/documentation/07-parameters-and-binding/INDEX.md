---
title: Parameters and binding
type: index
status: active
updated: 2026-12-31
verified: 2026-11-29
description: How a parameter is declared and drawn (the schema and its controls), how any slider is bound to keyframes or a live source through the bind dot, how the signal is shaped, and where each of these sits on screen.
tags:
  - project/kol-fxr
  - editor/params
  - editor/modulation
  - domain/animation
aliases:
  - parameters-binding
  - param-graph
  - 05-parameters-binding
  - documentation/05-parameters-binding/INDEX
sources:
  - src/editor/params/schema.js
  - src/editor/params/resolve.js
  - src/editor/params/sources.js
  - src/editor/params/expr.js
  - src/editor/labs/Params.jsx
related:
  - "[[../05-generative/INDEX|generative]]"
  - "[[../06-effects/INDEX|effects]]"
  - "[[../08-motion/INDEX|motion]]"
  - "[[01-schema-and-controls|schema and controls]]"
  - "[[02-binding-and-sources|binding and sources]]"
  - "[[03-response-and-expression|response and expression]]"
---

# Parameters and binding

Every adjustable thing in a generator or an effect is a **parameter**: a name, a type, a range and a default, written once as data. The right rail draws a control for each. A numeric parameter can then be **bound**: its slider stops holding a number and follows keyframes, or a live source such as the loop's time, the mouse, a sine wave, the microphone, a MIDI knob, a gamepad stick, or a typed expression.

| Part | What it is | Where it is on screen |
|---|---|---|
| Schema | The list of parameter descriptors for a layer type, a generator or a filter | Drawn as the rows of the rail's Generate, Style and Animation tabs |
| Bind dot | A small ring at the end of a slider row. Hollow is a constant, filled is bound | Beside each slider, once Modulation dots is on (key Shift+M) or the value is already bound |
| Sources | 30 on offer, 17 menu rows ([[02-binding-and-sources\|binding and sources]]) | The bind dot's menu |
| Response | Invert, Smooth, Curve and Range shaping on a bound value | The Modulation card on the Animation tab |
| Expression | A typed formula over loop time, with a plot | Typed into a slider's number box, or the Modulation card |

## Where to find them

| Screen | Schema controls and the dot | Modulation card |
|---|---|---|
| The Editor, right rail, a generative layer | Generate and Style tabs | Animation tab |
| The Editor, an effect's card | Controls only, no dot | none |
| Labs (`#/labs`) | Generate and Style tabs, and the Effect tab | Animation tab |
| Layer Effects window | Controls, with the dot | none |

The rail's rows, the dot and the Modulation card are all one set of components, used by the Editor and by Labs.

## The docs

| Doc | What it holds |
|---|---|
| [[01-schema-and-controls\|01 schema and controls]] | The descriptor grammar, the control each type gets, tabs and sections, the live component |
| [[02-binding-and-sources\|02 binding and sources]] | The value model, the bind dot, all 33 registered sources, direct input, the quick rows |
| [[03-response-and-expression\|03 response and expression]] | The order of shaping, the expression language and its prelude, the plot |

The transport (play, loop length, rewind) and the keyframe timeline are in [[../08-motion/INDEX|motion]]; a keyframe is one of the three shapes a value can take, but editing keys is there.

## Build notes

The shared components are in `src/editor/labs/Params.jsx`.

### Where things are

| Folder | Holds |
|---|---|
| `src/editor/params/` | `schema.js`, `resolve.js`, `sources.js`, `expr.js`, `transport.js`, the input backends (`audioBands.js`, `midi.js`, `gamepad.js`), `dotVisibility.js` (the bind dot is KOL's `ParamBindDot`) |
| `src/editor/params/schemas/` | Per-type schemas: `shape.js`, `text.js`, `pattern.js`, `photo.js` |
| `src/editor/labs/Params.jsx` | The live controls: `ParamList`, `BindDot`, `ModulateList`, `InputList`, `ModulationList`, `ExprPlot` |
| `src/editor/shell/properties/Parameters.jsx` | The Editor's Parameters body, which hands a layer's schema to the above |

### Not mounted

The older controls (`params/AutoControls.jsx`, `ModulationEditor.jsx`, `FunctionPlot.jsx`, `BindDot.jsx`) and the panels that drew them (`EffectsPanel.jsx`, `LoopFields.jsx`, `TextPanel.jsx`), which no screen drew, left the tree with plan 77 W1 for `_local/retired/080-w1-dead-code/`. `src/editor/labs/Params.jsx` is what the screens draw.
