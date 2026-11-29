---
title: Create and Open file
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: "Every row of Home's Create menu with what it makes and where it lands, and every file type Open file accepts with what each becomes."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - create-and-open-file
related:
  - "[[INDEX|Home and Library]]"
  - "[[01-home|home]]"
  - "[[02-folders-trash-and-search|folders, Trash and search]]"
  - "[[04-library|the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
sources:
  - src/editor/pages/Home.jsx
  - src/editor/files/portable.js
  - src/typelab/typeFiles.js
  - src/tune/tunerFiles.js
---

# Create and Open file

The **Create** button (top right of Home) opens a menu of 9 rows in two groups. Create always makes a real stored file in your library, in the folder on screen, then opens it in its own screen. On a phone the same rows are in the phone's own Home.

## Create's rows

| # | Row | Makes | Lands in |
|---|---|---|---|
| 1 | New file | An empty Editor file: no layers, in today's frame and layer models, so it opens as an empty page. Takes the aspect set in Settings as the default unless that is "custom" | `#/editor`, kind Editor |
| 2 | New motion | An empty Labs file (intent whole, no palette, the same default aspect) | `#/labs`, kind Labs |
| 3 | New patch | A Monitor patch named "Untitled" built from Monitor's empty patch, 1:1 | `#/monitor/<id>`, kind Monitor |
| 4 | New document | A Write file: Markdown (`md`), empty source, title "Untitled", 1:1 | `#/write/<id>`, kind Write |
| 5 | New type project | A type lab project named "Untitled N", N one more than the type files you have (trashed ones count) | `#/type/<id>`, kind Type |
| 6 | New tuned form | A Tuner form in Generate named "Untitled N", N counted the same way | `#/tune/<id>`, kind Tuner |
| 7 | New folder... | A folder, not a file. Asks "New folder" | Home, on the new folder |
| 8 | Open file... | A file read from disk | see below |
| 9 | From a Glyphs package folder | A type project read from a `.glyphspackage` folder | `#/type/<id>`, kind Type |

Rows 1 to 6 are the file kinds with a screen of their own. There is no row for a Morph or a Randomiser file: those are made in their own screens (and exist on Home once saved). The nine rows are the menu's whole content, counted in the running app on 2026-11-29.

A file made by rows 1 to 6 or opened by 8 and 9 is placed in the folder on screen. From Recents and the kind places it goes to Drafts. See [[02-folders-trash-and-search|folders, Trash and search]].

Create waits up to one second for the library to write the new file before opening its screen, so the screen finds it.

## Open file

Row 8 opens the browser's file picker and reads the file you pick into a **new** file of yours: the original on disk is never touched, and opening it twice makes two files. The picker offers these types:

`.kol.json`, `.json`, `application/json`, `.md`, `.txt`, `.html`, `text/markdown`, `text/plain`, `text/html`, `.glyphs`, `.svg`, `image/*`.

The file is read in this order, the first test that matches decides:

| # | What the file is | How it is told | What it becomes |
|---|---|---|---|
| 1 | A Glyphs font | name ends `.glyphs` | A type project (kind Type) from the master's metrics and every glyph that has a character, 1000 units. Fails with "That file could not be read: no glyph in it has both a character and an outline" when none does |
| 2 | An SVG or an image | type `image/*` or name ends `.svg` | A tuned form in Modify (kind Tuner, 3:2), reading that file as its source. Its name is the file's name without the extension. Its cover waits for the form's first save |
| 3 | A document | name ends `.md`, `.txt` or `.html` | A Write file (kind Write, 1:1) with that extension, text kept as written (Markdown frontmatter too). An `.html` page keeps only what is inside its `<body>`. The name is the file's name |
| 4 | A Monitor patch | JSON with no `page` field and a `rows` or `connections` list | A Monitor patch (kind Monitor) named by its `name`, or the file's name. This is the file the standalone Monitor's Export writes |
| 5 | A KOL file | JSON with `page` equal to `kol-design-editor`, `version` 1, and `spec.layers` a list | The file the envelope holds, keeping its own kind (Editor, Labs, Morph and so on), named by `spec.name` or the file's name minus `.kol.json` |

The errors, each shown in a dialog with an OK button:

| Message | Cause |
|---|---|
| Not a JSON file | The text did not parse |
| Not a KOL file | JSON that is neither a patch nor a KOL envelope |
| Unsupported file version (N) | A KOL envelope with a version other than 1 |
| No document in file | A KOL envelope with no `spec`, or a `spec` with no layers list |
| That file could not be read: ... | A Glyphs file the type lab could not read |
| no fontinfo.plist in the folder | Row 9: the chosen folder has no `fontinfo.plist` |

Row 9 uses the folder picker, reads `fontinfo.plist` and every `.glyph` file in the folder, and makes the same type project as a `.glyphs` file. The Editor's File menu has its own Open that takes KOL files only (`.kol.json` and `.json`); the document, Glyphs, SVG and image types are Home's.

### The portable file

A card's Download button and the file rail's Download write the **portable file** `<name>.kol.json`: the engine's settings envelope (`page` `kol-design-editor`, `version` 1, `spec`), every photo or clip inside it as data. It is what row 5 reads back. How a file is stored is in [[../03-files-and-accounts/INDEX|files and accounts]].

The Library's Download is a different file: it writes `<name>.json` holding the name and the spec, with no envelope, so Open file does not accept it (it says "Not a KOL file"). See [[04-library|the Library]].

## Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Home.jsx` | The Create menu and the make functions for each row; the open function |
| `src/editor/files/portable.js` | The picker types, the read order, the portable file, the folder picker |
| `src/typelab/typeFiles.js` | A type project as a file spec; reading `.glyphs` and a `.glyphspackage` |
| `src/tune/tunerFiles.js` | A tuned form as a file spec; reading an SVG or an image |
| `src/editor/home/engine.js` | The frame and layer models a new file is stamped with |
