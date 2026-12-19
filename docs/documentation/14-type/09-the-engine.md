---
title: The engine
type: reference
status: active
updated: 2026-12-17
description: "How a letter is built: the 26 letters, the skeleton and the pen, the nib's sweep and its union, spacing and slant, the engine's checks, and the code on the screen's side that is not used."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - the-engine
  - type-engine
verified: 2026-11-29
sources:
  - src/typelab/engine/index.js
  - src/typelab/engine/stroke.js
  - src/typelab/engine/letters.js
  - src/typelab/engine/stroke.check.mjs
  - src/typelab/unite.js
  - src/typelab/layout.js
  - src/typelab/motion.js
related:
  - "[[INDEX|Type]]"
---

# The engine

The engine is what draws every letter from the parameters: move a slider, turn on the nib, drag a knot, and the letter is drawn again from its centre line. You never use it directly. It draws the 26 lowercase letters, a to z; every other character shows as an empty box until you draw it by hand. A letter frozen as an outline is no longer drawn by it, so the parameters stop moving that letter.

## Build notes

The engine turns a character, the parameters and an optional drawn override into a letter: `buildGlyph(ch, params, override)` in `src/typelab/engine/index.js`. It returns the advance, the side-bearings, the contours (closed lists of nodes with handles, in font units, y up), the SVG path data, and, for a letter that is not an outline, the strokes and the pen's cross-sections the canvas draws.

### What it draws

