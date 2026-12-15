---
title: Tuner
type: index
status: active
updated: 2026-12-03
verified: 2026-11-29
description: "The Tuner: System (Generate) and the Tuner (Modify) on one board, its library and export frame, the Tune effect on a shape and a letter, and the engine."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner
sources:
  - src/editor/pages/Tuner.jsx
  - src/tune/TunerScreen.jsx
  - src/tune/engine/index.js
related:
  - "[[01-the-screen|The Tuner screen]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|The Tuner's files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[../14-type/INDEX|Type]]"
  - "[[../16-construction/INDEX|construction]]"
  - "[[../04-editor/03-layers|layers]]"
---

# Tuner

The Tuner is one screen (`#/tune`, opened from the main menu's Chromes row) with two tools on one board. **System** (the Generate tab) builds a mark from a few measures: handles to drag on the board, and 24 rolls to start from. **The Tuner** (the Modify tab) reads a form from an SVG or an image and rebuilds it from circles and straight lines, with every radius moved onto one ladder. To tune a form is to make its curves out of circles whose sizes are all in proportion.

![[tuner-generate-screen.png]]
*System in Generate: the 24 rolls at the left, the board, the panel at the right.*

The same board and panels open in two other places, as the Tune effect: on a shape in the Editor and on a letter in Type. A form is a library file of kind `tune`, saved as you go.

| Doc | What it holds |
|---|---|
| [[01-the-screen\|The Tuner screen]] | The route, the two rails, the form's menu, keys, autosave, undo and Reset |
| [[02-system\|System]] | Generate: the measures, the 24 rolls, the six handles, the 29 settings |
| [[03-the-tuner\|The Tuner's settings]] | Modify: what tuning means, presets, simple and advanced, effect as a percent, the 32 settings, the Readout |
| [[04-the-board\|The board]] | What is drawn and in which mark, Show's five steps, Construction, H and Space |
| [[05-sources-and-library\|Sources and the library]] | A file, a drop, From the library… (151 marks), the caller's form |
| [[06-export\|Export frame]] | The 9 ratios, fit, colours, SVG and PNG |
| [[07-the-tune-effect\|The Tune effect]] | In place on a shape and on a letter; Open in Tuner; From a saved form… |
| [[08-files\|The Tuner's files]] | A tuned form as a file; Home's Tuner place; the Library's 24 examples |
| [[09-the-engine\|The Tuner's engine]] | Where the code lives and came from, the two checks, the two SVG readers |

The six construction marks the board is drawn with are in [[../16-construction/INDEX|construction]]. A letter in the [[../14-type/INDEX|Type]] lab can be tuned the same way, through the Tune effect.

## Build notes

| Folder or file | Holds |
|---|---|
| `src/tune/` | The screen, the board, the panels, the store, the file, the export window |
| `src/tune/engine/` | The engine, its settings tables and two check files |
| `src/editor/pages/Tuner.jsx` | The page box that loads the screen |
| `src/editor/shell/tune/` | The Editor's feed of the Tune effect |
| `src/typelab/tuneLetter.js` | Type's feed of the Tune effect |
| `node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx` | The six marks the board draws with |
| `public/tune/svg-library.json` | The 151 marks of From the library… |
