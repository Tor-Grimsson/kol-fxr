---
title: Presenter notes
type: reference
status: draft
updated: 2026-12-03
description: "Presenter notes: the rail under the canvas, kept on the slide, shown in Present's notes view; its height dragged and kept."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - deck-notes
sources:
  - src/deck/DeckScreen.jsx
  - src/editor/app/RailResize.jsx
  - src/editor/kolbox.css
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# Presenter notes

| Rule | Value |
|---|---|
| Where | A rail under the canvas, the slide on screen's notes |
| Kept | On the slide as `notes`, saved with the deck |
| Shown | In Present's notes view (N while presenting) |
| Height | 120 to start; its top edge dragged, a double press puts it back; kept across reloads |
| Undo | A spell of typing is one step |

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckScreen.jsx` | `NotesRail` |
| `src/editor/app/RailResize.jsx` | `useRailResize(token, 'bottom')`: the handle on the top edge |
| `src/editor/kolbox.css` | `--kol-kolbox-notes-h`, `-snap`, `-step` |
