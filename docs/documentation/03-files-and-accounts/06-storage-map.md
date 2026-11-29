---
title: Storage map
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: Every key the app keeps in the browser, counted from the code with a script: 35 localStorage keys, 5 sessionStorage keys and 2 IndexedDB databases, each with its owner file, what it holds and whether it is live, legacy or read only.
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
  - src/writer/settings.js
  - src/typelab/TypeScreen.jsx
  - src/monitor/hooks/usePersistedState.js
---

# Storage map

One table for every place the app keeps something in the browser. The counts come from a script that reads `src/` for every `getItem`, `setItem` and `removeItem` call and every `indexedDB.open`: 35 `localStorage` keys, 5 `sessionStorage` keys and 2 IndexedDB databases. The script is `scripts/docs-counts/w34-storage-census.mjs`; `node scripts/docs.check.mjs --rule=coverage` checks that every key below is in the code and every key in the code is below.

Status words: **live** is read and written today; **legacy** is only read to migrate or remove an old copy; **read only** is read and never written by the app; **dead** is declared with no caller.

Nothing here syncs to the account except the library itself, `kol.editor.library.v3`, and the versions ([[04-the-account|the account]]).

## localStorage: 35 keys

| Key | Store | Owner | Holds | Status |
|---|---|---|---|---|
| `kol.editor.library.v3` | localStorage | `src/editor/library/LibraryProvider.jsx` | The library: four slots (`palette`, `pattern`, `type`, `preset`), each an array of files | live |
| `kol.editor.draft` | localStorage | `src/editor/compose/state.jsx` | The Editor's draft, written 500 ms after a change | live |
| `kol.editor.labs-draft` | localStorage | `src/editor/labs/useLabsBoot.js` | Labs' own draft, same timing | live |
| `kolbox.editor.seeded` | localStorage | `src/editor/app/draft.js` | The mark that the first-visit sample document was seeded | live |
| `kol:output-snapshot` | localStorage | `src/editor/compose/useComposeFile.js` | The document snapshot Open output writes for the Output tab to read | live |
| `kol.fxr.library-session` | localStorage | `src/editor/library/libraryApi.js` | The account session: `{ base, token, expiresAt, user }`, never the password | live |
| `kolbox.export.folder.v1` | localStorage | `src/editor/shell/export/WindowExport.jsx` | The folder the Mac app writes renders to, as a path; read and written only in the app, where Choose… sets it ([[../../operations/06-the-mac-app/INDEX\|the Mac app]]) | live |
| `kolbox.places.v1` | localStorage | `src/editor/files/places.js` | Folders, the folder of each file, what each file keeps, Trash and stars | live |
| `kol.editor.library.shipped.v2` | localStorage | `src/editor/library/shipped.js` | This device's renames and removals of shipped files: `{ removed, names }` | live |
| `kol.editor.library.shipped.v1` | localStorage | `src/editor/library/shipped.js` | A flag from a build that wrote shipped files into the library; read once, the files dropped, then removed | legacy |
| `kol.editor.library.samples.v1` | localStorage | `src/editor/home/samples.js` | The time Home's examples were seeded; stops a second seeding | live |
| `kol.generator.library.v1` | localStorage | `src/editor/library/LibraryProvider.jsx` | The first library layout; read only to migrate to v3 when v3 and v2 are absent | legacy |
| `kol.generator.library.v2` | localStorage | `src/editor/library/LibraryProvider.jsx` | The second layout; read to migrate when v3 is absent | legacy |
| `kol.generator.library.v2._backup` | localStorage | `src/editor/library/LibraryProvider.jsx` | A copy of v2 written once before migrating | legacy |
| `kol-editor-settings` | localStorage | `src/editor/lib/appSettings.js` | The app settings object, version 1 ([[05-settings-and-theme|settings and theme]]) | live |
| `kol-theme` | localStorage | `src/editor/shell/windows/WindowSettings.jsx` | Light, dark or system; read before first paint by the boot script | live |
| `kolbox-theme-variant` | localStorage | `src/editor/shell/windows/WindowSettings.jsx` | The theme: `kolcore`, `kolbox`, `minimal` or `folio`; stamped by `src/main.jsx` | live |
| `kolbox.chrome` | localStorage | `src/editor/app/chrome.js` | Which rails and the switcher show: `{ switcher, ui, back, floats }` | live |
| `kol.editor.workspace` | localStorage | `src/editor/state/workspace.js` | The engine's pane arrangement: tabs in panes, collapsed panes, heights | live |
| `kol.editor.workspaces` | localStorage | `src/editor/state/workspace.js` | Saved pane arrangements by name | live |
| `kol.kolbox.workspaces` | localStorage | `src/editor/shell/windows/workspace.js` | Saved kolbox layouts by name: left rail, transport, open window, timeline pin | live |
| `kol.editor.swatches` | localStorage | `src/editor/shell/windows/WindowSwatches.jsx` | The custom swatches, as hex values | live |
| `kolbox.editor.rulers` | localStorage | `src/editor/pages/Editor.jsx` | Rulers on or off, as `on` or `off` | live |
| `kol-editor-show-dots` | localStorage | `src/editor/params/dotVisibility.js` | Bind dots visible, `1` or `0` | live |
| `kol-editor-timeline-pinned` | localStorage | `src/editor/params/timelinePinned.js` | The timeline dock pinned, `1` or `0` | live |
| `kol-fxr:dock-h` | localStorage | `src/editor/params/Timeline.jsx` | The dock's height in px, 128 to 480 | live |
| `kol.editor.pinchStrength` | localStorage | `src/editor/shell/CanvasView.jsx` | A multiplier on trackpad pinch zoom, default 1. Set it by hand in the console | read only |
| `kol-editor:mode` | localStorage | `src/editor/mode.js` | The remembered screen id; `getMode` and `setMode` exist and nothing calls them | dead |
| `kol.editor.home.searches` | localStorage | `src/editor/ui/HomeRail.jsx` | Home's last 5 searches, newest first | live |
| `kolbox.phone.got-it` | localStorage | `src/editor/mobile/screens/HomePhone.jsx` | The phone's first-visit card was dismissed | live |
| `kolbox.phone.file-tip` | localStorage | `src/editor/mobile/screens/ScreenFile.jsx` | The phone file view's hint was dismissed | live |
| `folio-demo-4` | localStorage | `src/writer/settings.js` | Write's viewer state: reading size and family, theme, palette, accent, open documents, where each was left | live |
| `folio-rich-view` | localStorage | `src/writer/Rich.jsx` | Write's rich text view, default `wrap` | live |
| `write-rich-margins` | localStorage | `src/writer/Rich.jsx` | An old margins key; Write removes it on mount | legacy |
| `kol-typelab-layers` | localStorage | `src/typelab/TypeScreen.jsx` | The Type canvas's 7 layer switches and the construction's opacity, this viewer's | live |

