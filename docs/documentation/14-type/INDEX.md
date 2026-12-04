---
title: Type
type: index
status: active
updated: 2026-12-03
description: "The Type screen, the type lab: letters drawn from a centre line and parameters, with a pen you can shape by hand and a nib you can set."
tags:
  - project/kol-fxr
  - domain/typography
aliases:
  - type
  - type-lab
verified: 2026-11-29
sources:
  - src/editor/pages/Type.jsx
  - src/typelab/TypeScreen.jsx
related:
  - "[[01-the-screen|The Type screen]]"
  - "[[02-tools-and-keys|Tools and keys]]"
  - "[[03-parameters|Parameters]]"
  - "[[04-the-nib|The nib]]"
  - "[[05-knots-ends-and-corners|Knots, ends and corners]]"
  - "[[06-expanding-and-outlines|Expanding and outlines]]"
  - "[[07-animate-and-code|Animate and Code]]"
  - "[[08-files-glyphs-and-export|Files, Glyphs and export]]"
  - "[[09-the-engine|The engine]]"
  - "[[../15-tuner/INDEX|The Tuner]]"
  - "[[../09-type-layers/INDEX|Type layers]]"
  - "[[../15-tuner/07-the-tune-effect|The Tune effect]]"
  - "[[../16-construction/INDEX|construction]]"
---

# Type

Type is the type lab: a screen where letters are not drawn point by point but built from a centre line (a few knots per stroke) and 13 parameters, then drawn with a pen or a nib. Move weight, width or roundness and every letter changes together. When one letter needs more, you go inside it and shape its knots, give a knot its own nib, or freeze it as an outline and edit the points. A project is a file in the library, opens at `#/type` (new) or `#/type/<id>`, and can come from a Glyphs font and go back to one.

The lab began as the foundry's type lab (`kol-foundry`, `tools/kol-typelab`). Its engine and canvas were laid out again on this app's frame.

Type as layers inside the Editor (the text layer, kinetic type, Para Type) is a different thing: see [[../09-type-layers/INDEX|type layers]].

The Tuner shares this lab's way of drawing a form: a letter can be tuned in place with [[../15-tuner/07-the-tune-effect|the Tune effect]], and the Tuner itself is [[../15-tuner/INDEX|its own screen]]. Every construction line on this screen's canvas is one of the six marks in [[../16-construction/INDEX|construction]].

## The docs

| Doc | What it holds |
|---|---|
| [[01-the-screen\|The Type screen]] | The rails, the two depths of the canvas, the right rail by depth and tab, layers, Transformations, Stroke, the Font window, the zoom menu, Construction and Space |
| [[02-tools-and-keys\|Tools and keys]] | The 16 tools in six groups with their keys, the Knot and Node gestures, every other key, the menus |
| [[03-parameters\|Parameters]] | The 13 parameters with ranges and defaults, locks, Randomise, Reset |
| [[04-the-nib\|The nib]] | Width, height and angle; the letter's nib, a knot's own, named nibs; where each is stored |
| [[05-knots-ends-and-corners\|Knots, ends and corners]] | Corner and smooth, Flat, Round and Square ends, Miter, Round and Bevel joins |
| [[06-expanding-and-outlines\|Expanding and outlines]] | Expand stroke, Expand all, the Node tool, the Reset buttons, undo, Tune |
| [[07-animate-and-code\|Animate and Code]] | Tracks, keys, the clip, the timeline, the recipe rail |
| [[08-files-glyphs-and-export\|Files, Glyphs and export]] | A type project as a file, its cover, the 5 samples, Glyphs in and out, SVG out |
| [[09-the-engine\|The engine]] | How a letter is built, the checks, what is not used |

## Known limits

- The 26 lowercase letters are drawn from the parameters; every other glyph TG Dylgjur has is drawn by its outline; any other character is an empty box.
- Glyphs import takes only glyphs that have a character and an outline.
- The recipe in Code is not parsed back; Animate has no easing control (every key is linear).

## Build notes

The engine and canvas were copied into `src/typelab/`; kol-foundry is never written to from here.

### Where things are

| Folder or file | What it holds |
|---|---|
| `src/editor/pages/Type.jsx` | The route's box |
| `src/typelab/TypeScreen.jsx`, `RailSections.jsx`, `FontWindow.jsx`, `letterState.js` | The screen, the right rail, the Font window, layers |
| `src/typelab/engine/` | Letters, strokes, the nib, the engine's check |
| `src/typelab/canvas/`, `src/typelab/views/` | The string's canvas, the letter's frame, the points canvas, the Code rail |
| `src/typelab/params.js`, `project.js`, `typeFiles.js`, `glyphsFile.js` | Parameters, the project, the file kind, Glyphs files |
| `src/typelab/edit.js`, `layout.js`, `motion.js`, `recipe.js`, `exportSvg.js`, `unite.js`, `tuneLetter.js` | Edits, layout, animation, the recipe, SVG, the union, the Tuner's feed |

