---
title: Create and Open file
type: reference
status: active
updated: 2026-12-21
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
  - src/editor/home/newSizes.js
  - src/editor/files/portable.js
  - src/typelab/typeFiles.js
  - src/tune/tunerFiles.js
---

# Create and Open file

On a list's top (Recents, the kinds and Drafts) Create is a row of buttons: Design, Motion, Document, Deck and Type each make their kind's file at a press, and **More** opens the other rows (New patch, New FX, New LYR, New from Generate, New from Tune, New folder, Open file, From a Glyphs package folder); see [[01-home#The top bar and the title row|Home]] (plan 93 2.4). In a folder you made, the **Create** button (top right of Home) opens a menu of 10 rows in four groups (the kinds, then New folder, Open file and From a Glyphs package folder each on its own, as Figma's Folder and Import), spaced as Figma's Create menu measures: rows 40 tall, radius 6, the label 48 from the menu's edge, each line across the whole width with 7 above and below, the menu at least 208 wide and 4 under the button (plan 91 4.1). Create always makes a real stored file in your library, in the folder on screen, then opens it in its own screen. On a phone the same rows are in the phone's own Home.

## Create's rows

| # | Row | Makes | Lands in |
|---|---|---|---|
| 1 | New file | An empty Editor file: no layers, in today's frame and layer models, so it opens as an empty page. Takes the aspect set in Settings as the default unless that is "custom" | `#/editor`, kind Editor |
| 2 | New motion | An empty Labs file (intent whole, no palette, the same default aspect) | `#/labs`, kind Labs |
| 3 | New patch | A Monitor patch named "Untitled" built from Monitor's empty patch, 1:1 | `#/monitor/<id>`, kind Monitor |
| 4 | New document | A Write file: Text, empty source, title "Untitled", 1:1, as `#/write` makes one (plan 77 1.20) | `#/write/<id>`, kind Write |
| 5 | New type project | A type lab project named "Untitled N", N one more than the type files you have (trashed ones count) | `#/type/<id>`, kind Type |
| 6 | New LYR | An LYR file with one frame at the newest LYR file's size (1080 by 1080 the first time), named "Untitled N", N counted among LYR files. It asks nothing (plan 116 2.1); the New window picks another size | The Editor, locked on its frame, kind LYR ([[../04-editor/10-lyr-files\|LYR files]]) |
| 6a | New from Generate, New from Tune | An LYR file at 1080 square with one form layer, the tool open on it. New from Tune asks for a picture or an SVG first and makes nothing if you cancel | The Editor with Generate or Tune open ([[../15-tuner/01-the-screen\|Generate and Tune]]) |
| 7 | New deck | A deck of one blank slide named "Untitled N", N counted the same way | `#/deck/<id>`, kind Deck |
| 8 | New folder... | A folder, not a file. Asks "New folder" | Home, on the new folder |
| 9 | Open file... | A file read from disk | see below |
| 10 | From a Glyphs package folder | A type project read from a `.glyphspackage` folder | `#/type/<id>`, kind Type |

Rows 1 to 6 are the file kinds with a screen of their own. There is no row for a Morph or a Randomiser file: those are made in their own screens (and exist on Home once saved). The nine rows are the menu's whole content, counted in the running app on 2026-11-29.

A file made by rows 1 to 6 or opened by 8 and 9 is placed in the folder on screen. From Recents and the kind places it goes to Drafts. See [[02-folders-trash-and-search|folders, Trash and search]].

## The New window

The plus beside Drafts in the rail opens KOL's `WindowNew`, and so does ⌘N in the Mac app (a browser tab keeps ⌘N for its own new window; the key does nothing while a field is typed in or a window is open). It is after Affinity's New (plan 116): the kinds down the left (Design, LYR, Labs), the kind's sizes as tiles in groups, and the picked size beside them with Width, Height, a swap and Transparent background. Create, a double-click on a tile or Enter in a size field makes the file; Escape closes. Save to My presets keeps the size in `fxr.new.mine`, listed first as My presets on every kind.

| Kind | Groups | What Create makes |
|---|---|---|
| Design | Social, Screen, Print at 300 dpi | An Editor file with one frame at the size, white or transparent |
| LYR | Social, Print at 300 dpi, Screen | An LYR file at the size, white or transparent |
| Labs | Aspects | A Labs file at the aspect nearest the size: Labs draws at an aspect, so a typed size that is none of them gets the nearest; Labs has no Transparent background row |

The sizes are `src/editor/home/newSizes.js`. Create's rows above still make their file at a press, without the window.

Create waits up to one second for the library to write the new file before opening its screen, so the screen finds it.

## Open file

Row 8 opens the browser's file picker and reads the file you pick into a **new** file of yours: the original on disk is never touched, and opening it twice makes two files. The picker offers these types:

The portable file, JSON, Markdown, plain text, HTML, Glyphs fonts, SVG and any image.

The file is read in this order, the first test that matches decides:

| # | What the file is | How it is told | What it becomes |
|---|---|---|---|
| 1 | A Glyphs font | name ends `.glyphs` | A type project (kind Type) from the master's metrics and every glyph that has a character, 1000 units. Fails with "That file could not be read: no glyph in it has both a character and an outline" when none does |
| 2 | An SVG or an image | type `image/*` or name ends `.svg` | An LYR file named after the file, with one form layer, Tune reading that file as its source ([[../15-tuner/08-files\|files]]) |
| 3 | A document | name ends `.md`, `.txt` or `.html` | A Write file (kind Write, 1:1) with that extension, text kept as written (Markdown frontmatter too). An HTML page keeps only what is inside its `<body>`. The name is the file's name |
| 4 | A Monitor patch | JSON that is not a KOL design file and has a list of rows or connections | A Monitor patch (kind Monitor) named by its own name, or the file's name. This is the file the standalone Monitor's Export writes |
| 5 | A KOL file | A JSON file that is a KOL design file of version 1 with a list of layers | The file it holds, keeping its own kind (Editor, Labs, Morph and so on), named by its own name or the file's name minus its ending |

The errors, each shown in a dialog with an OK button:

| Message | Cause |
|---|---|
| Not a JSON file | The text did not parse |
| Not a KOL file | JSON that is neither a patch nor a KOL file |
| Unsupported file version (N) | A KOL file with a version other than 1 |
| No document in file | A KOL file with no document, or a document with no layers list |
| That file could not be read: ... | A Glyphs file the type lab could not read |
| No font info in the folder | Row 9: the chosen folder has no font info file |

Row 9 uses the folder picker, reads the font info and every glyph file in the folder, and makes the same type project as a `.glyphs` file. The Editor's File menu has its own Open that takes KOL and JSON files only; the document, Glyphs, SVG and image types are Home's.

### The portable file

A card's Download button and the file rail's Download write the **portable file**: the file's settings, every photo or clip inside it as data. It is what row 5 reads back. How a file is stored is in [[../03-files-and-accounts/INDEX|files and accounts]].

The Library's Download writes the same portable file (plan 77 1.4), so a Library example downloaded opens again here. See [[04-library|the Library]].

## Build notes

The Create menu, the make functions and the open function are in `src/editor/pages/Home.jsx`. The picker types and read order are in `src/editor/files/portable.js`: `.kol.json`, `.json`, `application/json`, `.md`, `.txt`, `.html`, `text/markdown`, `text/plain`, `text/html`, `.glyphs`, `.svg`, `image/*`. A KOL file is JSON with `page` equal to `kol-design-editor`, `version` 1 and `spec.layers` a list; its name is `spec.name` or the file's name minus `.kol.json`. A Monitor patch is JSON with no `page` field and a `rows` or `connections` list. The portable file is `<name>.kol.json` (the engine's settings envelope: `page`, `version`, `spec`). The messages "no fontinfo.plist in the folder" and the folder read use `fontinfo.plist` and every `.glyph` file. New Write documents are Text (`html`; plan 77 1.20). A new file is stamped with the models in `src/editor/home/engine.js`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Home.jsx` | The Create menu and the make functions for each row; the open function |
| `src/editor/files/portable.js` | The picker types, the read order, the portable file, the folder picker |
| `src/typelab/typeFiles.js` | A type project as a file spec; reading `.glyphs` and a `.glyphspackage` |
| `src/tune/tunerFiles.js` | A tuned form as a file spec; reading an SVG or an image |
| `src/editor/home/engine.js` | The frame and layer models a new file is stamped with |
