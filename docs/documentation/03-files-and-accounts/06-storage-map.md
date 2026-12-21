---
title: Storage map
type: reference
status: active
updated: 2026-12-15
verified: 2026-11-29
description: Every key the app keeps in the browser, counted from the code with a script: 35 localStorage keys, 6 sessionStorage keys and 2 IndexedDB databases, each with its owner file, what it holds and whether it is live, legacy or read only.
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - storage-map
  - storage
  - persistence
  - 11-persistence
  - documentation/11-persistence/INDEX
related:
  - "[[INDEX|files and accounts]]"
  - "[[01-a-file|a file]]"
  - "[[02-saving-and-versions|saving and versions]]"
  - "[[03-the-portable-file|the portable file]]"
  - "[[04-the-account|the account]]"
  - "[[05-settings-and-theme|settings and theme]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
covers:
  - every localStorage key
  - every sessionStorage key
  - both IndexedDB databases
sources:
  - src/editor/library/LibraryProvider.jsx
  - src/editor/library/libraryApi.js
  - src/editor/library/shipped.js
  - src/editor/files/places.js
  - src/editor/files/versions.js
  - src/editor/lib/clipStore.js
  - src/editor/lib/appSettings.js
  - src/editor/compose/state.jsx
  - src/editor/compose/useComposeFile.js
  - src/editor/labs/useLabsBoot.js
  - src/editor/app/draft.js
  - src/editor/app/chrome.js
  - src/editor/state/workspace.js
  - src/editor/shell/windows/workspace.js
  - src/editor/shell/windows/WindowSettings.jsx
  - src/editor/shell/export/WindowExport.jsx
  - src/editor/mode.js
  - node_modules/@kolkrabbi/kol-folio/src/settings.js
  - src/typelab/TypeScreen.jsx
  - src/monitor/hooks/usePersistedState.js
---

# Storage map

One table for every place the app keeps something in the browser: 35 `localStorage` keys, 6 `sessionStorage` keys and 2 IndexedDB databases. Every key below is in the app's code, and every key in the code is below.

Status words: **live** is read and written today; **legacy** is only read to migrate or remove an old copy; **read only** is read and never written by the app; **dead** is declared with no caller.

Nothing here syncs to the account except the library itself, `kol.editor.library.v3`, and the versions ([[04-the-account|the account]]).

## localStorage: 35 keys

