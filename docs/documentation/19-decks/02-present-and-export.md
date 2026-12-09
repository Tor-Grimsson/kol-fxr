---
title: Present and export
type: reference
status: draft
updated: 2026-12-03
description: "Present: the deck full screen from a slide, its keys and the notes view. Export: the project menu's rows (PNG, PDF, PPTX, the deck file) and Open file reading a .deck.json back as a new deck."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - present
  - deck-export
sources:
  - src/deck/Present.jsx
  - src/deck/exportRows.js
  - src/deck/slideExport.js
  - src/editor/files/portable.js
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# Present and export

## Present

Present draws the deck full screen, one slide at a time, fitted and centred on black, from the slide it is opened on. Where the browser refuses full screen it covers the whole window instead.

| Key | Does |
|---|---|
| Right Arrow, Space, a click | Next slide |
| Left Arrow | Previous slide |
| Home, End | First slide, last slide |
| N | The notes view, on and off |
| Escape, or leaving full screen | Leaves Present on the slide it is on |

The notes view draws the slide smaller with its number (`04 / 08`), and beside it the next slide and the slide's notes.

## Export

The project menu's Export rows. Files are named from the deck's name, with spaces as dashes and no path characters.

| Row | Downloads |
|---|---|
| Export PNG (this slide) | The slide on screen, 3840 by 2160, `<name>-03.png` |
| Export PNG (all slides) | One PNG per slide, numbered (no zip) |
| Export PDF | One page per slide, each the slide's picture, `<name>.pdf` |
| Export PPTX | Editable slides (text boxes, shapes, images), `<name>.pptx`; fonts are the viewer's own |
| Export deck file | The deck whole, `<name>.deck.json` |

The slide's ground exports as drawn (colour, gradient or picture), except that a PPTX takes a gradient ground as its first colour.

The deck file is `{ kind: 'kol.deck', version: 1, name, exported, slides }`, kol-deck's own. Home's Create, **Open file…**, reads it back as a new deck in the folder on screen and opens it at `#/deck/<id>`.

## Build notes

| File | What it holds |
|---|---|
| `src/deck/Present.jsx` | `Present({ deck, start, onExit })`, KOL's `PresentChrome` with fxr's SlideThumb; `onExit(index)` gets the slide it ended on, from 0 |
| `src/deck/exportRows.js` | `exportRows(deck, { active })`, `deckFileText`, `deckFromFile`, `safeSlug` |
| `src/deck/slideExport.js` | The renderers the rows call |
| `src/editor/files/portable.js` | `readPortable` hands a `kol.deck` file to `deckFromFile` and `fileSpec` |
| `src/deck/deck.check.mjs` | The rows, and a `.deck.json` read back by Open file's parser to the same deck |
