---
title: Generate styles and Line Swell
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: The nine generate styles in src/generate, the field, mask and warp kit they share, their 60 presets and 7 check files, and Line Swell, the ninth family of boards that draws through the same pipeline, with how each reaches a layer.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/loops
aliases:
  - generate
  - line-swell
  - generate-styles
related:
  - "[[01-loops-and-families|Loops and families]]"
  - "[[07-labs|Labs]]"
  - "[[08-randomiser|The Randomiser]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../04-editor/03-layers|Layers]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[INDEX|Generative]]"
sources:
  - src/generate/index.js
  - src/generate/presets.js
  - src/generate/field.js
  - src/generate/repeat.js
  - src/generate/styles/lineScreen.js
  - src/generate/lineSwell/index.js
  - src/generate/lineSwell/row.js
  - src/generate/lineSwell/labs.js
  - src/generate/lineSwell/spec.json
  - src/editor/generate/windows.js
  - src/editor/generate/labsGenerate.js
  - src/editor/generate/generateCore.js
  - src/editor/labs/Generate.jsx
  - src/editor/labs/LineSwellLabs.jsx
  - src/editor/shell/Properties.jsx
covers:
  - the nine styles, their presets and check files
  - the field, mask, warp, jitter, repeat and frame rows
  - Line Swell forms and loops
  - the four ways a style reaches a layer
---

# Generate styles and Line Swell

`src/generate/` draws pictures made of marks: lines, dots, glyphs, tiles. It is not a loop family. A style is a pure function that fills a list of marks (polygons, circles, compound shapes) for a box, and the one renderer turns the marks into canvas drawing, SVG for export, or editable paths (Expand). A loop is a function of time; a style has no clock.

## The nine styles

Counted from `STYLES` in `src/generate/index.js` on 2026-11-29. `STYLES` holds a tenth entry, the Line Swell vehicle, described below.

| Style id | Label | What it draws | Presets | Takes Field, Mask, Warp rows |
|---|---|---|---|---|
| `lineScreen` | Line screen | parallel lines whose width follows a field, cut by a mask | 12 | yes |
| `dotScreen` | Dot screen | a grid of dots sized by a field, the grid bent by a warp | 8 | yes |
| `ascii` | ASCII | a character grid; each cell's glyph is picked from a ramp by the field's brightness | 9 | yes |
| `stripeArray` | Stripe array | strips whose width, gap, length, shear, wave and bend ramp from first to last | 8 | no |
| `radialArray` | Radial array | rays or rings around a centre, each ramping in length, width and turn | 10 | yes |
| `symbolGrid` | Symbol grid | small symbols in a grid, picked and sized by a field, with tracks, accents and plots | 7 | yes |
| `tiling` | Tiling | bricks, a checker, columns or a maze, each cell solid or textured | 4 | no |
| `stipple` | Stipple | blue-noise dots whose density follows a field | 1 | yes |
| `mosaic` | Mosaic | hex or square tiles, each scaled by a field | 1 | yes |

The 60 presets (`src/generate/presets.js`) are the user's reference set, one per reference picture, named by the picture (Eclipse, Confluence, Counterform for line screen). Each carries the frame it was drawn at and a 128 px inset on black.

## The rows every style gets

`schemaFor(styleId)` is the style's own rows plus these, in order:

| Rows | Section | When |
|---|---|---|
| Field | Field | a sampled style: 18 sources (Flat, Image, Linear, Radial, Conic, Lights, Interfere, Mesh, Surface, Poly, Diamond, Ellipse, Blob, Sine, Ridge, Waves, Noise, Ribbon), with Steps, Gamma and Invert |
| Mask | Mask | a sampled style: 10 shapes (None, Rect, Ellipse, Circle, Hourglass, Diamond, Octagon, Arch, Letter, Linked layer) |
| Warp | Warp | a sampled style that has not turned it off (12 rows), closed |
| Randomness | Randomness | Jitter position, Jitter size, Drop-out, Seed; zero is identity, closed |
| Repeat | Repeat | Repeat on or off, Mode (Radial, Grid, Mirror) and 17 repeat rows; copies the marks, closed |
| Frame | Frame | Inset, Ink, Ground, Fit (Fit, Fill, Actual size), closed |

Seven styles are sampled: line screen, dot screen, ASCII, radial array, symbol grid, stipple and mosaic. Stripe array and tiling draw without a field. Row counts per style, with all rows, are 40 (tiling) to 197 (symbol grid).

## How a style reaches a layer

