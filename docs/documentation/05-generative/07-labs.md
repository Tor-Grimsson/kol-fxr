---
title: Labs
type: guide
status: active
updated: 2026-12-17
verified: 2026-11-29
description: The Labs screen at #/labs, one generator or effect on a stage with a left rail that picks it and a right rail that tunes it; what is on screen, the keys, what it saves and how a file of it opens.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/screen
aliases:
  - labs
  - labs-screen
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[03-scoped-randomise|Scoped randomise]]"
  - "[[04-motion-and-look-presets|Motion and look presets]]"
  - "[[08-randomiser|The Randomiser]]"
  - "[[09-morph|Morph]]"
  - "[[../01-frame/INDEX|The frame]]"
  - "[[../02-home-and-library/04-library|The Library]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[06-generate-styles|Generate styles and Line Swell]]"
  - "[[INDEX|Generative]]"
sources:
  - src/editor/pages/Labs.jsx
  - src/editor/labs/catalog.js
  - src/editor/labs/useCatalog.js
  - src/editor/labs/Generative.jsx
  - src/editor/labs/Generate.jsx
  - src/editor/labs/Effect.jsx
  - src/editor/labs/Kinetic.jsx
  - src/editor/labs/LineSwellLabs.jsx
  - src/editor/labs/Stage.jsx
  - src/editor/labs/Transport.jsx
  - src/editor/labs/LabsWindows.jsx
  - src/editor/labs/useLabsBoot.js
  - src/editor/app/labsAddress.js
  - src/editor/app/LabsStartPicker.jsx
  - src/editor/ui/MenuMain.jsx
  - src/editor/KolboxView.jsx
  - src/editor/library/files.js
  - src/editor/compose/useComposeFile.js
---

# Labs

![[labs-screen-flow-rails-stage.png]]
*Labs on the Flow type, Obstacle flow preset: the picker on the left, the stage, the Generate tab on the right.*

Labs is the generator bench. It shows one generator, effect or kinetic type at a time on a stage, with a left rail to pick it and a right rail to tune it.

| | |
|---|---|
| Route | `#/labs`, opened from the main menu's Chromes row (icon globe). Alt and 4 jumps to it |
| File kind | `labs`: a saved Labs file stores `mode: 'labs'` |
| One layer | the stage holds one layer; a pick swaps it, it never stacks |
| Draft | its own slot, never the Editor's |
| On a phone | opens on a start picker card instead of a rail; see Phone below |

## The screen

| Part | What it is |
|---|---|
| Left rail | the picker: Color, Effects, Generative, Vector, Composition, then a Randomiser row |
| Stage | the output of the one layer, with its on-canvas editors |
| Right rail | the open lab's title (type, then family), the preset name, tabs and settings |
| Transport bar | play and pause, rewind, stop, time, loop switch and length, Undo, Redo, Output, File, hide the rails |
| Top of right rail | Preview and Export |
| Windows | Output, File, Shortcuts, Settings, Media, the bake, Files |

### Left rail

| Row | Opens |
|---|---|
| Color | the Color Modes window, not a section |
| Effects | the effect families, each effect with its path in [[../06-effects/02-effects-catalog|the effects catalog]] |
| Generative | the 12 types of [[05-hierarchy|the hierarchy]] and Generate (its styles, [[06-generate-styles|Generate styles and Line Swell]]) |
| Vector | Distressor and Modulator |
| Composition | Type and Kinetic (the kinetic type tree), and Para Type |
| Randomiser | the Randomiser tab of the right rail, on the piece on the stage |

A row opens the first page of its type, and the rail marks what is open. With an empty stage and no `?preset=` in the address, a desktop Labs opens on Flow; a phone does not.

The Catalog also builds a Morph section. Labs leaves it out of the rail because Morph has its own screen ([[09-morph|Morph]]); on the phone's start picker the Morph row opens `#/morph`.

### Right rail

Tabs depend on the layer:

| Layer | Tabs |
|---|---|
| a loop or Generate or Para Type | Generate, Style, Animation, Randomiser (Generate has no Style; Para Type has no Randomiser) |
| a Line Swell loop | none: its board's own panel |
| an effect on a photo | Effect, Motion |
| a kinetic type | its own composer |