| Key | Store | Holds | Status |
|---|---|---|---|
| `kol.editor.library.v3` | localStorage | The library: four slots (`palette`, `pattern`, `type`, `preset`), each an array of files | live |
| `kol.editor.draft` | localStorage | The Editor's draft, written 500 ms after a change | live |
| `kol.editor.labs-draft` | localStorage | Labs' own draft, same timing | live |
| `kolbox.editor.seeded` | localStorage | The mark that the first-visit sample document was seeded | live |
| `kol:output-snapshot` | localStorage | The document snapshot Open output writes for the Output tab to read | live |
| `fxr.new.mine` | localStorage | The New window's My presets: `[{ id, name, w, h }]`, newest first (`src/editor/home/newSizes.js`, plan 116) | live |
| `fxr.play.last` | localStorage | The play button's last used row, `present` or `preview`: the ticked one, which play runs (plan 91 9.1) | live |
| `kol.fxr.library-session` | localStorage | The account session: `{ base, token, expiresAt, user }`, never the password | live |
| `kolbox.export.folder.v1` | localStorage | The folder the Mac app writes renders to, as a path; read and written only in the app, where Choose… sets it ([[../../operations/06-the-mac-app/INDEX\|the Mac app]]) | live |
| `kolbox.places.v1` | localStorage | Folders, the folder of each file, what each file keeps, Trash and stars | live |
| `kol.editor.library.shipped.v2` | localStorage | This device's renames and removals of shipped files: `{ removed, names }` | live |
| `kol.editor.library.shipped.v1` | localStorage | A flag from a build that wrote shipped files into the library; read once, the files dropped, then removed | legacy |
| `kol.editor.library.samples.v1` | localStorage | The time Home's examples were seeded; stops a second seeding | live |
| `kol.generator.library.v1` | localStorage | The first library layout; read only to migrate to v3 when v3 and v2 are absent | legacy |
| `kol.generator.library.v2` | localStorage | The second layout; read to migrate when v3 is absent | legacy |
| `kol.generator.library.v2._backup` | localStorage | A copy of v2 written once before migrating | legacy |
| `kol-editor-settings` | localStorage | The app settings object, version 1 ([[05-settings-and-theme\|settings and theme]]) | live |
| `kol-theme` | localStorage | Light, dark or system; read before first paint by the boot script | live |
| `kol-style` | localStorage | The skin, `default` or `kolbox` (unset is Kolbox); stamped before first paint by `src/main.jsx` | live |
| `kolbox.chrome` | localStorage | Which rails and the switcher show: `{ switcher, ui, back, floats }` | live |
| `kol.editor.workspace` | localStorage | The engine's pane arrangement: tabs in panes, collapsed panes, heights | live |
| `kol.editor.workspaces` | localStorage | Saved pane arrangements by name | live |
| `kol.kolbox.workspaces` | localStorage | Saved kolbox layouts by name: left rail, transport, open window, timeline pin | live |
| `kol.editor.swatches` | localStorage | The custom swatches, as hex values | live |
| `kolbox.editor.rulers` | localStorage | Rulers on or off, as `on` or `off` | live |
| `kol-editor-show-dots` | localStorage | Bind dots visible, `1` or `0` | live |
| `kol-editor-timeline-pinned` | localStorage | The timeline dock pinned, `1` or `0` | live |
| `kol.editor.pinchStrength` | localStorage | A multiplier on trackpad pinch zoom, default 1. Set it by hand in the console | read only |
| `kol.editor.home.searches` | localStorage | Home's last 5 searches, newest first | live |
| `fxr.phone.opened` | localStorage | A phone has opened the app once; the bare address then goes to Recents, not the landing | live |
| `kolbox.phone.got-it` | localStorage | The phone's first-visit card was dismissed | live |
| `folio-demo-4` | localStorage | Write's viewer state: reading size and family, theme, palette, accent, open documents, where each was left | live |
| `folio-rich-view` | localStorage | Write's rich text view, default `wrap` | live |
| `write-rich-margins` | localStorage | An old margins key; Write removes it on mount | legacy |
| `kol-typelab-layers` | localStorage | The Type canvas's 7 layer switches and the construction's opacity, this viewer's | live |

Totals: 28 live, 5 legacy, 1 read only, 34 in all.

## sessionStorage: 6 keys

Kept for the tab only; closing it clears them.

| Key | Store | Holds | Status |
|---|---|---|---|
| `folio-write` | sessionStorage | Each open document's undo history and selection, so Vite's reload loses nothing | live |
| `kol-monitor-state` | sessionStorage | Monitor's per-module state, one object | live |
| `caseName` | sessionStorage | The rack's case name, which a Save names the patch after | live |
| `caseDescription` | sessionStorage | The rack's case description | live |
| `customPatch` | sessionStorage | A custom patch to load; read, and nothing writes it | read only |
| `fxr.place` | sessionStorage | A layer FX's Place asks the Editor to add to the file it opens; taken once (`src/editor/files/place.js`) | live |

## IndexedDB: 2 databases

| Database | Store | Holds | Notes |
|---|---|---|---|
| `kol-editor-clips` | `clips` | Video clips as blobs, keyed by layer id (and `<id>:<slot>`) | Reclaimed by `gcClips` on restore |
| `kol.fxr.versions` | `versions` | File versions: `{ key, id, fileId, at, recordedAt, item }`, indexed by `fileId`; 30 a file, one per 5 minutes | Syncs to the account |

## Clearing it

There is no Clear everything button. A single key is removed from the browser's storage panel. Removing `kol.editor.library.v3` empties the library on this device; the next sign-in brings the account's copy back. Removing `kolbox.places.v1` puts every file back in Drafts and clears Trash and stars.

## Build notes

### How the counts are made

The counts come from a script that reads `src/` for every `getItem`, `setItem` and `removeItem` call and every `indexedDB.open`. The script is `scripts/docs-counts/w34-storage-census.mjs`; `node scripts/docs.check.mjs --rule=coverage` checks that every key above is in the code and every key in the code is above.

### Owners: localStorage

