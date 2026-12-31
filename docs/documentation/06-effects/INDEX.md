---
title: Effects
type: index
status: active
updated: 2026-12-31
verified: 2026-11-29
description: The three effect systems a layer carries (shader effects in the filter chain, Layer Effects, Vector effects), every effect the menu offers, how they are added and edited, and how they render and export.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - effects
  - 04-effects
  - documentation/04-effects/INDEX
sources:
  - src/editor/compose/filterChain.js
  - src/editor/compose/layerEffects.js
  - src/editor/compose/vectorEffects.js
  - src/editor/compose/inspectors/effectCategories.js
  - src/editor/shell/Properties.jsx
  - src/filters/index.js
related:
  - "[[../05-generative/INDEX|generative]]"
  - "[[../15-tuner/07-the-tune-effect|Tune effect]]"
  - "[[../07-parameters-and-binding/INDEX|parameters and binding]]"
  - "[[../10-export/INDEX|export]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[02-effects-catalog|effects catalog]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[06-adding-and-editing-effects|adding and editing effects]]"
  - "[[07-render-export|render and export]]"
  - "[[08-sweeps|sweeps]]"
  - "[[09-layer-and-vector-effects|Layer Effects and Vector effects]]"
  - "[[../04-editor/03-layers|layers]]"
---

# Effects

An effect changes how a layer looks without being the layer. In the Editor they live in the **Effects** section of the right rail, under the layer's Appearance, Fill and Stroke. A layer can carry three kinds of effect at once, and each is its own system with its own limits.

| System | Count | What it does | Doc |
|---|---|---|---|
| Shader effects | 66, 8 per layer | Image filters over the layer's pixels, in three tiers | [[01-filter-chain\|filter chain]] |
| Layer Effects | 10 | Shadows, glows, overlays, bevel, outline, 3D, blur, as one SVG filter | [[09-layer-and-vector-effects\|Layer Effects and Vector effects]] |
| Vector effects | 7 | Geometry changes to a shape's or path's outline | [[09-layer-and-vector-effects\|Layer Effects and Vector effects]] |

The Effects menu also adds rows that are not filters: Pattern, Kinetic type, Motion, Generate, Repeat, Morph and Line Swell. They draw in the layer or change how it draws. Their rows are tabled in [[../04-editor/03-layers|layers]]. A tuned layer also has a Tune row, opened from the layer's own menu. Two of the rows have their homes in other sections:

| Entry | What it adds | Where it is described |
|---|---|---|
| Line Swell | Opens a picker of 30 tiles (made from 25 forms) in six groups (Swell 4, Half 3, Line effects 7, Gen 12, Image 3, Gradient 1). A pick adds a Line Swell row to the layer | [[../05-generative/INDEX\|generative]] |
| Tune | Opened from the layer's menu, not the Effects menu; Done writes a Tune row that draws the tuned form | [[../15-tuner/07-the-tune-effect\|Tune effect]] |

How all of them are added, ordered and edited is in [[06-adding-and-editing-effects|adding and editing effects]].

## The docs

| Doc | What it holds |
|---|---|
| [[01-filter-chain\|01 filter chain]] | The stage shape, the cap of 8, the one-engine rule, tier order, old chains |
| [[02-effects-catalog\|02 effects catalog]] | All 77 shader effects by menu category: what each does, its tier, and every place it is reached |
| [[03-canvas-tier\|03 canvas tier]] | The 32 Canvas-2D filters: Amount, still stages, filters worth knowing |
| [[04-pixi-tier\|04 Pixi tier]] | The 35 GPU filters, by group, and how they composite |
| [[05-gl-engine-tier\|05 GL engine tier]] | The 6 3D engines: one per layer, last in the chain, camera drag |
| [[06-adding-and-editing-effects\|06 adding and editing effects]] | The Effects menu, the rows, the effect card, ordering, the other ways in |
| [[07-render-export\|07 render and export]] | Which layers get a chain, preview resolution, how export reads the canvas |
| [[08-sweeps\|08 sweeps]] | Stacked moving wavefronts on four filters |
| [[09-layer-and-vector-effects\|09 Layer Effects and Vector effects]] | The ten and the seven, their parameters, their window and rows |

## Counts

66 shader effects, five of them with a Style, drawn by 77 filters (32 Canvas-2D, 35 Pixi, 6 GL engine, 4 FX's GPU); 10 Layer Effects; 7 Vector effects; 5 sweep presets; 5 sweep shapes; 3 sweep targets. Read from the code on 2026-12-21.

## Build notes

### Where things are

| Folder | Holds |
|---|---|
| `src/filters/` | The registry (`index.js`), the Canvas-2D filters, `sweeps.js`, `fxCore.js` |
| `src/filters/pixi/` | `defs.js` (data), `adapter.js`, `pipeline.js` |
| `src/filters/gl/` | `catalog.js` (data), `host.js`, one engine file per effect |
| `src/editor/compose/` | `filterChain.js`, `layerEffects.js`, `vectorEffects.js`, `LayerRenderer.jsx`, `build.js` |
| `src/editor/compose/inspectors/` | `effectCategories.js`: the menu's categories and the host rule |
| `src/editor/shell/` | `Properties.jsx` (the rows), `properties/Effects.jsx` (the card's parts), `windows/WindowLayerEffects.jsx` |
| `src/editor/ui/` | `MenuEffects.jsx`, `PickerEffects.jsx`, `effectPictures.js`, `PopoverEffect.jsx` |
| `src/packs/effects.js` | The effects pack: registers the catalog and the two lazy loaders |

### Where each system is stored

| System | Stored at |
|---|---|
| Shader effects | `layer.filters`, the filter chain |
| Layer Effects | `layer.effects` |
| Vector effects | Flat keys on the layer |

`FILTERS` has 66 entries, one an effect; `filterById` finds all 77 filters, styles included (`src/filters/families.js`).
