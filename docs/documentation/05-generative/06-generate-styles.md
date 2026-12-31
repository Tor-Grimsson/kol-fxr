---
title: Generate styles and Line Swell
type: reference
status: active
updated: 2026-12-17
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
  - src/generate/lineSwell/engine/index.js
  - src/generate/lineSwell/tiles.js
  - src/generate/lineSwell/library.js
  - src/editor/generate/windows.js
  - src/editor/generate/labsGenerate.js
  - src/editor/generate/generateCore.js
  - src/editor/labs/Generate.jsx
  - src/editor/labs/LineSwellLabs.jsx
  - src/editor/labs/LineSwellHandles.jsx
  - src/editor/shell/Properties.jsx
covers:
  - the nine styles, their presets and check files
  - the field, mask, warp, jitter, repeat and frame rows
  - Line Swell forms and loops
  - the four ways a style reaches a layer
---

# Generate styles and Line Swell

The generate styles draw pictures made of marks: lines, dots, glyphs, tiles. It is not a loop family. A style is a pure function that fills a list of marks (polygons, circles, compound shapes) for a box, and the one renderer turns the marks into canvas drawing, SVG for export, or editable paths (Expand). A loop is a function of time; a style has no clock.

## The nine styles

Counted on 2026-11-29. The list holds a tenth entry, the Line Swell vehicle, described below.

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

The 60 presets are the user's reference set, one per reference picture, named by the picture (Eclipse, Confluence, Counterform for line screen). Each carries the frame it was drawn at and a 128 px inset on black.

## ASCII character sets

The ASCII style picks its characters from the ASCII effect's list, `CHARSETS` in `src/filters/fxAscii.js`; the effect and the looping ASCII field read the same list, so there is one list of character sets in the app (plan 88, 2026-12-03).

| Set | Characters, dark to bright |
|---|---|
| Classic | ` .:-=+*#%@` |
| Extended | 70 characters, space to `$` |
| Blocks | ` ░▒▓█` |
| Blocks fine | ` .:░▒▓█` |
| Minimal, Binary, Hex, Katakana, Strokes | the effect's own |
| Dots, Data, Glyphs | the style's old sets, moved into the list |

The style's Ramp preset menu (key `charset`) and the Generate window's Ramp presets list every set; Custom draws the typed Ramp. A file saved before stored its pick as `rampPreset`; it is read at draw time and its `blocks` reads as Blocks fine, the set it drew, so old files draw as they did.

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

