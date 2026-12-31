---
title: System (Generate)
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: "System, the Tuner's Generate tool: a mark built from a few measures, its 29 settings, the 24 rolls and the handles."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - system
  - tuner-generate
sources:
  - src/tune/engine/system.js
  - src/tune/engine/specs.js
  - src/tune/engine/construct.js
  - src/tune/engine/harmonies.js
  - src/tune/TunePanel.jsx
  - src/tune/Board.jsx
  - src/tune/TuneMode.jsx
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
---

# System (Generate)

System makes a mark from a few measures. It is the Generate tab of the Tuner ([[01-the-screen|the screen]]). Nothing is read in: you set the measures, or pick one of 24 rolls, and drag the handles on the board.

## What it draws

A run of circles whose centres sit on one vertical axis. The first circle's radius is `y`; the others grow from it by the harmony (golden, a fifth, a scale: 15 are offered). The circles' lower edges step up by `x`, a bar `x` thick runs along the bottom, and a foot to the right of it is cut by a circle sized from `y`. All lengths are shares of the frame, so the mark scales as a whole. The result is one SVG path, drawn with its construction ([[04-the-board|the board]]).

| Measure | What it does |
|---|---|
| `harmony` | The ratio the radii grow by |
| `y` | The first circle's radius |
| `x` | The step between the circles' lower edges, and the bar's thickness. Below 0 the circles step the other way and the bar keeps the thickness of the same number above 0 |
| `steps` | How many circles step by `x`; the rest alternate between two steps and one |
| `angle` | The angle drawn from the first circle's centre, a measure shown on the board |
| `circles` | How many circles |
| `axisAt` | Where the axis sits across the frame: 0 at the left edge, 1 at the right, below 0 and above 1 outside it |
| `join` | `union` fills each pair of circles as a solid band, so a crossing stays filled; `flip` lets every circle flip what is under it, which leaves a cut where two cross |
| `invert` | Cuts the bands out of a solid bar instead of laying them on |
| `bar`, `foot` | Switch the bar and the foot on or off |
| `footAt`, `footSize` | Where the foot starts across the frame; its cutting circle's radius as a share of `y` |
| `mirror`, `flip` | Turn the whole mark over, left to right and top to bottom |

## Rolls

`random` 0 means your own measures. Any number from 1 to 999 rolls every measure from a short list that keeps the parts in proportion; the rail says so under the control. A roll sets the bar and the foot too, and one in five puts the axis or the foot past the frame's edge, or `x` below 0. A form saved on a roll before 2026-12-31 keeps the roll it was drawn on until another is picked. The left rail draws the first 24 as small marks on the board's ground, under the type The mark. A pick sets `random`. The same 24 are the Tuner's examples in the Library ([[08-files|files]]).

On a roll the panel shows the roll's own measures, the ones the board draws. Moving one, by its row or by its handle, writes all of them into their rows and `random` goes to 0, so the form moves from where it was and nothing else changes.

## Handles

Five handles sit on the board when `handles` is on and the form is not shown alone. The first circle has KOL's ring, the one an angular gradient has: a handle at its centre and one on its edge, each with a tag of its values while you hold or hover it. The other three are KOL's marks, a square for a size and a circle for a place, with their name and value on hover. A handle writes its own controls as you drag, and the controls move with it.

| Handle | Writes |
|---|---|
| The first circle's centre | `axisAt`; it moves along the axis only, since the steps set its height |
| The first circle's edge | `y` and `angle` together |
| The step marker at the left | `x` |
| The foot's position | `footAt` (only while `foot` is on) |
| The foot circle's edge | `footSize` (only while `foot` is on) |

The ring's tag reads the angle clockwise from the right, as a gradient's does, so an `angle` of -72 reads 72 there. The arrow keys move a focused ring handle too. Double-click a handle to put its controls back to their start. Dragging after a roll first writes the roll's measures into the controls (see above), so the form does not jump.

## Reference image

The **Reference** section of the right rail has two buttons, Add a reference image (a file) and From the library… (one of the 151 marks, [[05-sources-and-library|sources and the library]]). A picture dropped on the board is taken too. Once there is one, the section shows the picture, its name and a minus that takes it away; Reset takes it away as well. The picture is drawn faint behind the form, to look at. It is never written to the form or its file. The old switch, `upload`, is still in saved settings and does nothing.

## The panel

The rows are named in plain words; the settings and the files keep the engine's names, which this doc uses. Most are the same word in sentence case ("Foot size" is `footSize`). The ones that are not:

| Row | Setting |
|---|---|
| Radius y | `y` |
| Step x | `x` |
| Axis position | `axisAt` |
| Foot position | `footAt` |
| Guide lines | `construction` |
| Measures | `math` |
| Show | `constructionAmount` |
| Construction | `constructionOpacity` |

The settings stand under three tabs:

