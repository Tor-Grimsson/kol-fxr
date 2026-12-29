---
title: The portable file
type: reference
status: active
updated: 2026-12-29
verified: 2026-11-29
description: The .kol.json envelope and its tag as the code writes it, the download names, the second writer in the File window, and what Open file reads back for each file type and each error.
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - portable-file
  - project-files
  - 02-project-files
  - documentation/11-persistence/02-project-files
related:
  - "[[INDEX|files and accounts]]"
  - "[[01-a-file|a file]]"
  - "[[02-saving-and-versions|saving and versions]]"
  - "[[06-storage-map|the storage map]]"
  - "[[../02-home-and-library/03-create-and-open-file|Create and Open file]]"
  - "[[../14-type/08-files-glyphs-and-export|Type files]]"
  - "[[../15-tuner/08-files|tune files]]"
  - "[[../12-patches/01-patches|Monitor patches as files]]"
covers:
  - the envelope
  - file names
  - Open file
sources:
  - src/editor/files/portable.js
  - src/editor/files/useFileVerbs.js
  - src/editor/compose/useComposeFile.js
  - src/editor/shell/windows/WindowFile.jsx
  - src/editor/shell/export/render.js
  - src/editor/pages/Home.jsx
  - src/editor/shell/MenuBar.jsx
---

# The portable file

A portable file is one library file written out as a single JSON file you can keep, send or open on another machine. Its name ends in `.kol` and then `.json`. Open file reads it back as a new file in the library.

## The envelope

```json
{ "page": "kol-design-editor", "version": 1, "spec": { "...": "the file" } }
```

| Field | Value | Meaning |
|---|---|---|
| `page` | `kol-design-editor` | The tag every reader checks |
| `version` | `1` | The envelope's version |
| `spec` | The file: `mode`, its body field, `aspect`, `layers`, `palette`, the cover | [[01-a-file|a file]] |

The text is written with two-space indentation, as plain JSON.

What goes into `spec` depends on where the file is written from:

| Writer | Where | `spec` | Media | Theme |
|---|---|---|---|---|
| Export as file… | File menu in the Editor and in the file rows | The live document: no cover | Inside the file as data, any size | Kept |
| Download | Home, on a file's card, rail or menu | The stored file as it is, cover included | Inside the file as data, any size | Kept |
| Save to file | The File window (Window › Left rail › File) | The live document as above | As the document has it: no inlining | Kept |

Media in a portable file travels as data: a photo, a library image and a video clip of any size. A library file, by contrast, keeps clips only up to 1,500,000 bytes.

## Download names

| Writer | Name | Rule |
|---|---|---|
| Export as file…, Download | `<name>` with the portable extension | Backslash, slash, colon, asterisk, question mark, double quote, the two angle brackets and the bar become `-`, runs of spaces collapse, the name is trimmed and cut to 80 characters, and `Untitled` is used when it is empty |
| Save to file | `<name>` with the portable extension | The same portable file, media inside it; the name is the open file's, else `kol-design-editor` |
| Download for Monitor | `fxr-patches.kol.json` | One file with the patches chosen and their versions; its envelope is Monitor's, see [[../12-patches/01-patches\|patches]] |

The Editor's own Export as file… names the file after the open document, or `Untitled`.

## Open file

Open file is on Home (Create, Open file…) and in the Editor's File menu (Open file…). Home's picker takes more types than the Editor's. Either one adds the result to the library as a new file in the folder on screen (Home) or in Drafts (the Editor), and opens it.

| Type picked | Becomes |
|---|---|
| A portable file, or a `.json` with the envelope | A file of the kind its `spec.mode` says (Editor when none), named from `spec.name` or the file's name without its extension |
| A `.json` from Monitor's own Export (rows or connections, no `page`) | A `monitor` file: `patch: { kind: 'patch', description, data }` |
| A `.deck.json` (`kind: 'kol.deck'`) | A `deck` file, opened at `#/deck/<id>` |
| `.md`, `.txt`, `.html` (Home only) | A `write` file; for `.html` only what is inside `<body>` is kept; the title is the file's name |
| `.glyphs` (Home only) | A `type` file read by the Type lab |
| `.svg` or any image (Home only) | A `tune` file in Modify, read from that file |
| A Glyphs package folder (Home only, row: From a Glyphs package folder) | A `type` file; the folder needs a `fontinfo.plist` |

### What it refuses

| Message | Cause |
|---|---|
| `Not a JSON file` | The text does not parse |
| `Not a KOL file` | `page` is not `kol-design-editor` |
| `Unsupported file version (N)` | `version` is not 1 |
| `No document in file` | `spec` is missing or has no `layers` array |

On Home the message is shown in a dialog with OK. In the Editor it is shown the same way. The File window's Load from file reads a `.json` with the same tag and reports `Not a kol-design-editor settings file` instead of `Not a KOL file`; it loads the spec into the open canvas through history, so undo restores what was there.

## Build notes

### The envelope, in code

| Field | Where |
|---|---|
| `page` | `files/portable.js` line 7 (`PAGE`), `compose/useComposeFile.js` line 30 (`SETTINGS_PAGE`) |
| `version` | `portable.js` line 8, `useComposeFile.js` line 35 |

The text is written with two-space indentation, type `application/json`. The extension is `EXT = '.kol.json'` (`portable.js` line 9).

The writers: Export as file… and Save to file call `buildSpec`; Download passes the stored file. Media travels as data through `inlineMedia` in `src/editor/shell/export/render.js`, because a portable file passes `clips = Infinity`. A library file keeps clips only up to `LIBRARY_CLIP_BYTES` (`portable.js` line 14).

### Download names, in code

`safeName` does the cleaning (`render.js` line 26). Save to file: `onSaveSettings` calls `portableFile` (`useComposeFile.js`, plan 77 1.4).

### Open file, in code

| Type picked | Read by |
|---|---|
| `.kol.json`, `.json` with the envelope | `readPortable` |
| `.json` from Monitor's Export | `readPortable` |
| `.deck.json` | `readPortable`, with `deck/exportRows.js` `deckFromFile` |
| `.md`, `.txt`, `.html` | `readPortable` |
| `.glyphs` | `typelab/typeFiles.js`, `specFromGlyphs` |
| `.svg` or any image | `tune/tunerFiles.js`, `specFromFile` |
| A Glyphs package folder | `pickFolder`, `specFromGlyphsPackage` |

The picker's `accept` list is `.kol.json,.json,application/json`, and on Home also `.md,.txt,.html,text/markdown,text/plain,text/html,.glyphs,.svg,image/*` (`pickPortable`). Load from file is `onLoadSettings` in `useComposeFile.js`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/files/portable.js` | The envelope, `keep`, `portableFile`, `readPortable`, `pickPortable`, `pickFolder` |
| `src/editor/files/useFileVerbs.js` | `exportFile` and `openFile` for the Editor |
| `src/editor/compose/useComposeFile.js` | `buildSpec`, `onSaveSettings`, `onLoadSettings` |
| `src/editor/shell/windows/WindowFile.jsx` | The File window's Save to file and Load from file |
| `src/editor/shell/export/render.js` | `safeName`, `inlineMedia` |
| `src/editor/pages/Home.jsx` | Download, Open file…, From a Glyphs package folder |
