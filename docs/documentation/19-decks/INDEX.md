---
title: Decks
type: index
status: draft
updated: 2026-12-03
description: "Decks: slides as a file kind. A deck is a list of 1920 by 1080 slides of text, image and rule layers, made with Create and kept in Home's files; the screen is Figma Slides' layout on fxr's frame."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - decks
  - deck
sources:
  - src/editor/pages/Deck.jsx
  - src/deck/DeckScreen.jsx
  - src/deck/deckFiles.js
related:
  - "[[01-a-deck-as-a-file|A deck as a file]]"
  - "[[02-present-and-export|Present and export]]"
  - "[[03-the-slides-rail|The slides rail]]"
  - "[[04-the-stage-and-the-dock|The stage and the dock]]"
  - "[[05-the-right-rail|The right rail]]"
  - "[[06-presenter-notes|Presenter notes]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
---

# Decks

Decks is one screen (`#/deck` for a new deck, `#/deck/<id>` for one of your files, opened from the main menu's Chromes row). A deck is a list of slides; a slide is a 1920 by 1080 stage with a background and text, image and rule layers. A new deck starts with one blank slide.

The screen: the slides down the left rail, the slide on the canvas with the dock at its foot, presenter notes under it, and the right rail with Present, Export and the slide's settings.

| Doc | What it holds |
|---|---|
| [[01-a-deck-as-a-file\|A deck as a file]] | What is stored, how it saves, where it lists |
| [[02-present-and-export\|Present and export]] | Present's keys and notes view, the Export rows, Open file of a `.deck.json` |
| [[03-the-slides-rail\|The slides rail]] | New slide and its sets, the thumbnails, sections, reorder, Text, Shapes and Inserts |
| [[04-the-stage-and-the-dock\|The stage and the dock]] | Editing on the slide, the tools, the grid view, the zoom, the keys |
| [[05-the-right-rail\|The right rail]] | The slide's name, Template style, Background, Selection colours, a layer's own |
| [[06-presenter-notes\|Presenter notes]] | The notes block |

## Build notes

| Folder or file | Holds |
|---|---|
| `src/deck/` | The slide model, the renderer and thumbnail, undo, snap, layer edits, web fonts and the exports, copied from kol-deck 0.4.1 (each file names where it came from); the file and the screen |
| `src/deck/deck.check.mjs` | A deck of 3 slides out as SVG, PPTX and `.deck.json`, the JSON read back to the same deck |
| `src/editor/pages/Deck.jsx` | The route, lazy |
