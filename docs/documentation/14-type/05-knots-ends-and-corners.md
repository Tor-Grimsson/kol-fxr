---
title: Knots, ends and corners
type: reference
status: active
updated: 2026-12-02
description: "The skeleton's knots: corner and smooth, an open stroke's ends (Flat, Round, Square) and a corner's join (Miter, Round, Bevel), with where each is stored."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - knots-ends-and-corners
  - ends-and-corners
verified: 2026-11-29
sources:
  - src/typelab/edit.js
  - src/typelab/RailSections.jsx
  - src/typelab/TypeScreen.jsx
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/engine/stroke.js
  - src/typelab/engine/stroke.check.mjs
related:
  - "[[INDEX|Type]]"
---

# Knots, ends and corners

Every letter is a few strokes. A stroke is a list of knots along its centre line, either open (a start and an end) or closed (a loop, like the bowl of an o). With the Knot tool you move the knots and give each one a nib, an end or a corner join. The first time the Knot tool is used on a letter the letter becomes a spline override: its skeleton is copied into the project, and from then on the pen or nib still draws it live, so the parameters keep working. "Reset to generated" gives the generated skeleton back.

## Corner and smooth

| Knot type | Drawn as | What it does to the line |
|---|---|---|
| Smooth (`g4`) | A round mark | The line flows through the knot |
| Corner (`corner`) | A square mark | The line turns sharply at the knot |

A double-click on a knot switches between the two. The two end knots of an open stroke keep the open type the letter gave them and do not switch. A knot has other types the letters themselves use (`open`, `open_end`, `left`, `right`); the screen reads them and never sets them.

## Ends: Flat, Round, Square

An end is how an open stroke stops at its first and last knot. A closed stroke has none.

| End | Icon in the rail | What it draws |
|---|---|---|
| Flat | `cap-butt` | A straight cut through the knot. With a nib, the cut follows the nib's edge |
| Round | `cap-round` | A half circle of half the stroke's width past the knot. With a nib, the nib's own outline (a flat nib has none, so Round is its flat cut) |
| Square | `cap-square` | A square cut with right angles, reaching half the stroke's width past the knot (with a nib, the nib's reach along both its offsets) |

Which end a knot draws: its own `end`, else the letter's `ends`, else Round while a nib draws the knot (the knot's own or the letter's) and Flat while the pen does. The numbers, from the engine's check on the l at weight 90: Round tops out 45 past the knot (width over 2), Square has 2 corners at 45 past it, and Flat draws as before the feature existed.

| Where | Stored in the project as | Set by |
|---|---|---|
| The letter | `params.ends`: `flat`, `round` or `square` | The Ends row, under the nib rows in Shape |
| A knot | `overrides[<character>].strokes[s].knots[k].end` | The End row of the Knot section |

The End row shows only when a picked knot ends an open stroke. With several picked and different, no end is lit.

## Corners: Miter, Round, Bevel

A corner knot that has an outer and an inner side can round or cut its outer side. This is the join. A knot takes a join only if it is a corner knot and not the end of an open stroke (a closed stroke's corners count).

| Join | Icon | What it draws on the outer side |
|---|---|---|
| Miter | `join-miter` | The sharp point the two edges make. This is what a corner draws with no join set |
| Round | `join-round` | An arc of half the stroke's width, centred on the knot |
| Bevel | `join-bevel` | The point is cut: two points half the width from the knot, joined by a straight line |

The inner side is the same in all three. In the check, a pointed arch of the h (a corner knot drawn up 200 units) has a corner width of 70.3 at the defaults and a bevel gap of 47.6.

| Where | Stored as |
|---|---|
| A knot | `knots[k].join`: `round` or `bevel`. Miter is no key at all: choosing Miter deletes it |

The Join row shows only when a picked knot is such a corner. The row is a three-icon group, like the Editor's stroke Join.

## What is shared with the nib

A knot's `nib`, `end` and `join` are all keys of the same knot object, and all three are one undo step per change. See [[04-the-nib|the nib]] for the nib.

## Known limits

- A letter drawn as an outline (after Expand stroke or the Node tool) has no knots, so none of this applies to it until Reset to spline or Reset to generated. See [[06-expanding-and-outlines|expanding and outlines]].
- A stroke letter edited on its points keeps the stroke widths it had then: the font's weight and contrast no longer move it, in Design or in Animate. Reset to generated gives it back.
- Delete or Backspace removes the picked knots, one undo step. A line of two knots keeps both unless both are picked, which removes the line.

## Build notes

Which end a knot draws is `endOf` in `src/typelab/engine/stroke.js`. The pure edits are in `src/typelab/edit.js`: `setKnotType`, `setKnotNibs`, `setKnotProp`.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/edit.js` | `setKnotType`, `insertKnot`, `moveKnot`, `setKnotProp` |
| `src/typelab/engine/stroke.js` | `endOf`, `joinOf`, `capNodes`, `sideKnots`, `roundJoins`: ends and joins in the outline |
| `src/typelab/RailSections.jsx` | The Ends row, the End and Join rows (`ENDS`, `JOINS`, `Pick`) |
| `src/typelab/TypeScreen.jsx` | `isEnd`, `isCorner`, `knotPick.setEnd`, `knotPick.setJoin` |
| `src/typelab/canvas/Canvas.jsx` | The knot marks, their double-click, the click that adds a knot |
