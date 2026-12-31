---
title: Tools and keys
type: reference
status: active
updated: 2026-12-31
description: "Type's 16 tools in the dock's six groups with their keys, every other key the screen answers, and the menus and search rows."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - tools-and-keys
  - type-tools
verified: 2026-11-29
sources:
  - src/typelab/TypeScreen.jsx
  - src/typelab/tools.js
  - src/typelab/letterTool.jsx
  - src/typelab/views/Editor.jsx
covers:
  - the 16 tools and their keys
  - the dock's six groups
  - the screen's other keys
  - the menus under the wave mark
related:
  - "[[INDEX|Type]]"
  - "[[../01-frame/INDEX|the frame]]"
---

# Tools and keys

Type has 16 tools in six dock groups, grouped as Glyphs groups its toolbar. Each group is one dock button holding the tool last picked from it; the caret beside it opens a menu of the group, each tool with its key at the right. A letter key picks a tool while the Type tool is not typing. A tool picked while the Animate tab is open takes the screen back to Design, because the dock is a Design thing.

## The tools

| Group | Tool | Key | What it does |
|---|---|---|---|
| 1 | Select | `V` | Picks a letter in the word; a second press goes into it with its paths selected. Inside a letter it selects nodes and paths |
| 1 | Lasso | `Q` (Glyphs' `V` is Select's) | Picks the points inside a loop drawn round them; Shift adds |
| 1 | Node | `N` | Edits the letter's live line: a stroke letter's centre line, an outline letter's outline. Asks nothing and freezes nothing |
| 2 | Text | `T` | Types the string, in the same view; a double press on a letter goes into it and picks Select |
| 3 | Draw | `P` | Draws a new path on the points canvas, closed or open |
| 3 | Pencil | `B` | Draws freehand; the trail is fitted to a smooth path left open |
| 3 | Add point | `A` | Adds a node on a segment |
| 3 | Ink | `I` | LTTR/INK's variable stroke (the Ink tool folded in, plan 108): a path picked takes Ink, each knot a nib (30, 15, 45° by default) dragged on the canvas and typed in the Ink bar. Makes the letter one of paths and shapes |
| 4 | Knife | `E` | A drag across cuts the paths it crosses: a closed path into two closed paths (4 points more), an open path at every crossing |
| 4 | Rotate | `R` | A drag turns the selection, else the whole line, round the Transformations origin |
| 4 | Scale | `S` | A drag sizes the selection, else the whole line, round the same origin |
| 5 | Rectangle | `F` (Glyphs' key for its primitives; `R` is Rotate's) | Drags out a closed rectangle contour |
| 5 | Circle | `O` | Drags out a closed ellipse contour (four smooth nodes) |
| 6 | Hand | `H` | A drag pans the canvas |
| 6 | Zoom | `Z` | A press zooms in 1.5 times at the pointer; with Option, out |
| 6 | Measurement | `L` | A drag reads the ink's widths where the line crosses it, in units; the reading stays until another tool is picked |

Every edit a tool makes is one undo step. On the word, a tool that works on points first goes into the letter in work, in its place. Glyphs' Pixel, Annotations, Higher-Order Interpolation and TrueType Instructor do not come: fxr's letters are swept lines, not pixels; it has no store for notes; its parameters are continuous, with no masters between which to interpolate; and it exports SVG, not a font file to hint.

![[type-letter-knot-tool-nibs.png]]
*The Ink tool inside the letter h: the skeleton as a dashed line, a nib ellipse on each of its 6 knots, and four diamond handles on each ellipse.*

## The Ink tool

| Gesture | Result |
|---|---|
| Drag a knot | Moves it. The whole drag is one undo step |
| Double-click a knot | Turns a corner knot smooth and back. A corner is drawn square, a smooth knot round. The two ends of an open stroke keep their open type |
| Click the line between knots | Adds a knot on the nearest segment |
| Shift and a press on a knot | Adds the knot to the picked ones, or takes it out |
| Drag a nib's handle | See [[04-the-nib|the nib]] |

## Select, Node and the point tools

Inside a letter, Select and Node edit the same way.

