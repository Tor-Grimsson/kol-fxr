---
title: The board
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: "What the Tuner's board draws and in which construction mark, Show's five steps, the Construction slider, H and Space, and why numbers stay off the form."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner-board
sources:
  - src/tune/Board.jsx
  - src/tune/TunePanel.jsx
  - src/tune/TuneMode.jsx
  - src/tune/tune.js
  - node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[../16-construction/INDEX|construction]]"
---

# The board

The board is the centre of the Tuner ([[01-the-screen|the screen]]): one 1200 by 800 sheet in the construction style's Light roles, set on the dark stage, drawn the same way for System and for the Tuner. It shows the form and everything that explains it. The six marks it draws with, and their numbers, are in [[../16-construction/INDEX|construction]].

![[tuner-show-five-steps.png]]
*Show's five steps on one System form: all, no measures, no circles, outline only, form alone.*

## What is drawn

| Mark | Draws, in Generate (System) | Draws, in Modify (the Tuner) |
|---|---|---|
| Form | The form; a line at Show's "outline only" | The tuned form (the view chosen); a line at "outline only" |
| FrameLine | The form's box, its four edges run out to the board's edges; the grid | The same; the grid and the comb |
| Guide | The construction circles, arcs and arms; the keylines | The fitted circles and lines, the keylines, the traced original (`outline`) |
| Anchor | The box's corners and centres, the angle's point | The joints between pieces |
| Dimension | The measures: brackets, the angle, "y", "0.50y" | The unit (`x = ...`), corner angles, the ladder's rungs |
| UnitBlock | The `x` steps | The keylines' clear space (2 of 24 in each corner) |

Handles are not marks: they are controls, KOL's own (its gradient ring over the first circle, its OverlayMark for the rest), white with an accent edge. Generate has them ([[02-system|handles]]), and so do [[10-generate-from-criteria|your own parts]].

## Show

**Show** takes marks off in five steps. It sits in Guides in both tools. The panel names the steps; the settings keep them as `constructionAmount` from 1 to 0.

| Step | Value | The form plus |
|---|---|---|
| all | 1 | FrameLine, Guide, Anchor, Dimension, UnitBlock |
| no measures | 0.75 | FrameLine, Guide, Anchor |
| no circles | 0.5 | FrameLine, Anchor |
| outline only | 0.25 | nothing, and the form is drawn as a line |
| form alone | 0 | nothing |

Show acts on the board only and is kept with the form's settings. The five come from the canvas the engine was ported from ([[09-the-engine|the engine]]).

## Construction

**Construction** is a slider, 0 to 100% (default 100). It is the opacity of every mark except the form and the handles. At 0 the marks are there but not seen; Show is the control that takes them away.

Separate switches turn single groups off: `construction` the circles and arms, `math` the numbers and dimensions, `keylines` the keylines, and `grid` and `comb` their lines.

| Setting | Does |
|---|---|
| `keylines` | The 24-unit keylines on a box 1.2 times the form's box: three keyline boxes, the centre circle, the diagonals, and 2 units of clear space in each corner. Off in System, on in the Tuner |
| `grid` | Lines at the angles of a grid: `square` (0 and 90), `diagonal` (45 and 135), `isometric` and `hexagonal` (30, 90 and 150). The Tuner also has `auto`, which picks the grid that fits the form best. `gridStep` is a multiple of the form's unit; `gridTurn` turns it |
| `comb` | Modify only: a curvature comb along the curves; `combScale` sets its height |

## Seeing the form alone

| Control | Does |
|---|---|
| H | Switches the board to the form alone and back. In Modify it also shows the tuned view, whichever `view` is set. The handles are hidden |
| Space, held | The form alone, filled, for as long as the key is down. Not while a field is typed in or a menu is open |

At "outline only" the form is a line; H or Space fills it again.

## Numbers stay off the form

Every number is placed outside the form. When the engine sets a number (a corner's angle, a rung, "0.50y") where its box would land on the form's fill or on a handle, the board moves it to the nearest clear place around the spot, ring by ring, and never off the board. A run of unit blocks whose centred number a handle covers sets its numbers beside the run, on the side away from the form. A number's box is measured at the app's mono 14.

## Dropping a file

The board is a drop target. In Modify, a dropped SVG or image is the form's source, and a click on the board opens the file chooser ([[05-sources-and-library|sources]]). In Generate, a dropped picture is the reference image ([[02-system|System]]).

## Build notes

| File | What it holds |
|---|---|
| `src/tune/Board.jsx` | The board: the six marks by kind, `SHOW_MARKS`, `showStep`, `placeNumbers` (keeps ratio numbers clear of the measured brackets' lines and their own numbers), the handles, the drop |
| `src/tune/TunePanel.jsx` | `SHOW_STEPS`, the Show and Construction rows (`BOARD_ROWS`) |
| `src/tune/tune.js` | `boardView`: the engine's view of a visit, cached for the last 4; `readoutOf`, `isSentence` |
| `src/tune/TuneMode.jsx` | `TuneBoard`, the stage; Space held (`useSpaceHeld`) |
| `node_modules/@kolkrabbi/kol-component/src/atoms/ConstructionForm.jsx` | The six marks |
