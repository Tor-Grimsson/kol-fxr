---
title: Making in Labs
type: guide
status: active
updated: 2026-12-29
verified: 2026-12-17
description: Labs on a phone as a user meets it since plans 102 and 103. The picture is the screen, the top bar names the piece, one rail with three rests holds the rest. What one finger does, how to pick, change, roll, play and export.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-labs-walk
sources:
  - src/editor/pages/Labs.jsx
  - src/editor/phone/WorkHead.jsx
  - src/editor/phone/TouchRows.jsx
  - src/editor/labs/Stage.jsx
  - src/editor/labs/FromPicture.jsx
  - src/editor/phone/touch.js
  - src/editor/phone/phone.css
related:
  - "[[INDEX|Navigation]]"
  - "[[04-findings|Findings]]"
  - "[[03-morph-and-randomiser|Morph and the Randomiser]]"
---

# Making in Labs

## What the screen is made of

Measured at 390 by 844, in an emulated phone (plan 102, 2026-12-17). The 2026-12-17 walk of the old screen, where the picture was 4 % of the screen, is in [[04-findings|Findings]].

| Part | Where | Holds |
|---|---|---|
| Stage | The whole screen, behind everything | The picture, under the top bar, 16 from the sides: 358 by 448 for a 4:5 frame |
| Top bar | 0 to 52, no band: each control on its own round ground, the picture between them | The piece's name (preset over family; a tap opens the catalog), the previous and next preset, Export, More |
| Rail | Over the stage, from the foot | The handle; one row with Play, the loop length, Undo, Redo and Grab (pieces with a camera or a drag rig) at the left and Roll at the right; then the tabs and the settings |
| Bar | 21 off the foot | Home, Files, Chrome, More, only while the rail is at its bottom rest |

More holds Preview, Save, File, To start, and the other places (Home, Morph, Randomiser; the last opens the Randomiser tab here).

## The rail's three rests

| Rest | Height at 390 by 844 | You see |
|---|---|---|
| Bottom | 163: the handle and the head row, the bar under them | The whole picture |
| Half | 380 (45 % of the screen) | The picture down to 464, 86 % of a 4:5 frame; the tabs and four or five settings |
| Whole | Up to the top bar | The settings, the picture behind |

A tap on the handle steps bottom, half, whole and back. A drag on the handle (or the head row's empty space) moves it, and it settles on the nearest rest; a flick goes to the end. A swipe down on the settings while they are scrolled to their top lowers it. Each screen keeps its own rest, saved on the device under `fxr.phone.rest`.

## Pick and change a piece

| You do | You get |
|---|---|
| Open Labs on an empty stage | The rail opens whole on the catalog: From a picture, Effects, Generative, Morph, Vector, Composition |
| Tap the name at the top (a second tap closes it) | The catalog, open on the family of the piece on the stage, that piece lit; All goes back to the sections. The title, Done and All stay in place while the list scrolls |
| Close the catalog | Done, or a swipe down: on the handle, the head row or the catalog's title at any scroll, on the list from its top. With nothing chosen it stays, and has no Done: the arrow by the title goes to Home |
| Tap a family | Its first preset runs, the catalog closes, the rail goes back to its rest |
| Tap the arrows at the top | The previous or next preset, 44 wide each |
| Tap Roll | The settings roll, if the finger lifts on the button. A hold fills the button over 450 ms, then lists every roll and Reset to defaults |

## Start from a picture

| You do | You get |
|---|---|
| Tap From a picture, first in the catalog | Upload (your photos and the camera) and Library |
| Pick a picture or a clip | It stands at the top; under it a tile for each of 18 tools, drawn from it: Piano, Piano half, Relief, Inverted, Swell, Warp, Radial, Moire, seven Generate styles, and the effects Dither, Halftone Dither and ASCII |
| Tap a tile | That tool is on the stage with your picture, playing |
| Change to another tool | The picture goes with you |

On a desk From a picture is the left rail's first row, and its tiles open in the right rail. The picture sits at the top of a tool's Generate tab, with Upload, Library and Remove, and Fit, Size, Left right and Up down.

## An Interface board

A tap picks a slot, and the Rail's Generate tab holds its widget, size and knobs. A drag on a slot puts it in another's place. Roll is Shuffle ([[../05-generative/10-interface|Interface]]).

## Tune it

The tabs are Generate, Style, Animation and Randomiser (Effect and Motion on an effect; Line Swell has no Style; Generate has Generate and Animation only; no Randomiser on Type or an effect). On a phone the Generate tab has no Type, Category or Preset rows (the name and the arrows do that), no "i", and no keyboard hints. Off and On are a switch. Every label is whole, and a slider has its label above it and the rail's width.

| You do | You get |
|---|---|
| Drag a slider | The rest of the rail goes; that slider and its value stay over the picture until the finger lifts |
| Move the finger off the track while dragging | The value moves slower: half speed at 40, a tenth at 120, the speed shown over the track |
| Tap a slider | The value goes to the place tapped |
| Tap a value | It takes typing, with the number keyboard |
| Tap the arrow at either side of a dropdown | The previous or next option, round the ends, without opening it |

On the Generate tab the colours stand first: Theme, Palette with its roll as a dice beside the field, Rolls (which colours a roll changes) as joined buttons, and Invert.

Two panels are the design system's own, and their dropdowns have no arrows: Line Swell's and Kinetic's.

## The Randomiser tab

The Randomiser's rolls for the piece on the stage, as large buttons: Randomize all (the sliders button beside it picks what it rolls), Nine at once (the piece and eight variations as a grid; a tap makes one the piece), Preset, Category, Type, Settings, each group of settings, the effects when the piece has any, and Reset to defaults. The Randomiser's address and its rows in More open Labs on this tab.

## Touch the picture

| You do | You get |
|---|---|
| Two fingers | Zoom and move the picture. One finger never moves it |
| Double tap | The picture goes back to its place |
| One finger across a piece that reads the pointer (Penrose, Drift, Soft Forms and others) | The piece answers, as it does to a mouse |
| One finger across any other piece | Two of its sliders move, X across and Y up, their values shown at the finger; one Undo puts both back |
| Hold still for half a second | The top bar, the rail and the bar go until the finger lifts (on Penrose only outside the picture) |

Which two sliders is set in Animation, Touch: X and Y, each with Off. It starts on the piece's first two and is kept with the piece.

## Play and export

| You do | You get |
|---|---|
| Tap Play in the head | Plays; the same button pauses |
| Tap the length chip | The lengths (1 to 30 s) and Loop |
| Tap Export at the top | The export window in one column: What, Format, Scale, then the preview, Export at the foot |
