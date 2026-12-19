---
title: The Tuner's files
type: reference
status: active
updated: 2026-12-17
verified: 2026-11-29
description: "A tuned form as a library file of kind tune: what is stored, its cover, how it saves, and where it lists (Home's Tuner place, the Library's Tuner tab with its 24 examples)."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - tuner-files
  - tune-files
sources:
  - src/tune/tunerFiles.js
  - src/tune/TunerScreen.jsx
  - src/editor/pages/Home.jsx
  - src/editor/library/files.js
  - src/editor/library/LibraryProvider.jsx
  - src/editor/files/portable.js
  - src/editor/files/versions.js
related:
  - "[[INDEX|Tuner]]"
  - "[[01-the-screen|The Tuner screen]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
---

# The Tuner's files

A tuned form is a file in the app's one library, of kind `tune`: the eighth of the library's eight kinds (editor, labs, morph, randomiser, monitor, write, type, tune). It lists on Home, sits in folders, keeps versions and syncs with the account like any file ([[../03-files-and-accounts/INDEX|files and accounts]]). It is the Tuner screen's own document: opening one opens `#/tune/<id>`.

## What is stored

The file is a library item in the `preset` slot, marked `mode: 'tune'`.

| Field | Holds |
|---|---|
| `v`, `id`, `savedAt`, `updatedAt`, `name` | As every file: version 1, a `u-...` id, times, the form's name |
| `mode` | `tune` |
| `intent`, `aspect`, `layers`, `palette` | `whole`, `3:2`, empty, none: the fields every file has, unused here |
| `coverSvg` | The form's cover: its SVG on the 1200 by 800 board frame, in the settings' ink and ground |
| `tune.mode` | `generate` or `modify`: the tab the form was left on |
| `tune.settings` | The settings of that tab, all of them: System's 29 and the move's 3 (`moveTo`, `moveSeconds`, `moveLoop`), or the Tuner's 32 with the stamps ([[09-the-engine|the engine]]) |
| `tune.amount` | The Tune effect's amount, 100 |
| `tune.source` | Modify only: the file or the library mark the form is read from (a picture as a data address, an SVG's own text) |

The settings of the tab not on screen are not kept: a form reopened on Generate has Modify at its starts. The reference image in Generate is not kept either.

## How a form is saved

| Rule | Value |
|---|---|
| A new form | Not a file until its first change; then the address names it |
| Autosave | One second after the last change |
| Cmd+S | At once |
| Versions | The copy being replaced is kept as a version first, at most one every 5 minutes, the newest 30 per file, in this browser's IndexedDB. File, Version history… lists them; Restore puts one back |
| Account | When signed in, each save is pushed to the account |
| The cover | Drawn from the form on every save |

## Where it lists

| Place | What it shows | How you make one |
|---|---|---|
| Home, the **Tuner** place (the bezier icon, between Type and Drafts) | Your tuned forms; also in Recents and in folders | Create, **New tuned form**; Open file with an SVG or an image |
| The Library, the **TUNER** tab | The 24 examples | They are shipped; see below |
| The Tuner screen's form menu | New form, Duplicate, Open file… | [[01-the-screen|The screen]] |

On Home, a form opens in the Tuner (`#/tune/<id>`). Open file with an SVG or an image makes a new tuned form in Modify, named after the file.

### The 24 examples

The Library's TUNER tab lists 24 forms named `random 1` to `random 24`, each in Generate on its roll, group Example. They are the same 24 as the rolls in the left rail ([[02-system|System]]). Their ids are `ship:tune:<n>`; they are never in the library, so they never sync. A cover is drawn from each roll. Opening one opens the Tuner on it; its first change, or Duplicate, makes it your file.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/tunerFiles.js` | The file's shape, `saveForm`, `formSvg` (the cover), `fileSpec`, `SEEDS` (the 24), `handForm` and `takeForm` (a form handed from the Editor), `specFromFile` |
| `src/editor/pages/Home.jsx` | The Tuner place, Create's New tuned form, opening a tuned form |
| `src/editor/library/files.js` | The Library's TUNER tab and its 24 examples (`loadTunerSeeds`) |
| `src/editor/library/LibraryProvider.jsx` | Keeps `tune` whole when a file is built |
| `src/editor/files/portable.js` | Open file: an SVG or an image becomes a tuned form |
| `src/editor/files/versions.js` | Versions: the 5 minute gap and the 30 kept |

### Saving

`saveForm` in `src/tune/tunerFiles.js`; the timing in `src/tune/TunerScreen.jsx`; the version rule in `src/editor/files/versions.js`.
