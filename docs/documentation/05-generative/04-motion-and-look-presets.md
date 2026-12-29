---
title: Motion and look presets
type: reference
status: active
updated: 2026-12-29
verified: 2026-11-29
description: The Look dropdown and the Motion Frame and Form dropdowns on a loop's rail, the tables behind them for every loop that has one, and the Custom state that shows when you move a covered slider by hand.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - motion-presets
  - look-presets
  - 03-motion-and-look-presets
  - 03-generative/03-motion-and-look-presets
related:
  - "[[03-scoped-randomise|Scoped randomise]]"
  - "[[01-loops-and-families|Loops and families]]"
  - "[[07-labs|Labs]]"
  - "[[INDEX|Generative]]"
sources:
  - src/editor/params/motionPresets.js
  - src/editor/params/lookPresets.js
  - src/editor/labs/Generative.jsx
  - src/editor/labs/presetStep.js
  - src/editor/lib/viewport.js
covers:
  - Frame and Form tables per loop
  - Look recipes
  - the Custom state
---

# Motion and look presets

A motion or look preset is a named patch over a loop's raw sliders. It is a quick choice on top of a preset, not a preset of its own. They show on the Labs rail of a loop, and in the Editor's rail through the same `GenerativeBody`.

## Where they sit

| Dropdown | Tab | Section | Loops that have it |
|---|---|---|---|
| Look | Generate | above Theme | `softforms` and `softforms3d` (2 loops) |
| Frame | Animation | Motion | 99 loops (5 with their own table, 94 on the viewport table) |
| Form | Animation | Motion | the same 99 |

The other 48 of the 148 loops have no motion table: the Interface board, the 17 Line Swell loops, the 6 Flow loops, Letter gap, the 7 other Math loops (curves, spinner, threads, relief, orbits, pendulum, expression), the 3 canvas Optic loops, the 2 Abstract loops and the 11 engines. Their motion is in their own params. The counts come from calling `motionPresetsFor` on every loop id.

## Frame and Form

A loop's motion splits in two. Frame means the whole picture moves (spin, pan, flow, orbit). Form means it changes in place (pulse, sweep, ripple, breathe). A preset patches only its own axis, so a Frame and a Form compose. Static switches an axis off.

`motionPresetsFor(loopId, layer)` returns `{ frame, form }` or null. Five loops have their own tables, some chosen by the layer's state; all other loops that carry the viewport params use the viewport table.

| Loop | Chosen by | Frame presets | Form presets |
|---|---|---|---|
| `scanline` | | Static, Drift, Spin, Rush | Static, Sweep, Breathe, Ripple |
| `pattern-rules` | `render` is `tiles` | Static, Pan Right, Pan Left, Pan Up, Pan Down, Drift, Glide | Static, Spin, Breathe, Pulse Wave, Fade Wave, Sway, Color Sweep, Ripple |
| `pattern-rules` | `render` is `field` and `field` is `organic` | Static, Drift, Travel, Both, Reverse, Glide, Diagonal | Static, Sway, Alternate, Ripple |
| `pattern-rules` | `render` is `field` | Static, Drift, Reverse, Glide, Rush, Bias, Diagonal, Counter | Static, Sway, Alternate, Ripple |
| `pattern-rules` | `render` is `weave` | Static, Drift, Reverse, Glide, Rush, Bias, Diagonal, Counter | Static, Pulse, Fade, Ripple |
| `math-waveform` | | Static, Drift, Reverse, Rise, Fall, Diagonal, Glide, Rush | Static, Scroll, Morph, Sway, Breathe, Shimmer, Rich |
| `math-surface` | | Static, Orbit, Spin | Static, Breathe, Pulse, Ripple, Shimmer, Rich |
| `math-field` | `kind` is scalar | Static, Drift, Wind, Vortex, Rush | Lines, Dots, Pulse, Shimmer |
| `math-field` | `kind` is complex | Static, Cycle, Turn, Breathe, Rush | Static, Rings, Pulse, Fast |
| any loop with `vpSpin` (94 loops) | | Static, Spin, Spin x2, Push in | Static, Pulse, Wobble, Breathe |

The 95 on the viewport table are the 26 shape loops, the 56 Penrose loops, the 10 field loops and one each of paratype, modulator and distress. The viewport table writes `vpSpin` and `vpZoom` for Frame, and `vpPulse` and `vpWobble` for Form.

## Look

A look is a palette and iridescence recipe applied over any preset of the loop. `lookPresetsFor(loopId)` answers only for `softforms` and `softforms3d`, which share one list of 6:

| Look | `palette` | `spectral` | `hue` | `irid` | other |
|---|---|---|---|---|---|
| Spectrum | spectrum | true | 0 | 1.1 | |
| Iris | iris | false | 0.1 | 1.05 | |
| Aqua | aqua | false | 0.5 | 1.0 | |
| Magma | magma | false | 0.05 | 0.95 | |
| Candy | candy | false | 0.8 | 1.15 | |
| Noir | spectrum | true | 0 | 0.6 | `rim` 1.0 |

Iridescent has no entry here: its definition already carries its own `look` param.

## Custom

The pick is stored on the layer as `_framePreset`, `_formPreset` and `_lookPreset`. Each shows Custom, and only while it is active, in two cases:

1. A new preset is picked from the Type, Category or Preset controls, or stepped with H, L, J, K: the patch resets all three to `custom`, since the new params match no motion preset.
2. A slider the axis covers is edited by hand, or a roll moves one: `axisKeys(presets)` is the union of keys an axis's presets patch, and the rail flips the matching marker.

A roll that touches the Frame or Form scope flips the other markers the same way (see [[03-scoped-randomise|Scoped randomise]]).

## Stepping presets

H or Left selects the previous preset of the category, L or Right the next; K or Up the previous category, J or Down the next. They wrap, and they work in Labs only, because the Editor uses those keys for visibility, lock and nudge. Each step writes one layer patch.

## History

- 2026-11-29: renamed from `03-motion-and-look-presets`; rewritten. The Parameters panel it described is replaced by the Labs rail.

## Build notes

`stepPreset` is in `src/editor/labs/presetStep.js`. `setParam` in `src/editor/labs/Generative.jsx` flips the Custom markers.

### Code map

| File | Holds |
|---|---|
| `src/editor/params/motionPresets.js` | the Frame and Form tables, `motionPresetsFor`, `axisKeys` |
| `src/editor/params/lookPresets.js` | the Soft forms looks, `lookPresetsFor` |
| `src/editor/labs/Generative.jsx` | the Look, Frame and Form dropdowns, the Custom hand-off |
| `src/editor/labs/presetStep.js` | `presetPatch`, `stepPreset`, `STEP_KEYS` |
| `src/editor/lib/viewport.js` | the `vp*` params the viewport table patches |
