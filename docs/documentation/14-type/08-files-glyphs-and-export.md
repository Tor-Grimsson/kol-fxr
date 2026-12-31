---
title: Files, Glyphs and export
type: reference
status: active
updated: 2026-12-31
description: "A Type project as a library file of kind type: what is stored, its cover, autosave, the Type place on Home and the Library's Type tab with its 5 samples; Glyphs files in and out, and SVG out."
tags:
  - project/kol-fxr
  - domain/typography
  - editor/persistence
aliases:
  - files-glyphs-and-export
  - type-files
verified: 2026-11-29
sources:
  - src/typelab/typeFiles.js
  - src/typelab/project.js
  - src/typelab/glyphsFile.js
  - src/typelab/exportSvg.js
  - src/typelab/TypeScreen.jsx
  - src/editor/pages/Home.jsx
  - src/editor/library/files.js
  - src/editor/files/portable.js
  - src/editor/library/LibraryProvider.jsx
covers:
  - the type file kind
  - its cover and autosave
  - Home's Type place and the Library's Type tab
  - Glyphs files in and out
  - SVG out
related:
  - "[[INDEX|Type]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
---

# Files, Glyphs and export

A Type project is a file in the one library, like a document in Write. It sits on Home, goes in folders, keeps versions and syncs with the account. The lab's own browser store from before Type came to this app is retired; nothing reads it.

## The cover

The cover is the project's text set in its own letters: black ink (`#262922`) on a white page, in a 16:9 frame with room round the words. It is made again on every save, so a card on Home shows the current letters.

## Saving

| What | How |
|---|---|
| Autosave | One second after the last change. The saved line in the left rail reads "Saved 2m ago" and counts up; "Not saved" if the write failed |
| `⌘S` | Writes at once |
| First save | A new project is not a file until its first change. That change makes it one, and the address changes from `#/type` to `#/type/<id>` |
| Switching (New project…, Duplicate) | The project on screen is written first, the new one at once |
| Versions | Each save keeps the file it replaces as a version, at most one every 5 minutes, the newest 30 per file, in this browser. File, Version history… lists them; Restore puts one back |
| Sync | Signed in, each save is pushed to the account as the file |

## Where the file shows

| Where | What |
|---|---|
| Home, the "Type" place | Every type file, with its cover. Its mark is the type glyph and the label "Type" |
| Home, Create, "New type project" | Makes a project named "Untitled N" and opens it |
| Home, Create, "Open file…" | A `.glyphs` file becomes a type file |
| Home, Create, "From a Glyphs package folder" | A Glyphs package becomes a type file |
| Library, the Type tab | The 5 samples below |

### The five samples

The Library's Type tab (label "TYPE") lists 5 projects the app ships. They are not in your library: they are never stored and never synced. A sample opens at `#/type/ship:type:<slug>`; its first change, or Duplicate, makes it your file under its own name.

| Name | Text | Slug | What differs from the defaults |
|---|---|---|---|
| Arc Sans | humble | `arc-sans` | weight 90, roundness 0.55 |
| Soft Machine | bloom | `soft-machine` | weight 85, roundness 0.95, width 1.15 |
| No. 04 Mono | model | `no-04-mono` | weight 75, contrast 0, width 1.1 |
| Ductus Study | nuclide | `ductus-study` | weight 105, contrast 0.6, arch 0.85 |
| Narrow Field | pinned | `narrow-field` | weight 80, width 0.7 |

## Glyphs files in

Type reads a Glyphs font and turns it into a project whose letters are the font's outlines.

| What | How |
|---|---|
| `.glyphs` | Home, Create, Open file…, pick a `.glyphs` file. Versions 2 and 3 of the format |
| `.glyphspackage` | Home, Create, "From a Glyphs package folder", pick the folder. It needs `fontinfo.plist` and reads each `.glyph` file |
| Master | The first master only |
| Units | Scaled to 1000 to the em |
| Components | Followed up to 3 levels, so a base letter and its accent come as one outline |
| Metrics | The master's ascender, cap height, x-height and descender become the project's; every other parameter is its default |

Only glyphs that have a character and at least one outline are taken. A glyph with no outline (a space, or a placeholder) and a glyph with no character are left out. The first time the project opens, a toast says how many: "26 of 54 glyphs left out: they have no character or no outline" (`source.skipped`, then `source.told`). On `Tears.glyphs` that is 26 of its 54 glyphs, counted by running `projectFromFont` on it.

Each glyph taken is an outline override, so the parameters do not move it. The project is named after the font's family; its focus is the first of `h`, `n`, `H`, `a` that came in, else the first glyph; its string is the letters `h a m b u r g` that came in, else the focus. If nothing qualifies, or the file cannot be parsed, a message says "That file could not be read" and why: "no glyph in it has both a character and an outline", or "no fontinfo.plist in the folder".

## Glyphs file out

File, Export Glyphs file (or the project menu) writes a new version 3 `.glyphs` text and downloads it as `<project name>.glyphs`, with spaces and symbols in the name turned to hyphens.

| Project | Glyphs written |
|---|---|
| Made here | Every glyph the project has: the 13 letters the engine draws and any added glyph, each drawn at its current parameters or as its outline |
| From a Glyphs file | Only the glyphs it came with, under their own names, so the export opens again with the same count |

The file holds 1000 units to the em, the project's four metrics, each glyph's name, character, advance and contours, and the kerning pairs. It makes a new file; it never changes the original.

## A font out

Export font (OTF), in the File menu, the project menu and the search's Commands, downloads `<project name>.otf`: a font to install in Font Book and use in any app.

