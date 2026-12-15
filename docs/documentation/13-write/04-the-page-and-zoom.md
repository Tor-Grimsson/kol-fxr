---
title: The page and zoom
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The page a document sits on: Paper, Ink and margins, the three page views, the ruler, the zoom field and its menu, the canvas rows, and Settings' defaults for a new document.
tags:
  - project/kol-fxr
  - editor/write
aliases:
  - write-page
  - write-zoom
related:
  - "[[INDEX|Write]]"
  - "[[01-the-screen|the screen]]"
  - "[[02-text|Text]]"
  - "[[03-code-and-markdown|Code and Markdown]]"
  - "[[05-a-document-as-a-file|a document as a file]]"
covers:
  - Paper, Ink and the four margins
  - Wrap, One up, Two up
  - the ruler and its markers
  - the zoom and its menu rows
  - Settings' Write section
sources:
  - node_modules/@kolkrabbi/kol-folio/src/Rich.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
  - node_modules/@kolkrabbi/kol-folio/src/settings.js
  - src/editor/lib/appSettings.js
  - src/editor/shell/windows/WindowSettings.jsx
  - src/editor/ui/MenuZoom.jsx
---

# The page and zoom

A document has a page: a ground (Paper), a text colour (Ink) and, in Text, margins. They are saved in the document beside its text, as `page` ([[05-a-document-as-a-file|a document as a file]]), so the document reads the same when it is exported and when it is opened on another machine.

![[write-two-up-zoom-menu.png]]
*Text in Two up at the fitted 63 percent, with the zoom menu open: the zoom field, the six zoom rows, then the show and hide rows.*

## Page section

The Page section of the right rail. Paper and Ink are in every format; the margins are in Text only.

| Row | What it is | Stored as |
|---|---|---|
| Paper | The ground colour of the page. The Editor's Page row: a colour field that opens the one colour picker, clearable | `page.paper`, a hex such as `#F7F6F0` |
| Ink | The text colour | `page.ink` |
| Left, Right, Top, Bottom | The margins in px of the page, whole numbers from 0 to 400 | `page.margins` as `{ l, r, t, b }` |
| Reset margins | The refresh glyph in the section's head, Text only. Takes the margins back to the Settings defaults, or removes them if there are none | |

Paper and Ink take the page's ground alone: the ruler over it and the rest of the frame stay the app's. The lightness of Paper picks which theme the page is drawn in (a light paper gets the light set of muted ink, lines and code colours), so those follow the paper. Unset, Paper and Ink are the app's own ground and text.

A margin that is unset takes the view's own: in Wrap 56 at the sides and 32 above and below; in One up and Two up 80 all round. Only the margins you have changed are stored.

## Canvas rows

In View, three rows set Paper and Ink together:

| Row | Paper | Ink |
|---|---|---|
| Canvas matches the theme | cleared | cleared |
| Light canvas | `#F7F6F0` | `#3C3836` |
| Dark canvas | `#1D2021` | `#FFFFFF` |

The row that matches the page's Paper and Ink is checked.

## Page views

Text has three views. They are in the footer's Page view picker and in View. The choice is kept per browser (`folio-rich-view`), not in the document.

| View | The page | Margins at first |
|---|---|---|
| Wrap | Fills the window; no sheet, no edge. The default | 56 at the sides |
| One up | One page, 794 px wide and at least 1123 px tall (A4 at 96 per inch), with a one px line round it, centred | 80 all round |
| Two up | Two pages side by side, 794 px wide each and 24 px apart, 1123 px tall; the text fills page one and runs on into page two | 80 all round |

Each page of Two up has the document's own Left and Right margins. There is no real pagination: the page box is fixed at two columns, and text past the second page runs on to the right.

One up and Two up open fitted to the window. Wrap has nothing to fit.

## Ruler

Text has a ruler along the top of the page, the Editor's own ruler (`CanvasRuler`) drawn 18 px high with its zero on the text's left edge. Two markers (`▼`) sit on it at the left and right margins. Drag one to move that margin; in Two up each page has its own span of the ruler, and a marker dragged on either moves that margin on both. The Left and Right fields in the Page section are the same numbers.

`R` shows or hides the ruler. Markdown and Code have no ruler.

## Zoom

The zoom is the scale the page is drawn at. It is the field at the right of the rail's second row, beside the Text and Code tabs.

| Format | Zoom | Range |
|---|---|---|
| Text | The field opens the zoom menu | 10 to 400 percent, steps of 10 |
| Code | A dropdown of 50, 75, 100, 125, 150, 200 percent (and the current value) | 50 to 200 percent, steps of 10 on View |
| Markdown, plain text | None | |

In One up and Two up the field reads the fitted percent and follows the window: never above 100. Picking a percent leaves fit; Zoom to fit goes back to it.

### The zoom menu

Press the field. It opens under the button with its text field selected, so a percent can be typed.

| Row | Key | What it does |
|---|---|---|
| Zoom in | `⌘+` | 10 more than the percent on screen |
| Zoom out | `⌘−` | 10 less |
| Zoom to fit | `⇧1` | Fits the page to the window. Not in Wrap, which has no page to fit |
| Zoom to 50% | | |
| Zoom to 100% | `⌘0` | |
| Zoom to 200% | | |
| Ruler | `R` | Checked when shown |
| Toolbar | `B` | |
| Footer | `F` | |
| Library | `[` | |
| Rail | `]` | |

`⌘+`, `⌘−` and `⌘0` are taken from the browser's own zoom while a Text page is open. `⇧1` works outside the text; in the page it types its character.

## Settings

Settings, in its Write section, sets what a new document starts with.

| Row | What it sets | Placeholder |
|---|---|---|
| Paper | `page.paper` of a new document | |
| Ink | `page.ink` | |
| Left, Right, Top, Bottom | `page.margins`, 0 to 400 | 80 |

They are kept as `writePage` in the app settings (`kol-editor-settings`). A document made after the change starts with them; a document that exists keeps its own page. Empty a value to unset it.

## What is kept per browser

Not in the document, but in this browser (held in local storage):

| Setting | What it is |
|---|---|
| `editorTree`, `editorRail` | Whether the library rail and the right rail are open |
| `hidden` | Which of the toolbar, footer and ruler are hidden |
| `writing` | The state to return to when Writing mode (`W`) is turned off |
| `codeZoom` | Code's zoom, 50 to 200 |
| `codeMap` | Code's minimap |

## Build notes

### Detail moved from the text

- The settings are kept under `folio-demo-4` in local storage, read by `node_modules/@kolkrabbi/kol-folio/src/settings.js`.

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx` (kol-folio's `Rich`, fxr's media, hidden ruler and kept view handed in) | `VIEWS`, the sheet sizes (794, 1123, 24), zoom and fit, the ruler (`PageRuler`, `RulerSpan`), `CANVASES`, `groundOf` |
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` | `PageSection`, `ColorRow`, `MARGINS`, the zoom menu rows, the band keys |
| `node_modules/@kolkrabbi/kol-folio/src/settings.js` | Per browser settings |
| `src/editor/lib/appSettings.js` | `writePage` default |
| `src/editor/shell/windows/WindowSettings.jsx` | Settings' Write section |
| `src/editor/ui/MenuZoom.jsx` | The zoom menu, shared with the Editor |
