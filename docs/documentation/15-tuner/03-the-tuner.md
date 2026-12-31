---
title: The Tuner (Modify)
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: "The Tuner, the Modify tool: what tuning a form means, its presets, the three tabs of the panel, effect as a percent, and its 32 settings."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - the-tuner
  - tuner-modify
sources:
  - src/tune/engine/tuner.js
  - src/tune/engine/specs.js
  - src/tune/TunePanel.jsx
  - src/tune/tune.js
  - src/tune/TuneMode.jsx
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[01-the-screen|Where the tools open]]"
  - "[[02-system|System]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
---

# The Tuner (Modify)

The Tuner is the Modify tab. You give it a form (an SVG or an image: [[05-sources-and-library|sources]]) and it hands back the same form rebuilt from circles and straight lines, with every radius on one ladder.

## What tuning a form means

| Step | What happens | The board shows it as |
|---|---|---|
| Read | An SVG is read from its own shapes, sampled along their true curves. An image is traced from its pixels: the corner pixel is taken as the ground and whatever differs from it is the form | `view` set to `original` |
| Fit | The outline is cut into pieces, and each piece is fitted with a circular arc or a straight line | `view` set to `fitted` |
| Tune | Every arc's radius is moved to the nearest step of one ladder. The ladder is a base unit grown by a harmony (golden, a fifth, a scale: 15 are offered), so the radii in the form are all in proportion | `view` set to `tuned` (the start) |

The corners between pieces can be kept sharp or eased by an arc taken from the same ladder. With `curves` set to `bezier` the pieces are drawn as bezier curves instead of arcs; `harmonize` and `curveDrift` belong to those curves. The result is one SVG path.

![[tuner-modify-source-file.png]]
*Modify on an SVG file (the Atlas mark): Source in the left rail, the panel before its tabs (2026-12-31).*

## The panel

The settings stand under three tabs. The rows are named in plain words, as Generate's are ([[02-system|System]]); `corner` is Corner style.

| Tab | Sections |
|---|---|
| Form | Start here (with Reset at its foot), Measures (the engine's Ladder), Form (the engine's Form and Follow the form) |
| Corners | Curves, Corners |
| View | Guides, the Readout |

Every setting of the table below has its row but `fill`, `palette`, `ink` and `ground`, which nothing reads here; Construction (the opacity row) is added. A tab with no row that acts is not shown. What Generate has too stands in the same place under the same name and range: Reset at the foot of the first section, Harmony first in Measures, and Guides row for row ([[02-system|System]]). Tune's Harmony has one choice more, preset, and its Grid one more, auto.

A row shows only while it acts:

| Row | Shows while |
|---|---|
| Ends | The form is read as strokes |
| Curves, Corner style | It is not read as strokes, and the view is not original |
| Harmonize | Curves is bezier, on the same terms |
| Curve drift | Harmonize is on |
| Corner size | Corner style is round |
| Grid step, Grid turn | Grid is not off |
| Comb, Comb scale, Outline | The view is not original and Show keeps their lines; Comb scale also needs Comb |
| Keylines, Measures (the switch), Guide lines, Construction | Show keeps their marks, as in Generate |

Reset is a button, not a switch: it puts every setting back to its start. Show and Construction are the board's own two rows, in Guides ([[04-the-board|the board]]).

## Effect is a percent on the panel, a share inside

`effect` is how much of the tuning is applied. The settings and the engine keep it as 0 to 1 (the table below). The panel shows it as 0 to 100% on purpose, and writes it back as a share: 100% is 1. The settings carry a stamp, `effectScale: 1`, to say which scale they are on ([[09-the-engine|the engine]]).

## Presets

`preset` chooses a full starting point. `custom` takes no preset values. The five presets set the tuning settings below. The panel starts on `golden`; the engine's own default, when no preset is named, is `faithful`.

| Preset | detail | corners | harmony | strength | curves | corner | cornerSize | Also |
|---|---|---|---|---|---|---|---|---|
| `faithful` | 0.8 | 40 | major scale | 0.5 | circles | sharp | -2 | |
| `golden` | 0.5 | 40 | golden | 1 | circles | round | -2 | |
| `fifth` | 0.5 | 40 | fifth 2:3 | 1 | circles | round | -3 | |
| `bold` | 0.15 | 50 | octave 1:2 | 1 | circles | round | -1 | |
| `smooth` | 0.5 | 40 | major scale | 0.5 | bezier | round | -4 | `harmonize` on, `curveDrift` 0.5 |

The settings in the sections Follow the form, Ladder, Curves and Corners start unset: the preset governs them, and the panel shows the preset's value. Moving one sets it for good, and it then overrides the preset. The other sections start on the table's defaults.

## The Tuner's 32 settings

Read from the engine's advanced settings table. The Step column is the slider's step; blank where the control has none. The Default column is the engine's own: `effect` is 1 here and 100% on the panel, `preset` is `faithful` here and `golden` on the panel, and the four tuning sections show the preset's value until moved.

