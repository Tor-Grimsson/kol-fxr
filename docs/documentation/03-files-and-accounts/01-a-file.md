---
title: A file
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: What a library file is, its 8 kinds (stored kind, the screen that opens it, what its body holds, where its cover comes from), the four slots of the library, and the examples and samples that are not your files.
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - a-file
  - library-file
  - saved-library
  - 03-saved-library
  - documentation/11-persistence/03-saved-library
related:
  - "[[INDEX|files and accounts]]"
  - "[[02-saving-and-versions|saving and versions]]"
  - "[[03-the-portable-file|the portable file]]"
  - "[[04-the-account|the account]]"
  - "[[06-storage-map|the storage map]]"
  - "[[../02-home-and-library/INDEX|Home and the Library]]"
  - "[[../02-home-and-library/04-library|the Library]]"
  - "[[../12-monitor/04-patches-as-files|Monitor patches as files]]"
  - "[[../14-type/08-files-glyphs-and-export|Type files]]"
  - "[[../15-tuner/08-files|Tuner files]]"
  - "[[../13-write/INDEX|Write]]"
  - "[[../13-write/05-a-document-as-a-file|a Write document]]"
covers:
  - the 8 kinds of file
  - the four slots
  - examples, samples and shipped files
sources:
  - src/editor/library/LibraryProvider.jsx
  - src/editor/library/files.js
  - src/editor/library/shipped.js
  - src/editor/library/covers.js
  - src/editor/pages/Home.jsx
  - src/editor/home/samples.js
  - src/editor/home/liveCovers.js
  - src/editor/home/docCover.js
  - src/editor/compose/useComposeFile.js
  - src/editor/pages/Morph.jsx
  - src/monitor/hooks/useLibraryStore.js
  - src/writer/fxrClient.js
  - src/typelab/typeFiles.js
  - src/tune/tunerFiles.js
---

# A file

A file is one entry in the browser's library. Every screen that saves anything saves a file: a design, a motion, a patch, a document, a type project, a tuned form. They share one store, one list on Home, one set of folders, and one account sync. What tells them apart is the field `mode` on the file.

The library lives in `localStorage` under `kol.editor.library.v3` (`src/editor/library/LibraryProvider.jsx`, `STORAGE_KEY`). Home lists it as places and folders; the Library page lists the examples that ship with the app. Both are written up in [[../02-home-and-library/INDEX|Home and the Library]]. This doc is about what a file is.

## The 8 kinds

All 8 are stored in the `preset` slot. The kind is the file's `mode`; a file with none is read as an Editor file (`Home.jsx`, the `TYPE_LABEL` comment). The four kinds added last each have a doc of their own: [[../12-monitor/04-patches-as-files|Monitor]], [[../13-write/05-a-document-as-a-file|Write]], [[../14-type/08-files-glyphs-and-export|Type]] and [[../15-tuner/08-files|the Tuner]].

| Kind (`mode`) | Home labels it | Made by | Opens in | Body field | What the body holds | Cover | Defined in |
|---|---|---|---|---|---|---|---|
| `editor` | Editor | Save or Save as in the File screen; Create, New file | `#/editor` (`?open=<id>`) | `layers`, or `pages` with frames | The document: aspect, canvas size, the frame's place and fill, layers (or pages of layers), the palette, styles, the layer and frame model marks | Raster `thumb` and, when small enough, a vector `coverSvg` | `src/editor/compose/useComposeFile.js` (`buildSpec`, `buildSavedSpec`) |
| `labs` | Labs | Save in Labs or in the Randomiser; Create, New motion | `#/editor` from Home (`?open=<id>`); `#/labs` from New motion and from a Library example | `layers` | The same document shape, its layers usually a loop or kinetic layer | Raster `thumb` and `coverSvg`, as the Editor | `src/editor/compose/useComposeFile.js` (`buildSpec`) |
| `morph` | Morph | Save in Morph | `#/morph` | `morph` | `{ mode, loopId, steps, curve, cycle, resolution, syncLoop, seconds }` beside the layers | Raster `thumb` and `coverSvg`, as the Editor | `src/editor/pages/Morph.jsx` (the save, `mode: 'morph'`) |
| `randomiser` | Randomiser | Only shipped files carry it | `#/randomiser` from a Library example; `#/editor` from Home | `layers` | One loop layer, a record of the pick | Drawn on demand | `src/editor/library/shipped.js` (`base(... 'randomiser' ...)`) |
| `monitor` | Monitor | Save on the rack; Create, New patch; Open file on a Monitor export | `#/monitor/<id>` | `patch` | `{ kind, description, data }`, `data` being the rack's rows and cables | The rack's output frame as `thumb` | `src/monitor/hooks/useLibraryStore.js` (`toFile`) |
| `write` | Write | Create, New document; Write's own autosave; Open file on a `.md`, `.txt` or `.html` | `#/write/<id>` | `write` | `{ ext, source, title, page }`; `page` holds the paper, ink and margins | The document's first lines set as text (`docCover.js`: up to 4 lines, 110 characters) | `src/writer/fxrClient.js` (`put`) |
| `type` | Type | Create, New type project; the Type screen's autosave; Open file on a `.glyphs` file | `#/type/<id>` | `typelab` | The Type lab's project JSON | The text set in its own letters on a white page, 16:9 (`coverOf`) | `src/typelab/typeFiles.js` (`fileSpec`, `saveProject`) |
| `tune` | Tuner | Create, New tuned form; the Tuner's autosave; Open file on an SVG or an image | `#/tune/<id>` | `tune` | `{ mode, settings, amount, source? }`; `source` is Modify's file | The form on its board as `coverSvg`, 3:2 (`formSvg`) | `src/tune/tunerFiles.js` (`fileSpec`, `saveForm`) |