A style becomes a `generate` layer: its params flat on the layer (`genStyle`, `genPreset`, `genLabel` and the style's keys). In layer model 3 it is a row, not a layer: `layerModel.js` lists `generate` and `repeat` as content rows added from the Effects menu.

| Where | How | Styles offered |
|---|---|---|
| Editor, Effects menu | Generate: Screens (line screen, dot screen, ASCII, stipple), Arrays (stripe array, radial array, tiling); opens the Generate window, whose settings write the same params | 7 windows styles, mosaic as a Tile choice under Stipple |
| Editor, Tools menu | Generate..., Repeat..., Paratype letter... open the generator windows | the same |
| Labs | the Generate row of the left rail lists the entries of `STYLES`; a page opens the style with its Style and Preset dropdowns and its own rows, without Warp, Randomness, Repeat or Frame (`labsSchema`) | all, including symbol grid |
| Randomiser | Generate, then the row Generate on the generator list: the dice picks a style, a preset of it, then rolls it (`randomGenerate`) | all |

Symbol grid has no entry in the Generate window's style list (`STYLE_IDS` in `src/editor/generate/windows.js`), so only Labs and the Randomiser reach it.

A generate layer's marks are the same list everywhere: `generateMarks` in `src/editor/generate/generateCore.js` feeds the canvas, the export and Expand, so none of them can differ. The picture is drawn at the editor's square baseline and scaled into the layer's box by Fit.

Rolls keep a style's look. `rollGenerate` rolls the visible rows and never rolls a style's held keys or the source pickers (a field source, a linked layer, text), which would leave the picture blank; it re-rolls a blank result.

## Line Swell

Line Swell is a set of boards from the user's canvas: families of swelling lines drawn from a source shape, a letter, or a photo. The board engine is `src/generate/lineSwell/source.js` (1043 lines); `spec.json` holds each board's own panel, built by `src/generate/lineSwell/spec/build.mjs` from the boards' files.

| Part | Count | What |
|---|---|---|
| Forms | 9 | Swell (the master, 14 panel sections), Blinds, Warp, Radial, Moire, Pinch, Flow, Rotor, Vortex |
| Form presets | 24 | the References page, redrawn: Swell 18, Blinds 3, Warp 2, Pinch 1 |
| Picker tiles | 14 | three groups: Swell 4, Half 3, Line effects 7 |
| Loops | 8 | boards that move or sit still: Wave loop, Keys loop, Spikes, Ribbon, Center bars, Capsules, Band, Manual home |
| Labs loops | 17 | 9 forms plus 8 loops, as `lineswell-*` loop definitions in the registry (41 presets) |

Two ways in:

1. As a row. Effects, Line Swell opens a picture picker of the 14 tiles. A pick adds a content row `{ type: 'lineSwell', params: { form, values } }`. The row draws as the single generate style `lineSwell` (`vehicleOf` in `row.js`), so the canvas, export and Expand go through the generate pipeline. The source is the layer: its outline for a shape or path, its first character for a text layer, its image fill for a photo.
2. As a loop. The 17 Labs loops are in the Line Swell type of the Generative tree; Labs draws a board page as picture tiles above the board's own panel (`LineSwellLabs.jsx`) and a Line Swell loop sets the transport's length. The Editor reaches the moving ones through Effects, Generate, Motion.

The panel is the board's, in its own names. A 1200 by 800 layer is the board; any other layer takes the board's 800 square centred, scaled by the shorter side over 800.

## Checks

| File | Holds |
|---|---|
| `src/generate/field.check.mjs` | each field source against its formula at 5 points; Steps 4 gives exactly 4 values |
| `src/generate/controls.check.mjs` | jitter, smoothing, round ends: zero is identity, one seed is one picture |
| `src/generate/ascii.check.mjs` | ramp order, vector only, speed |
| `src/generate/stipple.check.mjs` | stipple keeps its spacing; mosaic is vector |
| `src/generate/letter.check.mjs` | the letter mask against a real font |
| `src/generate/lineSwell.check.mjs` | every form draws; every preset draws its reference path |
| `src/generate/lineSwell.motion.check.mjs` | the moving boards against the canvas's live engine, fixtures in `src/generate/lineSwell.motion.fixture/` |

Run any with `node <path>`; the whole set runs with `pnpm checks`.

## Code map

| File | Holds |
|---|---|
| `src/generate/index.js` | `STYLES`, `schemaFor`, `paramsFor`, `presetsOf`, `renderGenerate`, jitter and repeat |
| `src/generate/presets.js` | the 60 presets |
| `src/generate/field.js` | field, mask, warp: the rows and their sampling |
| `src/generate/repeat.js` | the repeat rows and matrices |
| `src/generate/geom.js`, `path.js`, `raster.js`, `glyphs.js`, `fonts.js` | marks, path output, image sampling, pixel glyphs, outline fonts |
| `src/generate/styles/` | the nine style files |
| `src/generate/lineSwell/` | `index.js` (marks), `row.js` (the row side), `labs.js` (the 17 loops), `source.js` (the engine), `waveOrganism.js`, `spec.json` |
| `src/editor/generate/` | the editor side: `generateCore.js`, `windows.js`, `labsGenerate.js`, `ModalSettings.jsx`, `GenerateLayer.jsx` |
| `src/editor/labs/Generate.jsx`, `LineSwellLabs.jsx` | the Labs rails for a style and for a board |
| `src/editor/shell/lineSwell/` | the Line Swell picker and settings windows in the Editor |

## History

- 2026-11-29: new. Line Swell was missing from the section; the generate styles had no doc.
