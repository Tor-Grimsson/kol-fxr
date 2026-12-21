---
title: The Library
type: reference
status: active
updated: 2026-12-21
verified: 2026-11-29
description: "The Library: the examples that ship with the app, its 7 tabs with their counts, how a card and an example's page behave, and what opening an example does."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - library
related:
  - "[[INDEX|Home and Library]]"
  - "[[01-home|home]]"
  - "[[02-folders-trash-and-search|folders, Trash and search]]"
  - "[[03-create-and-open-file|Create and Open file]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../11-media/INDEX|media]]"
sources:
  - src/editor/pages/Library.jsx
  - src/editor/files/places.js
  - node_modules/@kolkrabbi/kol-shell/src/CatalogListing.jsx
  - src/editor/library/files.js
  - src/editor/library/covers.js
  - src/editor/library/LibraryFile.jsx
  - src/editor/library/shipped.js
  - src/typelab/typeFiles.js
  - src/tune/tunerFiles.js
  - src/monitor/data/patches.js
---

# The Library

The Library is what the app ships with: examples to look at, open and copy. Route `#/library`, opened from the main menu's Chromes row. Its headline reads "Library" and "Everything the app ships with, by chrome.".

![[library-labs-grid.png]]
*The Library on its Labs tab, grid view. The 7 tabs top right, the filter, search and view buttons under the headline.*

## Against Home

| | Home | The Library |
|---|---|---|
| Lists | Your files | The app's examples |
| Made by | You: Create, Open file, Duplicate, saving in a screen | The code: built or loaded when the screen opens, never written to your library |
| Syncs to the account | Yes, as files do (see [[../03-files-and-accounts/INDEX\|files and accounts]]), except the 14 seeded examples | Never |
| Folders, Trash | Yes | None |
| Stars | Yes | Yes, kept on this device in the places store |
| Create, Open file | Yes | None |
| Card and rows | Download, Star, cog and Delete (Trash); the cog and Delete on touch screens, in the right-click menu otherwise | The same card and rows (kol-shell `CatalogListing`); Delete hides it on this device |
| Opening a card | The file in its screen | The example's own page, whose Open loads it in its screen |

Duplicate is the bridge: an example duplicated becomes a file of yours, named after it with "copy" added, and lists on Home. Duplicating happens in the example's page or the right-click menu.

## The tabs

7 tabs, in this order, each a kind of file. Write has no tab and Media is its own screen (`#/media`, see [[../11-media/INDEX|media]]); an old `#/library/media` address is sent there. The first visit of a session opens Labs, and the tab last seen is kept for the session.

| Tab | Lists | Count |
|---|---|---|
| EDITOR | Files built from the Editor's own layers: groups Preset, Type, Logo, Vector form | 10 |
| LABS | Every loops preset (565) and every kinetic type preset (90), one file each, in 24 groups | 655 |
| RANDOMISER | The same pool as Labs (a Randomiser file records the pick), 24 groups | 655 |
| MORPH | Morph files: two presets of one generator as the steps, named `A → B`; 7 groups | 10 |
| MONITOR | Patches the standalone Monitor ships, one group "Patch" | 41 |
| TYPE | The type lab's samples, one group "Example" | 5 |
| GENERATE | Generate's rolls, one group "Example" | 24 |

The counts total 1,398 cards. They were read in the running app on 2026-11-29 (cards on each tab), and the Labs split from the Kinetic type group (90 cards), the Monitor count from the patches file (43 entries). Monitor, Type and Generate load when the Library is first opened, so those tabs are empty for a moment.

The Labs tab's group chips are Simple, Pattern, Pattern Loops, Penrose, Field, Scanline, Optic, Abstract, Math, Para-type, Modulator, Distressor, Flow, Letter gap, Drift, Gradients, Soft forms, Soft forms 3D, 3D scene, Forms, Environment, Ribbon, Line Swell and Kinetic type. The Randomiser has the same 24. The Editor's are Preset, Type, Logo, Vector form; Morph's are Simple, Field, Optic, Math, Flow, Line Swell, Gradients.

## The controls

| Control | What it does |
|---|---|
| Tabs | Switch kind. Changes the address to the tab, replacing the entry so Back does not walk tabs; clears the chips and the search |
| "All <Kind>" | The title of the list |
| Filter (the funnel) | Shows the Group chips and a count "N of M". A chip toggles; several chips add |
| Search | Matches the name, the group and the category (substring, case ignored) |
| Grid and list | The view. Default grid |

The tab, chips, search, view and scroll position are kept for the session, so Back from an example's page lands where you were.

## A card

