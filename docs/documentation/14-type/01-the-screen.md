---
title: The Type screen
type: reference
status: active
updated: 2026-12-02
description: "The Type screen part by part: the two rails, the canvas at two depths, the right rail's sections by depth and tab, the zoom menu, the Construction slider and holding Space."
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
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/views/GlyphWorld.jsx
  - src/typelab/views/Editor.jsx
  - src/typelab/views/CodeEditor.jsx
covers:
  - the screen's parts
  - the string and the letter depths
  - the right rail's sections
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
| Left rail, Glyphs | The 13 letters the engine draws, plus every character that has a drawn outline, as tiles: each letter drawn as it stands, the letter in work lit. A press goes into it. The plus button asks for a character ("Add a glyph") and adds it as an empty outline | |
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

Zoom to fit (`⇧1`) inside a letter shows it alone, filling the canvas. The Knot tool works on the word: picked inside a letter, it goes back out with the letter picked, because the knots belong to the skeleton, not to the outline.

## The right rail, in order

Which sections show depends on the depth and the tab. Sections that do not apply are absent, not greyed.

| Section | Shows when | Holds |
|---|---|---|
| "`<letter>` is drawn" | The letter in work has a drawn override | Reset to spline (only when it has a spline to go back to), Reset to generated |
| Knot, or "N knots" | The Knot tool has knots picked, in Design | Nib width, height, angle, named nib, End, Join, Reset nib. See [[05-knots-ends-and-corners|knots, ends and corners]] |
| "`<letter>` U+XXXX" | Inside a letter, in Design | Advance (a number field), Contours, Points, Distance (between two picked nodes), the Tune row, Expand stroke |
| History | Inside a letter, in Design | Undo, Redo, Generated |
| Tracks and Clip | Animate | See [[07-animate-and-code|Animate and Code]] |
| Metrics, Shape, Spacing | Always | The 13 parameters and the nib rows. See [[03-parameters|parameters]] |
| Randomise, Reset, Lock | Design | |
| Nibs | Design | The project's named nibs, with a plus button and a remove button on each. See [[04-the-nib|the nib]] |
| Project | Always | Name, Default string, Card shows (up to 12 characters, the letter drawn on a file's card) and the Construction slider |

## The zoom menu

The zoom button in the right rail's second row shows the canvas's zoom. Its menu has 14 rows:

| Rows | Keys |
|---|---|
| Zoom in, Zoom out | `⌘+` and `⌘−` (shown in the menu) |
| Zoom to fit | `⇧1` (shown in the menu) |
| Zoom to 50%, Zoom to 100%, Zoom to 200% | |
| Seven canvas layers: Grid, Metrics, Fill, Outline, Skeleton, Cross-sections, Handles | Grid `G`, Metrics `M` |
| Code | `3` |

A tick shows which layers are on. Metrics and Fill start on; the other five start off. The layers are the viewer's: they are kept in this browser under the key `kol-typelab-layers` and are not part of the project.

## The Construction slider and holding Space

Every guide and control the canvas draws is one of the six construction marks (see [[../16-construction/INDEX|construction]]). Two things change how many of them you see.

| What | How |
|---|---|
| Construction slider | Project section, 0 to 100 percent, step 1, default 100. It sets the opacity of every mark except the letters' fill |
| Hold Space | In Design, the canvas shows the letters alone, filled, until the key is let go, or the window loses focus. The ruler stays |

Space does nothing while a pointer is down (a drag goes on as it was), while the Tuner mode is open, while a menu is open, or while the Type tool is typing (there it types a space). In Animate, Space plays and pauses instead.

![[type-letter-space-held.png]]
*Space held inside the letter h with the Knot tool: the skeleton, knots and frame lines are hidden and the letter is filled.*

## Build notes

The slider's value is stored with the canvas layers in `kol-typelab-layers`, not in the project file. `RailSections.jsx` writes `layers.construction`; `TypeScreen.jsx` sets `--kol-type-construction` on the stage and keeps Space in its `held` state. `src/editor/pages/Type.jsx` only mounts `src/typelab/TypeScreen.jsx`, lazily, so the engine is not in the first load. Rails are sized by `src/editor/app/RailResize.jsx`. The zoom menu's rows are counted from `TypeScreen.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Type.jsx` | The route's box; lazy-loads the screen |
| `src/typelab/TypeScreen.jsx` | The screen: state, keys, menus, the dock, autosave, undo, Expand, Tune, Space |
| `src/typelab/RailSections.jsx` | The right rail's sections |
| `src/typelab/canvas/Canvas.jsx` | The string's canvas: letters, the picked letter's lines and card, caret, skeleton, knots, nibs and their handles |
| `src/typelab/canvas/Cards.jsx` | The letter's, the selection's and the point's cards |
| `src/typelab/views/Editor.jsx` | Inside a letter: the points canvas (nodes, handles, pen, shapes, the selection box, the node menu), opened in the word's place |
| `src/typelab/views/GlyphWorld.jsx`, `src/typelab/views/Frame.jsx` | The old 16:9 letter frame; no longer on the screen since plan 83 |
| `src/typelab/views/CodeEditor.jsx` | The Code rail |
| `src/typelab/canvas/ink.js`, `src/typelab/canvas/names.js` | The marks' sizes and the frame lines' name type |
