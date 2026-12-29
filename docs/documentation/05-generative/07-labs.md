---
title: Labs
type: guide
status: active
updated: 2026-12-29
verified: 2026-11-29
description: The Labs screen at #/labs, one generator or effect on a stage in the Editor's chrome, with the Effects or Generative switch and the frame in the right rail; what is on screen, the keys, what it saves and how a file of it opens.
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
  - "[[10-interface|Interface]]"
sources:
  - src/editor/pages/Labs.jsx
  - src/editor/labs/catalog.js
  - src/editor/labs/useCatalog.js
  - src/editor/labs/Generative.jsx
  - src/editor/labs/Generate.jsx
  - src/editor/labs/Effect.jsx
  - src/editor/labs/Kinetic.jsx
  - src/editor/labs/LineSwellLabs.jsx
  - src/editor/labs/InterfaceLabs.jsx
  - src/editor/labs/BoardOverlay.jsx
  - src/editor/labs/Stage.jsx
  - src/editor/labs/Transport.jsx
  - src/editor/labs/LabsWindows.jsx
  - src/editor/labs/useLabsBoot.js
  - src/editor/app/labsAddress.js
  - src/editor/app/LabsStartPicker.jsx
  - src/editor/ui/MenuMain.jsx
  - src/editor/ui/LeftRail.jsx
  - src/editor/ui/layerRows.js
  - src/editor/app/sampleMedia.js
  - src/editor/compose/build.js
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
| Route | `#/labs`, opened from the main menu's Screens row (icon globe) or Home's Labs tile. Alt and 4 jumps to it |
| File kind | `labs`: a saved Labs file stores `mode: 'labs'` |
| One layer | the stage holds one layer; a pick swaps it, it never stacks |
| Draft | its own slot, never the Editor's |
| On a phone | opens on a start picker card instead of a rail; see Phone below |

## The screen

Labs wears the Editor's chrome (plan 115 4.1 to 4.3): the same shell, left rail, right-rail top row and dock, with Labs' own body in the right rail.

| Part | What it is |
|---|---|
| Left rail | the file's name and its place, then Pages and Layers; the catalog rows are gone |
| Stage | the output of the one layer, with its on-canvas editors |
| Right rail | the Editor's top row, then the Effects or Generative switch and the page's settings |
| Dock | kol-shell's Transport alone: play and pause, rewind, stop, time, loop |
| Toolbar | the dice, a split button that rolls |
| Windows | Output, File, Shortcuts, Settings, Media, the bake, Files, Color Modes |

### Left rail

