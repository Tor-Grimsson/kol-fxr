---
title: Saving and versions
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: How each screen saves, with the code's own timings (the Editor's draft at 500 ms, autosave at 3,000 ms, Write, Type and the Tuner at 1,000 ms), how versions are kept (one every 5 minutes, 30 a file), and every restore prompt.
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - saving-and-versions
  - draft-autosave
  - 01-draft-autosave
  - documentation/11-persistence/01-draft-autosave
related:
  - "[[INDEX|files and accounts]]"
  - "[[01-a-file|a file]]"
  - "[[03-the-portable-file|the portable file]]"
  - "[[04-the-account|the account]]"
  - "[[06-storage-map|the storage map]]"
  - "[[../04-editor/INDEX|the Editor]]"
  - "[[../12-monitor/04-patches-as-files|Monitor patches as files]]"
covers:
  - the Editor's draft and how it is read back
  - autosave per screen
  - version history
  - Save as and what a file keeps
sources:
  - src/editor/compose/state.jsx
  - src/editor/files/Autosave.jsx
  - src/editor/files/versions.js
  - src/editor/files/useFileVerbs.js
  - src/editor/files/places.js
  - src/editor/app/draft.js
  - src/editor/shell/MenuBar.jsx
  - src/editor/shell/windows/WindowSaveAs.jsx
  - src/editor/EditorErrorBoundary.jsx
  - src/editor/labs/useLabsBoot.js
  - src/monitor/rack/PatchAutosave.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
  - src/writer/fxrClient.js
  - src/typelab/TypeScreen.jsx
  - src/typelab/typeFiles.js
  - src/editor/pages/TuneOpen.jsx
  - src/tune/tunerFiles.js
  - src/editor/lib/clipStore.js
---

# Saving and versions

Two different things keep your work, and they do not touch each other. The **draft** is a safety copy of whatever is on the canvas, kept for a crash or a closed tab. A **file** is a saved entry in the library. Autosave writes files; the draft is only ever read back when the Editor mounts.

## Per screen

| Screen | Draft | Autosave of the file | Versions | Saved how |
|---|---|---|---|---|
| Editor (`#/editor`) | 500 ms after a change | 3,000 ms after the last edit, once the file has been saved | Yes, window File › Version history… | ⌘S, Save as (⇧⌘S), autosave |
| Labs (`#/labs`) | same 500 ms | None | None | Save, Save as |
| Morph (`#/morph`) | None | None | None | The rail's Save… (names the morph first), then Save |
| Randomiser (`#/randomiser`) | None | None | None | Save as, which writes a Labs file |
| Monitor (`#/monitor/<id>`) | None | 3,000 ms after the last rack change, saved patches only | Yes, window File › Version history… | Save, autosave |
| Write (`#/write/<id>`) | None | 1,000 ms after the last keystroke; a new document is made on its first save | Recorded on each save, no window | Autosave |
| Type (`#/type/<id>`) | None | 1,000 ms after the last change; ⌘S writes at once | Recorded on each save, no window | Autosave, ⌘S |
| Tuner (`#/tune/<id>`, retired) | None | Converts to an LYR file, which saves as the Editor does; the file as it was is kept as a version | Recorded before converting; restoring one converts it | [[../15-tuner/08-files\|files]] |

Morph, the Randomiser, the Output tab and a file opened on a phone write no draft.

## The draft

The Editor writes the draft.

| Part | What it does |
|---|---|
| Slot | The Editor has one draft slot; Labs has its own, so opening Labs never offers or overwrites an Editor draft |
| When written | 500 ms after the last change to layers, pages, styles, aspect, canvas size, grid, rulers, guides, the frame, the palette or the paint |
| When removed | When the document is empty: no layers and at most one page |
| What it holds | The aspect, canvas size, grid, rulers and guides, the layers (or pages and layers when frames are on), the frame, the palette with its locks, the paint, and the styles |
| Not written until | The draft has been read back. Without this the empty canvas at start would delete the stored draft while it is still being read |

### Reading the draft back

On mount the Editor reads the draft. If it holds a non-empty `layers` array it is put back without asking: the draft is autosaved, so leaving the Editor (to Home, another screen, a reload) and coming back opens the canvas as it was. A new file is made from Create or File › New.

Reading it back puts the draft's canvas, palette, paint, styles and pages back and re-reads the video clips. A draft that cannot be parsed, or has no layers, is removed. Labs reads its own slot back the same way.

The draft is not read back when the address carries `?open=`, `?new=` or `?preset=`: the user asked for a specific file, and that wins.

Video clips are kept beside the draft in the browser's own clip store, keyed by layer id. When the draft is read back each clip is made playable again and clips no longer owned by the canvas are cleared; the same sweep runs when no draft exists.

