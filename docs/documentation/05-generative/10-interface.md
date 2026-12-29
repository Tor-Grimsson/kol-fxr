---
title: Interface
type: guide
status: active
updated: 2026-12-29
description: Interface, a Labs type that is one board of small pixel instruments on a grid. Its eight widgets, how a slot is picked, swapped, resized and shuffled, what a new ratio does, and how the board reaches the Editor and an export.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - interface
  - interface-board
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[07-labs|Labs]]"
  - "[[INDEX|Generative]]"
sources:
  - src/loops/interface/board.js
  - src/loops/interface/widgets.js
  - src/loops/interface/pixels.js
  - src/loops/interface/presets.js
  - src/editor/labs/InterfaceLabs.jsx
  - src/editor/labs/BoardOverlay.jsx
  - src/editor/labs/boardEdit.js
---

# Interface

Interface is a board of small moving instruments, drawn in pixels as the old screens were. The board is a grid, each slot holds one widget, and the whole board is one piece: one layer, one file, one export.

| You do | You get |
|---|---|
| Labs, Type, Interface | The first board, Synth deck |
| Press a slot | It is picked, its settings stand at the top of the rail, and a menu lists the widgets, Lock and Remove |
| Press an empty cell | The same menu; the widget you choose stands there |
| Drag a slot onto another | The two change places |
| Drag a slot onto an empty cell | It moves there, at its size if there is room, else as one cell |
| Drag an edge or a corner of the picked slot | It resizes by whole cells; the slots under it give way |
| Press the dice | Shuffle: the slots that are not locked change places |
| Roll widgets, in the dice's list | New knobs and a new seed for each widget that is not locked |
| Escape | Nothing is picked |

A drag is drawn as outlines and written on release, so it is one undo step.

## The widgets

Every widget also has a seed. Speed is whole turns a loop, so each one ends where it began.

| Widget | Its knobs |
|---|---|
| Radar | Rings, Trail, Blips, Speed |
| Spectrum | Bars, Arch, Peaks, Speed |
| Gauge | Ticks, Sweep, Number, Speed |
| Waveform | Waves, Height, Glow, Cursor, Speed |
| Level stack | Rows, Segments, Peaks, Speed |
| Map | Scale, Contours, Sea, Drift, Marker |
| Tape reel | Reels, Spokes, Tape, Speed |
| Sequencer | Steps, Tracks, Fill, Speed |

A slot has its own rows too: Widget, Wide and High (its size in cells), and Locked.

## The board

| Setting | Tab | What it does |
|---|---|---|
| Grid | Generate | Cells across the shorter side: 2, 3, 4, 5, 6 or 8 |
| Gap | Generate | The space between two slots, in the board's pixels |
| Pixels | Generate | How many pixels the shorter side has: fewer is coarser |
| Names, Corners | Generate | Each slot's name and number, and its corner marks |
| Ground, Ink, Dim | Style | The three colours |

The four presets are Synth deck, Radar room, Tape machine and Meters.

## A new ratio

The grid follows the frame: the cells you chose across the shorter side, and as many along the longer one as keep them near square. On another ratio every slot stands near where it stood, as large as there is room for, and none overlaps another or leaves the board. Going back to the first ratio gives the first board, until you edit it on the new one. When a grid has fewer cells than the board has slots, the last ones wait and come back on a larger grid.

## On mobile

The board stands in Labs' mobile layout. A tap picks a slot and the Rail's Generate tab holds its widget, size and knobs. A tap on an empty cell adds a Radar there. A drag swaps, as on a desk, and Wide and High resize. Roll is Shuffle.

## In the Editor and out

A board is a loop, so it goes where loops go. In the Editor, Tools, Generative, Interface adds a board as one layer, and a Labs file with a board comes in from the files as one layer. The layer keeps the board's slots, and resizing it lays the board out again. The slots are picked and moved in Labs only; the Editor has the board's own settings. Export writes the picture and the video as for any piece in Labs.

## History

- 2026-12-29: new. The widgets come from kol-lofi-ani, where they were p5 sketches and HTML.

## Build notes

| File | Holds |
|---|---|
| `src/loops/interface/pixels.js` | the ink buffer every widget draws in, dither, the 3 by 5 letters, the seeded hash and the closed waves |
| `src/loops/interface/widgets.js` | the eight widgets: `draw(g, w, h, u, p, seed)` and their params |
| `src/loops/interface/board.js` | the grid, the layout for a ratio (`boardOf`), and every edit |
| `src/loops/interface/presets.js` | the loop `interface-board` and its four presets |
| `src/editor/labs/BoardOverlay.jsx` | press, drag and resize on the stage |
| `src/editor/labs/InterfaceLabs.jsx` | the slot's rows over the loop's rail |
| `src/editor/labs/boardEdit.js` | the picked slot, Shuffle and the rolls |

The layer holds `board: { cols, rows, slots }`. The registry id is `interface`. The new layout for another ratio is worked out when the board is drawn and is not saved until an edit. Two boards have no step between them, so the shipped Morph files leave them out.
