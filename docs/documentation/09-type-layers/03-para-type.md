---
title: Para Type
type: reference
status: active
updated: 2026-12-03
description: "Para Type: letters drawn from anatomy numbers instead of a font file. The glyphs, the two engines, the 15 anatomy knobs, the specimen grid, and Flatten to vector."
tags:
  - project/kol-fxr
  - domain/typography
  - domain/generative
  - editor/text-layer
aliases:
  - para-type
  - paratype
  - 03-para-type
  - 07-type-family/03-para-type
  - documentation/07-type-family/03-para-type
verified: 2026-11-29
sources:
  - src/loops/paratype/glyph.js
  - src/loops/paratype/specimen.js
  - src/loops/paratype/classic.js
  - src/loops/paratype/skeleton.js
  - src/loops/paratype/presets.js
  - src/loops/paratype/flatten.js
  - src/loops/taxonomy.js
  - src/editor/labs/Parts.jsx
  - src/editor/labs/Generative.jsx
  - src/editor/shell/properties/Parameters.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/compose/state.jsx
covers:
  - the glyph set and the two engines
  - every parameter and its range
  - the single and specimen layouts, guides and anatomy
  - the 22 presets
  - Flatten to vector and the Explore pad
related:
  - "[[INDEX|Type layers]]"
  - "[[01-text-layer|Text layer]]"
  - "[[02-kinetic-type|Kinetic type]]"
  - "[[../05-generative/INDEX|Generative]]"
---

# Para Type

Para Type draws lowercase letters from numbers: x-height, stem width, how open a bowl is, how square a curve is. There is no font file. You move the numbers and the letter changes. It is a generator on a layer, not a text layer: you cannot type a word into it.

| What | Where |
|---|---|
| Add one | Tools, Type, Para Type, then Glyphs or Styles, then a preset |
| Layer type | Fills the frame when added |
| Edit it | The right rail, tabs Generate, Style and Animation |
| Not this | Tools, Paratype letter... is a window of the generator tools and is not described here; the Type screen is [[../14-type/INDEX\|Type]] |

On the File screen, pattern, loop, kinetic and generate become fills and rows. Para Type is not converted, so it stays a layer.

## The glyphs

13 lowercase letters, in order: o l i d b p q c e n h m t. The glyph is drawn by one of two engines, picked with the Engine row.

| Engine | What it is |
|---|---|
| Classic | Serif capable; the Serif and Jut length knobs only work here |
| Skeleton | The stroke skeleton |

The drawing is static: the loop number is not used, so the letter is the same at every moment. Anything that moves it is a binding on one of the parameters.

## Parameters

24 parameters. A knob appears only for the glyphs and the engine that read it (the letter l has no x-height).

| Section | Parameter | Range | Default |
|---|---|---|---|
| View | Glyph | the 13 letters | o |
| View | Engine | Classic, Skeleton | Classic |
| View | Layout | Single, Specimen | Single |
| View | Glyph set | All, Rounds, Stems, Bowls, Arches, Ascenders, Descenders (Specimen only) | All |
| View | Visible | 6, 8, 10, all (Specimen only) | all |
| View | Guides, Anatomy | off, on | off |
| Color | Background, Glyph colour | colours | `#0b0b0e`, `#e8e4dc` |
| Metrics | X-height | 40 to 220 | 100 |
| Metrics | Ascender | 60 to 260 | 150 |
| Metrics | Descender | 5 to 100 | 40 |
| Metrics | Overshoot | 0 to 20 | 4 |
| Weights | Stem width | 2 to 60 | 18 |
| Weights | Round width | 30 to 220 | 95 |
| Weights | Bowl width | 30 to 220 | 88 |
| Weights | Hairline | 0.5 to 30, step 0.5 | 6 |
| Expressive | Aperture | 0.1 to 1 | 0.7 |
| Expressive | Arch height | 0.5 to 1.05 | 0.92 |
| Expressive | Shoulder | 0 to 0.4 | 0.12 |
| Expressive | Superness | 0.1 to 1.5 | 0.5 |
| Expressive | Serif | 0 to 1 | 0 |
| Expressive | Jut length | 0 to 1, only when Serif is above 0 | 0 |
| Resolution | Segments | 6 to 200 | 48 |