The Library draws Home's rows and cards through kol-shell's `CatalogListing` (plan 115 3.1), so it selects and stars as Home does: a click selects one, Cmd or Ctrl adds or takes one away, Shift selects a range, a drag over empty ground draws a band, and Delete or Backspace hides the selection. The star turns yellow and sits in the places store. The mark is the kind's; the date is the set's ship date (see below). A double click or Enter opens the example's page. The right-click menu has Rename, Settings (the file rail, as the cog), Duplicate, Star, Delete; there is no Move to, because a shipped file lives in no folder, and Duplicate makes it yours. Download writes the portable file, as Home's does, which Open file reads back (plan 77 1.4). The cog opens the file rail with Date, Size, Chrome, then the example's details; its tags and note are held for the session (a shipped card is not a file of yours).

Rename and Delete act on this device only, stored as an override of the shipped list; they do not change the app. Delete asks `Delete "name"?`.

| Detail | What it is |
|---|---|
| Date | The date the set shipped, the same on every card |
| Size | The size of the example's spec as JSON, what Download writes before its media is inlined (plan 77 1.17) |
| Cover | Editor, Labs, Randomiser, Morph, Monitor: one of 40 generated abstract pictures (a gradient wash, triangles, a bent line grid, neon strokes or concentric rings, picked by position), not a render of the file. Type and Generate: the example drawn for real, in its own letters or as the form on its board |

## An example's page

`#/library/<tab>/<id>`: a Back button, the name, a subtitle line (kind, group, category), with **Open** and **Duplicate** beside the title (visible with no scroll), then Description, Specifications (a detail per line), Steps for a Morph (its steps numbered), Tags, with the cover beside. An id not in the list shows "File not found".

Details by kind:

| Kind | Specifications |
|---|---|
| Labs, Randomiser | Group, Category (when there is one), Aspect (cycles 1:1, 4:5, 16:9 by position) |
| Editor | Kind, Layers, Aspect |
| Morph | Steps, From, To |
| Monitor | Modules, Cables |
| Type | Text |
| Generate | Mode (Generate) |

## What opening an example does

Open does not copy anything into your library: it loads the example in its screen.

| Tab | Open goes to | With |
|---|---|---|
| Editor | `#/editor` | `?open=<ship id>`, the file loads |
| Labs | `#/labs` | `?preset=<id>` and `cat=<group>`, Labs seeds from that preset |
| Randomiser | `#/randomiser` | the same query |
| Morph | `#/morph` | `?open=<ship id>`, the steps load |
| Monitor | `#/monitor/<name>` | the patch by name |
| Type | `#/type/<id>` | the sample |
| Generate | `#/tune/<id>` | the roll, as a new LYR file with the form on its Generate roll |

It is a new history entry, so Back returns to the Library. To keep an example, Duplicate it: that writes a file of yours, listed on Home.

On the landing, a row held on one of the Library's lists (Editor, Labs, Randomiser, Morph) shows these same examples; see [[01-home|home]].

## Build notes

Where each tab's examples are defined: Editor in `src/editor/library/shipped.js` (`editorFiles`); Labs and Randomiser from `src/loops/registry.js` and `src/kinetic/presets.js`, built in `src/editor/library/files.js` (`pool`); Morph in `src/editor/library/shipped.js` (`morphs`); Monitor in `src/monitor/data/patches.js` (43 entries less `ref` and `empty`); Type from `SAMPLES` in `src/typelab/project.js`, made into files in `src/typelab/typeFiles.js`; Generate from `SEEDS` in `src/tune/tunerFiles.js`. Rename and Delete are overrides read by `readShippedRaw`. The ship date is `SHIP_DATE` in `src/editor/library/files.js`. Download writes `<name>.kol.json`. A duplicate is named `<name> copy`. The tab is written as `#/library/<tab>`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Library.jsx` | The screen: tabs, filters, search, selection, star, verbs, the address |
| `src/editor/library/files.js` | What each tab lists, the tab labels, the marks (a file kind's icon comes from `src/editor/files/kindIcon.js`), how Open goes to a screen |
| `src/editor/library/shipped.js` | The Editor and Morph examples; the rename and remove overrides |
| `src/editor/library/covers.js` | The generated cover pictures |
| `src/editor/library/LibraryFile.jsx` | An example's own page |
| `node_modules/@kolkrabbi/kol-component/src/molecules/ContentCard.jsx` | The card |
| `node_modules/@kolkrabbi/kol-shell/src/CatalogListing.jsx` | The rows, cards and selection Home and the Library share |
| `src/editor/library/starters.js` | The starter presets (the File menu's Templates; used by Home's example files) |