| Section | Setting | Control | Range or options | Step | Default |
|---|---|---|---|---|---|
| Start here | `preset` | menu | custom, faithful, golden, fifth, bold, smooth |  | faithful |
| Start here | `effect` | slider | 0 to 1 | 0.01 | 1 |
| Start here | `read` | menu | outline, strokes, auto |  | auto |
| Start here | `view` | menu | tuned, fitted, original |  | tuned |
| Start here | `reset` | switch |  |  | off |
| Form | `ends` | menu | auto, butt, round |  | auto |
| Follow the form | `detail` | slider | 0 to 1 | 0.01 | 0.61 |
| Follow the form | `corners` | slider | 10 to 120 ° | 1 | 43 |
| Ladder | `harmony` | menu | preset, golden, octave 1:2, fifth 2:3, fourth 3:4, major third 4:5, minor third 5:6, 2:5, 1:3, major scale, minor scale, dorian, phrygian, lydian, mixolydian, pentatonic |  | golden |
| Ladder | `ladderUnit` | slider | 0 to 1 | 0.001 | 0.421 |
| Ladder | `strength` | slider | 0 to 1 | 0.01 | 0.46 |
| Curves | `curves` | menu | preset, circles, bezier |  | bezier |
| Curves | `harmonize` | switch |  |  | off |
| Curves | `curveDrift` | slider | 0 to 5 % | 0.05 | 2.8 |
| Corners | `corner` | menu | preset, sharp, round |  | preset |
| Corners | `cornerSize` | number | -8 to 6 |  | -2 |
| Guides | `keylines` | switch |  |  | on |
| Guides | `grid` | menu | off, auto, square, diagonal, isometric, hexagonal |  | off |
| Guides | `gridStep` | slider | 0.25 to 8 | 0.25 | 1 |
| Guides | `gridTurn` | slider | 0 to 90 ° | 1 | 0 |
| Guides | `comb` | switch |  |  | off |
| Guides | `combScale` | slider | 0.1 to 8 | 0.1 | 2.3 |
| Show | `construction` | switch |  |  | on |
| Show | `constructionAmount` | slider | 0 to 1 | 0.25 | 1 |
| Show | `math` | switch |  |  | on |
| Show | `outline` | switch |  |  | on |
| Show | `help` | switch |  |  | off |
| Show | `fill` | two-way toggle | ink, grey |  | grey |
| Show | `size` | slider | 0.4 to 1.6 | 0.01 | 1 |
| Color | `palette` | menu | ink on paper, paper on ink, white on blue, blue on paper, red on ink, light on grey, custom |  | ink on paper |
| Color | `ink` | colour | #111111, #ffffff, #0a1fff, #e5303f |  | #111111 |
| Color | `ground` | colour | #f4f4f4, #000000, #0a1fff, #35363a |  | #f4f4f4 |

`reset` is a switch in the spec and a button on the panel. `help`, when on, adds one line to the Readout for each setting that is not at its plain default. `outline` draws the traced original as a guide behind the form (not when `view` is `original`). `size` scales the form on the board. `ladderUnit` and `curveDrift` were named `unit` and `drift` in forms saved earlier: they are renamed when such a form is opened.

## The Readout

The last section of the View tab, in Generate and in Tune. The board never writes a sentence on the drawing. Any label of four or more letters in a row is a sentence and goes here, word for word, one row each. In Modify it reads, for example:

| Row | Says |
|---|---|
| The preset | `preset golden: detail 0.5, corners 40°, golden, strength 1, circles, corner round` |
| Corners | `12 corners rounded on the ladder` |
| The ladder | `golden, 1 : 1.618` |
| The reading | `read as vectors` |
| The count | `15 arcs, 3 lines, 12 corners` |
| The fit | `fit strays 0.5%, tuned form moved 0.9%` |
| The joints | `sharpest joint that is not a corner 0°` |

Those are the rows for the library mark flow-01 on the golden preset. If a combination cannot be drawn, a row says so and the last form that worked stays on the board. In Generate the Readout carries the harmony's name when it is a sentence.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/engine/tuner.js` | `tuner` (read, fit, tune), `tunerVectors` (the SVG reader), `tunerPresets`, `tunerDefaults` |
| `src/tune/engine/specs.js` | `tunerAdvancedSpec` (the 32 settings), `tunerSpec` (the canvas's simple board, 8) |
| `src/tune/TunePanel.jsx` | `TUNER_START`, `TunerPanel`, `TUNER_TABS`, the effect percent (`shownBoard`, `keptBoard`) |
| `src/tune/tune.js` | `engineSettings` (the stamps and renames on open), `boardView`, `readoutOf` |
| `src/tune/TuneMode.jsx` | The panels and the Readout |

### Where the table is

The 32 settings are read from `tunerAdvancedSpec` in `src/tune/engine/specs.js`.