| Key | Owner |
|---|---|
| `kol.editor.library.v3` | `src/editor/library/LibraryProvider.jsx` |
| `kol.editor.draft` | `src/editor/compose/state.jsx` |
| `kol.editor.labs-draft` | `src/editor/labs/useLabsBoot.js` |
| `kolbox.editor.seeded` | `src/editor/app/draft.js` |
| `kol:output-snapshot` | `src/editor/compose/useComposeFile.js` |
| `kol.fxr.library-session` | `src/editor/library/libraryApi.js` |
| `kolbox.export.folder.v1` | `src/editor/shell/export/WindowExport.jsx` |
| `kolbox.places.v1` | `src/editor/files/places.js` |
| `kol.editor.library.shipped.v2` | `src/editor/library/shipped.js` |
| `kol.editor.library.shipped.v1` | `src/editor/library/shipped.js` |
| `kol.editor.library.samples.v1` | `src/editor/home/samples.js` |
| `kol.generator.library.v1` | `src/editor/library/LibraryProvider.jsx` |
| `kol.generator.library.v2` | `src/editor/library/LibraryProvider.jsx` |
| `kol.generator.library.v2._backup` | `src/editor/library/LibraryProvider.jsx` |
| `kol-editor-settings` | `src/editor/lib/appSettings.js` |
| `kol-theme` | kol-shell's settings window (kol-framework's theme), opened by `src/editor/shell/windows/WindowSettings.jsx` |
| `kol-style` | kol-shell's `useStyle` (`src/App.jsx`, `src/main.jsx`) |
| `kolbox.chrome` | `src/editor/app/chrome.js` |
| `kol.editor.workspace` | `src/editor/state/workspace.js` |
| `kol.editor.workspaces` | `src/editor/state/workspace.js` |
| `kol.kolbox.workspaces` | `src/editor/shell/windows/workspace.js` |
| `kol.editor.swatches` | `src/editor/shell/windows/WindowSwatches.jsx` |
| `kolbox.editor.rulers` | `src/editor/pages/Editor.jsx` |
| `kol-editor-show-dots` | `src/editor/params/dotVisibility.js` |
| `kol-editor-timeline-pinned` | `src/editor/params/timelinePinned.js` |
| `kol.editor.pinchStrength` | `node_modules/@kolkrabbi/kol-component/src/organisms/Canvas.jsx` |
| `kol.editor.home.searches` | `src/editor/pages/Home.jsx` |
| `fxr.phone.opened` | `src/editor/KolboxView.jsx` |
| `kolbox.phone.got-it` | `src/editor/mobile/screens/HomePhone.jsx` |
| `folio-demo-4` | `node_modules/@kolkrabbi/kol-folio/src/settings.js` |
| `folio-rich-view` | kol-folio's `Rich`, via `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx` |
| `write-rich-margins` | kol-folio's `Rich`, via `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx` |
| `kol-typelab-layers` | `src/typelab/TypeScreen.jsx` |

### Owners: sessionStorage

| Key | Owner |
|---|---|
| `folio-write` | `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` |
| `kol-monitor-state` | `src/monitor/hooks/usePersistedState.js` |
| `caseName` | `src/monitor/rack/VideoModulo.jsx` |
| `caseDescription` | `src/monitor/rack/RailRack.jsx` |
| `customPatch` | `src/monitor/rack/VideoModulo.jsx` |

### Owners: IndexedDB

| Database | Owner |
|---|---|
| `kol-editor-clips` | `src/editor/lib/clipStore.js` |
| `kol.fxr.versions` | `src/editor/files/versions.js` |

### Code map

| File | Keys it owns |
|---|---|
| `src/editor/library/LibraryProvider.jsx` | `kol.editor.library.v3` and the three `kol.generator.library` keys |
| `src/editor/library/libraryApi.js` | `kol.fxr.library-session` |
| `src/editor/library/shipped.js`, `src/editor/home/samples.js` | The shipped and samples flags and overrides |
| `src/editor/files/places.js`, `src/editor/files/versions.js` | `kolbox.places.v1`, the versions database |
| `src/editor/lib/appSettings.js`, `src/editor/shell/windows/WindowSettings.jsx` | Settings and theme keys |
| `src/editor/lib/clipStore.js` | The clips database |
| `src/writer/`, `src/typelab/`, `src/monitor/` | Their own viewer keys |
