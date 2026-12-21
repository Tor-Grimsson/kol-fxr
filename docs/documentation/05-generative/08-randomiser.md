---
title: The Randomiser
type: guide
status: active
updated: 2026-12-17
verified: 2026-11-29
description: The Randomiser screen at #/randomiser, a short flow that puts a random generator or an effect on a stage and rolls it; its three cards, its live panel with four tabs, what it keeps and what a phone gets.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/screen
aliases:
  - randomiser
  - randomizer
  - randomiser-screen
related:
  - "[[07-labs|Labs]]"
  - "[[03-scoped-randomise|Scoped randomise]]"
  - "[[06-generate-styles|Generate styles and Line Swell]]"
  - "[[../01-frame/01-app-strip-and-addresses|The switcher and addresses]]"
  - "[[../17-phone/INDEX|The phone]]"
  - "[[09-morph|Morph]]"
  - "[[INDEX|Generative]]"
sources:
  - src/editor/pages/Randomiser.jsx
  - src/editor/randomiser/engine.js
  - src/editor/randomiser/Screens.jsx
  - src/editor/randomiser/RailRandomiser.jsx
  - src/editor/KolboxView.jsx
  - src/editor/app/PhoneNav.jsx
  - src/editor/app/GateNarrow.jsx
  - node_modules/@kolkrabbi/kol-shell/src/AppCarousel.jsx
  - src/editor/labs/ModalRollScopes.jsx
  - src/editor/library/files.js
  - src/editor/state/keymap.js
---

# The Randomiser

![[randomiser-screen-live-rail.png]]
*The Randomiser live on Flow, Obstacle flow: the stage at 4:5 and the right rail on its Generate tab.*

`#/randomiser` opens Labs on its Randomiser tab ([[07-labs|Labs]]), on a desk and on a phone (2026-12-17). The screen on this page opens only for a saved Randomiser file (`?open=`) and for the two doors `?start=category` and `?start=effects`.

It is a simplified Labs. You pick a generator, or an image or video to put effects on, and then keep pressing buttons that roll it. There is no tree to browse and nothing is saved unless you save.

| | |
|---|---|
| Route | `#/randomiser`, opened from the main menu's Chromes row (icon refresh). Alt and 5 jumps to it |
| File kind | `randomiser` is a Library tab and a mark on Home; a file saved from this screen is stored with `mode: 'labs'` |
| Session | ephemeral: no draft, nothing autosaved, a reload starts over |
| Stage | 4:5 at first, letterboxed in the room the panel leaves |
| Way in | the main menu's Chromes row, the Randomiser row at the foot of Labs' rail, Command K, the narrow-window card of the Editor, the carousel on the landing |

## The flow

The screen runs three steps. Each of the first two is a card over the stage; the third is the panel.

| Step | Card or panel | Rows |
|---|---|---|
| 1. Entry | card "Randomiser" | Generate, Effects |
| 2. Category | card "Pick a generator" | the 12 Generative types (Scanline, Pattern, Loops, Math, Penrose, Flow, Letter Gap, Line Swell, Drift, Gradients, Soft Forms, 3D Scene), Generate, Insert image or video, Back |
| 3. Live | the right rail, or a bottom rail on a phone | tabs Generate, Effects, Transport, Output |

Under the cards the stage already draws a roll of the dice (a Generate-style layer), so the first screen is never empty. Picking a type puts the first preset of its first family on the stage (`firstPresetPatch`), or on a layer of the same kind swaps it in place. Generate picks a style and one of its presets and rolls it. Effects asks for the media first (From library, Upload, Camera, Back) and then opens the effect list. A door in the address skips the card: `?start=category` opens step 2, `?start=effects` the Effects flow, `?preset=<id>&cat=<group>` lands live on a preset, `?open=` opens a file live.

## The live panel

The header is the generator and preset names (the generator on top), a chevron that collapses the panel, and Start over.

