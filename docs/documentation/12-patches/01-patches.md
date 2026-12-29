---
title: Patches as files
type: reference
status: active
updated: 2026-12-29
description: Where saved Monitor patches are in fxr, what opening one does, what Download for Monitor writes, and where the old Monitor addresses go.
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - monitor-patches
  - patches
related:
  - "[[INDEX|Patches]]"
  - "[[../02-home-and-library/01-home|Home]]"
  - "[[../03-files-and-accounts/01-a-file|a file]]"
  - "[[../03-files-and-accounts/02-saving-and-versions|saving and versions]]"
  - "[[../03-files-and-accounts/03-the-portable-file|the portable file]]"
sources:
  - src/editor/files/portable.js
  - src/editor/files/versions.js
  - src/editor/files/PatchHost.jsx
  - src/editor/files/openFile.js
  - src/editor/pages/Home.jsx
---

# Patches as files

## Move your patches to Monitor

1. Open Home's Recents with Type on Monitor: `#/home?place=patches`.
2. Press **Download for Monitor**, top right. For some of them only, select them and pick the same row in their menu.
3. Open [Monitor](https://monitor.kolkrabbi.io/), press **Import** on its Home, and pick `fxr-patches.kol.json`.

## What you can do with one here

| Do | What happens |
|---|---|
| See them on a phone | `#/home?place=patches`: the list, with Download for Monitor over it |
| Open it | A window says patches open in Monitor, with Download for Monitor and Open Monitor |
| Rename, Duplicate, Move to, Star, Delete | As any file |
| Download | The patch alone as a portable file, which Open file reads back |
| Open file on a Monitor export | Makes a patch here, as before |
| Make a new one, or change one | In Monitor, not here |

Nothing is removed when a patch is downloaded. It stays in the library, in its folder, and on the account.

## Versions

Every version a patch has goes into the download. They come from this browser and from the account. When the account does not answer, or you are signed out, only this browser's go in, and a window says older versions may be missing.

## Old addresses

| Address | Goes to |
|---|---|
| `#/monitor`, `#/monitor/<id>`, `/monitor` | Home's Patches |
| `/docs/monitor` and the pages under it | `/docs/patches` |
| A tab that held a patch | Closed; the file stays |

## Build notes

The file `monitorFile` writes:

```json
{
  "page": "kol-fxr-patches",
  "version": 1,
  "files": [
    { "spec": {}, "versions": [{ "id": "", "at": 0, "recordedAt": 0, "item": {} }] }
  ]
}
```

`spec` is the stored file whole, with `patch: { kind, description, data }`; `item` is that file as it was. `versionsOf` in `src/editor/files/versions.js` reads both places and says whether the account answered.

| File | Holds |
|---|---|
| `src/editor/files/portable.js` | `monitorFile`, the writer |
| `src/editor/files/PatchHost.jsx` | `downloadForMonitor` and the window opening a patch shows |
| `src/editor/files/openFile.js` | A patch's door: it raises the window and changes no screen |
| `src/editor/library/LibraryProvider.jsx` | Keeps `patch` on a stored file; must stay, or a sync drops it |

The rack's own code and docs are in `_local/retired/141-monitor/`.
