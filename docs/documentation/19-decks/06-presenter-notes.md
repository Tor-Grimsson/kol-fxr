---
title: Presenter notes
type: reference
status: draft
updated: 2026-12-03
description: "Presenter notes: a dark rounded block under the slide at its width, kept on the slide, shown in Present's notes view; its height dragged by the grab bar and kept."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - deck-notes
sources:
  - src/deck/DeckScreen.jsx
  - src/editor/kolbox.css
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# Presenter notes

| Rule | Value |
|---|---|
| Where | A dark rounded block under the slide, the slide's width, the slide on screen's notes; empty it reads "Add presenter notes..." |
| Kept | On the slide as `notes`, saved with the deck |
| Shown | In Present's notes view (N while presenting) |
| Height | 96 to start; the grab bar above it dragged, a double press puts it back; kept across reloads |
| Undo | A spell of typing is one step |

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckScreen.jsx` | The notes' value and their drag (`useRailResize('kol-kolbox-notes')`); KOL's `DeckScreenChrome` draws the block |
| KOL's `RailResize` (kol-component) | `useRailResize(token, 'bottom')`: the handle on the top edge |
| `src/editor/kolbox.css` | `--kol-kolbox-notes-h`, `-snap`, `-step` |
