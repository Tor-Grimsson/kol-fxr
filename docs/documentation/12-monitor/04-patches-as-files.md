---
title: Patches as files
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: A Monitor patch is a library file of kind monitor. What it stores, how one is made, saved, exported, imported and opened, and where the 41 shipped examples are listed.
tags:
  - project/kol-fxr
  - editor/monitor
  - editor/persistence
aliases:
  - monitor-patches
  - patches
related:
  - "[[INDEX|Monitor]]"
  - "[[01-the-screen|the screen]]"
  - "[[03-signals-and-cables|signals and cables]]"
  - "[[../02-home-and-library/INDEX|Home and the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../../operations/05-sources/INDEX|sources]]"
covers:
  - the stored shape of a patch file
  - Save, Export, Import, Open file
  - the Patches place on Home and the MONITOR tab of the Library
  - autosave and versions of a saved patch
  - the 43 named patches and the 41 the Library lists
  - where the rack came from
sources:
  - src/monitor/hooks/useLibraryStore.js
  - src/monitor/hooks/usePatchFile.js
  - src/monitor/modules/utility/PatchModule.jsx
  - src/monitor/rack/PatchAutosave.jsx
  - src/monitor/data/patches.js
  - src/editor/library/files.js
  - src/editor/files/portable.js
  - src/editor/pages/Home.jsx
  - src/editor/pages/Library.jsx
---

# Patches as files

A patch is a file in fxr's one library, of kind `monitor`. It lists on Home under Patches, sits in folders, is renamed, starred, trashed and synced with the account like any other file. Monitor has no list of its own: in the kol-monitor repo it had one (`monitor-library` in local storage) and fxr replaced it with the library.

## The stored shape

A patch is one entry of the library's `preset` slot with `mode: 'monitor'`:

```json
{
  "v": 1, "id": "usr-mx1abc", "savedAt": 1795930239755, "updatedAt": 1795930239755,
  "name": "Untitled", "mode": "monitor", "intent": "whole", "aspect": "1:1",
  "layers": [], "palette": null,
  "thumb": "data:image/jpeg;base64,...",
  "patch": { "kind": "patch", "description": "", "data": { } }
}
```

| Field | What it holds |
|---|---|
| `id` | `usr-` and the save time in base 36. Monitor tells a saved patch from a shipped name by that prefix, or by the id of any library file of kind `monitor` |
| `name` | The patch's name |
| `mode` | `monitor`. This is what makes it open on the rack, list on Home under Patches and show the Monitor mark |
| `intent`, `aspect`, `layers`, `palette` | Fixed values (`whole`, `1:1`, empty, `null`) so a patch is a valid library file |
| `thumb` | The cover: Output's frame at the moment of Save, else Monitor's, as a JPEG; absent if the canvas could not be read |
| `patch.kind` | `patch`. The store also knows `stage`, which Monitor's Save in fxr never writes; autosave skips a file of kind `stage` |
| `patch.description` | Text kept with the patch |
| `patch.data` | The patch itself, below |

`patch.data` is what `snapshotPatch` returns, the same object Export writes:

| Key | What it holds |
|---|---|
| `name` | The case name |
| `caseHp` | The case width in HP |
| `rows` | In left to right order: `{ height, modules: [{ type, id, offset, state? }] }`. `type` is a module key ([[02-modules\|modules]]), `offset` its place in HP, `state` its knobs and switches, written only when it differs from the default |
| `connections` | The cables: `{ fromModuleId, fromPort, toModuleId, toPort }` |
| `on` | The ids of the modules that are on |
| `description` | Only when set |

The library's validator keeps `patch` whole.

## Making one

| How | What happens |
|---|---|
| Home, Create, New patch | A file with Monitor's empty patch: a 1U row of Power, Perf and Patch, and two empty 3U rows, named Untitled. It opens on the rack |
| Save, on the Patch module | Writes the rack as a patch named after the case. The first Save makes a new file and puts its id in the address; later Saves write the same file |
| Duplicate, on a Library card | A copy named `<name> copy`, yours, listed on Home |
| Open file, with a Monitor export | A file from disk becomes a patch (see below) |

The Patch module is the 6HP, 1U one in the Utility category. Its PRESET tab holds a dropdown of every named patch and your saved ones, with Load, Save, Clear (asks "Remove every cable?") and a cable count. Its FILE tab holds Export and Import.

## Export and Import

| Action | Where | What it does |
|---|---|---|
| Export | Patch module FILE tab, Presets in the right rail | Downloads `patch.data` as `monitor-<name-as-slug>-<yyyy-mm-dd>.json` (`downloadPatch`) |
| Import | The same two places | Reads a `.json` that has `rows` or `connections` and puts it on the rack; anything else says "That file isn't a Monitor patch." |

Import loads onto the rack and does not make a file. To keep it, Save.

## Autosave and versions

A saved patch (an address of `#/monitor/<id>`) autosaves and keeps versions as an Editor file does. It listens to the rack's one changed signal.

| Rule | Value |
|---|---|
| Autosave | 3000 ms after the last change (`AUTOSAVE_MS`), written in place |
| Written only if different | The case width, rows, cables and the set of modules that are on are compared with the stored copy |
| A patch never saved | Not written; Save names it |
| Version | The stored copy that is about to be replaced is kept first, at most one every 5 minutes, the newest 30 per file, in this browser's IndexedDB |
| Version history | File menu under the wave mark, `Version history…`, disabled until the patch is saved. Restore puts a version on the rack, and autosave writes it |

