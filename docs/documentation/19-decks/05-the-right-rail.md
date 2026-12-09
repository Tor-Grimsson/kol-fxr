---
title: The right rail
type: reference
status: draft
updated: 2026-12-03
description: "The deck's right rail: Present and Export, Design and Animate, the zoom, then the slide's name, Template style, Background, Selection colours and the picked layer's own section."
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

The top: the account, **Present** (from the slide on screen) and **Export** (the Export rows). The second row: Design, Animate (dimmed, not built yet) and the zoom. Under them the slide's name as the rail's title; a double press renames it.

| Section | Rows |
|---|---|
| Template style | One card: a swatch of the deck's first colours, the style's name and its two fonts. The card and its button open the Template style window: a voice's font changes every text in that voice; a colour changes it through the whole deck, grounds included |
| Background | Solid, Gradient or Image as three icons; the colour as a dropdown showing its swatch and name (the grey ramp, Black, White, the deck's colours, Custom… for the picker; From and To for a gradient, the colour behind an image). Image asks for a picture from disk |
| Selection colours | With layers picked: every colour they use; a change reaches every picked layer with that colour. With nothing picked: the slide's own colours, its ground's and its layers'; a change reaches the whole slide |
| Text | A picked text: Font, Size, Weight, Tracking, Line height, Case, Align |
| Image | A picked image: Fit (Cover, Contain) |
| Shape | A picked rule: Colour, Stroke |

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckSections.jsx` | The sections and the Template style window: KOL's `DeckSections` and `TemplateWindow` on fxr's deck engine |
| `src/deck/deckOps.js` | `setDeckFont`, `colorsOf`, `recolorLayers`, `deckColors`, `recolorDeck`, `bgOf` and `bgString` (a background stays one CSS value) |