Notes on the table:

- **Randomiser has no user files.** The Randomiser's own save runs `buildSpec`, which writes `mode: 'labs'` when the screen is Labs or the Randomiser (`useComposeFile.js`, the `buildSpec` line with `currentView()`). The kind `randomiser` exists on the shipped Randomiser cards and in Home's type filter, and opens `#/randomiser`. The Randomiser itself keeps no draft and autosaves nothing (`src/editor/pages/Randomiser.jsx`, `persistDraft={false}`).
- **Designs and motion are Home's two places over these kinds.** Designs is every kind that is not motion, Monitor, Write, Type or Tune; Motion is `labs`, `morph` and `randomiser` (`Home.jsx`, `MOTION` and `KIND`).
- **Where a file opens.** Home's `open` writes `#/monitor/<id>`, `#/write/<id>`, `#/type/<id>` or `#/tune/<id>` for those four kinds, and `?open=<id>` on `#/editor` (or `#/morph` for a morph) for the rest, so a saved Labs or Randomiser file opens in the Editor (`Home.jsx`, `open`; checked in the running app). Create's New motion row alone sends a new Labs file to `#/labs`. A Library example opens in its own screen (`src/editor/library/files.js`, `openAt` with `SCREEN[chrome]`).
- **Cover rules.** A file saved from the Editor, Labs or Morph keeps a 240 px raster beside a vector copy when the frame's SVG is 64,000 characters or fewer; over that only a 720 px raster is kept (`useComposeFile.js`, `COVER_SVG_MAX`, `THUMB_PX`, `captureCover`). A file saved before vector covers existed is drawn live from its layers for display and nothing is written back (`src/editor/home/liveCovers.js`). A file with no cover on open gets one 1,500 ms after it renders (`src/editor/library/UrlIntents.jsx`, `COVER_DELAY_MS`).

## What is on every file

The fields the library keeps on any file are the envelope and the spec (`validatePreset` and `pickEnvelope` in `LibraryProvider.jsx`):

| Field | Meaning |
|---|---|
| `v` | Always 1 |
| `id` | Made on creation: `i` and the time and a counter in base 36. Write files are `w-...`, Type files take their own id |
| `savedAt`, `updatedAt` | When it was first and last written. A rename keeps `savedAt`; a save sets `updatedAt` |
| `name` | The label. A rename to nothing stores `null`, shown as Untitled |
| `intent`, `aspect`, `layers`, `palette` | The document's frame. Non-design kinds store `layers: []` and `palette: null` |
| `canvasW`, `canvasH`, `canvasX`, `canvasY`, `canvas` | A custom canvas size and the frame's place, fill and opacity |
| `pages`, `frameModel`, `layerModel` | A file with pages, and the marks that say it is never converted again |
| `thumb`, `coverSvg` | The cover |
| `mode`, `morph`, `patch`, `write`, `typelab`, `tune` | The kind and its body, as the table says |
| `shipped`, `sample`, `group`, `sub` | Local only: shipped files and Home's examples (below) |

A spec that fails its slot's validator is refused on save and dropped on load (`validatePreset` returns `null` without a `layers` array).

## The four slots

`kol.editor.library.v3` holds an object of four arrays (`LibraryProvider.jsx`, `SLOT_KEYS`).

| Slot | Holds | Made by |
|---|---|---|
| `preset` | Every file of the 8 kinds above | Every save in the table |
| `palette` | A saved palette: `colors`, `bgEnabled`, `poolId`, `modeId` | The Save buttons of the colour windows (`WindowColorModes.jsx`, `PaletteBody.jsx`) |
| `pattern` | A saved pattern: shape, grid and rules | `shell/properties/Pattern.jsx` |
| `type` | A saved text style: text, width, weight, size, tracking and the rest | Save type to library, in the layer menu and the text panel |

