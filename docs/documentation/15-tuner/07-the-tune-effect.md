---
title: The Tune effect
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-21
description: "Generate and Tune in place on a shape in the Editor (the layer's menu, Tune) and on a letter in Type: how they open, what Done writes, Open as LYR file, From a saved form…."
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - tune-effect
sources:
  - src/editor/shell/Properties.jsx
  - src/editor/shell/layers/LayerMenu.jsx
  - src/editor/shell/tune/TuneMode.jsx
  - src/editor/shell/tune/store.js
  - src/editor/compose/tune.js
  - src/lyr/formLayer.js
  - src/tune/TuneMode.jsx
  - src/tune/tunerFiles.js
  - src/typelab/tuneLetter.js
  - src/typelab/TypeScreen.jsx
  - src/typelab/RailSections.jsx
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../14-type/INDEX|Type]]"
---

# The Tune effect

The tools' board and settings, used in place on one form that belongs to another screen. Two screens feed it: the Editor feeds it a shape or a form layer, Type feeds it a letter. In the Editor this is the only way the tools open, since the Tuner screen retired ([[01-the-screen|where the tools open]]). The Effects list its row sits in is described in [[../06-effects/INDEX|Effects]]; the lab a letter comes from is [[../14-type/INDEX|Type]].

| Place | Opens from | Feeds in | Done writes |
|---|---|---|---|
| A shape in the Editor | The layer's menu, Tune or Form; the Tools menu, Tune… or Form… | The shape's outline, or a new form | The layer's Tune row; for a new form, the layer with it |
| A letter in Type | Effects, Tune, in the right rail | The letter's outline | The letter's drawn outline |

In both feeds the mode is the same: the board over the canvas, and the right rail swapped for the Tune rail. That Rail has the title Generate or Tune (with a chevron), Cancel and Done, and the settings ([[02-system|System]], [[03-the-tuner|Tune's settings]]). There is no tab: the tool opens as the one or the other. The left Rail shows the tool's own list in place of Layers ([[01-the-screen|where the tools open]]). Escape cancels, H shows the form alone, Cmd+Z undoes a change of settings. While it is up, the screen's own keys stand down except inside the rail.

## On a shape in the Editor

| Step | What happens |
|---|---|
| Open | Right-click the layer, on the canvas or in Layers, then Tune; or select it, then Tools, Tune…. It is greyed unless the selection holds a shape with a closed outline or a closed path of two or more nodes. With several layers selected it opens on the first it can tune, and the others come along |
| Inside | The layer's outline is the form; Modify reads it as the source. Nothing is written while inside |
| Done | Writes the layer's **Tune row**: `amount`, `mode`, `settings`, the Modify source, `rings` (the tuned form as real geometry fitted to the layer's box) and `enginePath` (the generator's own path, `{ d, fillRule, s: [sx, sy, tx, ty] }`, fitted the same way). One undo step. The layer keeps its own shape; the row changes what its body draws. A form that cannot be drawn keeps the mode open |
| Cancel, or Escape | Leaves with nothing written |
| Several layers | Each of them gets its own Tune row with the same settings, fitted to its own box; in Modify on the layers' own outlines, each reads its own |

The row sits in the Effects list like the others, with the eye and the minus. Clicking it opens the mode on the row's values. It stores `amount`, 0 to 100: at 100 the layer's fill paints `enginePath`, the generator's own path (the rings stay its geometry for strokes, hits and booleans), at 0 its own outline, between them a morph. A vector effect on the layer, or a row saved before `enginePath` was kept, paints the rings instead. Done writes 100, and no control in the Editor or the Tuner sets another value today.

### Open as LYR file

Right-click a Tune row: **Open as LYR file**. It makes a new LYR file whose form layer carries the row's settings, the layer's outline its source as an SVG file (a row that was read from a file keeps that file), and opens it ([[08-files|files]]). The new file is its own from there, and the original layer is never written. Back and Forward come back to it as itself, under its name.

### From a saved form…

In the right Rail, click the title (Generate or Tune). The menu lists the library's saved tune forms, read when it opens; it is greyed when there are none. A pick loads that form's mode, settings and amount into the visit. The shape given in stays the source.

## On a letter in Type

| Step | What happens |
|---|---|
| Open | Effects, plus, **Tune** in the right rail, or its row once added, or Tools, Tune under the wave mark. It opens as the Editor's effect settings: a popover beside the row, the canvas and the rails staying. From a string it goes into the letter in work first |
| The form | The letter's outline, with its overlapping strokes united (a generated letter is strokes laid over each other, and the Tuner would read an overlap as a hole), as an SVG of its ink box in font units |
| Start | A letter never tuned opens in Modify with its own outline as the source. A tuned letter opens on the outline it had before it was last tuned, with the settings where they were left |
| The rows | Generate and Modify as tabs, their settings under Form and Layout or Form and Corners, and only the rows that change the letter: not the board's Guides (Size among them) and Reference, nor Angle, Read, Ends, Harmonize and Curve drift, which never move a letter |
| While open | The letter on the canvas is the result, live |
| Close | Keeps it: the tuned outline becomes the letter's drawn outline, one undo step, its advance unchanged. Closed with nothing changed, the letter is as it was |
| Eye, minus | The Tune row's eye shows the letter as before Tune and back; its minus takes Tune off, one undo step |

The result is fitted to the letter's own ink box, so the letter keeps its place and metrics. A tuned letter is a drawn outline: the parameters stop moving it ([[../14-type/INDEX|Type]]).

## Build notes

| File | What it holds |
|---|---|
| `src/tune/TuneMode.jsx` | `TuneStage`, `TuneRail` and `TuneLeft`: the mode in place, Cancel and Done, From a saved form…, Open in Tune |
| `src/editor/shell/tune/TuneMode.jsx` | The Editor's feed: `openTune`, `openForm` (a form with no layer yet), `openInTuner` (Open as LYR file), Done writing the Tune row or making the layer |
| `src/editor/shell/tune/forms.js` | `startForm`: the tool on a new form |
| `src/editor/shell/tune/store.js` | The Editor's own visit of the mode |
| `src/editor/compose/tune.js` | The Tune row: `tunable`, `outlineSvg`, `fitRings`, `morphRings`, `tuneBody` |
| `src/editor/shell/Properties.jsx` | The Tune row, its menu (Open as LYR file) |
| `src/editor/shell/layers/LayerMenu.jsx` | Tune and Form in the layer's menu |
| `src/typelab/tuneLetter.js` | Type's feed: `letterForm` (the letter in), `tunedContours` (the result out) |
| `src/typelab/TypeScreen.jsx` | `openTune` and `tuneDone`, the letter's override |
| `src/typelab/RailSections.jsx` | The Tune row and the Reset buttons in the letter section |

### Which file feeds which place

| Place | Code |
|---|---|
| A shape in the Editor | `src/editor/shell/tune/TuneMode.jsx` |
| A letter in Type | `src/typelab/tuneLetter.js`, `src/typelab/TypeScreen.jsx` |