The mechanism is shared with every file: see [[../03-files-and-accounts/INDEX|files and accounts]].The changed signal has a check: a re-render with the same values makes no change, a knob write is one change, a new array is one, power on is one.

## Home: Patches

Home lists a patch under the place Patches: every file whose kind is `monitor`, as well as under Recents and in any folder. Its card shows the Monitor mark. Opening it goes to `#/monitor/<id>`. Create has the row New patch, and Open file… reads a patch from disk.

## The Library: MONITOR

The Library page has seven tabs, EDITOR, LABS, RANDOMISER, MORPH, MONITOR, TYPE and TUNER. MONITOR lists the patches fxr ships: 41 cards, one for each named patch except the two the rack uses itself, `ref` (a bare list of cables) and `empty` (the blank rack). 43 named patches less those two is 41.

![[library-monitor-tab-examples.png]]
*The MONITOR tab, grid view: each card is a shipped patch with its cover.*

| Thing | What it is |
|---|---|
| The list | Built from the named patches; loaded when the Library is first opened, so the tab is empty until then |
| A card | Name, and in the file rail its Modules and Cables counts |
| Open | `#/monitor/<name>`, the patch by its name, not a file |
| Duplicate | Makes your own file, `<name> copy` |
| Download | Writes a portable file named for the patch, which Open file reads back as a patch |

The examples are, in the order the Library lists them: `init`, `morph`, `trail-spin`, `morph-wave`, `melody`, `breathing`, `pendulum`, `kraftwerk`, `seq-geo`, `color-cycle`, `color-steps`, `sh-color`, `matrix`, `rhythm`, `vca-pulse`, `metallic`, `echo-trail`, `wash`, `solarize`, `staircase`, `wire-color`, `system`, `70s`, `radial`, `modulator`, `magneto`, `genLofi`, `genHifi`, `consoleMixer`, `rutt-etra`, `slit-echo`, `raster`, `wireframe`, `dither`, `filter`, `life`, `lineGen`, `smx3`, `filmstrip`, `kaleidoscope`, `qvcaSynth`.

## Open file for a Monitor export

Home's Open file… takes a `.json` that Monitor's Export wrote. A JSON counts as a Monitor patch when it has no `page` key and has a `rows` or a `connections` array. The file is made into a patch named by its `name`, or by the file's name without `.json`, with the file's `description` and the whole export as `patch.data`; it goes into the folder on screen and opens on the rack.

A card downloaded from the Library reads back too: since plan 77 1.4 the Library's download is the same portable file Home's download writes.

## The sub-address

`#/monitor/<name or id>` opens a patch; see [[01-the-screen|the screen]] for the four forms. Home and the Library write it to open a file.

## Where the rack came from

The rack is kol-monitor's, copied in on 2026-11-28: the modules, the rack, the stage and the render loop. The kol-monitor repo and its site were not touched and fxr never writes to them. Left behind in kol-monitor: its own Home, Library, Settings and account sync, its module pages, and the starter patches it seeds as files. The list of what was copied from where is in [[../../operations/05-sources/INDEX|sources]].

## Build notes

### Detail moved from the text

- `src/monitor/hooks/useLibraryStore.js` writes and reads a patch file (`toFile`, `toItem`).
- `snapshotPatch` is in `src/monitor/hooks/usePatchFile.js`. The library validator keeps `patch` whole in `src/editor/library/LibraryProvider.jsx`.
- The New patch file is made by `createPatch` in `src/editor/pages/Home.jsx`. The Patches place is `KIND.patches` there.
- Autosave is `src/monitor/rack/PatchAutosave.jsx`, listening to `src/monitor/hooks/rackChanged.js`. Its check is `src/monitor/hooks/rackChanged.check.mjs`, run with `node src/monitor/hooks/rackChanged.check.mjs`.
- The tabs are `VIEWS` in `src/editor/library/files.js`. The shipped patches are in `src/monitor/data/patches.js`; the list is `monitorList`, loaded by `loadMonitorPatches`.
- The portable file is `<name>.kol.json`; Download writes it (`files/portable.js`). `readPortable` in `src/editor/files/portable.js` calls a JSON a Monitor patch when it has no `page` key and has a `rows` or a `connections` array.
- The rack was copied into `src/monitor/`. What was set aside from the copy is under `_local/retired/063-monitor-copy-left-out/`.

### Code map

| File | What it holds |
|---|---|
| `src/monitor/hooks/useLibraryStore.js` | The library store: patch to file and back, add, rename, remove, `findSaved`, `STARTERS` |
| `src/monitor/hooks/usePatchFile.js` | `snapshotPatch`, `savePatchFile`, `downloadPatch`, `loadPatchFile` |
| `src/monitor/modules/utility/PatchModule.jsx` | The Patch module: Load, Save, Clear, Export, Import |
| `src/monitor/rack/PatchAutosave.jsx` | Autosave, versions, `Version history…` |
| `src/monitor/hooks/rackChanged.js` | The one changed signal; `rackChanged.check.mjs` is its check |
| `src/monitor/data/patches.js` | The 43 named patches |
| `src/editor/library/files.js` | The Library's lists, `VIEWS`, `monitorList`, `loadMonitorPatches` |
| `src/editor/pages/Library.jsx` | The Library page, Duplicate and Download |
| `src/editor/pages/Home.jsx` | The Patches place, `createPatch`, Open file…, the open address |
| `src/editor/files/portable.js` | `readPortable`: a Monitor export becomes a patch file |