On a loop, Generate holds Type, Category and Preset, each a stepper with the previous and next arrows, round the ends, labels beside (Preset with the info button; Kinetic's picker the same, plan 79 3.3), Look where there is one, Theme, Invert, Palette (relation, Roll, Color Modes), Rolls chips, Background, the Generate-tab params, and the randomise block: Type, Category, Preset, Settings, the scope buttons and Reset. Style holds the Style-tab params and Post-Processing (the canvas effects stacked on the frame, Add FX up to 8). Animation holds Modulation, Motion Frame and Form, Interaction (Drag, key C) or 3D (Orbit, key C and 3D zoom), the Animation params, camera params and pose slots. Details: [[02-engines-and-schema|Engines and schema]], [[03-scoped-randomise|Scoped randomise]], [[04-motion-and-look-presets|Motion and look presets]].

### The Randomiser tab

Its rolls stand in the rail, so nothing covers the picture being rolled. `#/randomiser` opens Labs on this tab.

| Button | Does |
|---|---|
| Randomize all, and the gear beside it | Rolls everything that is switched on; the gear picks what that is |
| Nine at once | The grid below; pressed again, Back to one |
| Preset, Category, Type, Settings | As on the Generate tab |
| One per group of settings, then the effects' | Rolls that group only |
| Reset to defaults | Back to the preset |

### Nine at once

The piece stands in the middle of a grid with eight variations round it. Play moves all nine.

| You do | You get |
|---|---|
| Press a variation | It becomes the piece, with exactly the settings it shows, and eight new ones are rolled round it |
| Press the middle one, Escape or Back to one | The one piece again |
| Undo | The piece before the pick |

A variation is what the Settings roll gives: every setting moved a little (a Generate style is rolled within its look). The nine take turns within a time budget, so a heavy piece (reaction diffusion, the growing line, dense scanlines) moves its tiles slower and the screen stays quick.

### Still pieces

A preset that does not change over its loop says "still" in the "i" beside Preset. `src/loops/moves.check.mjs` draws the presets it can and fails on one that stands still with no mark.

## Keys

Space plays and pauses. In Labs only:

| Key | Does |
|---|---|
| R | reset to the preset |
| Shift R | Randomize all with the effect chain |
| H or Left, L or Right | previous, next preset |
| K or Up, J or Down | previous, next category |
| C | flips Settings, Grab (the Orbit tool) |
| Z | flips Zoom lock |
| M | shows or hides the modulation dots |
| Shift and \ | hides or shows both rails |
| 0 to 4 on the stage | 0 fits, 1 to 4 zoom to 50, 100, 150 and 200 percent; plus and minus step by 1.25; F shows the fps readout |
| Command Z, Shift Command Z | undo, redo |
| S | Shortcuts |
| Command S | Save: opens the Files window on its name field |

## What it saves

Labs has its own draft slot. A file saved from Labs is written to the file library as a Labs file; the Randomiser writes the same kind. The Library lists a Labs tab: 655 files, one per loop preset (565) and per kinetic preset (90). A file opened from there carries `?preset=<id>&cat=<group>`, which Labs reads once on arrival and writes back on every pick in the address without adding a history step, so Back leaves Labs instead of walking presets.

New motion on Home makes an empty Labs file and opens `#/labs`.

## Phone

Under 768 pixels wide, Labs opens on a start picker, a card titled Labs whose rows are the catalog's sections (it adds Morph). A desktop never shows the picker. The Randomiser is a tab of the rail here too. On a phone's first visit the app opens on the carousel (`#/home/start`), and Labs, Morph and Randomiser are three apps on its carousel. The bottom bar is not drawn on Labs, Morph or Randomiser.

## History

- 2026-11-29: new. Labs had no doc; its parts were described under the retired Parameters panel.

## Build notes

Screen file `src/editor/pages/Labs.jsx`, parts in `src/editor/labs/`. Draft key `kol.editor.labs-draft` (`LABS_DRAFT_KEY`, in `useLabsBoot.js`). Saved file kind `mode: 'labs'`, written by `buildSpec` in `src/editor/compose/useComposeFile.js`. The 655-file pool is built in `src/editor/library/files.js`. The deep link is written with `replaceState` in `src/editor/app/labsAddress.js`. Keys are wired in `useLabsKeys.js` and `Labs.jsx`.

### Screen parts

| Part | File |
|---|---|
| Left rail | `labs/catalog.js`, `labs/useCatalog.js` |
| Stage | `labs/Stage.jsx` |
| Right rail | `pages/Labs.jsx` |
| Transport bar | `labs/Transport.jsx` |
| Preview, Export, Windows | `labs/LabsWindows.jsx` |

### Code map

| File | Holds |
|---|---|
| `src/editor/pages/Labs.jsx` | the screen: shell, rails, keys, start picker |
| `src/editor/labs/engine.js` | the re-exports the Labs screens read |
| `src/editor/labs/catalog.js` | `buildLabsCatalog`, `GROUP_ICONS` |
| `src/editor/labs/useCatalog.js` | folds the catalog into the rail's rows |
| `src/editor/labs/Generative.jsx` | the loop rail: Picker, `GenerativeBody`, the three tabs |
| `src/editor/labs/Generate.jsx` | the generate style rail |
| `src/editor/labs/LineSwellLabs.jsx` | a Line Swell board's page |
| `src/editor/labs/Effect.jsx` | the effect rail and source card: KOL's `EffectBody` and `EffectSourceCard` on fxr's engine; `effectTitle` |
| `src/editor/labs/Kinetic.jsx` | the kinetic type rail |
| `src/editor/labs/Params.jsx`, `Parts.jsx` | `ParamList`, bind dot, modulation list, roll scopes, camera poses, Penrose and Soft forms parts |
| `src/editor/labs/Stage.jsx` | the stage view and on-canvas editors |
| `src/editor/labs/Transport.jsx` | the clock hook and the transport bar |
| `src/editor/labs/LabsWindows.jsx` | the editor windows Labs mounts |
| `src/editor/labs/useLabsBoot.js` | default aspect and loop length once; `LABS_DRAFT_KEY` |
| `src/editor/labs/useLabsKeys.js` | R and Shift R |
| `src/editor/labs/presetStep.js` | step and random levels |
| `src/editor/app/labsAddress.js` | the `?preset=` deep link |
| `src/editor/app/LabsStartPicker.jsx` | the phone's start picker |
