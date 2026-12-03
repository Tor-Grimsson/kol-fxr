---
title: The Type screen
type: reference
status: active
updated: 2026-12-03
description: "The Type screen part by part: the two rails, the canvas at two depths, the right rail's sections by depth and tab, the letter's layers, Transform, the Font window, the zoom menu with Construction, and holding Space."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - the-screen
  - type-screen
verified: 2026-11-29
sources:
  - src/editor/pages/Type.jsx
  - src/typelab/TypeScreen.jsx
  - src/typelab/RailSections.jsx
  - src/typelab/FontWindow.jsx
  - src/typelab/letterState.js
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/views/GlyphWorld.jsx
  - src/typelab/views/Editor.jsx
  - src/typelab/views/CodeEditor.jsx
covers:
  - the screen's parts
  - the string and the letter depths
  - the right rail's sections
  - the letter's layers
  - Transform
  - the Font window
  - the zoom menu's rows
  - Construction and Space
related:
  - "[[INDEX|Type]]"
  - "[[../01-frame/INDEX|the frame]]"
  - "[[../16-construction/INDEX|construction]]"
---

# The Type screen

Type is one canvas with a left rail, a right rail and a dock, on the frame every screen shares. A project opens at `#/type/<id>`; `#/type` opens a new one.

![[type-string-hello-dock.png]]
*A new project at the string depth: Letters and Glyphs on the left, the string on the canvas, the dock at its foot, Metrics, Shape and Spacing on the right.*

## The parts

| Part | What it holds | Opens or closes with |
|---|---|---|
| Left rail, header | The project's name as a split button with the project menu, the saved line ("Not saved yet", "Saved 2m ago", "Not saved"), the rail's hide button | `[` |
| Left rail, Letters | One row per different character in the string (spaces left out). A press goes into that letter. The letter in work is named at the head of the section | |
| Left rail, Glyphs | Every letter the engine draws, plus every character that has a drawn outline, as tiles: each letter drawn as it stands, the letter in work lit, with a small mark beside its name (a pen nib: a live stroke; a curve: a drawn outline). A press goes into it. The plus button asks for a character ("Add a glyph") and adds it as an empty outline | |
| Canvas | The string; a letter is picked and edited in its place there | |
| Dock | The tools, at the canvas's foot, in Design only | |
| Right rail, top | Account, Preview (the string as SVG in a new tab) and Export (downloads the SVG) | `]` |
| Right rail, second row | The Design and Animate tabs and the zoom menu | |
| Code rail | The recipe of the letter in work, at the canvas's right edge | `3` |
| Timeline | Under the canvas, in Animate only | the Animate tab |

A drag on a rail's edge sizes it, a double press puts it back, and the size is kept across reloads. The canvas gives way before it goes under 200 pixels wide.

## Two depths

A letter is picked and edited where it stands in its word, as in Glyphs. The word never leaves the canvas.

| | Picked in the word | Inside the letter |
|---|---|---|
| How | A press on a letter with Select | A second press on the picked letter (its paths come selected), a double-click (nothing selected), Enter, a press on its tile or Letters row, or a point tool |
| What you see | The word as it was; the picked letter gets its box, its metric lines with their names, its advance and side-bearings, and a card under it: the letter, its code point, LSB, RSB and W | The same place and zoom; the other letters stay drawn round it; the picked letter's nodes and handles, its lines, and the card. A selection adds a second card beside it |
| Back | Escape, or a press on the ground, lets the letter go | Escape: first the selection, then a point tool back to Select, then out to the word with the letter still picked. The Type tool also goes out |
| Ruler | Not drawn | Both bars, in font units, zero on the origin and the baseline, one em (1000 units) wide |

A character the engine has no centre line for (a capital, a figure, a sign) is drawn as an empty box in the word. A press on the box goes straight into it with the Pen tool on, to be drawn; what you draw is kept as that letter's outline.

Zoom to fit (`⇧1`) inside a letter shows it alone, filling the canvas. The Knot tool works on the word: picked inside a letter, it goes back out with the letter picked, because the knots belong to the skeleton, not to the outline.

## The right rail, in order

The rail holds only what acts on what is picked, as Glyphs keeps its Transformations beside the canvas. What describes the whole font is in the Font window. Sections that do not apply are absent, not greyed.

| Section | Shows when | Holds |
|---|---|---|
| "`<letter>` is drawn" | The letter in work has a drawn override | Reset to spline (only when it has a spline to go back to), Reset to generated |
| Layers of `<letter>` | A letter is picked or in work, in Design | The letter's versions. See below |
| Knot, or "N knots" | The Knot tool has knots picked, in Design | Nib width, height, angle, named nib, End, Join, Reset nib. See [[05-knots-ends-and-corners|knots, ends and corners]] |
| "`<letter>` U+XXXX" | A letter is picked or in work, in Design | L, R and W (its left and right side-bearings and its width); its own Weight, Contrast and Width. Inside the letter also Contours, Points, Distance (between two picked nodes), the Tune row and Expand stroke |
| Transform, or Transform points | A letter is picked or in work, in Design | Scale %, Rotate °, Slant °, Flip H, Flip V; with two or more points picked, six Align buttons. See below |
| History | Inside a letter, in Design | Undo, Redo, Generated |
| Font settings | Design | Opens the Font window |
| Tracks, Clip, then Metrics, Shape and Spacing | Animate | See [[07-animate-and-code|Animate and Code]] |