Totals: 28 live, 5 legacy, 1 read only, 1 dead, 35 in all.

## sessionStorage: 5 keys

Kept for the tab only; closing it clears them.

| Key | Store | Owner | Holds | Status |
|---|---|---|---|---|
| `folio-write` | sessionStorage | `src/writer/Writer.jsx` | Each open document's undo history and selection, so Vite's reload loses nothing | live |
| `kol-monitor-state` | sessionStorage | `src/monitor/hooks/usePersistedState.js` | Monitor's per-module state, one object | live |
| `caseName` | sessionStorage | `src/monitor/rack/VideoModulo.jsx` | The rack's case name, which a Save names the patch after | live |
| `caseDescription` | sessionStorage | `src/monitor/rack/RailRack.jsx` | The rack's case description | live |
| `customPatch` | sessionStorage | `src/monitor/rack/VideoModulo.jsx` | A custom patch to load; read, and nothing writes it | read only |

## IndexedDB: 2 databases

| Database | Store | Owner | Holds | Notes |
|---|---|---|---|---|
| `kol-editor-clips` | `clips` | `src/editor/lib/clipStore.js` | Video clips as blobs, keyed by layer id (and `<id>:<slot>`) | Reclaimed by `gcClips` on restore |
| `kol.fxr.versions` | `versions` | `src/editor/files/versions.js` | File versions: `{ key, id, fileId, at, recordedAt, item }`, indexed by `fileId`; 30 a file, one per 5 minutes | Syncs to the account |

## Clearing it

There is no Clear everything button. A single key is removed from the browser's storage panel. Removing `kol.editor.library.v3` empties the library on this device; the next sign-in brings the account's copy back. Removing `kolbox.places.v1` puts every file back in Drafts and clears Trash and stars.

## Code map

| File | Keys it owns |
|---|---|
| `src/editor/library/LibraryProvider.jsx` | `kol.editor.library.v3` and the three `kol.generator.library` keys |
| `src/editor/library/libraryApi.js` | `kol.fxr.library-session` |
| `src/editor/library/shipped.js`, `src/editor/home/samples.js` | The shipped and samples flags and overrides |
| `src/editor/files/places.js`, `src/editor/files/versions.js` | `kolbox.places.v1`, the versions database |
| `src/editor/lib/appSettings.js`, `src/editor/shell/windows/WindowSettings.jsx` | Settings and theme keys |
| `src/editor/lib/clipStore.js` | The clips database |
| `src/writer/`, `src/typelab/`, `src/monitor/` | Their own viewer keys |