| Gesture | Result |
|---|---|
| Click, Shift and click, drag a marquee | Picks nodes |
| Click a path | Picks the whole path; with Shift adds it |
| Two or more nodes picked | A box round them with 8 handles; drag a handle to scale them. The second info box reads their X, Y, W, H and how many are selected |
| One node picked | The second info box reads its X and Y |
| Alt-click a straight segment | Turns it into a curve, its two handles a third of the way in, and moves no point; dragging on goes on to bend it |
| Alt-click a curve | If its handles lie on its line, makes it straight again; otherwise bends it as a drag does |
| Drag on a curved segment | Bends it: both handles move so the point under the pointer follows it, the ends stay |
| Right-click a node | Its menu: Make Node First, Reverse Contour, Make Smooth or Make Corner, Open Contour Here or Close Contour, Delete Node. Each is one undo step |
| Drag | Moves the picked nodes or one handle; the other handle follows by the node's mirroring |
| Three buttons under Position in the rail | With nodes picked: No mirroring, Mirror angle, Mirror angle and length. None is lit where the picked nodes differ. A letter saved before opens with smooth as Mirror angle and a corner as No mirroring; a font file keeps smooth or corner only |
| Arrow keys | Nudge by 1 unit; with Shift by 10 |
| Delete or Backspace | Removes the picked nodes. In a stroke letter they are its knots, and a line never goes to one knot |
| Double-click a node | Switches corner and smooth |
| Draw | Click for a corner, drag for a curve, click a segment to insert. The path stays open while you draw, a line from the first point to the last with no segment back. With 2 or more points the pointer turns to a hand over the first point, and a click there closes the path without adding a point. Enter, Escape or picking another tool ends a path of 2 or more points open: it stays drawn as a line and can be selected. The right rail's Contours and Points count the path while it is drawn. An open path fills no ink, and a Glyphs file keeps it open (`closed = 0`) |
| Add point | A click on a segment inserts a node |
| Drag a side-bearing line | Changes the left side-bearing and the advance |
| `⌘A` | Picks every node |

## Other keys

| Key | Does | Condition |
|---|---|---|
| `[` and `]` | Hide or show the left rail and the right rail | |
| `3` | Opens and closes the Code rail | |
| `G` and `M` | Grid and Metrics layers | |
| `?` | Opens the shortcuts sheet (`S` is Scale's in Type), with a "Type" heading: the 16 tools, Code, the two rails, Grid, Metrics, and "Play and pause (Animate)" | |
| `Space` | Held: letters alone. In Animate: play and pause | See [[01-the-screen|the screen]] |
| `Enter` | Goes into the letter in work | On the string, Select tool |
| `Escape` | The Text tool or a point tool back to Select; the view stays | See [[01-the-screen|the screen]] |
| `⌘S` | Saves the project now | |
| `⌘Z` and `⇧⌘Z` | Undo and redo the letter in work | Not in a text field. The points canvas answers these itself while it is on |
| `⌘K` | The app's search, with the screen's menus and 5 commands added | |

With the Text tool on and its caret (a line with a triangle at each end) placed by a press in the string, keys are text (with any other tool a letter key is a tool's shortcut or nothing): characters are typed at the caret, Enter breaks the line, Backspace deletes, the left and right arrows move the caret and Escape picks Select. A character the engine cannot draw is set as an empty box (see [[09-the-engine|the engine]]).

## The menus under the wave mark

| Menu | Rows |
|---|---|
| File | New project…, Rename…, Duplicate, Font settings… (opens the Font window), Export SVG, Export Glyphs file, Version history… (on once the project is a file: Restore puts a version back, which autosave writes), Back to library. The project menu next to the name holds the same rows |
| Edit | Undo, Redo |
| View | Code, Animate, Left rail, Right rail, the seven canvas layers |
| Tools | The 16 tools, Tune, Expand stroke, Expand all |

The search's "Commands" group has 3 rows: Randomise parameters, Reset parameters, Export SVG. The tabs are how views are flipped.

## Build notes

The tools' count, groups and keys equal `T` and `GROUPS` in `src/typelab/tools.js`; `toolForKey` is what the key handler reads. Inside a letter the points canvas is `src/typelab/views/Editor.jsx`; the node menu's edits are in `src/typelab/glyph.js`.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/tools.js` | The tools, their keys and the six groups, as data |
| `src/typelab/TypeDock.jsx` | The dock: a button a group, the last tool picked, the group's menu |
| `src/typelab/letterTool.jsx` | Lasso, Pencil, Knife, Rotate, Scale, Hand, Zoom and Measurement on the letter's canvas |
| `src/typelab/letterTools.js` | Their maths |
| `src/typelab/TypeScreen.jsx` | `pickTool`, the key handler, the menus, the search commands, the shortcuts sheet |
| `src/typelab/views/Editor.jsx` | The points canvas and its keys |
| `src/typelab/edit.js` | The pure edits the gestures call: `moveKnot`, `setKnotType`, `insertKnot`, `moveNode`, `setSmooth`, `nodeModeOf`, `setNodeMode` |
