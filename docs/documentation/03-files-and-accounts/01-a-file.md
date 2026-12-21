---
title: A file
type: reference
status: active
updated: 2026-12-03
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

Home lists the library as places and folders; the Library page lists the examples that ship with the app. Both are written up in [[../02-home-and-library/INDEX|Home and the Library]]. This doc is about what a file is.

## The 8 kinds

All 9 are stored in the `preset` slot. The kind is the file's `mode`; a file with none is read as an Editor file. The five kinds added last each have a doc of their own: [[../12-monitor/04-patches-as-files|Monitor]], [[../13-write/05-a-document-as-a-file|Write]], [[../14-type/08-files-glyphs-and-export|Type]], [[../15-tuner/08-files|Generate and Tune]] and [[../19-decks/01-a-deck-as-a-file|Decks]]. Two rows after the table were added later: `lyr`, an Editor document with a set size ([[../04-editor/10-lyr-files|LYR files]]), and `rules`, a kept rule set.

| Kind (`mode`) | Home labels it | Made by | Opens in | Body field | What the body holds | Cover |
|---|---|---|---|---|---|---|
| `editor` | Editor | Save or Save as in the File screen; Create, New file | `#/editor` (`?open=<id>`) | `layers`, or `pages` with frames | The document: aspect, canvas size, the frame's place and fill, layers (or pages of layers), the palette, styles, the layer and frame model marks | Raster `thumb` and, when small enough, a vector `coverSvg` |
| `labs` | Labs | Save in Labs; Create, New motion | `#/labs` (`?open=<id>`) | `layers` | The same document shape, its layers usually a loop or kinetic layer | Raster `thumb` and `coverSvg`, as the Editor |
| `morph` | Morph | Save in Morph | `#/morph` | `morph` | `{ mode, loopId, steps, curve, cycle, resolution, syncLoop, seconds }` beside the layers | Raster `thumb` and `coverSvg`, as the Editor |
| `randomiser` | Randomiser | Save in the Randomiser; the shipped Randomiser cards | `#/randomiser` (`?open=<id>`) | `layers` | One loop layer, a record of the pick | Raster `thumb` and `coverSvg`, as the Editor; a shipped card's drawn on demand |
| `monitor` | Monitor | Save on the rack; Create, New patch; Open file on a Monitor export | `#/monitor/<id>` | `patch` | `{ kind, description, data }`, `data` being the rack's rows and cables | The rack's output frame as `thumb` |
| `write` | Write | Create, New document; Write's own autosave; Open file on a `.md`, `.txt` or `.html` | `#/write/<id>` | `write` | `{ ext, source, title, page }`; `page` holds the paper, ink and margins | The document's first lines set as text (up to 4 lines, 110 characters) |
| `type` | Type | Create, New type project; the Type screen's autosave; Open file on a `.glyphs` file | `#/type/<id>` | `typelab` | The Type lab's project JSON | The text set in its own letters on a white page, 16:9 |
| `tune` | Tuner | None remain: the library converts each on load, since the Tuner screen retired (Open file on an SVG or an image now makes an `lyr` file). Opening one converts it to `lyr` ([[../15-tuner/08-files\|files]]) | `#/tune/<id>` | `tune` | `{ mode, settings, amount, source? }`; `source` is Tune's file | The form on its board as `coverSvg`, 3:2 |
| `lyr` | LYR | Create, New LYR, New from Generate, New from Tune; converting a tune file | `#/editor`, locked on its frame ([[../04-editor/10-lyr-files\|LYR files]]) | `layers` | The Editor document with one frame and a set size, `lyr: { w, h }` | As the Editor's |
| `rules` | none | The plus beside Yours in Generate ([[../15-tuner/10-generate-from-criteria\|Generate from criteria]]) | none | `rules` | `{ set, criteria }`: a kept rule set; never listed on Home | none |
| `deck` | Deck | Create, New deck; the Deck screen's autosave | `#/deck/<id>` | `deck` | `{ slides: [{ id, doc }] }`, `doc` a 1920 by 1080 slide | Slide 1 as `coverSvg`, 16:9 |