| Tab | Controls |
|---|---|
| Generate (a loop) | Preset (shuffles the preset), Generator (reopens the generator list), Randomize all, What Randomize all rolls (gear), Reset to defaults (R), one button per scope, Re-trigger (rewinds) |
| Generate (a generate style) | Preset, Style, Randomize all, Generator, Reset to defaults |
| Effects | Add effect (categories, then effects, as listed in [[../06-effects/02-effects-catalog|the effects catalog]]), Randomize, then the chain in render order: a row removes its effect and its scopes sit under it |
| Transport | Play and Pause, Loop length, Stop, Rewind, and the 2, 4, 8 and 16 second chips |
| Output | aspects 9:16, 3:5, 4:5, 1:1, then 5:4, 5:3, 16:9 and Fill; Save, Download, Hide UI, Start over |

A picture layer has no Generate tab. The Effects tab is absent where the layer takes none, and the Transport tab where the motion pack is off. Collapsed, the panel is a row of pills: the preset name, Randomize all, Download (PNG at 2x), Hide UI, and Fill the screen. Hide UI leaves only the stage; a tap anywhere brings it back.

R resets and Shift R rolls everything with the effect chain, the same keys as Labs. A tap on the stage plays and pauses (not on Penrose, whose presses are the piece); two fingers pinch about their midpoint and move the stage until Start over. What each roll button changes is in [[03-scoped-randomise|Scoped randomise]].

The Generate and Effects tabs' rolls are the same ones as Labs' Randomiser tab ([[07-labs|Labs]]).

## What it keeps

Nothing by default. Save (Output tab) opens the Files window on the name field, and the file is written with `mode: 'labs'` because the save reads the mounted chrome and names Labs for both. The Library has a Randomiser tab listing the same 655 preset pool as Labs (565 loop presets and 90 kinetic presets); an item opens here on its pick through `?preset=`.

## A phone

A phone does not open on the Randomiser. A phone opens on the carousel (`#/home/start`) on its first visit and on Recents after, and the carousel's app carousel lists Labs, Morph and Randomiser as three apps. What the Randomiser does for a phone is its frame: under 768 pixels, or on a touch device, its cards and panel become a rail along the bottom edge, with a grab handle, as tall as its rows and no taller than the room under a full-width stage; a swipe down on the head closes a card. The bottom tab bar is not drawn on it (the phone bar leaves out the Randomiser), and a small mark in the stage's top left opens the main menu because the switcher steps aside.

The Editor under 1024 pixels shows a card, "Needs a window at least 1024 wide", with the line "Labs and the randomiser work at this size." and two doors, Labs and Randomiser.

## History

- 2026-12-17: the address opens Labs' Randomiser tab; this screen is left for saved files and the two doors.
- 2026-11-29: new. The code header of the Kolbox view still says a phone opens on the Randomiser; the code opens the landing.

## Build notes

Screen file `src/editor/pages/Randomiser.jsx`, with `src/editor/randomiser/`. The session is ephemeral through `persistDraft={false}`. The save names Labs through `buildSpec` in `src/editor/compose/useComposeFile.js`. The carousel is `node_modules/@kolkrabbi/kol-shell/src/AppCarousel.jsx`; `PhoneNav` (`src/editor/app/PhoneNav.jsx`) leaves out `/randomiser`. The stale header is in `src/editor/KolboxView.jsx`.

### Code map

| File | Holds |
|---|---|
| `src/editor/pages/Randomiser.jsx` | the screen: providers, the three steps, the stage's pinch and tap |
| `src/editor/randomiser/engine.js` | re-exports from the engine, as Labs' does |
| `src/editor/randomiser/Screens.jsx` | `EntryScreen`, `CategoryScreen`, `EffectScreen`, `SourceScreen` over KOL's `RandomiserScreens`, with the rail cap and the way out |
| `src/editor/randomiser/RailRandomiser.jsx` | the live panel's `engine` (rolls, chain, clock, save, download) for KOL's `RailRandomiser`, which draws the header, four tabs and collapsed pills |
| `src/editor/labs/ModalRollScopes.jsx` | the Randomize all rolls window, shared with Labs |
| `src/editor/generate/labsGenerate.js` | `randomGenerate`, `rollGenerate`, `generatePatch` |
| `src/editor/params/rolls.jsx` | the roll functions the buttons call |
| `src/editor/app/GateNarrow.jsx` | the Editor's narrow-window card with the Randomiser door |