### Clearing the draft

| Action | What happens |
|---|---|
| File › New | Asks "Discard the current canvas? Unsaved changes will be lost." unless the canvas is empty or an opened file has no edits; then removes the draft and reloads |
| Crash screen, Reset canvas and reload | Removes the draft and reloads. Reload (keep canvas) keeps it |
| First ever visit | A sample document seeds once; it is skipped when a draft, `?open` or `?new` exists |

## Save and Save as

| Command | Key | What it writes |
|---|---|---|
| Save | ⌘S | An opened file is written in place with what it keeps. A new document opens Save as |
| Save as… | ⇧⌘S | A new file in a chosen folder |
| Duplicate | none | A copy beside it, in the same folder |
| Export as file… | none | The portable file ([[03-the-portable-file|the portable file]]) |


The Save as window has a Name, a Location (a folder; Drafts by default) and, under "Keep with the file", two switches:

| Switch | On (the default) | Off |
|---|---|---|
| Media | Photos and video clips are written into the file as data | Media keeps its address |
| Theme | The palette is saved with the file | The palette is null; the file opens in the current palette |


The choice is remembered per file and applies on every later save. A library file takes video clips up to 1,500,000 bytes; a larger clip keeps its address there. A portable file takes any clip.

## Autosave of a file

The Editor runs autosave. When a file has been saved once and the document differs from its saved mark, it waits 3,000 ms after the last edit and then:

1. keeps the stored copy it is about to replace as a version, if the newest version is older than 5 minutes;
2. saves the same way as ⌘S, so the write reaches the account like any other.

The "Saved" toast stays for ⌘S only: autosave writes quietly. A document that was never saved stays a draft until you name it; autosave never invents a file.

Write, Type and the Tuner do the same job themselves and keep a "saved" time on screen; each keeps the stored copy as a version before it writes. Monitor does so on the rack's one changed signal, and writes only when the patch differs from the stored one.

## Versions

| Rule | Value |
|---|---|
| Where | The browser's own database, indexed by file id |
| Kept | The newest 30 a file |
| How often | At most one every 5 minutes |
| What is kept | The stored copy that is about to be overwritten, never the new one |
| On a deleted file | Its versions are deleted with it |
| Signed in | Each version also goes to the account, the same 30 and the same 5-minute gap on the server ([[04-the-account|the account]]) |
| Local only | A version of a Home example or a shipped file never leaves the browser |

A version holds when that state was saved, when it was kept, and the whole file as it was.

### The window

File › Version history… opens a window titled Version history. It is enabled for a saved file, in the Editor and in Monitor. Each row has the cover, the file's name, how long ago (just now, N min ago, N h ago, then a date) and a **Restore** button. Restore puts that version back on the canvas, or on the rack, and closes the window; it asks for no confirmation. The Editor's autosave then writes the restored state as a new save.

| State | The window says |
|---|---|
| File never saved | "Save the file first; its versions are kept from then on." |
| No rows | "No earlier versions yet. One is kept every few minutes while you edit." |


Type and the Tuner open the same window from File, Version history…; Restore puts the version back and the next save writes it. Write records versions but has no menu row for the window today.

## Build notes

### Where the numbers are

Where the numbers are: the draft's timer is `}, 500)` in `src/editor/compose/state.jsx` (line 2482); `AUTOSAVE_MS = 3000` is `src/editor/files/Autosave.jsx` line 14, used by `PatchAutosave.jsx` line 49 as well; Write's is `setTimeout(save, 1000)` in `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` line 454; Type's is `src/typelab/TypeScreen.jsx` line 151; an old tune file is converted by `src/lyr/fromTune.js`. Morph, the Randomiser, the Output tab and a file opened on a phone mount with `persistDraft={false}` (`pages/Morph.jsx`, `pages/Randomiser.jsx`, `OutputView.jsx`, `mobile/screens/ScreenFile.jsx`), so they write no draft.

### The draft, in code

The Editor's `ComposeStateProvider` writes the draft (`src/editor/compose/state.jsx`, the effect after "Autosave (phase 8)").