| Thing | Count and rule |
|---|---|
| Letters | 26, all lowercase, a to z (the keys of `LETTERS` in `engine/letters.js`). Each is a centre line fitted over TG Dylgjur's own outline (plan 91 12.1), every one overlapping its ink by 85% or more at the defaults, with Dylgjur's spacing |
| A space | Not drawn. Its advance is half the x-height |
| Any other glyph TG Dylgjur has | Its outline, from `engine/dylgjur.js` (written by `scripts/generate-dylgjur.mjs`): 217 glyphs, 207 with a character |
| Any other character | An empty box, as wide as 0.6 of the x-height plus the font's two side-bearings |
| An override | A letter with an override is drawn even if the engine has no letter for it (an added glyph, a font's letter) |

### From skeleton to outline

| Step | What happens | Where |
|---|---|---|
| 1. Skeleton | The letter's function reads the parameters and returns its strokes: knots with a type, open or closed. A spline override replaces them | `engine/letters.js`, `skeletonFor` |
| 2. Centre line | Spiro solves a smooth curve through the knots, one cubic per segment. If spiro diverges on a sharp bend a drawn skeleton makes, a Catmull-Rom curve through the same points takes over, so a letter never breaks | `stroke.js`, `spiroCubics` |
| 3. Width | With no nib the pen gives each knot a width from the stroke's direction: the thin width on a horizontal, the full weight on a vertical. A knot's own width wins | `engine/index.js`, `pen` |
| 4. Edges | The knots are offset left and right along the line's normal; with a nib, the offset is the nib ellipse's support point on that normal. Spiro solves each side | `stroke.js`, `edgePoint`, `nibOffset` |
| 5. Ends and joins | The two edges meet at an open stroke's ends by Flat, Round or Square, and a corner's outer side takes Miter, Round or Bevel | `stroke.js`, `capNodes`, `roundJoins` |
| 6. Nib sweep | If any nib is in use (the letter's or a knot's), the letter takes the sweep instead of steps 4 and 5: the nib at every sample along the line, the pieces between, united and fitted to curves | `stroke.js` `sweepPieces`; `unite.js` `sweepStrokes` |
| 7. Slant | x is skewed by y, by the tangent of the slant angle. Not applied to an outline override | `engine/index.js` |
| 8. Spacing | The ink is moved so it starts at the side-bearing. The advance is that, plus the ink's width, plus the side-bearing | `engine/index.js` |

An outline override skips all of it: its contours and advance are used as they are, with no shift.

Letters drawn with the pen never reach the sweep or the union, so their path data does not change when the nib code changes. The check holds this (below).

### The union

The sweep is a lot of overlapping polygons. `src/typelab/unite.js` joins them with the Editor's own boolean geometry (the paper library, `compose/boolean-ops.js`), every area wound the nonzero way, then fits each ring back to curves between its corners (a turn over 25 degrees, or a point where rings touch), so a corner stays a corner. It is set into the engine when the screen loads (`setUnite`, `setSweep`); the engine itself stays free of paper. Home's first load does not carry paper for it.

### The checks

`node src/typelab/engine/stroke.check.mjs` is run by `pnpm checks`. Today it prints:

| Check | Result |
|---|---|
| Round nib 40 by 40 against a pen 40 wide, in all 26 letters | Same outline to a unit |
| Nib thickness on straight lines | 23.72 (30 by 15 at 45 degrees, upright), 70.71 and 0 (a flat nib 100 wide) |
| The 5 samples and the 26 letters at the defaults | Path data unchanged (hashed; re-pinned with plan 87, when the defaults and h, e and l changed) |
| n i m u b p d q c at the defaults before plan 87 | Path data unchanged (hashed) |
| All 26 letters at the defaults (`typelab.check.mjs`) | Ink in every one; the 13 added in plan 87 each move with weight, width, x-height, contrast and slant |
| A flat nib 100 wide at 45 degrees on o and e | Edges cross 4 and 2 times before the union, 0 after (at the defaults before plan 87) |
| A flat nib 200 wide at 45 degrees | 0 self-crossings in all 26 letters |
| A quarter circle of radius 300 swept by that nib | Farthest outline point 0.30 from the true sweep, over 56 points |
| A round nib 40 | Every outline point within 0.39 of half the width from the line, at the defaults before plan 87 with every corner given a Round join (the bevels of v, w and z cut inside on purpose); 7.40 from the older edge sweep |
| Joins on the h's pointed arch with a nib 80 by 40 at 30 degrees | Miter, Round and Bevel tops 41.3, 26.5 and 22.7 above the knot, within 1 of the edge method's (on the n's arch with its stem to the ascender, the h before plan 87) |

`node src/typelab/motion.js` is a smaller self-check of the animation's interpolation; it prints "motion ok".

### Not on the screen

The code that read a design from its key letters and estimated marks for it (`accents.js`, `analyse.js`, `figures.js`, `marks.js`, `views/MarkSheet.jsx`) was called by nothing on the screen and left the tree with plan 77 W1; it waits in `_local/retired/080-w1-dead-code/src/typelab/`.

### Known limits

- Only the 26 lowercase letters answer the parameters. Every other glyph is Dylgjur's outline and stays as drawn.
- The recipe is not parsed back. See [[07-animate-and-code|Animate and Code]].
- A flat nib 300 wide can still cross itself at the pinch of o and c (`unite.js`, header).
- A stroke letter edited on its points keeps the widths of the moment it was edited (`knots[k].w`). See [[05-knots-ends-and-corners|knots]].

### History

- 2026-11-28: the foundry's type lab (`kol-foundry`, `tools/kol-typelab`) was copied into `src/typelab/` and laid out again on the Editor's frame. kol-foundry is never written to from here.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/engine/index.js` | `buildGlyph`, `canDraw`, `pen`, `letterNib`, `boxAdvance`, `spaceAdvance`, `setUnite`, `setSweep` |
| `src/typelab/engine/letters.js` | The 26 letters' skeletons and `measures` |
| `src/typelab/engine/stroke.js` | Spiro, edges, nib offsets, ends, joins, sweep pieces, `contourToD` |
| `src/typelab/engine/stroke.check.mjs` | The engine's checks |
| `src/typelab/unite.js` | `uniteContours`, `sweepStrokes` |
| `src/typelab/views/Proof.jsx` | The Proof: each character built once, the text set from them at four sizes; `breakLines` |
| `src/typelab/layout.js` | `layoutText`: the string into lines of letters, `lineHeight`, `caretAt` |
| `src/typelab/glyph.js` | The glyph model (nodes with handles) and Glyphs' node conversions |
