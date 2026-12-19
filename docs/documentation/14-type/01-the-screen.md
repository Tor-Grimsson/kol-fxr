---
title: The Type screen
type: reference
status: active
updated: 2026-12-17
description: "The Type screen part by part: the tabs, the Font tab, the edit view and its info boxes, the left bar in its two states, the right rail's sections by depth and tab, the letter's layers, Transformations and Stroke, the Font window, the zoom menu with Construction, and holding Space."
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
  - src/typelab/LayersPanel.jsx
  - src/typelab/TransformationsPanel.jsx
  - src/typelab/StrokePanel.jsx
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/LeftBar.jsx
  - src/typelab/views/FontView.jsx
  - src/typelab/views/InfoBoxes.jsx
  - src/typelab/views/Editor.jsx
  - src/typelab/views/CodeEditor.jsx
covers:
  - the screen's parts
  - the tabs and the one edit view
  - the Font tab and the left bar
  - the right rail's sections
  - the letter's layers
  - Transformations and Stroke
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
*An earlier picture: a new project at the string depth, with the Letters and Glyphs lists the left bar has since replaced.*

## The parts

| Part | What it holds | Opens or closes with |
|---|---|---|
| Left rail, header | The project's name as a split button with the project menu, the saved line ("Not saved yet", "Saved 2m ago", "Not saved"), the rail's hide button | `[` |
| Tabs | Across the top of the canvas: Font, then Proof (its cross puts it away, View, Proof brings it back), then one edit tab per string, each titled by its string. The plus opens an empty edit tab; a tab's cross closes it and the tab before it is selected; a tab dragged before another moves there. Kept in the file with the selected tab | a press on a tab |
| Left rail, in an edit tab | Glyphs' left bar: the choice of grid or list, the title naming the set shown (the Font tab's pick, else All), every glyph in four columns drawn large with its name under it (the live one a filled block), search at the foot. A press puts the glyph in the string at the caret (at the end with no caret) and makes it live; the view does not change | |
| Left rail, in the Font tab | Search, All, then Categories (Letter, Figures, Separator, Punctuation, Symbol, Mark, Other), Languages (real scripts only: a figure, a mark or a sign has no language) and Filters (Drawn, Empty, Stroke, Outline), each row with its icon and count; a press narrows the grid. Under them the selected glyph: its name, L, R and W (typed, they are that glyph's own), its Unicode value and a colour label, one of Glyphs' 12 in Glyphs' order. Their boundary drags; the height is kept across reloads | |
| Canvas, Font tab | Every glyph as a cell, in the font's order, its colour label as its fill. A press selects a cell, a double press opens a new edit tab holding its glyph. Under it: add and remove (remove only for a glyph the file took in), the count ("1 selected 207/207 glyphs"), the cells' size | Font home in the switcher |
| Canvas, edit tab | The tab's string on the metric lines, one glyph live with its points, the rest drawn round it | |
| Canvas, Proof | A text in the font's live letters at 72, 24, 16 and 12 pixels, with the kerning. The right rail holds the text and the font's Shape, Metrics and Spacing sliders, so a change shows at every size as you drag | the Proof tab, View, Proof |
| Info boxes | At the foot of the edit view: the live glyph's name, Unicode value, L, W and R; then the origin picker, X and Y of the selection (or the glyph) at that origin, W and H, the points and the points selected, and the distance between two picked points. L, W, R, X, Y, W and H are typed into | |
| Under the canvas | Preview at the left (the letters alone, filled, kept on, as holding Space); the zoom as a stepper at the right | |
| Dock | The tools, at the canvas's foot, in Design and in an edit tab only | |
| Right rail, top | Account, Preview (the string as SVG in a new tab) and Export (downloads the SVG) | `]` |
| Right rail, second row | The Design and Animate tabs and the zoom menu | |
| Code rail | The recipe of the letter in work, at the canvas's right edge | `3` |
| Timeline | Under the canvas, in Animate only | the Animate tab |

A drag on a rail's edge sizes it, a double press puts it back, and the size is kept across reloads. The canvas gives way before it goes under 200 pixels wide.

## One edit view

Views are flipped by the tabs, and only by them. An edit tab always has one live glyph, made live where it stands in the tab's string with the string drawn round it: a glyph alone is a tab whose string is one letter, the same view. With Select, a double press on another glyph of the string makes it the live one. Letters type into the string only with the Text tool on and its caret placed by a press in the string; Escape leaves the Text tool for Select. Every tool, Knot included, and Animate draw in this one view; the string's old canvas is not drawn in Type.

A press on a glyph in the left rail makes it live: one already in the string where it stands, the string unchanged; one not in it is put in at the caret, else at the end. The view pans, or fits, so the live glyph is on screen, and the rail scrolls to its cell.

A new file opens with the Font tab and one edit tab holding its word, `hello`, selected. Font home in the switcher (under File) selects the Font tab and is lit while it shows; File, pressed again, goes back to the last edit tab.

Escape lets the selection go, then puts a point tool back to Select; the view stays. The ruler's two bars are in font units, zero on the origin and the baseline, one em (1000 units) wide.

The 26 lowercase are stroke letters, drawn from a centre line; every other glyph TG Dylgjur has (capitals, figures, accented letters, signs) is drawn by its outline. Any other character is drawn as an empty box in the word, and is taken into the font as a glyph with its name and Unicode value. A press on the box goes straight into it with the Draw tool on, to be drawn; what you draw is kept as that letter's outline.

Zoom to fit (`⇧1`) shows the live glyph alone, filling the canvas. The Knot tool picks knots on the live stroke letter's centre line in the same view; the right rail's Knot section sets their nibs.

## The right rail, in order

The rail holds only what acts on what is picked, as Glyphs keeps its Transformations beside the canvas. It follows the selected cell in the Font tab and the live glyph in an edit tab; with neither it holds no glyph's panels. What describes the whole font is in the Font window. Sections that do not apply are absent, not greyed. The Layers panel's height drags against the panels under it, kept across reloads; a double press puts it back.

| Section | Shows when | Holds |
|---|---|---|
| Layers | A letter is picked or in work, in Design | The letter's versions. See below |
| Transformations | Inside a letter, in Design | Glyphs' Transformations: origin, scale, rotate, slant, flip, align, combine. See below |
| Stroke | Inside a stroke letter, in Design | Width, height, side, ends, corners of the selected lines. See below |
| Stroke letter, or Outline letter | A stroke letter selected or live, or an outline letter live in an edit tab, in Design | On a stroke letter its own Weight, Contrast and Width; in an edit tab also the Tune row and Expand stroke |
| Knot, or "N knots" | The Knot tool has knots picked, in Design | Nib width, height, angle, named nib, End, Join, Reset nib. See [[05-knots-ends-and-corners|knots, ends and corners]] |

Reset to spline and Reset to generated are rows of the Tools menu. The glyph's L, R and W are the info boxes'.
| Tracks, Clip, then Metrics, Shape and Spacing | Animate | See [[07-animate-and-code|Animate and Code]] |

### The letter's own numbers

L and R (in the first info box) are the letter's own side-bearings; typed, they replace the font's side-bearing for that letter alone. W types a width and moves R to match. Weight, Contrast and Width show the font's value greyed; a number typed there is that letter's own, and the reset button beside it gives the font's back. A letter's own numbers are kept in the project as `own`, by character.

### Layers

Each letter keeps versions of itself, as Glyphs keeps layers. A letter starts with one, "Version 1".

| Action | How |
|---|---|
| Add a version | The plus in the foot: a fresh layer, the generated letter, made active |
| Try another version | The copy button at the foot's right duplicates the active layer and makes the copy active |
| Switch | A press on a layer makes it active: the word draws it and the export writes it |
| Compare | The eye on an inactive layer draws it faint behind the active one, in the word and inside the letter |
| Hide | The eye on the active layer hides its ink inside the letter; its points stay |
| Rename | Double-click the layer's name |
| Remove | The minus in the foot, no confirm: `⌘Z` brings it back. Off with one layer |

A layer holds everything the letter carries of its own: its centre-line edits, its knots' nibs, its drawn outline and its own numbers. The rows are the File screen's layer rows (KOL's `TreeRow`), the active one a neutral fill.

### Transformations

The values are amounts, as in Glyphs: a press on a button either side applies the field's amount once, and the field keeps it for the next press. With points selected it moves those points; otherwise the whole live line (a stroke letter's centre line, an outline letter's outline). Each press is one undo step.

| Group | Holds |
|---|---|
| Origin | The nine point picker; the crosshair, then a press on the canvas, places it by hand (drawn as a cross); the menu turns round a metric line (baseline, x-height, cap height, ascender, descender) |
| Scale | A percent with steps, smaller and larger either side; under the lock a second percent, so the lock open scales the width alone |
| Rotate | Degrees, counter clockwise and clockwise |
| Slant | Two rows, across and up, each with a button for each direction |
| Flip | Flip across, flip up, turn a quarter |
| Align | Left, centre, right, top, middle, bottom: two or more touched paths move whole, otherwise the points line up |
| Combine | Union, subtract, intersect, on two or more closed paths; off on a stroke letter |

Presses one after another turn round the first press's origin, so a turn and the turn back come home.

### Stroke

On a stroke letter only. It acts on the selected lines, else every line. Width and height are the line's own pen, its stem and its hairline (with the Nib switch on, its knots' nib). The side puts the ink left of the line, on it or right of it, and the percent beside it sets the share between (100% is all left, -100% all right). Ends are flat, round and square, on the open ends; corners are miter, round and bevel, on the corner knots, off when the letter has none. Each change is one undo step.

## The Font window

Font settings, a row in the file title's menu and the File menu, opens a window with four tabs, as Glyphs keeps its Font Info apart from the canvas.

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

Space does nothing while a pointer is down (a drag goes on as it was), while the Tuner mode is open, while a menu is open, or while the Text tool is typing (there it types a space). In Animate, Space plays and pauses instead.

![[type-letter-space-held.png]]
*Space held inside the letter h with the Knot tool: the skeleton, knots and frame lines are hidden and the letter is filled.*

## Build notes

The Construction value is stored with the canvas layers in `kol-typelab-layers`, not in the project file. The zoom menu's rows in `TypeScreen.jsx` write `layers.construction`; the rail's slider before plan 87 is kept in `_local/retired/002-type-rail-before-plan87/`. `TypeScreen.jsx` sets `--kol-type-construction` on the stage and keeps Space in its `held` state. `src/editor/pages/Type.jsx` only mounts `src/typelab/TypeScreen.jsx`, lazily, so the engine is not in the first load. Rails are sized by `node_modules/@kolkrabbi/kol-component/src/utilities/RailResize.jsx`. The zoom menu's rows are counted from `TypeScreen.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Type.jsx` | The route's box; lazy-loads the screen |
| `src/typelab/TypeScreen.jsx` | The screen: state, keys, menus, the dock, autosave, undo, Expand, Tune, Space; its frame is KOL's `TypeScreenChrome` |
| `src/typelab/RailSections.jsx` | The right rail's sections, and the rows the Font window shares |
| `src/typelab/FontWindow.jsx` | The Font window: KOL's `FontWindow` with fxr's parameter rows |
| `src/typelab/letterState.js` | Layers (duplicate, switch, ghost, rename, remove) |
| `src/typelab/LayersPanel.jsx`, `TransformationsPanel.jsx`, `StrokePanel.jsx` | The right rail's three panels at its head (Transformations and Stroke are KOL's, with fxr's letter writes) |
| `src/typelab/letterTools.js` | The Transformations, Align, Stroke, Knife, Lasso, Pencil and Measurement maths |
| `src/typelab/letterView.js` | The origin and the hidden ink, shared by the panel and the canvas |
| `src/typelab/canvas/Canvas.jsx`, `Cards.jsx` | The string's old canvas and its card: drawn only on /dev/type now, never in Type |
| `src/typelab/LeftBar.jsx` | The left bar in its two states: KOL's `EditBar` and `FontBar` |
| `src/typelab/views/FontView.jsx` | The Font tab's grid and its foot |
| `src/typelab/views/InfoBoxes.jsx` | The edit view's two info boxes |
| KOL's `GlyphCell` (kol-component) | A glyph's cell, shared by the grid and the left bar |
| `src/typelab/views/Editor.jsx` | Inside a letter: the points canvas (nodes, handles, pen, shapes, the selection box, the node menu), opened in the word's place |
| `src/typelab/views/Frame.jsx` | The old 16:9 letter frame; no longer on the screen since plan 83 |
| `src/typelab/views/CodeEditor.jsx` | The Code rail |
| `src/typelab/canvas/ink.js`, `src/typelab/canvas/names.js` | The marks' sizes and the frame lines' name type |
