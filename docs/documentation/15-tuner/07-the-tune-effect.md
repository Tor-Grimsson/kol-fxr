---
title: The Tune effect
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: "The Tuner's board in place on a shape in the Editor (Effects, Tune) and on a letter in Type: how it opens, what Done writes, Open in Tuner."
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - tune-effect
sources:
  - src/editor/shell/Properties.jsx
  - src/editor/shell/tune/TuneMode.jsx
  - src/editor/shell/tune/store.js
  - src/editor/compose/tune.js
  - src/tune/TuneMode.jsx
  - src/tune/tunerFiles.js
  - src/typelab/tuneLetter.js
  - src/typelab/TypeScreen.jsx
  - src/typelab/RailSections.jsx
related:
  - "[[INDEX|Tuner]]"
  - "[[01-the-screen|The Tuner screen]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[08-files|The Tuner's files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../14-type/INDEX|Type]]"
---

# The Tune effect

The Tuner's board and panels, used in place on one form that belongs to another screen. Two screens feed it: the Editor feeds it a shape, Type feeds it a letter. The Tuner screen is the third place it opens ([[01-the-screen|the screen]]). The Effects menu the Editor adds it from is described in [[../06-effects/INDEX|Effects]]; the lab a letter comes from is [[../14-type/INDEX|Type]].

| Place | Opens from | Feeds in | Done writes |
|---|---|---|---|
| The Tuner screen | The Tuner (main menu, Chromes), `#/tune` | A new form, a file, a handed form | Nothing to hand out: it saves as it goes |
| A shape in the Editor | Effects, Tune | The shape's outline | The shape's Tune row |
| A letter in Type | Tune in the letter section | The letter's outline | The letter's drawn outline |

In both feeds the mode is the same: the board over the canvas, and the right rail swapped for the Tune rail. That rail has the title Tune (with a chevron), Cancel and Done, the Generate and Modify tabs and the panels ([[02-system|System]], [[03-the-tuner|the Tuner]]), with the 24 rolls under System's panel. Escape cancels, H shows the form alone, Cmd+Z undoes a change of settings. While it is up, the screen's own keys stand down except inside the rail.

## On a shape in the Editor

| Step | What happens |
|---|---|
| Open | In the right rail, Effects, the plus button, Tune. It is greyed unless the selection holds a shape with a closed outline or a closed path of two or more nodes. With several layers selected it opens on the first it can tune, and the others come along |
| Inside | The layer's outline is the form; Modify reads it as the source. Nothing is written while inside |
| Done | Writes the layer's **Tune row**: `amount`, `mode`, `settings`, the Modify source, and `rings`, the tuned form as real geometry fitted to the layer's box. One undo step. The layer keeps its own shape; the row changes what its body draws. A form that cannot be drawn keeps the mode open |
| Cancel, or Escape | Leaves with nothing written |
| Several layers | Each of them gets its own Tune row with the same settings, fitted to its own box; in Modify on the layers' own outlines, each reads its own |

The row sits in the Effects list like the others, with the eye and the minus. Clicking it opens the mode on the row's values. It stores `amount`, 0 to 100: at 100 the layer draws the tuned rings, at 0 its own outline, between them a morph. Done writes 100, and no control in the Editor or the Tuner sets another value today.

### Open in Tuner

Right-click a Tune row: **Open in Tuner**. It hands the row's settings to the Tuner screen as a new form (`#/tune/<id>`), the layer's outline its source as an SVG file (a row that was read from a file keeps that file). The form is the Tuner's from there: it becomes a file of its own when it saves, and the layer is never written.

### From a saved form…

In the Tune rail, click the title Tune. The menu lists the library's tuned forms, read when it opens; it is greyed when there are none. A pick loads that form's mode, settings and amount into the visit. The shape given in stays the source.

## On a letter in Type

| Step | What happens |
|---|---|
| Open | The **Tune** row in the letter section of the right rail (no eye, no minus), or Tools, Tune under the wave mark. From a string it goes into the letter in work first |
| The form | The letter's outline, with its overlapping strokes united (a generated letter is strokes laid over each other, and the Tuner would read an overlap as a hole), as an SVG of its ink box in font units |
| Start | A letter never tuned opens in Modify with its own outline as the source. A tuned letter opens on the outline it had before it was last tuned, with the settings where they were left |
| Done | **Bakes** the letter: the tuned outline becomes the letter's drawn outline, one undo step, its advance unchanged. The settings are kept on the letter for next time |
| Cancel, or Escape | Writes nothing |
| Undo it | The section "`<letter>` is drawn" has **Reset to generated** (and **Reset to spline** when the letter had a spline before) |

The result is fitted to the letter's own ink box, so the letter keeps its place and metrics. A tuned letter is a drawn outline: the parameters stop moving it ([[../14-type/INDEX|Type]]).

## Build notes

| File | What it holds |
|---|---|
| `src/tune/TuneMode.jsx` | `TuneStage` and `TuneRail`: the mode in place, Cancel and Done, From a saved form… |
| `src/editor/shell/tune/TuneMode.jsx` | The Editor's feed: `openTune`, `openInTuner`, Done writing the Tune row |
| `src/editor/shell/tune/store.js` | The Editor's own visit of the mode |
| `src/editor/compose/tune.js` | The Tune row: `tunable`, `outlineSvg`, `fitRings`, `morphRings`, `tuneBody` |
| `src/editor/shell/Properties.jsx` | The Effects menu's Tune row, the Tune row's menu (Open in Tuner) |
| `src/typelab/tuneLetter.js` | Type's feed: `letterForm` (the letter in), `tunedContours` (the result out) |
| `src/typelab/TypeScreen.jsx` | `openTune` and `tuneDone`, the letter's override |
| `src/typelab/RailSections.jsx` | The Tune row and the Reset buttons in the letter section |

### Which file feeds which place

| Place | Code |
|---|---|
| The Tuner screen | `src/tune/TunerScreen.jsx` |
| A shape in the Editor | `src/editor/shell/tune/TuneMode.jsx` |
| A letter in Type | `src/typelab/tuneLetter.js`, `src/typelab/TypeScreen.jsx` |
