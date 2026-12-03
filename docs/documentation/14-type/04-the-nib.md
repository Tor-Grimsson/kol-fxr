---
title: The nib
type: reference
status: active
updated: 2026-12-03
description: "The nib: an ellipse of width, height and angle that draws a stroke. The letter's nib, a knot's own nib, named nibs, where each is stored, and how the engine sweeps it."
tags:
  - project/kol-fxr
  - domain/typography
  - editor/params
aliases:
  - the-nib
  - nib
verified: 2026-12-02
sources:
  - src/typelab/params.js
  - src/typelab/edit.js
  - src/typelab/RailSections.jsx
  - src/typelab/TypeScreen.jsx
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/engine/stroke.js
  - src/typelab/engine/index.js
  - src/typelab/engine/stroke.check.mjs
related:
  - "[[INDEX|Type]]"
---

# The nib

A nib is the shape a pen leaves as it moves: an ellipse with three numbers. Without a nib, a letter is drawn with a pen whose width depends on the stroke's direction (thick on a vertical, thin on a horizontal). With a nib, the ellipse is held at an angle and dragged along the centre line, the way a broad-edge pen is. The letter's nib is off by default.

![[type-nib-wide-flat-hello.png]]
*"hello" with the letter's nib on: width 200, height 0, angle 45, Ends set to Round. Every stroke is the same flat edge swept along the line.*

## Four questions, answered

| Question | Answer |
|---|---|
| How is the width set? | Three ways. For the whole letter: turn on Nib in the Shape section and set Nib width, Nib height and Nib angle. For one knot: pick the Knot tool, press the letter, and drag the diamond at the end of the knot's long axis; or type in the Knot section's Width field. For many knots at once: Shift-press each knot, then drag one of their handles or type a number (all picked knots take it). |
| Is it set per side? | No. The nib is an ellipse centred on the line, so a width is always shared by both sides: dragging one handle moves the opposite one with it. What differs from side to side is the angle: a nib held at 45 degrees is thick where the line runs across it and thin where it runs along it. |
| How is the angle set? | The Nib angle row for the letter, or turning a knot's handle round the knot (Shift snaps to 15 degrees), or the Angle field in the Knot section. 0 is level; it runs from -90 to 90. |
| How does it blend along the line? | Evenly. Between two knots, width, height and angle move in a straight line from the first knot's values to the second's, the angle the short way round. A knot without a nib of its own uses the letter's nib, so a single knot with a wide nib swells the stroke towards it and back. |

## Using it

1. In the Font window's Shape tab (Font settings, at the foot of the right rail), turn on Nib. The letters are redrawn with the nib; the pen's weight and contrast no longer set the thickness.
2. Set Nib width, Nib height and Nib angle. Height 0 is a flat edge, like a broad pen; equal width and height is a round nib.
3. To change one part of a letter, pick the Knot tool (K), press the letter in the word, and drag a knot's handles. Double-click a handle to give the knot back to the letter's nib.
4. To reuse a nib, add it in the Nibs section, name it, and give it to knots from the Knot section's Nib list. Changing the named nib changes every knot that has it.

## The three numbers

| Number | Key | Min | Max | Default | Meaning |
|---|---|---|---|---|---|
| Nib width | `nibW` | 0 | 300 | 30 | The ellipse's long axis, in font units |
| Nib height | `nibH` | 0 | 300 | 15 | Its short axis |
| Nib angle | `nibA` | -90 | 90 | 45 | The width axis's turn from level, in degrees |

These are three of the 16 entries of `PARAMS` (see [[03-parameters|parameters]]). The default is the LTTR/INK nib: 30 wide, 15 high, at 45 degrees. A height of 0 is a flat edge; equal width and height is a round nib.

What the numbers give on a straight line, from the engine's own check:

| Nib | Line | Thickness |
|---|---|---|
| 30 by 15 at 45 degrees | upright | 23.72 |
| 100 by 0 at 45 degrees | level | 70.71 |
| 100 by 0 at 45 degrees | at 45 degrees | 0 |
| 40 by 40, angle 0 | any | 40 (the same outline as a pen 40 wide) |

## Which nib draws a knot

A knot draws with its own nib if it has one, else the letter's, else the pen's width there as a round nib.

## The letter's nib

