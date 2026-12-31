---
title: Generate from criteria
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-21
description: "Generate's Your own parts: draw circles, rectangles and lines loosely, Lock them onto the relations they nearly hold, free handles, the locks window, readable handles, rolls from criteria, Yours."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - generate-from-criteria
  - rules
  - lock
sources:
  - src/tune/Rules.jsx
  - src/tune/handles.js
  - src/tune/engine/rules.js
  - src/tune/engine/relations.js
  - src/tune/engine/construct.js
  - src/tune/engine/rules.check.mjs
  - src/tune/engine/relations.check.mjs
  - src/tune/engine/parity.check.mjs
  - src/tune/engine/canvas.check.mjs
  - src/tune/TuneMode.jsx
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
---

# Generate from criteria

Purpose: place a few shapes the way you like, loosely, then Lock, and the shapes move into the places where their sizes and positions are in proportion. Generate starts with one rule set, **The mark** (System, [[02-system|System]]). The second, **Your own parts**, is this page.

## Where it is

In Generate, the two rule sets head the types in the left Rail; a press picks one. With Your own parts picked, the right Rail's first section is Rules.

| Rule set | What it is |
|---|---|
| The mark | System: circles on one axis, a bar and a foot, with its 24 rolls and its handles |
| Your own parts | Parts you draw, relations the Lock finds, handles for what stays free |

Choosing Your own parts starts with no parts. The Rules stand over two tabs: Form with the Criteria, View with Guides, Reference and the Readout. The System's Guides stay, without Grid and Handles. Everything written is a recipe for the engine that draws the mark, so the guides and measures are the same marks ([[04-the-board|the board]]).

## 1. Draw the parts

| Control | Does |
|---|---|
| Circle, Rectangle, Line | Arm a tool; drag on the board to draw one part. Press the same button, or Escape, to put the tool down |
| Drag a part | Moves it. Its handles size it; a rectangle and a line also turn |
| Add, Cut, Flip | Per part (not on lines). Add joins the part to the form, Cut takes its area out, Flip inverts where it overlaps |
| Minus beside a part | Removes the part (while unlocked) |

Parts are named by kind and number: Circle 1, Rectangle 1, Line 1. Each undo step is one action: drawing, moving, sizing, turning, a change of Add, Cut or Flip.

## 2. Lock

**Lock** (the button in Rules, or **L** inside the tool) finds the relations your loose placement nearly holds and moves the parts onto them. The parts glide to their places over 300 ms. The button then reads **Unlock**, and Unlock gives back your loose placement exactly.

| Step | Rule |
|---|---|
| Find | For each pair of parts, each relation whose error is inside the **tolerance** is taken. Where two compete for one measure, the smaller error wins |
| Solve | Least squares from your placement, so the answer is the nearest one. A relation that cannot hold with the others is dropped and named |
| Result | The Rules section counts them: "N held, M could not hold, K free" |

The relations it can take:

| Relation | Means |
|---|---|
| Size ratio | One size is a ratio of another, a ratio from the chosen harmony (golden gives 1 : 1.618 : 2.618 for three circles) |
| Touches | Two circles tangent, outside or inside |
| Shares a centre | Concentric |
| On one line | Two centres on one upright or level line |
| On the frame's line | An edge or centre on the frame's edge, centre or a harmony division |
| Stands square | A rectangle turned to the nearest right angle |
| On a part | A line's end on another part |

The Editor's layer lock is ⇧⌘L and is another thing; L works only inside the tool.

## 3. What stays free

After Lock, whatever the relations do not fix stays free: an angle, a size along one axis, a place along a line. Each free measure gets one handle on the board. Dragging it solves again with every relation held. A fixed measure has no handle.

| Handle | Mark | Free measure |
|---|---|---|
| Size | Square | A radius, a width, a height, a line's length |
| Angle | Diamond | A turn |
| Place | Circle | A centre, an end of a line |

Handles are made readable (section 6).

## 4. The locks window

**Locks…** (a button beside Lock, active once locked) and **⌥⌘,** open the Locks window. ⌘, alone is Settings and is not used here.

| Section | Rows | Switch |
|---|---|---|
| Relations | One sentence each, for example "Circle 2 radius is 1.618 × Circle 1 radius". A relation that could not hold says "(could not hold)" | Off frees what it held, and its handle appears |
| Measures | Each measure of each part, marked locked, free, or held by a relation | On fixes the measure at its present value and removes its handle |

The rows are the solver's own lists, so the window and the handles agree.

## 5. Criteria and the rolls

Under the Form tab, **Criteria** sets what a roll may place. A roll places parts under the criteria, finds and solves, 24 at a time, each from its own number, so roll 7 is always roll 7.

| Criterion | Range | Start |
|---|---|---|
| Circles | 0 to 6 | 3 |
| Rectangles | 0 to 4 | 1 |
| Lines | 0 to 4 | 0 |
| Harmony | The engine's harmonies: golden, octave 1:2, fifth 2:3, fourth 3:4, the thirds, 2:5, 1:3 and the scales | golden |
| Tolerance | 0.02 to 0.3 | 0.1 (10 percent): how near a relation must be to be taken |
| Pieces | 1 to 4 | 1: how many pieces a rolled form may be in |

The 24 rolls sit in the left Rail under **Rolled from the criteria**. A roll is kept only if it is a form: inside the frame, in as many pieces as Pieces allows, covering between 10 and 90 percent of it. A pick takes the roll as your parts, as the roll solved them. The plus beside Yours asks for a name.

## 6. Readable handles

| Rule | Value |
|---|---|
| Hover | Names the measure and its value, for example "Circle 1 x 0.282" |
| Kind | By shape (square, diamond, circle), not by colour alone. The marks are KOL's OverlayMark, 10 px on screen |
| Crowding | Handles that would land within 20 px of each other at the fitted zoom are set apart along their own axis, with a line back to the true point |

## 7. Yours

**Yours**, under the type Your own parts in the left Rail, lists the rule sets you kept. The plus beside it keeps the present one (parts, relations, criteria). A pick loads it. A kept rule set is stored in the library with `mode: 'rules'`, so it syncs with the account. It is a starting point, not a file: it is not listed on Home, in search or in Morph's picker.

## Checks

| Check | Holds |
|---|---|
| `node src/tune/engine/relations.check.mjs` | 20 written cases solve with every kept relation's error under 0.001, the same input gives the same output, an over-constrained case drops the relation it names, 3 circles near golden solve to 1 : 1.618 : 2.618 |
| `node src/tune/engine/rules.check.mjs` | Parts and cuts, the rolls from criteria (the parts, the ratios, the form test, no two alike, roll 7 twice the same), handle spacing across the 24 rolls and 20 rolled rule sets |
| `node src/tune/engine/parity.check.mjs` | The mark and the 50 System sets draw the same path as before |
| `node src/tune/engine/canvas.check.mjs` | The engine against the canvas it was ported from |

## Build notes

| File | Holds |
|---|---|
| `src/tune/Rules.jsx` | The Rules section, the Criteria, the locks window, the rolls and Yours, the board's parts, `MeasureHandle` (KOL's mark with its name and value), `criteriaRows`, `lockGlide` |
| `src/tune/handles.js` | Handle kinds, their shapes and the setting apart |
| `src/tune/engine/rules.js` | `RULE_SETS` (The mark, Your own parts), parts, criteria, rolls |
| `src/tune/engine/relations.js` | Finding and solving the relations, free measures, `KEY_NAMES` |