Notes on the table:

- **A save is the kind of the screen that made it.** Labs saves `labs`, the Randomiser saves `randomiser`, everything else saves `editor`. A Randomiser file saved before the Randomiser had its own kind stays `labs` and opens in Labs. The Randomiser keeps no draft and autosaves nothing.
- **Designs and motion are Home's two places over these kinds.** Designs is every kind that is not motion, Monitor, Write, Type or Tune; Motion is `labs`, `morph` and `randomiser`.
- **Where a file opens.** One door opens every file, and Home and the search modal both use it: Monitor, Write, Type and Tune files open at their own address, and the rest open with `?open=<id>` on the Labs, Randomiser, Morph or Editor address, so each file opens in the screen that made it. A Library example opens in its own screen.
- **Cover rules.** A file saved from the Editor, Labs or Morph keeps a 240 px raster beside a vector copy when the frame's SVG is 64,000 characters or fewer; over that only a 720 px raster is kept. A file saved before vector covers existed is drawn live from its layers for display and nothing is written back. A file with no cover on open gets one 1,500 ms after it renders.

## What is on every file

The fields the library keeps on any file are the envelope and the spec:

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
| `tags`, `note` | Home's FILE rail: the file's tags and its note, kept with the file since plan 77 1.3 |

A spec that fails its slot's check is refused on save and dropped on load: a spec with no `layers` array is not kept.

## The four slots

The library holds four lists.

| Slot | Holds | Made by |
|---|---|---|
| `preset` | Every file of the 8 kinds above | Every save in the table |
| `palette` | A saved palette: `colors`, `bgEnabled`, `poolId`, `modeId` | The Save buttons of the colour windows |
| `pattern` | A saved pattern: shape, grid and rules | The Pattern section of the properties rail |
| `type` | A saved text style: text, width, weight, size, tracking and the rest | Save type to library, in the layer menu and the text panel |

Palettes, patterns and types are not files on Home. They are picked from the editor's File › Library submenu, and they sync with the account as their own kinds. An earlier library lived under `kol.generator.library.v1` and `.v2`; on first load the v2 copy is kept as `kol.generator.library.v2._backup` and both are migrated to v3.

## Examples, samples and shipped files

Three things look like files and are not yours. The account merge and push skip them, Home's examples by their `sample` mark.

| What | Where it lives | Count | How it becomes yours |
|---|---|---|---|
| **Home's examples** | Written into your library once, marked `sample: true`; a flag stops a second seeding | Up to 14 (one that cannot be drawn is left out) | They are real files in your library, listed on Home. The `sample` mark keeps them off the account |
| **Shipped files** | Built into the app, never written to your library; only your renames and removals are kept | 10 Editor, 10 Morph, 10 Labs and 10 Randomiser; the Library page lists the full Labs and Randomiser pool (654 each), 41 Monitor patches, 5 Type samples and 24 Tuner examples | Open runs them in their screen. Duplicate makes a file of yours and it then syncs |
| **Type samples and Tuner examples** | Built into the app, never in the library | 5 and 24 | Open runs one in its screen; its first change or Duplicate makes your file |

**The `sample` mark survives a reload.** Before plan 77 a reload dropped it and the next sign-in sent the examples to the account. Shipped files stay local the same way: they carry a `shipped` mark and their ids start with `ship:`.

The Library page's tab counts total 1,398 cards; they are read in [[../02-home-and-library/04-library|the Library]].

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

Write, Monitor, Type and Tuner write the store directly and push the same put.

## Build notes

Plain-words passages above are backed by this detail.

### Where the library lives

The library lives in `localStorage` under `kol.editor.library.v3` (`src/editor/library/LibraryProvider.jsx`, `STORAGE_KEY`). `SLOT_KEYS` names the four slots. `loadFromStorage` does the v1 and v2 migration.

