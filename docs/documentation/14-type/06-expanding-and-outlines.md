---
title: Expanding and outlines
type: reference
status: active
updated: 2026-12-03
description: "How a letter goes from generated to drawn by hand: Expand stroke, Expand all, the Node tool and its confirm, the points canvas, Reset to generated and to spline, undo, and the Tune row."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - expanding-and-outlines
  - expand-stroke
verified: 2026-11-29
sources:
  - src/typelab/TypeScreen.jsx
  - src/typelab/RailSections.jsx
  - src/typelab/edit.js
  - src/typelab/views/Editor.jsx
  - src/typelab/tuneLetter.js
covers:
  - the three states of a letter
  - Expand stroke and Expand all
  - Draw the outline
  - Reset to generated and to spline
  - undo and redo
related:
  - "[[INDEX|Type]]"
  - "[[../15-tuner/INDEX|the Tuner]]"
---

# Expanding and outlines

A letter is in one of three states. Each is a different thing stored in the project under the letter's character, in `overrides`.

| State | Stored as `overrides[<character>]` | What the parameters do |
|---|---|---|
| Generated | nothing | Redraw it |
| Spline | `{ kind: 'spline', strokes }`: the skeleton as the Knot tool edited it | Still redraw it: the pen or nib is live on your knots |
| Outline | `{ kind: 'outline', contours, advance, prev }`: nodes and handles | Stop. The outline is fixed |

`prev` is what the letter was before it became an outline (a spline override, or nothing). It is what the two Reset buttons go back to.

![[type-letter-outline-nodes.png]]
*The letter h as a drawn outline in the points canvas: one contour of 29 points, with "h is drawn" and its Reset to generated at the head of the right rail.*

## Expand stroke

Expand stroke freezes the letter's stroke as an outline with points you can edit. What is frozen is what the engine draws: with a nib, the nib's united sweep; with the pen, the pen's outline.

| Where | What it does |
|---|---|
| The button in the letter's section (inside a letter, in Design) | Expands the letter in work. No question asked |
| Tools, Expand stroke | The same, on the letter in work. On the string with no letter picked, it takes the first drawable letter |

It is one undo step, with `prev` set to what the letter was. The button is gone, and the menu row dim, once the letter is already an outline. A letter that cannot be drawn and has no override cannot be expanded.

## Expand all

Tools, Expand all expands every different letter of the project's string that is not an outline yet. It asks first, naming how many: "Expand 4 letters?", with the letters listed and "frozen as drawn outlines: the parameters stop moving them. Undo brings them all back." The button reads "Expand 4". Expand all is one undo step for the whole batch, as long as nothing else in those letters' histories has moved since. It is a menu row only: no dock button, no key.

## The Node tool and "Draw the outline"

The Node tool edits a letter's live line and asks nothing. On a stroke letter that is the centre line: its knots are the points, the sweep is drawn under it as ink with no points of its own, and every edit draws the ink again. On an outline letter it is the outline. Expand stroke is the one action that makes a stroke letter an outline, one undo step.

Select and the point tools act on the same live line. Deleting every point of a stroke letter leaves it empty, an empty box. Each finished gesture on the points canvas is one undo step.

## Reset to spline and Reset to generated

Two rows of the Tools menu, for a letter with an override (they were the right rail's "`<letter>` is drawn" section until the audit fixes of 2026-12-03).

| Button | Shows when | Does |
|---|---|---|
| Reset to spline | The letter is an outline that came from a spline | Puts the spline override back (`prev`) |
| Reset to generated | The letter has any override | Deletes the override: the letter is drawn from the parameters again |

Each Reset is one undo step: `⌘Z` brings back what the letter was.

Both leave the letter on the Select tool.

## Undo and redo

| What | Behaviour |
|---|---|
| Whose history | One per letter. Inside a letter, that letter's. On the string, the letter picked there |
| Keys and menus | `⌘Z`, `⇧⌘Z`, the Edit menu's Undo and Redo |
| A step | One finished gesture: a knot drag, a nib drag, a field change, an Expand, a Tune. The two Reset buttons are not steps |
| Kept? | The histories live in the open screen. They are not in the project file and are gone on reload |

The parameters are not part of this history: a slider change is not an undo step.

## Tune

The letter's section has a Tune row. It opens the Tuner on the letter in work, in place of the right rail. Done writes the tuned shape as the letter's outline, with `prev` set, so the Reset buttons above bring the letter back; Cancel or Escape writes nothing. Everything about the Tuner is in [[../15-tuner/INDEX|the Tuner]].

## Known limits

- A drawn letter has no knots, no nib and no ends. The Knot tool on it asks nothing and shows nothing to move; use Reset to spline or Reset to generated first.
- Undo history is not saved with the project.

## Build notes

The Tuner's feed from a letter is `src/typelab/tuneLetter.js`.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/TypeScreen.jsx` | `expandable`, `expandLetters`, `expandStroke`, `expandAll`, `pickTool` (the Node confirm), `resetTo`, `edCommit`, `edUndo`, `edRedo`, `openTune`, `tuneDone` |
| `src/typelab/RailSections.jsx` | The letter's section (Stroke letter or Outline letter) |
| `src/typelab/edit.js` | `splineOverride`, `outlineOverride`, `moveNode`, `setSmooth` |
| `src/typelab/views/Editor.jsx` | The points canvas |
| `src/typelab/tuneLetter.js` | The letter as the Tuner's form, and the result back |