The Editor's (`ui/LeftRail.jsx`, the Layers rows from `ui/layerRows.js`): the file's name, its place (a saved file's folder, a link to `#/home?place=<folder id>`), Pages, Layers. "From a picture" and Color are not rows any more. The switcher's Picture button above Settings asks for the picture again (below). With an empty stage and no `?preset=` in the address, a desktop Labs opens on Flow; a phone does not.

On a phone the catalog still builds the start picker's rows, and Morph has its own screen ([[09-morph|Morph]]); the Morph row opens `#/morph`.

### Right rail

The top row is `RightRailTop` with zoom and play, the Editor's seven parts (Account, Present, Play options, Export, Design, Prototype, Zoom). Under it a two-chip switch, Effects or Generative: a page is one or the other, never both.

| Choice | What it does |
|---|---|
| Effects | makes an empty picture, so the source card asks where it comes from; an effect picker under the switch lists the effect kinds, each a submenu of its effects |
| Generative | opens Flow, one generative layer (a loop, Generate, Para Type or kinetic type) |

The head reads Effects or Generative with the kind. The source card has From the app (the app's own pictures, `APP_PICTURES` in `app/sampleMedia.js`), From library (the media bucket), Upload, and Camera. The switcher's Picture button above Settings (`LABS_FOOT` in `KolboxView.jsx`) opens the same card again.

The **Frame** section sits in the rail under the choice:

| Control | On | Does |
|---|---|---|
| Ratio | every page | the page's aspect |
| Fill | a picture | Fit, Fill or Stretch |
| Focus | a picture | KOL's `OriginPicker`; stored as `layer.focus`, read in `compose/build.js` (`mediaBox`, `focusOf`), so the stage, the effect chain and the SVG export follow it |

Theme, Invert, Palette, Rolls, the roll buttons and the Roll tab are no longer on the desk (the phone is unchanged, and the seed stays). Color Modes opens from Tools in the menu, as in the Editor.

Tabs depend on the layer:

| Layer | Tabs |
|---|---|
| a loop or Generate or Para Type | Generate, Style, Animation (Generate has no Style) |
| a Line Swell loop | none: its board's own panel |
| an Interface board | Generate, Style, Animation; the picked slot at the top of Generate ([[10-interface\|Interface]]) |
| an effect on a photo | Effect, Motion |
| a kinetic type | its own composer |

On a loop, Generate holds Type, Category and Preset, each a stepper with the previous and next arrows, round the ends, labels beside (Preset with the info button; Kinetic's picker the same, plan 79 3.3), Look where there is one, Background and the Generate-tab params. Style holds the Style-tab params and Post-Processing (the canvas effects stacked on the frame, Add FX up to 8). Animation holds Modulation, Motion Frame and Form, Interaction (Drag, key C) or 3D (Orbit, key C and 3D zoom), the Animation params, camera params and pose slots. Details: [[02-engines-and-schema|Engines and schema]], [[03-scoped-randomise|Scoped randomise]], [[04-motion-and-look-presets|Motion and look presets]].

### The dice

The foot of the toolbar holds `LabsDice` (`labs/Transport.jsx`), a KOL `ToolSplit`. A press rolls the settings; the arrow lists Roll settings, Preset, Category, Type, each scope and Reset. Each row rolls its part, as described in [[03-scoped-randomise|Scoped randomise]]. On an Interface board a press is Shuffle.

### The Randomiser tab

On the phone only; the desk rolls from the dice above. Its rolls stand in the rail, so nothing covers the picture being rolled. `#/randomiser` opens Labs on this tab.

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

Labs has its own draft slot. A file saved from Labs is written to the file library as a Labs file; the Randomiser writes the same kind. The Library lists a Labs tab: 659 files, one per loop preset (569) and per kinetic preset (90). A file opened from there carries `?preset=<id>&cat=<group>`, which Labs reads once on arrival and writes back on every pick in the address without adding a history step, so Back leaves Labs instead of walking presets.

New Labs on Home makes an empty Labs file and opens `#/labs`. Randomiser and Morph files are Labs files and open here too.

## Phone

On mobile Labs opens on its catalog in the rail, under the title Labs (it adds Morph). A desktop never shows the picker. The Randomiser is a tab of the rail here too. When the bottom bar shows is in [[../17-phone/02-the-rest-of-the-app-on-a-phone|The rest of the app on mobile]].

## History

- 2026-11-29: new. Labs had no doc; its parts were described under the retired Parameters panel.

## Build notes

Screen file `src/editor/pages/Labs.jsx`, parts in `src/editor/labs/`. Draft key `kol.editor.labs-draft` (`LABS_DRAFT_KEY`, in `useLabsBoot.js`). Saved file kind `mode: 'labs'`, written by `buildSpec` in `src/editor/compose/useComposeFile.js`. The 659-file pool is built in `src/editor/library/files.js`. The deep link is written with `replaceState` in `src/editor/app/labsAddress.js`. Keys are wired in `useLabsKeys.js` and `Labs.jsx`.

### Screen parts

| Part | File |
|---|---|
| Left rail | `ui/LeftRail.jsx`, `ui/layerRows.js`; the phone picker `labs/catalog.js`, `labs/useCatalog.js` |
| Stage | `labs/Stage.jsx` |
| Right rail, Frame | `pages/Labs.jsx` |
| Dock and dice | `labs/Transport.jsx` (`LabsDice`) |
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
| `src/editor/labs/InterfaceLabs.jsx`, `BoardOverlay.jsx`, `boardEdit.js` | the Interface board: its slot's rows, the press and drag on the stage, its rolls |
| `src/editor/labs/Effect.jsx` | the effect rail and source card (with From the app): KOL's `EffectBody` and `EffectSourceCard` on fxr's engine; `effectTitle` |
| `src/editor/labs/Kinetic.jsx` | the kinetic type rail |
| `src/editor/labs/Params.jsx`, `Parts.jsx` | `ParamList`, bind dot, modulation list, roll scopes, camera poses, Penrose and Soft forms parts |
| `src/editor/labs/Stage.jsx` | the stage view and on-canvas editors |
| `src/editor/labs/Transport.jsx` | the clock hook, the transport bar and `LabsDice` |
| `src/editor/labs/LabsWindows.jsx` | the editor windows Labs mounts |
| `src/editor/labs/useLabsBoot.js` | default aspect and loop length once; `LABS_DRAFT_KEY` |
| `src/editor/labs/useLabsKeys.js` | R and Shift R |
| `src/editor/labs/presetStep.js` | step and random levels |
| `src/editor/app/labsAddress.js` | the `?preset=` deep link |
| `src/editor/app/LabsStartPicker.jsx` | the phone's start picker |
