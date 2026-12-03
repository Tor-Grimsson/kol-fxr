---
title: The slides rail
type: reference
status: draft
updated: 2026-12-03
description: "The deck's left rail: the project menu, New slide and the plus, the numbered thumbnails, sections that fold, a drag to reorder."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - deck-slides-rail
sources:
  - src/deck/DeckScreen.jsx
  - src/deck/deckOps.js
  - src/deck/layouts.js
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# The slides rail

| Part | Does |
|---|---|
| The deck's name | The project menu: New deck, Rename, Duplicate, the Export rows, Version history, Back to library. Under it the saved line |
| **New slide** | A menu of the starter layouts (Cover, Section, Text, Two columns, Image, Quote, End, Blank); the slide lands after the one on screen |
| The plus | A blank slide after the one on screen |
| A thumbnail | Numbered at its left; a press puts the slide on screen, which is lit in the accent tint (KOL's `MediaTile` pick tile). A drag moves it, and the numbers follow the order |
| A right press on a thumbnail | Duplicate slide, Delete slide (not the last one), Add section or Remove section |
| A section's head | Starts at a slide and holds every slide after it up to the next section. A press folds or unfolds it, a double press renames it |

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckScreen.jsx` | The rail, its menus and the drag |
| `src/deck/deckOps.js` | `addSlide`, `moveSlide`, `removeSlide`, `railRows` (a section is `section` on the slide that starts it, and moves with that slide) |
| `src/deck/deckOps.check.mjs` | Add, move, sections, fonts, colours and backgrounds |