The Font window's Shape tab has a Nib switch, then Nib width, Nib height and Nib angle, then Ends. While the switch is on, the nib replaces the pen's widths. Weight and contrast still place the skeleton, but no longer set how thick a stroke is (the engine's check holds an l at weights 40, 90 and 200 to the same nib thickness). Each of the four rows has a padlock like any other row; see [[03-parameters|parameters]]. Reset turns the switch off. Randomise moves the three nib numbers only while the switch is on.

## A knot's own nib

With the Knot tool, every knot of the letter in work shows its nib: the ellipse in outline, its two axes, and a diamond handle at each of the four axis ends. A knot without a nib of its own shows the letter's nib, or the pen's width there as a round nib, so every knot has handles. A knot with its own nib has its handles filled.

| Gesture | Result |
|---|---|
| Drag a handle | The handle's distance from the knot sets that axis; the opposite handle mirrors it. Turning round the knot turns the angle. The first move gives the knot a nib of its own. One drag is one undo step |
| Shift while dragging | The angle snaps to 15 degrees |
| Double-click a handle | Gives the knot back to the letter's nib |
| Shift and a press on a knot | Picks several knots. A drag on a handle of one of them then sets the same nib on all of them, as LTTR/INK sets several nodes at once |

The angle is kept between -90 and 90; numbers are rounded to hundredths. A handle never sits under the knot's own mark: under that size it stands 9 pixels off the knot.

The Knot section in the right rail shows the picked knot's nib as Width, Height and Angle fields, a Nib dropdown, End, Join and Reset nib. With several knots picked the section reads "N knots" and a field shows the common value, or stays empty with the word "Mixed" when they differ. Typing a number sets that one number on every picked knot, keeps their other two, and gives each a nib of its own (width and height are never below 0). Reset nib is off until a picked knot has a nib of its own. End and Join are in [[05-knots-ends-and-corners|knots, ends and corners]].

## Named nibs

The Nibs section holds the project's short list. The plus button ("Add a nib") adds one called "Nib 1", "Nib 2", and so on, at 30 by 15 at 45 degrees, with a name field and W, H and A fields. In the Knot section, the Nib dropdown gives the picked knots a named nib's numbers and its id. A knot's dropdown reads the name, "None" (no named nib) or "Mixed".

Changing a named nib's width, height or angle changes every knot that holds its id, in every letter . Renaming it changes nothing in the letters. Changing a knot's own numbers, by a field or a handle, takes its id off: it keeps its numbers and no longer follows the name. The trash button beside a named nib's name ("Remove <name>") takes it off the list; every knot that held it keeps its numbers as its own.

## How it is drawn

The nib is placed along the whole line, not only on the knots. Between two knots the line is sampled, and the nib's width, height and angle are carried from one knot's values to the next's. The outline is the union of the nib at every sample, with the in-between pieces filled, then fitted back to curves with the corners kept. This is why a flat nib on a tight curve never leaves a hole or a crossing. The engine's check holds the result to 0 self-crossings on all 13 letters with a 200-wide flat nib. See [[09-the-engine|the engine]].

## Build notes

### Three places a nib is stored

| Where | What it is | Stored in the project as | Set by |
|---|---|---|---|
| The letter | One nib for the whole letter | `params.nib` (a boolean), `params.nibW`, `params.nibH`, `params.nibA` | The Shape section: the Nib switch and the three rows under it |
| A knot | A nib of one knot's own | `overrides[<character>].strokes[s].knots[k].nib`: `{ w, h, a }`, plus `id` when it is a named nib | The Knot tool and the Knot section |
| A name | A short list of nibs shared by id | `nibs`: `[{ id, name, w, h, a }]` | The Nibs section |

The code is `nibAt` in `src/typelab/edit.js` for what the Knot tool shows, and `edgePoint` in `src/typelab/engine/stroke.js` for what is drawn.

### Known limits

- A nib of no size sweeps no ink. The engine falls back to the stroke's two edges, which are lines of no width, so the letter keeps its place and advance and shows no ink (`buildGlyph` in `engine/index.js`).
- The union can still cross at the pinch of o and c for a flat nib 300 wide, as `unite.js` says in its header.
- A letter that already has no centre line (a drawn outline) has no nib: its outline is fixed. See [[06-expanding-and-outlines|expanding and outlines]].

### Code map

| File | What it holds |
|---|---|
| `src/typelab/params.js` | `nibW`, `nibH`, `nibA` |
| `src/typelab/engine/index.js` | `letterNib`: the letter's nib from the params, or null |
| `src/typelab/engine/stroke.js` | `nibOffset`, `edgePoint`, `sweepPieces`: the ellipse's edge points and the sweep |
| `src/typelab/unite.js` | `sweepStrokes`: the union of the pieces |
| `src/typelab/edit.js` | `nibAt`, `setKnotNibs`, `applyNamedNib`, `detachNamedNib` |
| `src/typelab/canvas/Canvas.jsx` | The nib marks and their handles |
| `src/typelab/RailSections.jsx` | The Nib switch, the Knot section, the Nibs section |
| `src/typelab/TypeScreen.jsx` | `knotPick` (the picked knots' nib and the changes), `addNib`, `setNamed` |
| `src/typelab/engine/stroke.check.mjs` | The nib's numbers, run with `node src/typelab/engine/stroke.check.mjs` |
