---
title: The Type screen
type: reference
status: active
updated: 2026-11-29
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

Type is one canvas with a left rail, a right rail and a dock, on the frame every screen shares. A project opens at `#/type/<id>`; `#/type` opens a new one. `src/editor/pages/Type.jsx` only mounts `src/typelab/TypeScreen.jsx`, lazily, so the engine is not in the first load.

![[type-string-hello-dock.png]]
*A new project at the string depth: Letters and Glyphs on the left, the string on the canvas, the dock at its foot, Metrics, Shape and Spacing on the right.*

## The parts

| Part | What it holds | Opens or closes with |
|---|---|---|
| Left rail, header | The project's name as a split button with the project menu, the saved line ("Not saved yet", "Saved 2m ago", "Not saved"), the rail's hide button | `[` |
| Left rail, Letters | One row per different character in the string (spaces left out). A press goes into that letter. The letter in work is named at the head of the section | |
| Left rail, Glyphs | The 13 letters the engine draws, plus every character that has a drawn outline. The plus button asks for a character ("Add a glyph") and adds it as an empty outline | |
| Canvas | The string, or one letter inside its frame | |
| Dock | The tools, at the canvas's foot, in Design only | |
| Right rail, top | Account, Preview (the string as SVG in a new tab) and Export (downloads the SVG) | `]` |
| Right rail, second row | The Design and Animate tabs and the zoom menu | |
| Code rail | The recipe of the letter in work, at the canvas's right edge | `3` |
| Timeline | Under the canvas, in Animate only | the Animate tab |

A drag on a rail's edge sizes it, a double press puts it back, and the size is kept across reloads (`src/editor/app/RailResize.jsx`). The canvas gives way before it goes under 200 pixels wide.

## Two depths

The canvas is the same at both depths. What changes is what it draws.

| | The string | Inside a letter |
|---|---|---|
| What you see | The typed word, laid out in lines, with a caret while the Type tool is on | One letter in a 16:9 frame with its metric lines, side-bearings and advance |
| Go in | Double-click a letter with Select; or press Enter with a letter picked; or press a row in Letters or Glyphs; or pick a point tool (Node, Pen, Add point, Rectangle, Ellipse), which goes into the letter in work first | |
| Go out | | Escape; or a click on the ground round the frame; or the Type tool. With a point tool on, the first Escape returns to Select and the second goes out |
| With a point tool inside | | The points canvas: the letter's outline as nodes and handles |
| Ruler | The Editor's ruler is not drawn | Both bars, in font units, zero on the origin and the baseline, one em (1000 units) wide |

The Knot tool stays on the plain letter at both depths, because the knots belong to the skeleton, not to the outline. The Node tool and the point tools need an outline, so inside a letter they switch the canvas to the points canvas.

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

The zoom button in the right rail's second row shows the canvas's zoom. Its menu has 14 rows, counted from `TypeScreen.jsx`:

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

| What | How | Where in the code |
|---|---|---|
| Construction slider | Project section, 0 to 100 percent, step 1, default 100. It sets the opacity of every mark except the letters' fill (`data-mark="form"`) | `RailSections.jsx` writes `layers.construction`; `TypeScreen.jsx` sets `--kol-type-construction` on the stage |
| Hold Space | In Design, the canvas shows the letters alone, filled, until the key is let go. The ruler stays. | `TypeScreen.jsx`: the `held` state, set on `keydown` and cleared on `keyup` or when the window loses focus |

Space does nothing while a pointer is down (a drag goes on as it was), while the Tuner mode is open, while a menu is open, or while the Type tool is typing (there it types a space). In Animate, Space plays and pauses instead.

![[type-letter-space-held.png]]
*Space held inside the letter h with the Knot tool: the skeleton, knots and frame lines are hidden and the letter is filled.*

The slider's value is stored with the canvas layers in `kol-typelab-layers`, not in the project file.

## Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Type.jsx` | The route's box; lazy-loads the screen |
| `src/typelab/TypeScreen.jsx` | The screen: state, keys, menus, the dock, autosave, undo, Expand, Tune, Space |
| `src/typelab/RailSections.jsx` | The right rail's sections |
| `src/typelab/canvas/Canvas.jsx` | The string's canvas: letters, caret, skeleton, knots, nibs and their handles |
| `src/typelab/views/GlyphWorld.jsx` | The letter depth: the frame on its ground |
| `src/typelab/views/Frame.jsx` | One letter's 16:9 frame |
| `src/typelab/views/Editor.jsx` | The points canvas (nodes, handles, pen, shapes) |
| `src/typelab/views/CodeEditor.jsx` | The Code rail |
| `src/typelab/canvas/ink.js`, `src/typelab/canvas/names.js` | The marks' sizes and the frame lines' name type |