| Part | The code |
|---|---|
| Slot | `kol.editor.draft` (`DRAFT_KEY`, line 42); Labs passes `kol.editor.labs-draft` (`LABS_DRAFT_KEY`, `labs/useLabsBoot.js` line 41), so opening Labs never offers or overwrites an Editor draft |
| When written | 500 ms after the last change to layers, pages, styles, aspect, canvas size, grid, rulers, guides, the frame, the palette or the paint |
| When removed | When the document is empty: no layers and at most one page (`state.jsx`, the `removeItem(draftKey)` in the write effect) |
| Shape | `{ aspect, canvasW, canvasH, showGrid, showRulers, guides, ...doc, ...frame, layerModel?, frameModel?, palette: { poolId, modeId, colors, locks }, paint: { fill, stroke, active }, styles? }`. `doc` is `{ layers }`, or `{ pages, layers }` when frames are on |
| Not written until | The restore check has been answered. The first effect run fires with an empty canvas and would delete the stored draft while the prompt is open, so writing waits (`restoreResolvedRef`) |

The prompt is skipped for `?open=`, `?new=` and `?preset=` in the first branch of the restore effect (`state.jsx`). The phone case is plan 79 0.1. Video clips live in IndexedDB `kol-editor-clips` (`src/editor/lib/clipStore.js`); `hydrateVideoClips` and `gcClips` do the restore and sweep.

### Clearing, in code

| Action | What happens |
|---|---|
| File › New | Asks "Discard the current canvas? Unsaved changes will be lost." unless the canvas is empty or an opened file has no edits; then removes `kol.editor.draft` and reloads (`MenuBar.jsx`, `onNew`, line 176) |
| Crash screen, Reset canvas and reload | Removes the draft and reloads (`EditorErrorBoundary.jsx` line 49). Reload (keep canvas) keeps it |
| First ever visit | A sample document seeds once, marked by `kolbox.editor.seeded` (`src/editor/app/draft.js`, `firstVisit`); it is skipped when a draft, `?open` or `?new` exists |

### Save, in code

`src/editor/files/useFileVerbs.js` holds the verbs; the keys are in `src/editor/state/keymap.js` (`save`, `save-as`).

Save as is `WindowSaveAs.jsx`. The keep choice is stored through `places.js`, `keepOf`, `setKeep`. `LIBRARY_CLIP_BYTES` is in `files/portable.js`.

### Autosave, in code

`AutosaveHost` is mounted on the Editor (`pages/Editor.jsx` line 424). The quiet write is the `isQuietSave` flag. Write, Type and the Tuner keep their "saved" time in `Writer.jsx`, `TypeScreen.jsx` and `TunerScreen.jsx`; each calls `recordVersion` on the stored copy before it writes, through `writer/fxrClient.js`, `typelab/typeFiles.js` and `tune/tunerFiles.js`. Monitor does the same in `PatchAutosave.jsx`.

### Versions, in code

| Rule | Value | Line |
|---|---|---|
| Where | IndexedDB `kol.fxr.versions`, object store `versions`, indexed by file id | `src/editor/files/versions.js` lines 11 and 12 |
| Kept | The newest 30 a file (`MAX = 30`) | line 13 |
| How often | At most one every 5 minutes (`VERSION_GAP = 5 * 60e3`) | line 14 |
| What is kept | The stored copy that is about to be overwritten, never the new one | `recordVersion`, line 79 |
| On a deleted file | Its versions are deleted with it (`deleteVersions`) | `LibraryProvider.jsx`, `removeItem` |
| Signed in | Each version also goes to the account, the same 30 and the same 5-minute gap on the server | [[04-the-account|the account]] |
| Local only | A version of a Home example or a shipped file never leaves the browser | `versions.js`, `staysLocal` |

A version row is `{ id, fileId, at, recordedAt, item }`: `at` is when that state was saved, `recordedAt` when it was kept, `item` the whole file as it was.

The window is enabled in `MenuBar.jsx` line 234 and `PatchAutosave.jsx` line 55. Type and the Tuner open it from `TypeScreen.jsx` and `TunerScreen.jsx`; `openVersions` is called from `MenuBar.jsx`, `PatchAutosave.jsx`, `TypeScreen.jsx` and `TunerScreen.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/state.jsx` | The draft: write, read back on mount, gates |
| `src/editor/files/Autosave.jsx` | `AUTOSAVE_MS`, `AutosaveHost`, the Version history window |
| `src/editor/files/versions.js` | The version store, `recordVersion`, `listVersions`, `uploadPendingVersions` |
| `src/editor/files/useFileVerbs.js` | Save, Save as, Duplicate, Export, Open |
| `src/editor/files/places.js` | Folders, where a file lives, what it keeps |
| `src/editor/shell/windows/WindowSaveAs.jsx` | The Save as window |
| `src/editor/app/draft.js` | `hasDraft`, `firstVisit` |
| `src/editor/lib/clipStore.js` | Video clips in IndexedDB |
| `src/monitor/rack/PatchAutosave.jsx` | Monitor's autosave and versions |
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx`, `src/typelab/TypeScreen.jsx` | Their own autosave timers |
