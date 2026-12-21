---
title: Files: LYR and the old tune files
type: reference
status: active
updated: 2026-12-21
verified: 2026-12-21
description: "A form is a layer in an LYR file. How a tune file converts when the library loads, how a version restores, the Library's Generate tab of 24 examples, and kept rule sets."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - tuner-files
  - tune-files
sources:
  - src/tune/tunerFiles.js
  - src/lyr/fromTune.js
  - src/lyr/formLayer.js
  - src/editor/pages/TuneOpen.jsx
  - src/editor/pages/Home.jsx
  - src/editor/library/files.js
  - src/editor/library/LibraryProvider.jsx
  - src/editor/files/portable.js
  - src/editor/files/versions.js
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../04-editor/10-lyr-files|LYR files]]"
---

# Files: LYR and the old tune files

Purpose: what file a form is stored in now. The Tuner screen kept its own file kind, `tune`. Since it retired, a form is a layer in an LYR file ([[../04-editor/10-lyr-files|LYR files]]). No `tune` files remain: the library converts each one when it loads (below). The kind is only what the Library's 24 examples still carry until one is opened.

## A form in an LYR file

| Part | Holds |
|---|---|
| The file | `mode: 'lyr'`, one frame at the file's size, a white fill by default |
| The form layer | A square shape with a Tune row from the start: `mode` (`generate` or `modify`), `settings`, `amount`, the Tune source, and the form as geometry fitted to the layer's box |
| Saving | As any Editor file: its autosave, ⌘S and versions ([[../03-files-and-accounts/02-saving-and-versions|saving and versions]]) |

The settings of the tool not on screen are not kept, as before: a layer left on Generate reopens on Generate. The reference image of System is not kept either. A kept rule set is not part of the file (below).

## A tune file converts on load

The library (`LibraryProvider.jsx`) converts every `mode: 'tune'` file once, when it loads and again when it merges after a sign-in. The file becomes an LYR file in place, under the same id, name and dates, with the file as it was kept first as a version. So no tune files remain, and Home has no Tuner place, view or kind filter.

`#/tune/<id>` still converts and opens one example or file by id. `#/tune` redirects to Home's LYR place (`#/home?place=lyr`). The desk landing's card labelled Tuner still goes to `#/tune`, so it lands there.

| What the conversion does | Rule |
|---|---|
| The size | 1080 by 1080 |
| The frame's fill | The old export frame's surface, #fafafa |
| The form | One layer with a Tune row carrying the file's `tune` settings unchanged |
| The amount | 100. The Tuner drew the whole form at any amount, and a form layer has no outline to morph from |
| The version | The file as it was, before converting, is kept as a version. Restoring any version of the file converts it the same way |
| A file that cannot be drawn | Stays as it was; the address lands on Home's LYR place |

The drawn form is the same to the pixel: the row keeps the generator's own path (`enginePath`) and a form layer at amount 100 paints it ([[07-the-tune-effect|the Tune effect]]). The settings are deep equal.

## The Library's 24 examples

The Library's Generate tab (named Tuner before) lists 24 forms named `random 1` to `random 24`, each in Generate on its roll. They are the same 24 as the rolls in the left Rail ([[02-system|System]]). Their ids are `ship:tune:<n>`; they are never in the library, so they never sync. Opening one makes a **new LYR file** from it, as a copy of yours. The example itself stays.

## Where it lists

| Place | What it shows | How you make one |
|---|---|---|
| Home, the LYR place | Every LYR file, forms included | New LYR, New from Generate, New from Tune ([[01-the-screen|where the tools open]]) |
| The Library, the Generate tab | The 24 examples | Shipped |

Home's **New tuned form** is gone. Opening an SVG or an image on Home's Open file makes an LYR file named after it: one form layer, Tune reading the form from that file.

## Kept rule sets

A rule set kept under Yours ([[10-generate-from-criteria|Generate from criteria]]) is a library item with `mode: 'rules'`: its parts, relations and criteria. It syncs with the account. It is not a file on Home, and is not in search or Morph's picker.

## The pending form

New from Generate and New from Tune from outside the Editor make the LYR file first, then the Editor adds the form when it opens the file. The ask is carried in session storage under `kol.formIntent` (the file's id, the tool, the source), is read once and then removed. If the write fails the file opens without its form.

## Build notes

| File | What it holds |
|---|---|
| `src/lyr/fromTune.js` | `lyrOfTune`, `convertTuneFile`, `openTuneAsLyr`: the conversion |
| `src/lyr/formLayer.js` | The form layer and its visit |
| `src/lyr/newForm.js` | `newFormFile`: New from Generate and New from Tune |
| `src/editor/pages/TuneOpen.jsx` | The `#/tune` address |
| `src/tune/tunerFiles.js` | The old file's shape, `SEEDS` (the 24), `findFile`, `findSeed`, `fileSpec`, `specFromFile` |
| `src/editor/library/files.js` | The Library's Generate tab and its 24 examples (`loadTunerSeeds`) |
| `src/editor/files/versions.js` | Versions: the 5 minute gap and the 30 kept |
| `src/editor/pages/Home.jsx` | The LYR place, Create's rows |
| `src/editor/library/LibraryProvider.jsx` | Converts every tune file once on load and on a sign-in merge |
