---
title: Sources and the library
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: "Where Tune reads its form from: a file, a dropped SVG or image, one of the 151 library marks, or the caller's own form."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner-sources
  - tuner-library
sources:
  - src/tune/RailTypes.jsx
  - src/tune/TuneMode.jsx
  - src/tune/tune.js
  - src/tune/tunerFiles.js
  - src/tune/LibraryPicker.jsx
  - src/tune/Board.jsx
  - public/tune/svg-library.json
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
---

# Sources and the library

Tune needs a form to read. The left Rail's **Source** section names it while the tool is open ([[01-the-screen|where the tools open]]). With a shape selected, the source is "The layer's outline". With none chosen, Tune draws its built-in form, a crescent and a dot, and the Rail says "Choose a logo: an SVG or a black and white image".

## The four sources

| Source | How you give it | What is kept in the form's file |
|---|---|---|
| A file | Tools, Tune… with nothing selected asks for the file first and opens the tool on it, over the open file. In an open tool, a click on the source's name in the left Rail reads another file in place; a file dropped on the board does the same | `{ kind: 'file', name, src, svg }`: the picture as a data address, and an SVG's own text |
| From the library… | The second row of Source opens the picker; a pick becomes the source, its name shown in the rail | `{ kind: 'library', name, svg, w, h }` |
| The caller's own form | The Tune effect on a shape and on a letter read the shape's or the letter's outline. A Tune row's Open as LYR file and Generate's Open in Tune hand an outline over as an SVG file | In the Editor: the Tune row keeps `{ kind: 'layer' }`; in Type the letter keeps no source. Both read the outline again each time they open ([[07-the-tune-effect|the Tune effect]]). In the new file the outline is a file source |
| Nothing | A new form in Tune | Nothing; the built-in form is drawn |

A file must be an SVG or an image. A file read or a drop answers anything else with "Not an SVG or an image". An SVG is read from its shapes, an image is traced from its pixels ([[03-the-tuner|what tuning means]]). Two readers of an SVG exist ([[09-the-engine|the engine]]).

## From the library

![[tuner-modify-source-file.png]]
*A form read from a file. From the library… sits under it in the left rail.*

A window named Library with a Search field and the marks as tiles, three to a row under a heading for each family, each on the board's light ground with its name under it. The search matches on the name. A pick closes the window.

| What | Value |
|---|---|
| Marks | 151 |
| Families | `flow` 48, `radial` 47, `piano` 41, `pshape` 15 |
| Drawn at | 1024 by 1024 each |
| Size | about 1.5 MB |
| Loaded | The first time the picker or Generate's left Rail opens, never with the screen; if it cannot be read the window says "The library could not be read." |
| Origin | The reorganized Line Swell canvas's svg-library, copied 2026-11-29 ([[09-the-engine|the engine]]) |

The four families are types in Generate's left Rail too, `pshape` named Shape ([[01-the-screen|where the tools open]]): each lists its own marks as tiles, and a pick opens the mark in Tune as a library source.

The same picker is one of the two sources of Generate's reference image: From the library… in the Reference section puts the mark behind the form to look at, and writes nothing.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/LibraryPicker.jsx` | The picker window and `loadLibrary`, which fetches the marks once, and `tilesOf` (a family's marks as AssetGrid's tiles) |
| `src/tune/RailTypes.jsx` | The families as types in Generate's left Rail |
| `public/tune/svg-library.json` | The 151 marks: `source`, `names`, `svg` |
| `src/tune/tunerFiles.js` | `sourceOf` (a file as a source), `isFormFile`, `specFromFile` |
| `src/tune/tune.js` | `readFile`, `imageOf`, `libraryImage`: a source read back into the picture the engine reads |
| `src/tune/TuneMode.jsx` | `TuneLeft`: the Source section, the replace click, From the library…, `fromLibrary` |
| `src/editor/files/portable.js` | Home's Open file: an SVG or an image becomes an LYR file with one form layer, Tune reading it from that file ([[08-files\|files]]) |

### The library file

The 151 marks are counted from `public/tune/svg-library.json`, about 1.5 MB.
