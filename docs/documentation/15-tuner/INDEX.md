---
title: Generate and Tune
type: index
status: active
updated: 2026-12-31
verified: 2026-12-21
description: "Generate and Tune: two tools that open on a layer in the Editor, the System mark and rules from criteria, Tune on a picture, the board, the library, export, LYR files, the engine."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner
  - generate-and-tune
sources:
  - src/tune/TuneMode.jsx
  - src/editor/shell/tune/TuneMode.jsx
  - src/editor/shell/tune/forms.js
  - src/tune/Rules.jsx
  - src/tune/engine/index.js
related:
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[../04-editor/10-lyr-files|LYR files]]"
  - "[[../14-type/INDEX|Type]]"
  - "[[../16-construction/INDEX|construction]]"
  - "[[../04-editor/03-layers|layers]]"
---

# Generate and Tune

Generate and Tune are two tools that open on a layer in the Editor. There is no Tuner screen any more. **Generate** builds a form from a few measures (System, the mark), or from parts you draw and lock to rules (Your own parts). **Tune** reads a form from an SVG or an image, or from a shape's outline, and rebuilds it from circles and straight lines with every radius moved onto one ladder. To tune a form is to make its curves out of circles whose sizes are all in proportion.

A form is a layer. Form… and Tune… in the Editor's Tools menu, and Form and Tune in a layer's menu, open the tool over the open file, in a design and in an LYR file ([[../04-editor/10-lyr-files|LYR files]]) alike. Done adds a new form as one layer in the open frame. The layer keeps a Tune row, so the form stays editable and is never baked to a path.

| Doc | What it holds |
|---|---|
| [[01-the-screen\|Where the tools open]] | The entries, the two Rails, the title menu, keys, Done and Cancel, Generate's Move and its transport |
| [[02-system\|System]] | Generate's mark: the measures, the 24 rolls, the handles, the 29 settings |
| [[10-generate-from-criteria\|Generate from criteria]] | Your own parts: circles, rectangles and lines, Lock, free handles, the locks window, criteria rolls, Yours |
| [[03-the-tuner\|The Tuner's settings]] | Tune: what tuning means, presets, the three tabs, effect as a percent, the 32 settings, the Readout |
| [[04-the-board\|The board]] | What is drawn and in which mark, Show's five steps, Construction, H and Space |
| [[05-sources-and-library\|Sources and the library]] | A file, a drop, From the library… (151 marks), the layer's outline |
| [[06-export\|Export]] | The LYR file's export, Export animation…, the retired export frame |
| [[07-the-tune-effect\|The Tune effect]] | In place on a shape and on a letter; Open as LYR file; From a saved form… |
| [[08-files\|Files: LYR and the old tune files]] | A form as an LYR file; tune files convert on load; the Library's 24 examples |
| [[09-the-engine\|The Tuner's engine]] | Where the code lives and came from, the checks, the two SVG readers |

The six construction marks the board is drawn with are in [[../16-construction/INDEX|construction]]. A letter in the [[../14-type/INDEX|Type]] lab can be tuned the same way, through the Tune effect.

## Build notes

| Folder or file | Holds |
|---|---|
| `src/tune/` | The tool's stage and Rails (`TuneMode.jsx`), the board, the settings, Rules, Move, the library picker |
| `src/tune/engine/` | The engine, its settings tables, the rule and relation solvers and the check files |
| `src/editor/shell/tune/` | The Editor's feed: the tool on a layer, `forms.js` (a new form, and the tool left open brought back) |
| `src/lyr/` | The LYR file kind, the form layer, conversion of old tune files |
| `src/editor/pages/TuneOpen.jsx` | `#/tune/<id>`: converts an old tune file and opens it |
| `src/typelab/tuneLetter.js` | Type's feed of the Tune effect |
| `node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx` | The six marks the board draws with |
| `public/tune/svg-library.json` | The 151 marks of From the library… |