### Kinds and their sources

The kind is read from `mode`; a file with none is read as an Editor file (`Home.jsx`, the `TYPE_LABEL` comment).

| Kind (`mode`) | Defined in |
|---|---|
| `editor` | `src/editor/compose/useComposeFile.js` (`buildSpec`, `buildSavedSpec`) |
| `labs` | `src/editor/compose/useComposeFile.js` (`buildSpec`) |
| `morph` | `src/editor/pages/Morph.jsx` (the save, `mode: 'morph'`) |
| `randomiser` | `src/editor/library/shipped.js` (`base(... 'randomiser' ...)`) |
| `monitor` | `src/monitor/hooks/useLibraryStore.js` (`toFile`) |
| `write` | `src/writer/fxrClient.js` (`put`) |
| `type` | `src/typelab/typeFiles.js` (`fileSpec`, `saveProject`) |
| `tune` | `src/tune/tunerFiles.js` (`fileSpec`, `saveForm`) |

### Behaviour, with the code

- `buildSpec` writes `mode` from `currentView()`: `labs` in Labs, `randomiser` in the Randomiser (plan 77 1.2; before, the Randomiser saved as `labs`), `editor` otherwise. The Randomiser mounts with `persistDraft={false}` (`src/editor/pages/Randomiser.jsx`).
- Designs and Motion are `Home.jsx`, `MOTION` and `KIND`.
- The one door is `openFile` in `src/editor/files/openFile.js` (plan 77 1.2): `#/monitor/<id>`, `#/write/<id>`, `#/type/<id>`, `#/tune/<id>`, `#/deck/<id>`, and `?open=<id>` on `#/labs`, `#/randomiser`, `#/morph` or `#/editor`. A Library example opens through `src/editor/library/files.js`, `openAt` with `SCREEN[chrome]`.
- Cover rules: `useComposeFile.js`, `COVER_SVG_MAX`, `THUMB_PX`, `captureCover`. Live covers for old files: `src/editor/home/liveCovers.js`. The delayed cover: `src/editor/library/UrlIntents.jsx`, `COVER_DELAY_MS`. Write's cover is `docCover.js`; Type's is `coverOf`; the Tuner's is `formSvg`.
- The fields come from `validatePreset` and `pickEnvelope` in `LibraryProvider.jsx`; `validatePreset` returns `null` without a `layers` array. `tags` and `note` are kept with the file since plan 77 1.3. Write ids are `w-...`.
- The palette Save buttons are in KOL's `WindowColorModes` and `ModalColorModes`, on fxr's `color/colorEngine.js`; the Pattern slot is written from `shell/properties/Pattern.jsx`; the File › Library submenu is `MenuBar.jsx`, `SLOTS`.
- The merge and push skip examples and shipped files through `mergeRemote.js` and `isShippedOp` in `LibraryProvider.jsx`. The seeding flag is `kol.editor.library.samples.v1` (`src/editor/home/samples.js`; the list is `sources()`). Shipped overrides are kept under `kol.editor.library.shipped.v2` (`shipped.js`). `applyDuplicate` drops `shipped`. `validatePreset` carries `sample` (plan 77 1.3) and has `shipped` in its list. `src/editor/library/files.js` builds each Library list. The Type and Tuner samples are `typeFiles.js` `SAMPLE_PROJECTS` and `tunerFiles.js` `SEEDS`.
- The verbs are the provider's `addItem`, `updateItem`, `renameItem`, `setThumb`, `duplicateItem`, `removeItem`, `clearSlot`, `clearAll`, `replaceAll` (`LibraryProvider.jsx`). Write, Monitor, Type and Tuner write through `saveLibrary` (`writer/fxrClient.js`, `monitor/hooks/useLibraryStore.js`, `typelab/typeFiles.js`, `tune/tunerFiles.js`).

### Code map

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
