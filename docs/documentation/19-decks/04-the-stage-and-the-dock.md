---
title: The stage and the dock
type: reference
status: draft
updated: 2026-12-04
description: "The slide fitted at the canvas's centre, how layers are picked, moved, sized and typed in, the dock's tools, the grid view and the zoom."
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - deck-stage
sources:
  - src/deck/DeckStage.jsx
  - src/deck/DeckScreen.jsx
  - src/deck/snap.js
related:
  - "[[INDEX|Decks]]"
  - "[[01-a-deck-as-a-file|A deck as a file]]"
---

# The stage and the dock

The slide sits on a ground darker than the rails, fitted 32 in from the edges, its corners rounded. Under it the presenter notes, then the dock at the bottom centre.

| On the slide | Does |
|---|---|
| A press on a layer | Picks it; a drag moves it, snapping to the slide's edges and centre and the other layers |
| Shift and a press | Adds the layer to the pick or takes it out; a drag on one of several moves them all |
| A drag on a handle | Resizes; just outside a corner it rotates (Shift steps 15 degrees) |
| A double press on a text | Types in it on the slide; Escape or a press elsewhere ends it, an empty text goes |
| A press on the ground | Nothing picked |

| Dock | Key | Does |
|---|---|---|
| Select | V | Picks and moves |
| Shape | R | A press adds a rule (a line, a box) there |
| Text | T | A press adds a text there and opens it to typing |
| Image | | A press asks for a picture from disk and places it there |
| Slide view, Grid view | | Grid view draws every slide as a tile; a press on one opens it. The left rail's head carries Grid view too, a toggle between the grid and the slide |

| Key | Does |
|---|---|
| Delete, Backspace | Removes the picked layers |
| Arrows | Nudge 1, with Shift 10 |
| ⌘D, ⌘C, ⌘V | Duplicate, copy, paste layers |
| ⌘Z, ⇧⌘Z | Undo, redo (a drag or a typing is one step) |
| ⌘+, ⌘−, ⇧1 | Zoom in, out, to fit |
| [ and ] | The left and right rails |
| S | The shortcuts |

The zoom's menu (the right rail's second row) is Type's: Zoom in, Zoom out, Zoom to fit, 50, 100 and 200 percent.

## Build notes

| File | Holds |
|---|---|
| `src/deck/DeckStage.jsx` | kol-deck's SlideStage behaviour on fxr's SelectionOverlay, the add tools, typing on the slide; the slide's box, shrink and corners are KOL's `Output` |
| `src/deck/DeckScreen.jsx` | The fit, the zoom and the keys; the dock and the grid view are drawn by KOL's `DeckScreenChrome` |