A style becomes a `generate` layer: its params flat on the layer (`genStyle`, `genPreset`, `genLabel` and the style's keys). In layer model 3 it is a row, not a layer: `generate` and `repeat` are content rows added from the Effects menu.

| Where | How | Styles offered |
|---|---|---|
| Editor, Effects menu | Generate: Screens (line screen, dot screen, ASCII, stipple), Arrays (stripe array, radial array, tiling); opens the Generate window, whose settings write the same params | 7 windows styles, mosaic as a Tile choice under Stipple |
| Editor, Tools menu | Generate..., Repeat..., Paratype letter... open the generator windows | the same |
| Labs | the Generate row of the left rail lists the entries of `STYLES`; a page opens the style with its Style and Preset dropdowns and its own rows, without Warp, Randomness, Repeat or Frame (`labsSchema`) | all, including symbol grid |
| Randomiser | Generate, then the row Generate on the generator list: the dice picks a style, a preset of it, then rolls it (`randomGenerate`) | all |

Symbol grid has no entry in the Generate window's style list, so only Labs and the Randomiser reach it.

A generate layer's marks are the same list everywhere: `generateMarks` feeds the canvas, the export and Expand, so none of them can differ. The picture is drawn at the editor's square baseline and scaled into the layer's box by Fit.

Rolls keep a style's look. `rollGenerate` rolls the visible rows and never rolls a style's held keys or the source pickers (a field source, a linked layer, text), which would leave the picture blank; it re-rolls a blank result.

## A picture of your own in Labs

In Labs a Line Swell board or a Generate style keeps a picture or a clip on itself (`layer.picture`: the address, Fill or Fit, size and place). Every copy of the piece draws from it: the stage, the export, Preview, the Randomiser tab and a saved file, which holds the picture inside.

| Tool | With a picture |
|---|---|
| Swell, Warp, Radial, Moire, Upload, Relief, Inverted | Read it in place of the lit ball |
| The thirteen other line marks (Blinds and the Gen group) | Source gains Image, with Contrast and Steps while it is picked |
| Piano shape, and Swell with Keys on | Dark draws the full block, mid the narrower one, light the hairline |
| Line screen, dot screen, ASCII, stipple, mosaic, symbol grid | Source, Image; the preset's second source, mask and warp are put aside |
| Radial array | Source, Image also turns on rays and Width by field, the only way it reads one |
| Stripe array, tiling, Pinch, Flow, Rotor, Vortex, Gradient | Read no picture |

Off the picture there is no ink. Changing tool hands the picture on; Remove gives back what the piece drew before. A clip plays with the transport, muted; the export draws the clip's frame at each of its own.

## Motion

One value swings about where it is set, or runs through its range, once a loop: Motion picks the value, Kind is Swing or Run, Amount how far. Every Line Swell mark and picture board has it in Labs, and so has every Generate style, under Animation. A swing always closes; a run closes only on whole turns. Amount can be bound like any slider.

While a Generate style plays it is drawn on a canvas, its marks filled 64 at a time; a still one and the export are the one path. Line screen and radial array read their field in longer steps when a frame takes over 25 ms.

## Line Swell

Line Swell is a set of boards from the user's canvas: families of swelling lines drawn from a source shape, a letter, a photo or a library mark. The engine is his reorganized canvas ("Line Swell organized", 2026-11-21) in one module per family: `core` (the field and the line builder), `swell` (the gen and image effects and the gradient), `line` (the seven line effects), `osc` (Wave and Keys), `roll` (Randomise) and `export` (a mark in a frame). The spec holds each form's panel, built from the boards' `data-props`. Two of the ticket's calls are taken: every swell effect takes direct values with one range per shared control, and colour is one Colors choice (preset, six palettes, custom) on every effect. The first canvas's engine is kept as a fixture so a file saved on it is checked to draw as it did.

| Part | Count | What |
|---|---|---|
| Forms | 25 | Swell (the first canvas's master), Blinds, Warp, Radial, Moire, Pinch, Flow, Rotor, Vortex; Gen: Sun, Steps, Keys, Hex, Ridge, Glyph, Pulse, Telescope, Taper, Dash, Piano shape half, Piano shape; Image: Upload, Relief, Inverted; Gradient |
| Form presets | 24 | the References page, redrawn: Swell 18, Blinds 3, Warp 2, Pinch 1 |
| Picker tiles | 30 | six groups: Swell 4, Half 3, Line effects 7, Gen 12, Image 3, Gradient 1 |
| Loops | 8 | boards that move or sit still: Wave loop, Keys loop, Spikes, Ribbon, Center bars, Capsules, Band, Manual home |
| Labs loops | 33 | 25 forms plus 8 loops, as `lineswell-*` loop definitions in the registry (57 presets) |

Two ways in:

1. As a row. Effects, Line Swell opens a picture picker of the 30 tiles. A pick adds a content row `{ type: 'lineSwell', params: { form, values } }`. The row draws as the single generate style `lineSwell` (`vehicleOf`), so the canvas, export and Expand go through the generate pipeline. The source is the layer: its outline for a shape or path, its first character for a text layer, its image fill for a photo.
2. As a loop. The 33 Labs loops are in the Line Swell type of the Generative tree; Labs draws a board page as picture tiles above the board's own panel and a Line Swell loop sets the transport's length. The Editor reaches the moving ones through Effects, Generate, Motion.

The panel is the board's, in its own names. In Labs its Ink and Ground take a gradient; a colour picked on one makes the palette custom, and a palette takes the gradients off. Every form but Swell has a Sheet section: Variant loads a tile of the form's sheet, all of its values (0 the form's settings, then 12 generated variations, 24 on Piano shape half, Piano shape, Flow, Rotor and Gradient, then the reference marks filed under the effect, then the slots saved in the file); Save keeps the settings as one more tile, Remove takes away the saved tile the number is on; an effect row keeps its slots in the file, a Labs loop in the app's settings (`lineSwellSlots`), since a preset link seeds a fresh layer. In Labs the board's drag handles sit over the canvas: the solid cut's two on an effect with a solid part, pinch's pole, the gradient's two stops; a drag writes solid and solidTurn, position, or gradientAngle with start and end once on release, one undo step. The Editor draws the same handles over a selected layer's Line Swell effect row while the row's settings are open (portalled onto the canvas); the drag writes the row's values the same way. A rotated layer's handles sit off the turned drawing. The image effects, and Warp, Radial and Moire, take a Library mark (one of the 151 in the library) as their picture; an image effect on a photo layer reads the photo. Gradient's preset loads the named effect's settings onto its own controls. A 1200 by 800 layer is the board; any other layer takes the board's 800 square centred, scaled by the shorter side over 800.

## Checks

| Check | Holds |
|---|---|
| Field | each field source against its formula at 5 points; Steps 4 gives exactly 4 values |
| Controls | jitter, smoothing, round ends: zero is identity, one seed is one picture |
| ASCII | ramp order, vector only, speed; the 9 presets and a saved file on each old ramp name draw byte-identical SVG to before the one list |
| Stipple | stipple keeps its spacing; mosaic is vector |
| Letter | the letter mask against a real font |
| Line Swell | every form draws; every preset draws its reference path |
| Line Swell motion | the moving boards against the canvas's live engine |
| Line Swell engine | the reorganized canvas against the engine: the 10 shared boards and the 16 new forms at their defaults, every sheet tile, a file saved on the first engine, a slot kept in a file |
| Line Swell export | a mark at the 9 ratios against the canvas's export frame |
| Line Swell photo mark | a mark exported from a photo source on the canvas's path, point for point within 0.01 px |

The whole set runs with `pnpm checks`.

## History

- 2026-12-17: plan 104. A picture or a clip of your own in Labs' Line Swell and Generate, Motion on every mark and style.
- 2026-11-29: new. Line Swell was missing from the section; the generate styles had no doc.
- 2026-12-03: plan 88 W2. The ASCII style reads the effect's `CHARSETS`; its own `RAMPS` retired.
- 2026-11-29: plan 76 W4. The engine is the reorganized canvas's, 16 new forms (Gen, Image, Gradient), sheets and slots, the library as a source.

## Build notes

Style folder: `src/generate/`. Style list and helpers: `STYLES`, `schemaFor` in `src/generate/index.js`. Presets: `src/generate/presets.js`. The Generate window's style list `STYLE_IDS` is in `src/editor/generate/windows.js`. `layerModel.js` lists `generate` and `repeat` as content rows. `generateMarks` is in `src/editor/generate/generateCore.js`.

Line Swell: engine `src/generate/lineSwell/engine/` (from the canvas's `line-swell.js`); `spec.json` built by `src/generate/lineSwell/spec/build.mjs`; first-canvas fixture `src/generate/lineSwell.first.fixture/`; `vehicleOf` in `row.js`; sheets in `tiles.js`; board page `LineSwellLabs.jsx`; drag handles `src/editor/labs/LineSwellHandles.jsx` (Labs) and `src/editor/shell/Properties.jsx` (Editor); library `public/tune/svg-library.json`.

### Checks

| File | Holds |
|---|---|
| `src/generate/field.check.mjs` | each field source against its formula at 5 points; Steps 4 gives exactly 4 values |
| `src/generate/controls.check.mjs` | jitter, smoothing, round ends: zero is identity, one seed is one picture |
| `src/generate/ascii.check.mjs` | ramp order, vector only, speed; the 9 presets and a saved file on each old ramp name draw byte-identical SVG to before the one list (hashes in the file) |
| `src/generate/stipple.check.mjs` | stipple keeps its spacing; mosaic is vector |
| `src/generate/letter.check.mjs` | the letter mask against a real font |
| `src/generate/lineSwell.check.mjs` | every form draws; every preset draws its reference path |
| `src/generate/lineSwell.motion.check.mjs` | the moving boards against the canvas's live engine, fixtures in `src/generate/lineSwell.motion.fixture/` |
| `src/generate/lineSwell.engine.check.mjs` | the reorganized canvas (`src/generate/lineSwell.organized.fixture/`) against the engine: the 10 shared boards and the 16 new forms at their defaults, every sheet tile, a file saved on the first engine, a slot kept in a file |
| `src/generate/lineSwell.export.check.mjs` | a mark at the 9 ratios against the canvas's export frame |
| `src/generate/lineSwell.photoMark.check.mjs` | a mark exported from a photo source on the canvas's path, point for point within 0.01 px |

Run any with `node <path>`; the whole set runs with `pnpm checks`.


### Code map

| File | Holds |
|---|---|
| `src/generate/index.js` | `STYLES`, `schemaFor`, `paramsFor`, `presetsOf`, `renderGenerate`, jitter and repeat |
| `src/generate/presets.js` | the 60 presets |
| `src/generate/field.js` | field, mask, warp: the rows and their sampling |
| `src/generate/repeat.js` | the repeat rows and matrices |
| `src/generate/geom.js`, `path.js`, `raster.js`, `glyphs.js`, `fonts.js` | marks, path output, image sampling, pixel glyphs, outline fonts |
| `src/generate/styles/` | the nine style files |
| `src/generate/lineSwell/` | `index.js` (marks), `row.js` (the row side), `labs.js` (the 33 loops), `engine/` (the engine), `tiles.js` (the sheets), `library.js` (a library mark as a source), `waveOrganism.js`, `spec.json` |
| `src/editor/generate/` | the editor side: `generateCore.js`, `windows.js`, `labsGenerate.js`, `ModalSettings.jsx`, `GenerateLayer.jsx` |
| `src/generate/picture.js`, `motion.js` | a picture as a field, how a style reads one; one value in motion |
| `src/editor/generate/usePicture.js` | a piece's own picture or clip, read in before it draws |
| `src/editor/labs/FromPicture.jsx`, `PictureRow.jsx`, `picture.js` | Labs' From a picture, the picture's row, the hand-over between tools |
| `src/editor/labs/Generate.jsx`, `LineSwellLabs.jsx` | the Labs rails for a style and for a board |
| `src/editor/shell/lineSwell/` | the Line Swell picker and settings windows in the Editor |
