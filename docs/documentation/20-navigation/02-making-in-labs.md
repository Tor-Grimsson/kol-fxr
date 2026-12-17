---
title: Making in Labs
type: guide
status: active
updated: 2026-12-17
verified: 2026-12-17
description: Labs on a phone as a user meets it since plan 102. The picture is the screen, the top bar names the piece, one rail with three rests holds the rest. How to pick, change, play and export, and how much of the picture stays in sight.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-labs-walk
sources:
  - src/editor/pages/Labs.jsx
  - src/editor/phone/PhoneRail.jsx
  - src/editor/phone/PhoneParts.jsx
  - src/editor/labs/Stage.jsx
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
| Stage | The whole screen, behind everything | The picture, full width under the top bar: 374 by 467 for a 4:5 frame, from 60 |
| Top bar | 0 to 52 | The piece's name (preset over family; a tap opens the catalog), the previous and next preset, Export, More |
| Rail | Over the stage, from the foot | The handle; one row of Play, the loop length, Undo, Redo, Grab (pieces with a camera or a drag rig) and Roll; then the tabs and the settings |
| Bar | 21 off the foot | Home, File, Labs, Morph, More, only while the rail is at its bottom rest |

More holds Preview, Save, File, To start, and the other places (Home, Morph, Randomiser).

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
| Open Labs on an empty stage | The rail opens whole on the catalog: Color, Effects, Generative, Morph, Vector, Composition, Randomiser |
| Tap the name at the top | The catalog, open on the family of the piece on the stage, that piece lit; All goes back to the sections; Done closes it |
| Tap a family | Its first preset runs, the catalog closes, the rail goes back to its rest |
| Tap the arrows at the top | The previous or next preset, 44 wide each |
| Tap Roll | The settings roll; a long press lists every roll (settings, preset, category, type, each scope) and Reset to defaults |

## Tune it

The tabs are Generate, Style and Animation (Effect and Motion on an effect). On a phone the Generate tab has no Type, Category or Preset rows (the name and the arrows do that), no "i", and no keyboard hints. Off and On are a switch. Every label is whole, and a slider has its label above it and the rail's width.

While a slider is dragged, the rest of the rail goes: only that slider and its value stay, over the picture, until the finger lifts.

## Move the picture

Two fingers zoom and move it; one finger moves it too, except on Penrose (whose presses are the piece), under Grab and while an on-canvas editor is up. A double tap puts it back. A tap no longer plays: Play is in the rail's head.

## Play and export

| You do | You get |
|---|---|
| Tap Play in the head | Plays; the same button pauses |
| Tap the length chip | The lengths (1 to 30 s) and Loop |
| Tap Export at the top | The export window in one column: What, Format, Scale, then the preview, Export at the foot |
