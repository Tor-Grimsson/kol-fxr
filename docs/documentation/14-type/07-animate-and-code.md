---
title: Animate and Code
type: reference
status: active
updated: 2026-12-17
description: "Animate: parameters over time as tracks and keys, the clip, the timeline and transport. Code: the recipe rail."
tags:
  - project/kol-fxr
  - domain/typography
  - domain/animation
aliases:
  - animate-and-code
  - type-animate
verified: 2026-11-29
sources:
  - src/typelab/motion.js
  - src/typelab/recipe.js
  - src/typelab/TypeScreen.jsx
  - src/typelab/RailSections.jsx
  - src/typelab/views/CodeEditor.jsx
covers:
  - tracks, keys, the clip
  - the timeline and transport
  - Space in Animate
  - the recipe rail
related:
  - "[[INDEX|Type]]"
  - "[[../08-motion/INDEX|motion]]"
  - "[[../08-motion/02-transport-and-timeline|Transport and timeline]]"
---

# Animate and Code

Two things sit beside the parameters. Animate moves them over time. Code shows the letter in work as text.

## Animate

The Animate tab (the right rail's second row, next to Design) opens the timeline under the canvas and turns the right rail to Tracks and Clip. The canvas then draws the string with the parameters as they are at the playhead. The dock goes away: the tools are Design tools, and picking one takes the screen back to Design.

### Tracks and keys

A track is one parameter. A key holds that parameter's value at one moment.

| Part | Where | What it does |
|---|---|---|
| Tracks section | Right rail | One row for each of the 16 parameters (the 13 and the nib's 3), with its value at the playhead |
| Diamond button ("Key `<parameter>` at the playhead") | On each row | Writes a key at the playhead with the current value; the first key makes the track. It lights while the parameter has a track |
| Trash button ("Remove the `<parameter>` track") | On a row with a track | Deletes the track and its keys |
| A parameter's slider | Under Tracks and Clip | On a parameter with a track, moving it writes a key at the playhead. On one without, it sets the value as in Design |

A key within 0.005 of the playhead's position is replaced, not doubled. Writing a key again keeps its easing. Between keys the value follows the segment's easing, Linear until one is picked; before the first key and after the last, it holds that key's value.

### Easing

The Easing section shows once a track has two keys, one row for each such track. The menu sets how the value leaves the key behind the playhead, until the next key: move the playhead to another segment to set that one.

| Easing | A quarter of the way, from 40 to 200 |
|---|---|
| Linear | 80 |
| Ease | 65 |
| Ease in | 50 |
| Ease out | 110 |
| Ease in-out | 60 |
| Hold | 40, until the next key |

### The clip

| Control | Range | Default |
|---|---|---|
| Seconds | 1 to 60 | 4 |
| Loop | on or off | on |

### The timeline and the transport

| Part | What it does |
|---|---|
| Timeline dock (the Editor's) | One lane for each track with a diamond for each key, in seconds. Press or drag on the ruler to seek (or type seconds and milliseconds), drag a key to move it, Alt and press a key to delete it. The dock's panel button closes it (back to Design) |
| Transport (the Editor's), at the dock's top left | Play, To the start, Stop (stops and goes to 0), Loop, and the loop length. The time reads minutes, seconds and frames at 30 to the second |
| `Space` | Plays and pauses, in Animate only, except while a text field or a text area has focus |

While playing, the string's width is held to the widest it reaches in 17 samples across the clip, so the canvas does not jump. Without Loop, playback stops at the end.

Preview in the right rail's top opens the string as SVG at the playhead's parameters. In Animate, with a key set, Export opens the clip's window instead of the SVG; Export animation… in the project menu and the search's Commands opens it too ([[08-files-glyphs-and-export|export]]).

### Where it is stored

In the project, `motion`: `{ duration, loop, tracks }`, each track `{ id, label, keys }`, each key `{ t, v, easing }`. `id` is the parameter's key, `t` is the position from 0 to 1 of the duration, rounded to a thousandth. A new key has `easing: 'linear'`; the Easing section writes one of `linear`, `ease`, `in`, `out`, `in-out` and `hold`.

A letter drawn as an outline does not follow the tracks: its shape is fixed.

## Code

Key `3` or View, Code opens a rail at the canvas's right edge. It shows the letter in work as a recipe: on the string the letter picked, else the last letter in work; inside a letter, that letter. Drag its edge to size it (the size is kept).

```
glyph("h", {
  units: 1000,
  advance: 561,
  sidebearings: [50, 61],
  metrics: { ascender: 800, capHeight: 700, xHeight: 500, descender: -200, overshoot: 10 },
  skeleton: [ spiro([ [x, y, "corner"], ... ]) ],
  pen: { weight: 90, contrast: 0.3 },
  width: 1.00,
  slant: 0
});
```

| Part | What it does |
|---|---|
| Header | `<letter>.recipe` and "Live" or "Edited" |
| Body | The recipe, numbered, with numbers, strings and keys coloured. It follows the parameters live |
| Footer | "Recipe live, follows the parameters", or after you type in it "Edited, the recipe is not parsed yet" |

With the letter's nib on, the `pen` line is a `nib: { w, h, a }` line. A drawn outline shows "outline: N contours, M nodes" in place of the skeleton. A letter the engine cannot draw shows `// <letter> is not drawn yet`.

The recipe is read-only in effect: what you type is kept as a draft until the letter in work changes, and is never parsed back into the letter. A knot's own nib, end and join are written after its type, as `{ nib: { w, h, a, id }, end, join }`, only when it has them.

## Build notes

The timeline dock is `node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx` and the transport `node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx`, both the Editor's.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/motion.js` | `EASE`, `sample`, `paramsAt`, `setKey`, `dropTrack`, `timecode`, and a self-check run with `node src/typelab/motion.js` |
| `src/typelab/TypeScreen.jsx` | The clock, `keyParam`, the timeline and transport, Space |
| `src/typelab/RailSections.jsx` | The Tracks and Clip sections |
| `src/typelab/recipe.js` | `recipeFor`: the recipe text |
| `src/typelab/views/CodeEditor.jsx` | The Code rail |
