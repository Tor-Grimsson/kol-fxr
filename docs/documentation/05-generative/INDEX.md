---
title: Generative
type: index
status: active
updated: 2026-12-30
verified: 2026-11-29
description: The generative half of fxr: the loops and generate styles that make pictures from parameters, the hierarchy that organises them, randomise and presets, and the three screens that drive them, Labs, the Randomiser and Morph.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - generative
  - loops
  - 03-generative
  - documentation/03-generative/INDEX
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[02-engines-and-schema|Engines and schema]]"
  - "[[03-scoped-randomise|Scoped randomise]]"
  - "[[04-motion-and-look-presets|Motion and look presets]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[06-generate-styles|Generate styles and Line Swell]]"
  - "[[07-labs|Labs]]"
  - "[[08-randomiser|The Randomiser]]"
  - "[[09-morph|Morph]]"
  - "[[10-interface|Interface]]"
  - "[[11-finish|Finish]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../07-parameters-and-binding/INDEX|Parameters and binding]]"
  - "[[../08-motion/INDEX|Motion]]"
  - "[[../09-type-layers/03-para-type|Para Type]]"
  - "[[../04-editor/03-layers|layers]]"
sources:
  - src/loops/registry.js
  - src/loops/taxonomy.js
  - src/generate/index.js
  - src/editor/pages/Labs.jsx
  - src/editor/pages/Randomiser.jsx
  - src/editor/pages/Morph.jsx
---

# Generative

Generative content is a picture made from parameters, with no source image. fxr has two makers. Loops are functions of time that repeat; generate styles draw still pictures from marks. Three screens put them on a stage: Labs, the Randomiser and Morph. In the Editor a loop is a paint on a shape and a generate style is an effect row.

## What the code holds

Counted on 2026-11-29, the loops and presets again on 2026-12-30.

| Thing | Count |
|---|---|
| Loop families (registry groups) | 24 |
| Loop definitions | 226: 214 canvas 2D, 12 engines |
| Loop presets | 662 |
| Generative types in the pickers | 13 |
| Generate styles | 9 (60 presets), plus the Line Swell vehicle |
| Line Swell | 25 forms, 8 boards, 33 loops with 57 presets |
| Morph runs | 21 |
| Check files | 14 |

## The docs

| Doc | What it answers |
|---|---|
| [[05-hierarchy\|The content hierarchy]] | Method, type, category, preset: the 14 types with their categories and counts. Read this first |
| [[01-loops-and-families\|Loops and families]] | The 25 families, the 234 loops, the contract, how a loop reaches the canvas today |
| [[02-engines-and-schema\|Engines and schema]] | 2D draw versus the 3D engines, their lifecycle and duration, the param grammar, cameras |
| [[03-scoped-randomise\|Scoped randomise]] | The seeded roll, scopes, the four levels, Randomize all, the keys |
| [[04-motion-and-look-presets\|Motion and look presets]] | The Frame, Form and Look dropdowns and the Custom state |
| [[06-generate-styles\|Generate styles and Line Swell]] | The nine styles, their shared field kit, Line Swell, and how each reaches a layer |
| [[07-labs\|Labs]] | `#/labs`: the bench for one generator or effect |
| [[08-randomiser\|The Randomiser]] | `#/randomiser`: the short flow that rolls a generator or an effect |
| [[09-morph\|Morph]] | `#/morph`: steps between looks, in three modes |
| [[10-interface\|Interface]] | The board of pixel widgets: slots, ratio, the 15 widgets |
| [[11-finish\|Finish]] | The Finish section: which simulation draws smoothing, glow, gradient, grain and steps, and the settings a piece leaves out |

Effects are in [[../06-effects/INDEX|Effects]], binding and expressions in [[../07-parameters-and-binding/INDEX|Parameters and binding]], and the camera, transport and timeline in [[../08-motion/INDEX|Motion]]. Para Type, a generator that draws letters from numbers, is documented with the other type layers in [[../09-type-layers/03-para-type|Para Type]].

## The three screens

| Screen | Route | Opens from | File kind | Doc |
|---|---|---|---|---|
| Labs | `#/labs` | main menu, Screens | `labs` | [[07-labs\|Labs]] |
| Morph | `#/morph` | main menu, Screens | `morph` | [[09-morph\|Morph]] |
| Randomiser | `#/randomiser` | main menu, Screens | saves as `labs`; a Library tab and a Home mark of its own | [[08-randomiser\|The Randomiser]] |

On a phone none of the three is the front screen: the app opens on Home, whose Start has the Randomiser and Labs. A phone under 768 pixels gets the Randomiser's cards as a bottom rail.

## History

- 2026-11-29: the section was rewritten and renumbered from `03-generative` and `01-hierarchy`. The Labs, Randomiser and Morph docs and the generate styles doc are new; `01-loop-layer`, `02-scoped-randomize`, `03-motion-and-look-presets` and `04-engines-and-schema` became docs 01 to 04 under new names.

## Build notes

Where the counts live: loop families, definitions and presets in `src/loops/registry.js`; generative types in `src/loops/taxonomy.js`; generate styles in `src/generate/` (Line Swell in `src/generate/lineSwell/`); Morph runs in `src/editor/morph/presets.js`. The 14 check files: `src/generate/` (7), `src/loops/` (3), `src/editor/morph/` (2), `src/editor/params/` (2). The screens are `src/editor/pages/Labs.jsx`, `Randomiser.jsx` and `Morph.jsx`. The engines are three.js scenes.

### Where things are

| Folder | Holds |
|---|---|
| `src/loops/` | the loop families, each in its own folder; `registry.js`, `contract.js`, `taxonomy.js`; `gl/` for the engines |
| `src/generate/` | the generate styles, the field kit, Line Swell |
| `src/editor/pages/` | `Labs.jsx`, `Randomiser.jsx`, `Morph.jsx`: the three screens |
| `src/editor/labs/` | Labs' rails, catalog, stage, transport |
| `src/editor/randomiser/` | the Randomiser's cards and live panel |
| `src/editor/morph/`, `src/editor/morphScreen/` | Morph's store, builds and kolbox screen parts |
| `src/editor/params/` | `rolls.jsx`, the preset tables, the schema grammar |
| `src/editor/generate/` | the editor side of a generate layer and its windows |