| Part | What it holds |
|---|---|
| Outlines | PostScript curves in whole units, 1000 to the em. Each letter's strokes are united, so none overlap |
| Characters | The glyphs Export Glyphs file writes, with their Unicode values, a space and the box for a missing character |
| Spacing | Each glyph's advance and side-bearings, and the kerning pairs as a `kern` feature |
| Names | The project's name as the family, Regular as the style |

The parameters are the ones in Design, not the playhead's. One project is one font: there is no bold or italic in the file.

## Kerning

Kerning moves one pair of letters closer or apart, over their own side-bearings. It is in units of 1000 to the em, from -500 to 500.

| Where | What |
|---|---|
| Option and an arrow, Text tool | At the caret, kerns the pair round it by 10, with Shift by 50 |
| The letter's info box, Text tool | With the caret between two letters, a field named by the pair (`h v`); type the units |
| Font settings, Spacing | Every pair the font has, after the spacing rows. Type the units; the arrow puts a pair back to 0 |

The string, its SVG, the cover, the Glyphs file and the OTF all use the pairs. A Glyphs file read in brings its kerning: pairs by glyph, and group pairs written out as the pairs of their members. A pair is not in the letter's undo history.

## SVG out

Export SVG (File menu, the project menu, the Export button, the search's Commands) downloads the whole string as one SVG, named `<project name>.svg`. Preview opens the same SVG in a new tab.

| Point | What |
|---|---|
| Units | Font units, y turned down, 100 units of padding on every side |
| Content | One `<path data-char="…">` for each letter, placed by a transform. Lines break as typed. Spaces and boxes draw nothing |
| In Animate | The parameters at the playhead |

## An animation out

Export animation… (the project menu, the search's Commands, and Export itself in Animate once a key is set) writes the clip as one file.

| Control | Options | Default |
|---|---|---|
| Format | MP4 (H.264), GIF | MP4 |
| Size | 1:1, 4:5, 9:16, 16:9 | 16:9 |
| Colours | Black on white, White on black | Black on white |
| Frames a second | 24, 25, 30 | 30 |

The length and the loop are the clip's. Every frame is drawn at its own moment, so a slow machine writes the same file. The string stands in the middle at one size, the one its widest moment fits.

## Build notes

The cover is made by `coverOf` in `typeFiles.js`; the Glyphs import's counts were taken by `scripts/docs-counts/w45-tears.mjs`; versions are kept by `src/editor/files/versions.js`.

### What a type file stores

The library item, in the `preset` slot, kind `type` (`mode: 'type'`):

| Field | Holds |
|---|---|
| `v`, `id`, `savedAt`, `updatedAt`, `name` | The library's own. The file's id and name are the project's, so Home renaming the file renames the project |
| `mode` | `type` |
| `intent`, `aspect`, `layers`, `palette` | `whole`, `16:9`, `[]`, `null`: the fields every file has, unused here |
| `coverSvg` | The cover (below) |
| `typelab` | The project's JSON, kept whole by `LibraryProvider.jsx` |

The project's JSON (`src/typelab/project.js`):

| Key | Holds |
|---|---|
| `id`, `name`, `created`, `updated`, `trashed`, `pinned` | Identity and dates |
| `text` | The string, with line breaks. New projects start at `hello` |
| `params` | The 16 numbers, `nib` and `ends`. See [[03-parameters|parameters]] |
| `paramLocks`, `locks` | Row locks and letter locks |
| `overrides` | Letters drawn by hand: splines (with knot nibs, ends, joins) and outlines. See [[06-expanding-and-outlines|expanding and outlines]] |
| `kern` | The kerning pairs, two characters to their units: `{ "AV": -40 }` |
| `nibs` | The named nibs. See [[04-the-nib|the nib]] |
| `motion` | Animate's clip and tracks. See [[07-animate-and-code|Animate and Code]] |
| `settings` | `{ defaultString, proof }`: the Default string field and the Proof's text |
| `focus` | The letter the canvas goes into (starts at `h`) |
| `card` | The "Card shows" field: the letter the file's card shows |
| `source` | Only for a project made from a Glyphs file: the family, units, master, metrics, glyph count and the names |

Not stored: the seven canvas layers and the Construction rows (this browser's, `kol-typelab-layers`), undo histories, the zoom, the rails' sizes.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/typeFiles.js` | `projectOf`, `saveProject`, `coverOf`, `fileSpec`, `specFromGlyphs`, `specFromGlyphsPackage`, `SAMPLE_PROJECTS` |
| `src/typelab/project.js` | `newProject`, `SAMPLES`, `projectFromFont`, the default layers |
| `src/typelab/glyphsFile.js` | `parsePlist`, `readFont`, `readGlyphsText`, `readGlyphsPackage`, `writeGlyphsText` |
| `src/typelab/glyph.js` | The conversion between Glyphs' nodes and the lab's |
| `src/typelab/exportSvg.js` | `stringToSVG`, `downloadSVG` |
| `src/typelab/clip.js` | `clipOf`: the animation's frames, for the clip's window (`src/editor/shell/export/WindowClip.jsx`) |
| `src/typelab/exportFont.js` | `fontToOTF`, the GPOS table |
| `src/typelab/kern.js` | `setKern`, `pairsAt` |
| `src/editor/pages/Home.jsx` | The Type place, "New type project", the Glyphs package row |
| `src/editor/library/files.js` | The Library's Type tab (`loadTypeSamples`) |
| `src/editor/files/portable.js` | Open file's `.glyphs` branch and the folder picker |
| `src/editor/library/LibraryProvider.jsx` | Keeps `typelab` whole when it stores a file |