| Tab | Sections |
|---|---|
| Form | Randomise (with Reset at its foot), Measures, Parts (the engine's Arcs and Parts) |
| Layout | Layout, Move ([[01-the-screen|Move]]) |
| View | Guides, Reference, the Readout |

Guides holds every row that only changes how the board looks, in the same order in Generate and Tune: Grid, its step and turn, Keylines, Guide lines, Measures, Handles, **Show** (five steps), **Construction** (the marks' opacity, 0 to 100%, default 100) and Size. Show and Construction are described in [[04-the-board|the board]]. Below the tabs stand the 24 rolls when the screen does not show them in the left rail, and a line "H switches to the mark alone and back."

A row shows only while it acts:

| Row | Shows while |
|---|---|
| Foot position, Foot size | Foot is on |
| Angle | A mark or a handle shows it: Handles, Guide lines or Measures is on |
| Grid | Show keeps the frame lines (not at outline only or form alone) |
| Grid step, Grid turn | The same, and Grid is not off |
| Keylines | Show is all or no measures |
| Measures (the switch) | Show is all |
| Guide lines, Construction | Show is all, no measures or no circles |

With Your own parts the Rules stand over the tabs, Form has the Criteria, there is no Layout, and View has Guides without Grid (it is measured in the step `x`, which the parts do not have) and without Handles (the parts have their own).

## System's 29 settings

Read from the engine's system settings table. The Step column is the slider's step; blank where the control has none.

| Section | Setting | Control | Range or options | Step | Default |
|---|---|---|---|---|---|
| Randomise | `random` | number | 0 to 999 |  | 0 |
| Measures | `harmony` | menu | golden, octave 1:2, fifth 2:3, fourth 3:4, major third 4:5, minor third 5:6, 2:5, 1:3, major scale, minor scale, dorian, phrygian, lydian, mixolydian, pentatonic |  | golden |
| Measures | `y` | slider | 0.03 to 0.8 | 0.001 | 0.302 |
| Measures | `x` | slider | -0.3 to 0.3 | 0.001 | 0.058 |
| Measures | `steps` | number | 1 to 8 |  | 4 |
| Measures | `angle` | slider | -180 to 180 ° | 1 | -72 |
| Arcs | `circles` | number | 1 to 12 |  | 6 |
| Arcs | `axisAt` | slider | -1 to 2 | 0.001 | 0 |
| Arcs | `join` | two-way toggle | union, flip |  | union |
| Arcs | `invert` | switch |  |  | off |
| Parts | `bar` | switch |  |  | on |
| Parts | `foot` | switch |  |  | on |
| Parts | `footAt` | slider | -1 to 2 | 0.001 | 0.47 |
| Parts | `footSize` | slider | 0.05 to 2 | 0.01 | 0.5 |
| Layout | `mirror` | switch |  |  | off |
| Layout | `flip` | switch |  |  | off |
| Layout | `size` | slider | 0.4 to 1.4 | 0.01 | 1 |
| Grid | `grid` | menu | off, square, diagonal, isometric, hexagonal |  | off |
| Grid | `gridStep` | slider | 0.25 to 8 | 0.25 | 1 |
| Grid | `gridTurn` | slider | 0 to 90 ° | 1 | 0 |
| Show | `construction` | switch |  |  | on |
| Show | `math` | switch |  |  | on |
| Show | `keylines` | switch |  |  | off |
| Show | `fill` | two-way toggle | ink, grey |  | grey |
| Show | `handles` | switch |  |  | on |
| Show | `upload` | switch |  |  | off |
| Color | `palette` | menu | ink on paper, paper on ink, white on blue, blue on paper, red on ink, light on grey, custom |  | ink on paper |
| Color | `ink` | colour | #111111, #ffffff, #0a1fff, #e5303f |  | #111111 |
| Color | `ground` | colour | #f4f4f4, #000000, #0a1fff, #35363a |  | #f4f4f4 |

The table's sections are the engine's; the panel's are above. The board draws the form in the construction style's own colours and the layer's colour is its fill's, so `palette`, `ink` and `ground` never recolour the form: they have no row, and only an old tune file's cover still reads them. The 24 rolls are drawn in ink on paper. The export frame has its own colours ([[06-export|export]]). `size` scales the mark. `math` switches the numbers on and off, `construction` the circles and arms, `keylines` the 24-unit keylines. `fill` is carried from the canvas the engine came from; only that canvas's seed tiles read it, so it has no row either.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/engine/system.js` | `system`, `systemMeasures`, `systemDrag` (a handle's position as a measure's value), `systemSeeds` (the 24 rolls) |
| `src/tune/engine/construct.js` | The shapes and the recipe language System writes in |
| `src/tune/engine/harmonies.js` | The 15 harmonies and their divisions |
| `src/tune/engine/specs.js` | `systemSpec`, the 29 settings; `systemHelp` |
| `src/tune/TunePanel.jsx` | `SYSTEM_START` (the starts), `SystemPanel`, `SYSTEM_TABS`, `SystemRolls`, `systemDragWrite`, `systemWrite` |
| `src/tune/Board.jsx` | The ring, the other three handles and their drag |

### Where the table is

The 29 settings are read from `systemSpec` in `src/tune/engine/specs.js`.