### The letter's own numbers

L and R are the letter's own side-bearings; typed, they replace the font's side-bearing for that letter alone. W types a width and moves R to match. Weight, Contrast and Width show the font's value greyed; a number typed there is that letter's own, and the reset button beside it gives the font's back. A letter's own numbers are kept in the project as `own`, by character.

### Layers

Each letter keeps versions of itself, as Glyphs keeps layers. A letter starts with one, "Version 1".

| Action | How |
|---|---|
| Try another version | The copy button at the section's head duplicates the active layer and makes the copy active |
| Switch | A press on a layer makes it active: the word draws it and the export writes it |
| Compare | The eye on an inactive layer draws it faint behind the active one, in the word and inside the letter |
| Rename | Double-click the layer's name |
| Remove | The bin on hover; a confirm asks first. The last layer cannot be removed |

A layer holds everything the letter carries of its own: its centre-line edits, its knots' nibs, its drawn outline and its own numbers. Each row carries the same live or drawn mark as the glyph tiles.

### Transform

A number typed and Enter applies once, about the centre of what is picked. With nodes selected inside a letter it moves those nodes; otherwise it moves the whole letter: a drawn letter's outline, a live letter's centre line (the letter stays live). Each apply is one undo step.

## The Font window

Font settings at the foot of the rail opens a window with four tabs, as Glyphs keeps its Font Info apart from the canvas.

| Tab | Holds |
|---|---|
| Metrics | Ascender, cap height, x-height, descender, overshoot |
| Shape | Weight, contrast, width, roundness, arch, aperture, slant, the Nib switch and its three numbers, Ends; each row with its lock; Randomise, Reset and Lock `<letter>` |
| Spacing | The font's side-bearing and the named nibs |
| Project | Name, Default string, Card shows (up to 12 characters, the letter drawn on a file's card) |

The locks are drawn only on the Shape tab. See [[03-parameters|parameters]].

## The zoom menu

The zoom button in the right rail's second row shows the canvas's zoom. Its menu has 18 rows:

| Rows | Keys |
|---|---|
| Zoom in, Zoom out | `⌘+` and `⌘−` (shown in the menu) |
| Zoom to fit | `⇧1` (shown in the menu) |
| Zoom to 50%, Zoom to 100%, Zoom to 200% | |
| Seven canvas layers: Grid, Metrics, Fill, Outline, Skeleton, Cross-sections, Handles | Grid `G`, Metrics `M` |
| Code | `3` |
| Construction 100%, 50%, 25%, off | |

A tick shows which layers are on. Metrics and Fill start on; the other five start off. The layers are the viewer's: they are kept in this browser under the key `kol-typelab-layers` and are not part of the project.

## Construction and holding Space

Every guide and control the canvas draws is one of the six construction marks (see [[../16-construction/INDEX|construction]]). Two things change how many of them you see.

| What | How |
|---|---|
| Construction rows | In the zoom menu: 100%, 50%, 25% or off, default 100%. They set the opacity of every mark except the letters' fill |
| Hold Space | In Design, the canvas shows the letters alone, filled, until the key is let go, or the window loses focus. The ruler stays |

Space does nothing while a pointer is down (a drag goes on as it was), while the Tuner mode is open, while a menu is open, or while the Type tool is typing (there it types a space). In Animate, Space plays and pauses instead.

![[type-letter-space-held.png]]
*Space held inside the letter h with the Knot tool: the skeleton, knots and frame lines are hidden and the letter is filled.*

## Build notes

The Construction value is stored with the canvas layers in `kol-typelab-layers`, not in the project file. The zoom menu's rows in `TypeScreen.jsx` write `layers.construction`; the rail's slider before plan 87 is kept in `_local/retired/002-type-rail-before-plan87/`. `TypeScreen.jsx` sets `--kol-type-construction` on the stage and keeps Space in its `held` state. `src/editor/pages/Type.jsx` only mounts `src/typelab/TypeScreen.jsx`, lazily, so the engine is not in the first load. Rails are sized by `src/editor/app/RailResize.jsx`. The zoom menu's rows are counted from `TypeScreen.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Type.jsx` | The route's box; lazy-loads the screen |
| `src/typelab/TypeScreen.jsx` | The screen: state, keys, menus, the dock, autosave, undo, Expand, Tune, Space |
| `src/typelab/RailSections.jsx` | The right rail's sections, and the rows the Font window shares |
| `src/typelab/FontWindow.jsx` | The Font window |
| `src/typelab/letterState.js` | Layers (duplicate, switch, ghost, rename, remove) and the Transform and Align maths |
| `src/typelab/canvas/Canvas.jsx` | The string's canvas: letters, the picked letter's lines and card, caret, skeleton, knots, nibs and their handles |
| `src/typelab/canvas/Cards.jsx` | The letter's, the selection's and the point's cards |
| `src/typelab/views/Editor.jsx` | Inside a letter: the points canvas (nodes, handles, pen, shapes, the selection box, the node menu), opened in the word's place |
| `src/typelab/views/GlyphWorld.jsx`, `src/typelab/views/Frame.jsx` | The old 16:9 letter frame; no longer on the screen since plan 83 |
| `src/typelab/views/CodeEditor.jsx` | The Code rail |
| `src/typelab/canvas/ink.js`, `src/typelab/canvas/names.js` | The marks' sizes and the frame lines' name type |
