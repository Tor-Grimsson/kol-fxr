---
title: Tools and keys
type: reference
status: active
updated: 2026-12-02
description: "Type's 8 tools in the dock with their keys and folds, every other key the screen answers, and the menus and search rows."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - tools-and-keys
  - type-tools
verified: 2026-11-29
sources:
  - src/typelab/TypeScreen.jsx
  - src/typelab/views/Editor.jsx
  - src/typelab/canvas/Canvas.jsx
covers:
  - the 8 tools and their keys
  - the dock's folds
  - the screen's other keys
  - the menus under the wave mark
related:
  - "[[INDEX|Type]]"
  - "[[../01-frame/INDEX|the frame]]"
---

# Tools and keys

Type has 8 tools. The dock shows 4 slots; two of them are folds that hold the rest. Pick a tool by its key or in the dock. A tool picked while the Animate tab is open takes the screen back to Design, because the dock is a Design thing.

## The tools

| Tool | Key | Dock slot | What it does |
|---|---|---|---|
| Select | `V` | 1 | Picks a letter in the word; a second press goes into it with its paths selected. Inside a letter it selects nodes and paths |
| Type | `T` | 2 | Types the string. Goes back out of a letter first |
| Knot | `K` | 3, a fold | Edits the letter's skeleton: knots, nibs, ends and corners. Makes a spline override of the letter if it has none |
| Node | `N` | 3, in the fold | Edits the letter's outline. Asks first, then freezes the letter as an outline |
| Pen | `P` | 3, in the fold | Draws a new path on the points canvas, closed or open |
| Add point | `A` | 3, in the fold | Adds a node on a segment |
| Rectangle | `R` | 4, a fold | Drags out a closed rectangle contour |
| Ellipse | `O` | 4, in the fold | Drags out a closed ellipse contour (four smooth nodes) |

The fold's slot takes the icon of the tool in use from it (the Node tool in the picture in [[06-expanding-and-outlines|expanding and outlines]]), and a small caret beside it opens a menu of the others. Node, Pen, Add point, Rectangle and Ellipse are the five point tools. On the word they first go into the letter in work, in its place.

![[type-letter-knot-tool-nibs.png]]
*The Knot tool inside the letter h: the skeleton as a dashed line, a nib ellipse on each of its 6 knots, and four diamond handles on each ellipse.*

## The Knot tool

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
| Two or more nodes picked | A box round them with 8 handles; drag a handle to scale them. The card beside the letter's reads X, Y, W, H and how many points and paths |
| One node picked | The point card: X, Y, and ΔX, ΔY and L to the node before it |
| Alt-click a straight segment | Turns it into a curve, its two handles a third of the way in; the node after it is picked |
| Right-click a node | Its menu: Make Node First, Reverse Contour, Make Smooth or Make Corner, Open Contour Here or Close Contour, Delete Node. Each is one undo step |
| Drag | Moves the picked nodes or one handle |
| Arrow keys | Nudge by 1 unit; with Shift by 10 |
| Delete or Backspace | Removes the picked nodes |
| Double-click a node | Switches corner and smooth |
| Pen | Click for a corner, drag for a curve, click the first point to close, click a segment to insert. Enter, Escape or picking another tool ends a path of 2 or more points open: it stays drawn as a line and can be selected |
| Add point | A click on a segment inserts a node |
| Drag a side-bearing line | Changes the left side-bearing and the advance |
| `⌘A` | Picks every node |

## Other keys

| Key | Does | Condition |
|---|---|---|
| `[` and `]` | Hide or show the left rail and the right rail | |
| `3` | Opens and closes the Code rail | |
| `G` and `M` | Grid and Metrics layers | |
| `S` | Opens the shortcuts sheet, with a "Type" heading of 14 rows: the 8 tools, Code, the two rails, Grid, Metrics, and "Play and pause (Animate)" | |
| `Space` | Held: letters alone. In Animate: play and pause | See [[01-the-screen|the screen]] |
| `Enter` | Goes into the letter in work | On the string, Select tool |
| `Escape` | Steps out, one level at a time | See [[01-the-screen|the screen]] |
| `⌘S` | Saves the project now | |
| `⌘Z` and `⇧⌘Z` | Undo and redo the letter in work | Not in a text field. The points canvas answers these itself while it is on |
| `⌘K` | The app's search, with the screen's menus and 5 commands added | |

With the Type tool on at the string depth, keys are text: characters are typed at the caret, Enter breaks the line, Backspace deletes, the left and right arrows move the caret and Escape picks Select. A character the engine cannot draw is set as an empty box (see [[09-the-engine|the engine]]).

## The menus under the wave mark

| Menu | Rows |
|---|---|
| File | New project…, Rename…, Duplicate, Export SVG, Export Glyphs file, Version history… (on once the project is a file: Restore puts a version back, which autosave writes), Back to library. The project menu next to the name holds the same rows |
| Edit | Undo, Redo |
| View | Code, Animate, Left rail, Right rail, the seven canvas layers |
| Tools | The 8 tools, Tune, Expand stroke, Expand all |

The search's "Commands" group has 5 rows: Canvas: the string, Canvas: one letter, Randomise parameters, Reset parameters, Export SVG.

## Build notes

The tools' count and keys equal the `T` table in `src/typelab/TypeScreen.jsx`. Inside a letter the points canvas is `src/typelab/views/Editor.jsx`; the node menu's edits are in `src/typelab/glyph.js`.

### Code map

| File | What it holds |
|---|---|
| `src/typelab/TypeScreen.jsx` | The tool table `T`, the dock `DOCK`, `pickTool`, the key handler, the menus, the search commands, the shortcuts sheet |
| `src/typelab/canvas/Canvas.jsx` | The Knot tool's gestures on the string and in the letter frame |
| `src/typelab/views/Editor.jsx` | The points canvas and its keys |
| `src/typelab/edit.js` | The pure edits the gestures call: `moveKnot`, `setKnotType`, `insertKnot`, `moveNode`, `setSmooth` |
