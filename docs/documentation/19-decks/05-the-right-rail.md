---
title: The right rail
type: reference
status: draft
updated: 2026-12-03
description: "The deck's right rail: Present and Export, Design and Animate, the zoom, then Slide, Template style, Background, Selection colours and the picked layer's own section."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - deck-right-rail
sources:
  - src/deck/DeckSections.jsx
  - src/deck/deckOps.js
  - src/editor/ui/RightRail.jsx
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# The right rail

The top: the account, **Present** (from the slide on screen) and **Export** (the Export rows). The second row: Design, Animate (dimmed, not built yet) and the zoom.

| Section | Rows |
|---|---|
| Slide | Name |
| Template style | The deck's two voices, Sans and Mono, and every colour the deck uses. Its button opens the Template style window: a voice's font changes every text in that voice; a colour changes it through the whole deck, grounds included |
| Background | Solid, Gradient or Image; the colour (From and To for a gradient, the colour behind an image). Image asks for a picture from disk |
| Selection colours | With layers picked: every colour they use; a change reaches every picked layer with that colour |
| Text | A picked text: Font, Size, Weight, Tracking, Line height, Case, Align |
| Image | A picked image: Fit (Cover, Contain) |
| Shape | A picked rule: Colour, Stroke |

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckSections.jsx` | The sections and the Template style window |
| `src/deck/deckOps.js` | `setDeckFont`, `colorsOf`, `recolorLayers`, `deckColors`, `recolorDeck`, `bgOf` and `bgString` (a background stays one CSS value) |
