---
title: Scoped randomise
type: reference
status: active
updated: 2026-12-17
verified: 2026-11-29
description: How a roll works on a loop layer, the buttons and keys that fire one in Labs and the Randomiser, what each scope and level changes, what Randomize all leaves alone, and how a seed makes a roll repeat.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - scoped-randomize
  - randomize
  - 02-scoped-randomize
  - 03-generative/02-scoped-randomize
related:
  - "[[02-engines-and-schema|Engines and schema]]"
  - "[[04-motion-and-look-presets|Motion and look presets]]"
  - "[[07-labs|Labs]]"
  - "[[08-randomiser|The Randomiser]]"
  - "[[INDEX|Generative]]"
sources:
  - src/editor/lib/rng.js
  - src/editor/params/rolls.jsx
  - src/editor/params/rolls.check.mjs
  - src/editor/labs/presetStep.js
  - src/editor/labs/Generative.jsx
  - src/editor/labs/ModalRollScopes.jsx
  - src/editor/labs/useLabsKeys.js
  - src/editor/randomiser/RailRandomiser.jsx
covers:
  - the seeded roll and its rules
  - scopes, levels and Randomize all
  - the roll scopes window
  - keys and the seed
---

# Scoped randomise

A roll changes some of a loop's parameters at random and writes the result as one change, so one undo takes it back. "Scoped" means a roll can be limited to one group of parameters, such as Color or Motion Form, or widened to everything the loop allows.

## What a roll does

| Rule |
|---|
| The random source is a seeded generator (`mulberry32`): the same seed gives the same roll |
| `randomizeSchema(params, rng)` rolls every param that is not `noRandom`: a range inside `rMin` to `rMax`, or inside the middle half of its slider when none is set, snapped to `step`; a select picks an option; a toggle flips a coin; a param with its own roll rolls itself |
| Colors come from one palette rolled for the whole call: a param with a `role` takes that role, the others take the palette's colors in turn, so the colors relate |
| `mergeRoll(current, rolled)` never replaces a bound value: a param holding a binding object or keyframes keeps it |
| A range that sits outside its slider (typed input may) and is not rolled is pulled back inside |
| The seed that made a roll is stored on the layer as `_rollSeed`, so it survives a save |

## Scopes

A scope is a schema filter. `deriveScopes(schema, layer)` makes one scope per distinct section of the loop's visible params; every `color` param collects into the one scope labelled Color. Params named `theme` and `invert` are choices, never rolled. A scope that equals the whole roll is dropped (`tidyScopes`), and a small roll of 2 to 6 params shows the params themselves.

Motion scopes are the sections `Motion`, `Frame` and `Form`. `Frame` reads Motion Frame and `Form` reads Motion Form on the buttons. A press on a motion scope rolls params that the all roll leaves alone (`stripNoRandom`).

## The buttons on a Labs loop rail

On the Generate tab of Labs, under the params, the rail has one block.

| Control | What it rolls |
|---|---|
| Type | a preset of another Generative type |
| Category | a preset of another category of this type |
| Preset | another preset of this category |
| Settings | every rollable range moves a little: plus or minus 15 percent of its span around where it is, clamped; structural and bound params stay. Alt press resets the params Randomize all would roll to the preset's values |
| gear (What Settings rolls) | opens the Randomize all rolls window |
| refresh (Reset to defaults, key R) | puts the layer back to the preset |
| one button per scope (Color, Motion Form and the loop's sections) | rolls only that scope; Alt press resets only that scope |
| Wild | on Oscilloscope only: a seeded expression |

A level button is drawn only when it can act: Type needs another type with a visible preset, Category needs another category, Preset needs another preset (`canRandomLevel`). Presets with `tool: true` never enter the pool.

Under the Palette row, Roll draws a new palette of the chosen relation (Analogous is the default) over the loop's color params, and the Rolls chips keep chosen colors out of it (`_rollKeep`).

## Randomize all

Randomize all rolls every visible param in a scope that is switched on, plus the layer's effect chain. By default every section is on except the motion sections and `Camera`: the look rolls, the motion does not. The rule is `scopeDefaultOn`.

The window Randomize all rolls (width 420, title "Randomize all rolls", button Done) has one switch per scope of the loop and one for Effects. They are the app settings `rollScopes` and `rollEffects`, shared by every Randomize all. A scope switched off still rolls from its own button.

The chain roll (`computeFilterRoll`) rolls each stage's own params against its filter definition with one rng for the whole chain, offset from the layer roll's seed so the two do not correlate. A press on a single scope does not roll the chain.

The preset roll (`computePresetRoll`) moves to another preset of the family and writes the registry's own patch.

## Keys and the seed

| Key | Does | Where |
|---|---|---|
| R | reset to the preset | Labs and the Randomiser  |
| Shift R | Randomize all with the chain | Labs and the Randomiser |

Every press mints a fresh seed (`randomSeed`), unless one was typed: `useRollSeed` holds a typed seed until the next press uses it once. `SeedField` is the editable seed row; Labs draws it on effect pages when the roll moves at least `SEED_MIN_PARAMS` (5) params. On a loop's Generate tab the seed is stored but not drawn, so a roll cannot be replayed from the rail there.

## Where else a roll fires

Labs' Randomiser tab has every roll of the piece as a button, and Nine at once, eight rolls of the settings beside the piece ([[07-labs|Labs]]). The Randomiser screen has its own buttons (Preset, Generator, Randomize all, the scope strips, Re-trigger) on the same functions; see [[08-randomiser|The Randomiser]]. A Generate-style layer rolls through its own generate roll and keeps its style's look.

## History

- 2026-11-29: renamed from `scoped-randomize`; rewritten. The panel it described is gone, and rolls now also pick presets, roll the effect chain and honour switchable scopes.

## Build notes

`scopeDefaultOn` is in `src/editor/params/rolls.jsx`.

The rules table above, with where each rule lives: the seeded generator `mulberry32(seed)`, `randomizeSchema`, the palette colors and `mergeRoll` are in `src/editor/lib/rng.js` (palette in `src/editor/color/palette.js`); the pull-back of out-of-slider ranges is `computeRoll` and the stored `_rollSeed` is in `src/editor/params/rolls.jsx`. The keys are wired in `useLabsKeys.js`. A Generate-style layer rolls through `rollGenerate` in `src/editor/generate/labsGenerate.js`.

### Code map

| File | Holds |
|---|---|
| `src/editor/lib/rng.js` | `mulberry32`, `randomSeed`, `randomizeSchema`, `mergeRoll` |
| `src/editor/params/rolls.jsx` | `deriveScopes`, `tidyScopes`, `allScopeParams`, `computeRoll`, `computeFilterRoll`, `computePresetRoll`, `useRollSeed`, `SeedField`, the roll-scope settings |
| `src/editor/labs/presetStep.js` | `stepPreset`, `STEP_KEYS`, `canRandomLevel`, `randomPresetPatch`, `nudgeSettings` |
| `src/editor/labs/Generative.jsx` | the Generate tab's buttons |
| `src/editor/labs/ModalRollScopes.jsx` | the Randomize all rolls window |
| `src/editor/labs/useLabsKeys.js` | the R and Shift R keys |
| `src/editor/params/rolls.check.mjs` | at most 10 non-color values moved by Randomize all and no two roll cells with one label, over every preset |
