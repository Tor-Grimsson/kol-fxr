---
title: Interface
type: guide
status: active
updated: 2026-12-30
description: Interface, a Labs type that is one board of small pixel instruments on a grid. Its 15 widgets, how a slot is picked, named, swapped, resized and shuffled, the eight scripts its text is drawn in, what a new ratio does, and how the board reaches the Editor and an export.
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
  - src/loops/interface/scripts.js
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
| Press a slot | It is picked and its settings stand at the top of the rail. The button at its top right lists the widgets, Lock and Remove |
| Press an empty cell, or beside the board | The picked slot is let go. With nothing picked, an empty cell's press lists the widgets, and the one you choose stands there |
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
| Matrix | Cell, Fill, Speed |
| Counter | Digits, Clock, Count down, Speed |
| Bitmap | Style (Radial, Spiral, Eye, Burst), Arms, Rings, Speed |
| Code | Signs (Letters and digits, Letters, Hex, DNA), Group, Scroll, Speed |
| Progress | Rows, Marks, Speed |
| Helix | Turns, Dots, Rungs, Speed |
| Creature | Body (Manta, Whale, Wing, Blob, Torus, Core, Squid), Points, Beat, Swing, Tumble, Heart, Speed |

A slot has its own rows too: Widget, Name, Wide and High (its size in cells), and Locked.

## A slot's name

| You do | You get |
|---|---|
| Type in Name | The slot draws what you typed in place of its widget's name. An empty box gives the widget's name back |
| Turn the switch beside it off | That slot draws no name and no number, and its widget takes the room. The other slots keep theirs |
| Turn Names off, in the board's settings | No slot draws a name, and the Name row leaves the slot's rows |

A typed name is drawn as typed. Letters, digits, a colon, a hyphen and a full stop are drawn in the board's pixel letters; a name with any other sign is drawn from the machine's font. The name is saved with the file. A file saved before names draws as it did.

## The board

| Setting | Tab | What it does |
|---|---|---|
| Grid | Generate | Cells across the shorter side: 2, 3, 4, 5, 6 or 8 |
| Gap | Generate | The space between two slots, in the board's pixels |
| Pixels | Generate | How many pixels the shorter side has: fewer is coarser |
| Names, Corners | Generate | Each slot's name and number, and its corner marks |
| Script | Generate | The script of the board's text: Latin, Katakana, Hiragana, Chinese, Hangul, Devanagari, Thai or Arabic |
| Ground, Ink, Dim | Style | The three colours |

The eight presets are Synth deck, Radar room, Tape machine, Meters, Bio lab, Creature deck, Code stream and Twin timers.

## Scripts

Script changes every text on the board: the slots' names and numbers, Code's signs, Counter's digits and a gauge's number.

| Script | A line is | Counter in it | Digits |
|---|---|---|---|
| Latin | 5 pixels | COUNTER | 0 to 9 |
| Katakana | 8 | カウンター | 〇 to 九 |
| Hiragana | 8 | けいすう | 〇 to 九 |
| Chinese | 12 | 計數器 | 〇 to 九 |
| Hangul | 10 | 카운터 | 영 to 구 |
| Devanagari | 12 | काउंटर | ० to ९ |
| Thai | 15 | ตัวนับ | ๐ to ๙ |
| Arabic | 13 | عداد | ٠ to ٩ |

- A widget's name is the script's word for it, or how the script writes the English one. A name you typed stays as typed.
- Code draws the script's own letters and digits; its DNA signs are the first sign of each base's name.
- Chinese is in traditional characters.
- Arabic runs right to left: a name stands at the right of its slot with the number at the left, and Code's lines start at the right. A number keeps its own order.
- A script with a taller line leaves fewer lines in a slot. Raise Pixels for more.

Latin is the board's own pixel letters. Every other script is drawn from the font of the machine that draws it, so the same file can differ a little between two machines, and a machine without a font for a script draws that script's signs as its font's empty box.

## A new ratio

The grid follows the frame: the cells you chose across the shorter side, and as many along the longer one as keep them near square. On another ratio every slot stands near where it stood, as large as there is room for, and none overlaps another or leaves the board. Going back to the first ratio gives the first board, until you edit it on the new one. When a grid has fewer cells than the board has slots, the last ones wait and come back on a larger grid.

## On mobile

The board stands in Labs' mobile layout. A tap picks a slot and the Rail's Generate tab holds its widget, size and knobs. A tap on an empty cell adds a Radar there. A drag swaps, as on a desk, and Wide and High resize. Roll is Shuffle.

## In the Editor and out

A board is a loop, so it goes where loops go. In the Editor, Tools, Generative, Interface adds a board as one layer, and a Labs file with a board comes in from the files as one layer. The layer keeps the board's slots, and resizing it lays the board out again. The slots are picked and moved in Labs only; the Editor has the board's own settings. Export writes the picture and the video as for any piece in Labs.

## History

- 2026-12-30: a slot's name can be typed and hidden on its own, and the board has a Script setting with seven scripts beside Latin.
- 2026-12-30: seven widgets more (Matrix, Counter, Bitmap, Code, Progress, Helix, Creature) and four presets.
- 2026-12-29: new. The widgets come from kol-lofi-ani, where they were p5 sketches and HTML.

## Build notes

| File | Holds |
|---|---|
| `src/loops/interface/pixels.js` | the ink buffer every widget draws in, dither, the 3 by 5 letters, the seeded hash and the closed waves |
| `src/loops/interface/scripts.js` | the seven scripts: their fonts, line heights, names, letters and digits, and the ink of a text set from the machine's font and kept |
| `src/loops/interface/widgets.js` | the 15 widgets: `draw(g, w, h, u, p, seed)` and their params |
| `src/loops/interface/board.js` | the grid, the layout for a ratio (`boardOf`), and every edit |
| `src/loops/interface/presets.js` | the loop `interface-board` and its eight presets |
| `src/loops/interface/widgets.check.mjs` | the check: every widget closes on itself, draws the same twice and has ink at every size, in Latin and in each script; a typed name is drawn and saved, and one hidden name leaves the others |
| `src/editor/labs/BoardOverlay.jsx` | press, drag and resize on the stage |
| `src/editor/labs/InterfaceLabs.jsx` | the slot's rows over the loop's rail |
| `src/editor/labs/boardEdit.js` | the picked slot, Shuffle and the rolls |

The layer holds `board: { cols, rows, slots }` and `script`. A slot may hold `name` and `named: false`; a slot with neither draws its widget's name. A text in a script is set once on an offscreen canvas, cut to ink or no ink and kept, so two draws are the same pixels. Node has no canvas, so the check sets the scripts on a stand-in and the machine's font is read in a browser. The registry id is `interface`. The new layout for another ratio is worked out when the board is drawn and is not saved until an edit. Two boards have no step between them, so the shipped Morph files leave them out.
