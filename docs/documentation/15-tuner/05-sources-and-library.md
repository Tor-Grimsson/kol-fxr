---
title: Sources and the library
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: "Where Modify reads its form from: a file, a dropped SVG or image, one of the 151 library marks, or the caller's own form."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner-sources
  - tuner-library
sources:
  - src/tune/TunerScreen.jsx
  - src/tune/tune.js
  - src/tune/tunerFiles.js
  - src/tune/LibraryPicker.jsx
  - src/tune/Board.jsx
  - public/tune/svg-library.json
related:
  - "[[INDEX|Tuner]]"
  - "[[01-the-screen|The Tuner screen]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|The Tuner's files]]"
  - "[[09-the-engine|The Tuner's engine]]"
---

# Sources and the library

Modify needs a form to read. The left rail's **Source** section names it. With none chosen, Modify draws its built-in form, a crescent and a dot, and the rail says "Choose a logo: an SVG or a black and white image".

## The four sources

| Source | How you give it | What is kept in the form's file |
|---|---|---|
| A file | Open file… (File menu or the form's menu) makes a new form from the file. In an open form, Replace… (the upload button beside Source, or a click on the file's name) reads another file in place. A click on the board, or a file dropped on it, does the same | `{ kind: 'file', name, src, svg }`: the picture as a data address, and an SVG's own text |
| From the library… | The second row of Source opens the picker; a pick becomes the source, its name shown in the rail | `{ kind: 'library', name, svg, w, h }` |
| The caller's own form | The Editor's Open in Tuner hands over a shape's outline as an SVG file; the Tune effect on a shape and on a letter read the shape's or the letter's outline | In the Tuner: the file above. In the Editor: the Tune row keeps `{ kind: 'layer' }`; in Type the letter keeps no source. Both read the outline again each time they open ([[07-the-tune-effect|the Tune effect]]) |
| Nothing | A new form in Modify | Nothing; the built-in form is drawn |

A file must be an SVG or an image. Open file…, Replace… and a drop answer anything else with "Not an SVG or an image". An SVG is read from its shapes, an image is traced from its pixels ([[03-the-tuner|what tuning means]]). Two readers of an SVG exist ([[09-the-engine|the engine]]).

## From the library

![[tuner-modify-source-file.png]]
*A form read from a file. From the library… sits under it in the left rail.*

A window named Library with a Search field and the marks as tiles, three to a row, each on the board's light ground with its name under it. The search matches on the name. A pick closes the window.

| What | Value |
|---|---|
| Marks | 151 |
| Families | `flow` 48, `radial` 47, `piano` 41, `pshape` 15 |
| Drawn at | 1024 by 1024 each |
| Size | about 1.5 MB |
| Loaded | The first time the picker opens, never with the screen; if it cannot be read the window says "The library could not be read." |
| Origin | The reorganized Line Swell canvas's svg-library, copied 2026-11-29 ([[09-the-engine|the engine]]) |

The same picker is System's reference image: in Generate, From the library… (the first row of the panel) puts the mark behind the form to look at, and writes nothing.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/LibraryPicker.jsx` | The picker window and `loadLibrary`, which fetches the marks once |
| `public/tune/svg-library.json` | The 151 marks: `source`, `names`, `svg` |
| `src/tune/tunerFiles.js` | `sourceOf` (a file as a source), `isFormFile`, `specFromFile` |
| `src/tune/tune.js` | `readFile`, `imageOf`, `libraryImage`: a source read back into the picture the engine reads |
| `src/tune/TunerScreen.jsx` | The Source section, Replace…, Open file…, `fromLibrary` |
| `src/editor/files/portable.js` | Home's Open file: an SVG or an image becomes a new tuned form |

### The library file

The 151 marks are counted from `public/tune/svg-library.json`, about 1.5 MB.