Palettes, patterns and types are not files on Home. They are picked from the editor's File › Library submenu (`MenuBar.jsx`, `SLOTS`), and they sync with the account as their own kinds. An earlier library lived under `kol.generator.library.v1` and `.v2`; on first load the v2 copy is kept as `kol.generator.library.v2._backup` and both are migrated to v3 (`loadFromStorage`).

## Examples, samples and shipped files

Three things look like files and are not yours. The merge and the push skip them (`mergeRemote.js`, `isShippedOp` in `LibraryProvider.jsx`), with one exception for Home's examples, noted under the table.

| What | Where it lives | Count | How it becomes yours |
|---|---|---|---|
| **Home's examples** | Written into your library once, marked `sample: true`; the flag `kol.editor.library.samples.v1` stops a second seeding (`src/editor/home/samples.js`) | Up to 14 (the list in `sources()`; one that cannot be drawn is left out) | They are real files in your library, listed on Home. While the page is open the `sample` mark keeps them off the account |
| **Shipped files** | Built in code, never written to your library; only your renames and removals are kept, under `kol.editor.library.shipped.v2` (`shipped.js`) | 10 Editor, 10 Morph, 10 Labs and 10 Randomiser built by `shipped.js`; the Library page lists the full Labs and Randomiser pool (654 each), 41 Monitor patches, 5 Type samples and 24 Tuner examples | Open runs them in their screen. Duplicate makes a file of yours (`applyDuplicate` drops `shipped`) and it then syncs |
| **Type samples and Tuner examples** | Built in code, never in the library | 5 and 24 | Open runs one in its screen; its first change or Duplicate makes your file (`typeFiles.js`, `SAMPLE_PROJECTS`; `tunerFiles.js`, `SEEDS`) |

**The `sample` mark does not survive a reload.** `validatePreset` and `pickEnvelope` in `LibraryProvider.jsx` do not carry a `sample` field, so loading the library from storage drops it. After a reload Home's examples are ordinary files to the merge, and the next sign-in sends them to the account (`sample: true` is set at `addItem`, and a file written by `updateItem` spreads the file already in memory, so it keeps the mark only until then). Shipped files are different: `shipped` is in the validator's list and their ids start with `ship:`, so they stay local.

The Library page's tab counts total 1,398 cards; they are read in [[../02-home-and-library/04-library|the Library]], and `src/editor/library/files.js` builds each list.

## Where a file is written

| Verb | What it writes | Syncs |
|---|---|---|
| Add (save a new file) | A new entry with a fresh id | One put to the account |
| Update (save over) | The new spec; `savedAt` and `id` kept, `updatedAt` set now | One put |
| Rename | The name only, `updatedAt` set. A document's title follows | One put |
| Set cover | The picked image as `thumb`; the vector copy is dropped. Never on a shipped file | One put |
| Duplicate | A copy right after the original, named `<name> copy`, `updatedAt` dropped | One put |
| Remove | The entry is removed locally and its versions deleted | One delete, a tombstone on the account |
| Clear a slot, clear all, replace all | Local bulk resets | Nothing |

These are the provider's own calls (`LibraryProvider.jsx`: `addItem`, `updateItem`, `renameItem`, `setThumb`, `duplicateItem`, `removeItem`, `clearSlot`, `clearAll`, `replaceAll`). Write, Monitor, Type and Tuner write the store directly through `saveLibrary` and push the same put (`writer/fxrClient.js`, `monitor/hooks/useLibraryStore.js`, `typelab/typeFiles.js`, `tune/tunerFiles.js`).

## Code map

| File | What it holds |
|---|---|
| `src/editor/library/LibraryProvider.jsx` | The store, the four slots, validators, migrations, the verbs, the sync seam |
| `src/editor/library/files.js` | What the Library page lists per kind, `CHROMES`, `VIEWS`, `openAt` |
| `src/editor/library/shipped.js` | The shipped Editor, Labs, Randomiser and Morph files and the override store |
| `src/editor/library/covers.js` | The generated covers for shipped cards |
| `src/editor/home/samples.js` | Home's examples and their one-time seeding |
| `src/editor/home/liveCovers.js`, `src/editor/home/docCover.js` | Covers drawn at display time |
| `src/editor/compose/useComposeFile.js` | `buildSpec`, `buildSavedSpec`, `captureCover` |
| `src/monitor/hooks/useLibraryStore.js` | Monitor patches as files |
| `src/writer/fxrClient.js` | Documents as files |
| `src/typelab/typeFiles.js`, `src/tune/tunerFiles.js` | Type projects and tuned forms as files |
| `src/editor/pages/Home.jsx` | Kind labels, the Designs and Motion split, Create, Open |
