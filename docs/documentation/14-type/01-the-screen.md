---
title: The Type screen
type: reference
status: active
updated: 2026-12-31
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
| Left rail, header | The project's name as a split button: press the name to edit it (Enter saves, Escape cancels), press the chevron for the project menu; the file's place under it as the Editor's (its folder, else "Drafts" or "Not saved"), the rail's hide button | `[` |
| Tabs | The Editor's document tabs across the top of the canvas, each with its icon: Font, then Proof (its cross puts it away, View, Proof brings it back), then one edit tab per string, each titled by its string. The plus opens an empty edit tab; a tab's cross closes it and the tab before it is selected; a tab dragged before another moves there. Kept in the file with the selected tab | a press on a tab |
| Left rail, in an edit tab | Two sections as the Editor's Pages and Layers, their boundary dragged: Glyphs (titled by the Font tab's pick, else Glyphs) with find and the grid or list choice at its head, every glyph in four columns drawn large with its name under it (the live one a filled block); find opens a field at its top, Escape closes it. Under it the letter's Layers. A press puts the glyph in the string at the caret (at the end with no caret) and makes it live; the view does not change | |
| Left rail, in the Font tab | Search, All, then Categories (Letter, Figures, Separator, Punctuation, Symbol, Mark, Other), Languages (real scripts only: a figure, a mark or a sign has no language) and Filters (Drawn, Empty, Stroke, Outline), each row with its icon and count; a press narrows the grid. Under them the selected glyph: its name, L, R and W (typed, they are that glyph's own), its Unicode value and a colour label, one of Glyphs' 12 in Glyphs' order. Their boundary drags; the height is kept across reloads | |
| Canvas, Font tab | Every glyph as a cell, in the font's order, its colour label as its fill. A press selects a cell, a double press opens a new edit tab holding its glyph. Under it: add and remove (remove only for a glyph the file took in), the count ("1 selected 207/207 glyphs"), the cells' size | Font home in the switcher |
| Canvas, edit tab | The tab's string on the metric lines, one glyph live with its points, the rest drawn round it. `⇧R` shows or hides the rulers; Z or a pinch zooms | |
| Canvas, Proof | A text in the font's live letters at 72, 24, 16 and 12 pixels, with the kerning. The right rail holds the text and the font's Shape, Metrics and Spacing sliders, so a change shows at every size as you drag | the Proof tab, View, Proof |
| Info boxes | At the foot of the edit view, in one column over the dock with the Ink bar on top, 8 apart: the live glyph's name, Unicode value, L, W and R; then the origin picker, X and Y of the selection (or the glyph) at that origin, W and H, the points and the points selected, and the distance between two picked points. L, W, R, X, Y, W and H are typed into. With the Text tool and its caret between two letters, the first box alone, with a field for that pair's kern under W | |
| Second view | The tab's whole string, plain, black on white, in a strip at the canvas's foot, in Design. The live letter follows a drag there. Drag its top edge to size it; the height is kept in this browser and is the same as the Deck's notes block | The eye at the canvas's foot |
| Dock | The tools, at the canvas's foot, in Design and in an edit tab only | |
| Right rail, top | Account, the Editor's play split (Present and Preview) and Export (downloads the SVG) | `]` |
| Right rail, second row | The Design and Animate tabs and the zoom menu | |
| Code rail | The recipe of the letter in work, at the canvas's right edge | `3` |
| Timeline | Under the canvas, in Animate only | the Animate tab |

A drag on a rail's edge sizes it, a double press puts it back, and the size is kept across reloads. The canvas gives way before it goes under 200 pixels wide.

## One edit view

Views are flipped by the tabs, and only by them. An edit tab always has one live glyph, made live where it stands in the tab's string with the string drawn round it: a glyph alone is a tab whose string is one letter, the same view. With Select, a double press on another glyph of the string makes it the live one; with the Text tool, a double press on any glyph goes into it and picks Select. The live letter is drawn as an outline among filled ones; Fill in the zoom menu fills it. Letters type into the string only with the Text tool on and its caret placed by a press in the string; Escape leaves the Text tool for Select. Every tool, Knot included, and Animate draw in this one view; the string's old canvas is not drawn in Type.

A press on a glyph in the left rail makes it live: one already in the string where it stands, the string unchanged; one not in it is put in at the caret, else at the end. The view pans, or fits, so the live glyph is on screen, and the rail scrolls to its cell.

A new file opens with the Font tab and one edit tab holding its word, `hello`, selected. Font home in the switcher (under File) selects the Font tab and is lit while it shows; File, pressed again, goes back to the last edit tab.

Escape lets the selection go, then puts a point tool back to Select; the view stays. With nothing selected, a press on the canvas outside the letter's box, or Escape again, leaves the letter: the tab's string is drawn as plain text, filled in the theme's ink on the canvas's own ground, with no points and no rail sections; with Metrics on, each letter has its two side marks, and under it its left side-bearing, width and right side-bearing; a press on a letter goes back into it. The Text tool (`T`) leaves the letter the same way, so what you type is read in the letters; Escape there goes back to Select, still out of the letter. The ruler's two bars are in font units, zero on the origin and the baseline, one em (1000 units) wide.

The 26 lowercase are stroke letters, drawn from a centre line; every other glyph TG Dylgjur has (capitals, figures, accented letters, signs) is drawn by its outline. Any other character is drawn as an empty box in the word, and is taken into the font as a glyph with its name and Unicode value. A press on the box goes straight into it with the Draw tool on, to be drawn; what you draw is kept as that letter's outline.

Zoom to fit (`⇧1`) shows the live glyph alone, filling the canvas.

## A font tool

| Step | What happens |
|---|---|
| A new file | Every glyph of the set, named, with nothing drawn (files from before keep their letters). A letter opens on Draw |
| Draw, Rectangle, Circle | Shapes: a path closed on its first point fills; an open path stays a plain line |
| Tools, Generate… | A sketchbook for letters, on the letter in work or on none. See Generate below |
| Ink (`I`) | LTTR/INK's variable stroke. A path picked with it takes Ink: every knot a nib, 30 wide, 15 high, at 45°. Each knot draws its nib on the canvas: the dot on the long axis sets the width, on the short axis the height, the arrow's head the angle; the triangle at an open end steps the end (flat, round, square) |
| The Ink bar | Over the info boxes, with Ink: the picked knots' W, H and angle, typed; the stroke style; Create (a style from the first knot, given to all picked), Reset (back to the style, else the default) and Detach (keeps the numbers). Styles are saved in the file and edited in Font settings, Spacing |
| Expand | Tools, Expand stroke: the picked inked paths (else all) become shapes; the rest of the letter is left |

A letter holds inked paths, bare paths and shapes at once, all editable; the font exports their union.

## The right rail, in order

The rail holds only what acts on what is picked, as Glyphs keeps its Transformations beside the canvas. It follows the selected cell in the Font tab and the live glyph in an edit tab; with neither it holds no glyph's panels. What describes the whole font is in the Font window. Sections that do not apply are absent, not greyed. 
| Section | Shows when | Holds |
|---|---|---|
| Position, Layout, Transformations | Inside a letter, in Design | Position (X, Y) and Layout (W, H, constrain) for the selected points, else the letter; Transformations holds every other act once: the origin, Scale, Rotate, Slant, flips, the aligns with Distribute, and combine. See below |
| Stroke | Inside a stroke letter, in Design | In the Editor's rows: W and H, the side and its percent, ends and corners of the selected lines. See below |
| Stroke letter, or Outline letter | A stroke letter selected or live, or an outline letter live in an edit tab, in Design | On a stroke letter its own Weight, Contrast and Width; in an edit tab also Expand stroke |

Tune, Reset to spline and Reset to generated are rows of the Tools menu. The glyph's L, R and W are the info boxes'.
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
| Rename | Double-click the layer's row |
| Remove | The minus in the foot, no confirm: `⌘Z` brings it back. Off with one layer |

A layer holds everything the letter carries of its own: its centre-line edits, its knots' nibs, its drawn outline and its own numbers. The rows are the Editor's layer rows (KOL's `LayerRow`): a layer icon, the name, and an eye at the right that shows on hover, and stays shown on a layer that is not drawn, whose row is dimmed.

### Transformations

The values are amounts, as in Glyphs: a press on a button either side applies the field's amount once, and the field keeps it for the next press. With points selected it moves those points; otherwise the whole live line (a stroke letter's centre line, an outline letter's outline). Each press is one undo step.

| Group | Holds |
|---|---|
| Origin | The nine point picker; the crosshair, then a press on the canvas, places it by hand (drawn as a cross); the menu turns round a metric line (baseline, x-height, cap height, ascender, descender) |
| Scale | A percent with steps, smaller and larger either side; under the lock a second percent, so the lock open scales the width alone |
| Rotate | Degrees, counter clockwise and clockwise |
| Slant | Two rows, across and up, each with a button for each direction |
| Flip | Flip across, flip up, turn a quarter |
| Align | Left, centre, right, top, middle, bottom: two or more touched paths move whole, otherwise the points line up. More actions after them: Distribute vertical and horizontal spacing, equal gaps between three or more touched paths, or three or more points spaced evenly |
| Combine | Union, subtract, intersect, on two or more closed paths; off on a stroke letter |

Presses one after another turn round the first press's origin, so a turn and the turn back come home.

### Generate

KOL's Generate window, wide: the sheet is its big part, the settings a column beside it. It keeps one height on every step (760px, or the screen less 32), and under each step's settings a part runs to the column's foot. Its edges and corner size it, a double press on the corner puts it back, and the size is kept while the app is open.

| Step | Holds | The part under it |
|---|---|---|
| Letters | Any string (starting on the letter in work), and a to z, A to Z, Figures, Marks, Accented and Whole set at once; Linked to the letter it came from; the sheet as a String or a Grid; Estimates (As read, Sans, Serif, Black); Start from the font | The design read off the font: stem, thin stroke, contrast, round stem, overshoot, stress, terminal, slant, serifs and base, each with the letter it came from, and those letters |
| Skeleton | Width, roundness, arch, aperture, slant | The Modulation card of the setting last touched |
| Weight | The Nib switch; off, weight and contrast; on, the nib's width, height, angle and ends | The same |
| Variation | A seed and a spread (Dice on every unlocked setting); Motion: Play kept sheets, Length, Easing | The same |
| Output | Paths or Forms; Save as sketch | The saved sketches, each its cover; a press opens one |

A to z come from the skeleton. Marks (49), Figures (10) and Accented letters (92) are estimates, the old type lab's rules (`analyse.js`, `marks.js`, `figures.js`, `accents.js`) over the design read off the font, drawn in each letter's own weight and contrast; an accented letter needs its base drawn. Start from the font sets weight and contrast (and slant, when it reads one) to what was read. In the Grid an estimate stands beside the letter it was read from, faint. Anything else the font draws comes as it is.

Every slider carries a bind dot and a lock. A bound setting is resolved once per letter, with the letter's place, so Dice, Noise and Image vary across the sheet and an LFO moves it in time ([[../07-parameters-and-binding/02-binding-and-sources|binding and sources]]); the card under the settings shapes it, its response a curve you draw. Unbound, the card lists the sources a press binds. A lock keeps a setting from any source and from Randomise. While anything moves, the sheet draws every frame; built letters are cached by their settings. Play runs the sheet through the kept sheets, a loop of Length seconds, each step eased.

A press on a letter of the sheet picks which ones Apply takes (all by default). Linked, Apply writes the first picked into the letter it came from; unlinked, each picked letter into its own glyph; an estimate goes as its outline. Either way it is one undo step, and one redo. A character the generator cannot draw shows its empty box and is left out. Live preview writes the same onto the canvas while the window is open, without history (ten times a second while the sheet moves); Cancel, or the switch off, puts the letters back. Randomise is a menu: Everything, Skeleton only, Weight only, Seed only; a bound setting keeps its binding.

Under the sheet: Keep pins the settings as they stand to a strip (`editor/ui/KeepStrip.jsx`, which the Editor's generator window draws too), a press on a kept one goes back to it, and the strip stays while the app is open. The proof line sets the sheet's letters among the font's own (`hamburgefonstiv`, editable); a character the font has not drawn shows its empty box.

A sketch is a library file of the Type kind, saved with no font: the sheet's settings, its bindings and its kept ones. Opened from the library, it opens a new file with the Generate window on it, and Apply places into that file.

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

A tick shows which layers are on. Metrics starts on; the other six start off. A browser that has saved its switches keeps them. The layers are the viewer's: they are kept in this browser under the key `kol-typelab-layers` and are not part of the project.

## Construction and holding Space

Every guide and control the canvas draws is one of the six construction marks (see [[../16-construction/INDEX|construction]]). Two things change how many of them you see.

| What | How |
|---|---|
| Construction rows | In the zoom menu: 100%, 50%, 25% or off, default 100%. They set the opacity of every mark except the letters' fill |
| Hold Space | In Design, the canvas shows the letters alone, filled, until the key is let go, or the window loses focus. The ruler stays |

Space does nothing while a pointer is down (a drag goes on as it was), while Tune is open, while a menu is open, or while the Text tool is typing (there it types a space). In Animate, Space plays and pauses instead.

![[type-letter-space-held.png]]
*Space held inside the letter h with the Ink tool: the skeleton, knots and frame lines are hidden and the letter is filled.*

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
| `src/typelab/LayersPanel.jsx`, `TransformationsPanel.jsx`, `StrokePanel.jsx`, `TunePopover.jsx` | The letter's Layers (in the left rail), Position, Layout and Transformations (KOL's RailLayout and TransformationsPanel with fxr's point writes), Stroke (KOL's, with fxr's letter writes), Tune's popover |
| `src/typelab/ink.js`, `InkBar.jsx`, `GenerateLetter.jsx` | Ink's operations (mixed letters, Ink on and off, Expand), its bar; the Generate window (its sheet, keeps, proof line and sketches; `typeFiles.js` saves sketches) |
| `src/typelab/analyse.js`, `marks.js`, `figures.js`, `accents.js` | The design read off the font, and the estimates built on it (from the old kol-foundry type lab) |
| `src/typelab/letterTools.js` | The Transformations, Align, Stroke, Knife, Lasso, Pencil and Measurement maths |
| `src/typelab/letterView.js` | The origin and the hidden ink, shared by the panel and the canvas |
| `src/typelab/LeftBar.jsx` | The left bar in its two states: KOL's `EditBar` (the Glyphs section, Layers under it) and `FontBar` |
| `src/typelab/views/FontView.jsx` | The Font tab's grid and its foot |
| `src/typelab/views/InfoBoxes.jsx` | The edit view's two info boxes |
| KOL's `GlyphCell` (kol-component) | A glyph's cell, shared by the grid and the left bar |
| `src/typelab/views/Editor.jsx` | Inside a letter: the points canvas (nodes, handles, pen, shapes, the selection box, the node menu), opened in the word's place |
| `src/typelab/views/CodeEditor.jsx` | The Code rail |
| `src/typelab/canvas/ink.js` | The marks' sizes. The frame lines' names are KOL's `ConstructionFrameLine label` |