The 7 View rows and Segments are never rolled by a randomise; the 14 other numbers are. The sizes are font units, with the baseline at 0.

## The specimen grid

Layout, Specimen draws a big focus glyph over the top of the frame and a grid of the glyph set below it. Glyph set picks which letters (All is 13, Rounds is o c e, Stems l i t, Bowls d b p q, Arches n m h, Ascenders l d b h t, Descenders p q), and Visible cuts the list to 6, 8 or 10. Guides draws the baseline, the x-height, the ascender and the descender on the focus glyph. Anatomy labels them. What you flatten lands where the picture was.

## Presets

22: the 13 letters under Glyphs, and 9 under Styles, each a set of the numbers above set at once.

| Style | What it changes |
|---|---|
| Neutral | Nothing; the defaults |
| Didone | Round width 95, stem width 26, arch height 0.95, shoulder 0.05, superness 0.55 |
| Geometric | Round width 110, stem width 18, arch height 0.98, shoulder 0, aperture 0.5, superness 0.5 |
| Humanist | Round width 92, stem width 16, arch height 0.88, shoulder 0.18, aperture 0.85, superness 0.6 |
| Heavy | Stem width 42, round width 110, bowl width 105, x-height 130 |
| Spindly | Stem width 4, round width 80, bowl width 78, x-height 110, hairline 2 |
| Tall | X-height 70, ascender 220, descender 70 |
| Square | Superness 1.3, aperture 0.4, arch height 0.7, shoulder 0 |
| Rounded | Superness 0.35, aperture 0.95, arch height 1 |

## Flatten to vector and Explore

| Control | Where | What it does |
|---|---|---|
| Flatten to vector | Generate tab | One way. Replaces the layer with a group of editable shapes, one for each drawn glyph, each holding the engine's real outline. The grid lines, labels, guides and anatomy are not flattened. The background becomes a rectangle unless it is off. Undo restores the layer |
| Explore | Style tab | Two dropdowns, X axis and Y axis, over the layer's range parameters, and a square pad: drag one puck to change both at once. The pair defaults to Stem width and Round width. A parameter that carries a binding is left alone |

The two axis choices are kept on the layer.

## Build notes

- Engines live in `src/loops/paratype/`. The layer type is `misc`; Para Type is the one entry of `MISC_TREE` in `src/loops/taxonomy.js`. Layer model 3 does not convert misc.
- The glyph order is `GLYPH_ORDER`. The 24 parameters are in `src/loops/paratype/glyph.js`.
- The canvas and Flatten share `glyphPlacements` in `src/loops/paratype/specimen.js`.
- Presets are in `src/loops/paratype/presets.js`. The Explore axes are kept as `_xyX` and `_xyY`; the pad is KOL's `XYPad`.
- Tools, Paratype letter... is `src/editor/shell/generate/GeneratorWindow.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/loops/paratype/glyph.js` | The loop `paratype-glyph`: parameters, gates, the draw |
| `src/loops/paratype/specimen.js` | Glyph order, filter sets, placements, guides and anatomy |
| `src/loops/paratype/classic.js` | The classic engine, the 13 glyphs |
| `src/loops/paratype/skeleton.js` | The skeleton engine |
| `src/loops/paratype/presets.js` | The 13 glyph presets and 9 styles |
| `src/loops/paratype/flatten.js` | `buildParatypeFlattenGroup` |
| `src/loops/taxonomy.js` | `MISC_TREE`, where the picker finds Para Type |
| `src/editor/labs/Parts.jsx` | The Flatten to vector button and the Explore pad |
| `src/editor/compose/state.jsx` | `flattenParatype`, the misc layer's defaults |
| `src/editor/shell/MenuBar.jsx` | Tools, Type, Para Type |
