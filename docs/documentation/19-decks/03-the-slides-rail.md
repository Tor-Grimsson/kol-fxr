---
title: The slides rail
type: reference
status: draft
updated: 2026-12-03
description: "The deck's left rail: the project menu, New slide and its window of sets, the plus, the numbered thumbnails, sections that fold, a drag to reorder; Text, Shapes and Inserts from the switcher."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - deck-slides-rail
sources:
  - src/deck/DeckScreen.jsx
  - src/deck/deckOps.js
  - src/deck/layouts.js
  - src/deck/sets.js
  - src/deck/WindowNewSlide.jsx
  - src/deck/RailDeckInserts.jsx
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# The slides rail

| Part | Does |
|---|---|
| The deck's name | A press edits it (Enter saves, Escape cancels). The chevron opens the project menu: New deck, Rename, Duplicate, the Export rows, Version history, Back to library. Under it the saved line |
| **New slide** | One outlined control with the plus at its end. New slide opens the window of sets beside the rail (below) |
| The plus | The current set's blank after the one on screen, at once (the set last picked from; Dark slides until one is) |
| A thumbnail | Numbered at its left in a 28 column; a press puts the slide on screen, which sits on a grey rounded backing. A drag moves it, and the numbers follow the order |
| A right press on a thumbnail | Duplicate slide, Delete slide (not the last one), Add section or Remove section |
| A section's head | Starts at a slide and holds every slide after it up to the next section. A press folds or unfolds it, a double press renames it |

## New slide's window

Beside the slides rail, the stage's height, 408 wide: **Search templates** narrows by name; then the groups, each a two column grid of thumbnails drawn from the real slides with their names.

| Group | Holds |
|---|---|
| Recents | The sets last picked from, kept in this browser (`localStorage` key `fxr:deck-recent-sets`). Drawn only when it holds a set. **Save as a set**, an outlined button at the first group's right, saves the open deck as a set |
| Basic | **Light slides** and **Dark slides**: the eight layouts (Cover, Section, Text, Two columns, Image, Quote, End, Blank), Dark as drawn, Light with the grey ramp turned over |
| Your sets | Decks saved as a set: a deck file flagged `set`, kept in the library and synced as every deck is |

A press on a set shows its slides; a press on a slide adds it after the one on screen and closes the window. Escape or a press outside closes it.

## Text, Shapes and Inserts

On a deck the switcher carries **Text** (⇧T), **Shapes** (⇧R) and **Inserts** (⇧I) under File. Each puts its panel in the left rail in place of the slides; File, or the lit button again, brings the slides back. A row placed by a press lands at the slide's centre; a row dragged onto the slide lands where it is dropped.

| Panel | Rows |
|---|---|
| Text | Title, Heading, Body, Caption |
| Shapes | Line, Box |
| Inserts | All of those, and Image |

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckScreen.jsx` | The rail's rows and menus, handed to KOL's `DeckScreenChrome` (kol-shell), which draws the rail and owns the drag and the slide's right-press menu |
| `src/deck/deckOps.js` | `addSlide`, `moveSlide`, `removeSlide`, `railRows` (a section is `section` on the slide that starts it, and moves with that slide) |
| `src/deck/deckOps.check.mjs` | Add, move, sections, fonts, colours and backgrounds |
| `src/deck/sets.js` | The Basic sets, his sets from the library, the plus's slide, Recents |
| `src/deck/WindowNewSlide.jsx` | New slide's window: KOL's `WindowNewSlide` on fxr's sets |
| `src/deck/RailDeckInserts.jsx` | The Text, Shapes and Inserts panels |
