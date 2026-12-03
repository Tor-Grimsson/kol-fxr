---
title: Layer Effects and Vector effects
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The two effect systems that are not the filter chain: the ten Layer Effects (one SVG filter of styling effects) and the seven Vector effects (geometry changes to an outline), with their parameters, where they are added and how they render and export.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - layer-effects
  - vector-effects
sources:
  - src/editor/compose/layerEffects.js
  - src/editor/compose/vectorEffects.js
  - src/editor/compose/distressModes.js
  - src/editor/shell/windows/WindowLayerEffects.jsx
  - src/editor/ui/MenuEffects.jsx
  - src/editor/shell/Properties.jsx
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/compose/build.js
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[06-adding-and-editing-effects|adding and editing effects]]"
  - "[[07-render-export|render and export]]"
  - "[[../10-export/INDEX|export]]"
---

# Layer Effects and Vector effects

A layer carries three effect systems that do not share a list. The shader effects are the filter chain ([[01-filter-chain|filter chain]]). The two here are different in kind: **Layer Effects** style the layer's pixels with one SVG filter, **Vector effects** change the shape of its outline.

| | Layer Effects | Vector effects |
|---|---|---|
| Count | 10 | 7 |
| Takes | Any layer, and a frame | A shape or a path only |
| Instances | Five of the ten can be added more than once | One each |
| Cap | none | none |
| Drawn by | One SVG filter on the layer | The outline itself, re-derived at render and export |
| Added from | The Effects menu, Layer effects; or Layer, Layer Effects… | The Effects menu, Vector effects |

## Layer Effects (10)

The ten styling effects, in the order the Layer Effects window lists them. **Stacks** marks the five that can be added several times.

| Effect | Stacks | Settings | Main controls |
|---|---|---|---|
| Bevel / Emboss | no | 12 | Type (outer, inner, pillow, emboss), Radius, Depth, Soften, Azimuth, Elevation, highlight and shadow colour, blend and opacity |
| Outline | yes | 5 | Blend mode, Opacity, Radius, Alignment (outside, centre, inside), Color |
| 3D | no | 13 | Radius, Depth, Soften, Opacity, Diffuse, Specular, Shininess, Ambient, Azimuth, Elevation and the light colours |
| Inner Shadow | yes | 7 | Blend mode, Opacity, Radius, Offset, Intensity, Color, Angle |
| Inner Glow | no | 6 | Blend mode, Opacity, Radius, Intensity, Color, Source (Center or Edge) |
| Color Overlay | yes | 3 | Blend mode, Opacity, Color |
| Gradient Overlay | yes | 10 | Blend mode, Opacity, Type (linear, elliptical, radial, conical), start and end colours, Scale X and Y, Offset X and Y, Angle |
| Outer Glow | no | 5 | Blend mode, Opacity, Radius, Intensity, Color |
| Outer Shadow | yes | 8 | Blend mode, Opacity, Radius, Offset, Intensity, Color, Angle, Fill knocks out shadow |
| Gaussian Blur | no | 2 | Radius, Preserve alpha |

A blend mode is one of 16 (Normal, Multiply, Screen, Overlay, Darken, Lighten, Color dodge, Color burn, Hard light, Soft light, Difference, Exclusion, Hue, Saturation, Color, Luminosity). Below the fill there is no backdrop inside a filter, so a below effect (Outer Shadow, Outer Glow) always blends Normal.

Two settings belong to the layer rather than to an effect. **Scale with Object** keeps pixel settings in proportion when the layer is resized. **Fill Opacity** (0 to 100) lowers the content without its effects, so a 0 fill keeps its shadow. It is not the fill paint's own opacity.

### How they compose

All of a layer's Layer Effects become one SVG filter. The order is fixed, whatever the list says: below the fill, Outer Shadow then Outer Glow; the fill itself, which Gaussian Blur and Fill Opacity act on; above it, Color Overlay, Gradient Overlay, Inner Shadow, Inner Glow, Bevel / Emboss, 3D, Outline. Instances of one kind compose in list order. The screen and the SVG export write the same markup, and a PNG export rasterises that SVG ([[07-render-export|render and export]]).

### The window

Layer, Layer Effects… opens a window titled **Layer Effects** on the selected layer.

| Part | Does |
|---|---|
| List | All ten rows always show. The checkbox switches an effect on; switching on one that is not there adds it |
| Plus and cross on a row | On the five that stack: add another after this one, or remove this one |
| Move up, Move down | Reorder among instances of the same kind |
| Right side | The selected effect's controls |
| Scale with Object, Fill Opacity, Close | The two layer settings, and Close. There is no OK or Cancel: every edit is live |

The same ten are added one at a time from the Effects menu. A frame's inspector offers these and nothing else.

## Vector effects (7)

Vector effects move geometry. The outline is derived from the layer's nodes plus the effects at render and at export, and the nodes are never changed, so the result stays a vector: it exports as SVG and works in booleans. They apply to a shape or a path.

| Effect | Settings (range, default) |
|---|---|
| Offset path | Distance, -100 to 100, 12 |
| Smooth | Amount, 0 to 200, 100 |
| Pucker & bloat | Amount, -100 to 100, 40 |
| Twist | Angle, -720 to 720, 90 |
| Warp | Style (Arc, Bulge, Wave, Flag), Bend, -100 to 100, 40 |
| Zigzag | Size 0 to 60 (8), Ridges 4 to 200 (40), Points (Corner or Smooth) |
| Distress | Mode, Amount 0 to 80 (12), Frequency 1 to 100 (30), Smoothness 0 to 100 (20), Seed 1 to 9999 (7) |

Distress modes are 8: Print press, Noise, Jitter, Hand-drawn, Roughen, Torn edge, Ink spread, Misregister. Effects apply in the order of the table, each only when it is on. Vector effect settings take no bind dot ([[../07-parameters-and-binding/INDEX|parameters and binding]]).

On the rail a vector effect is a row without an icon. Adding one turns it on and opens its card; the eye flips it; the minus clears it and every setting, leaving the layer as it was. In the card the header chevron swaps it for another vector effect, and More has Disable effect or Enable effect, Reset to defaults and Delete effect ([[06-adding-and-editing-effects|adding and editing effects]]).

## Build notes

### Where each is stored

| | Layer Effects | Vector effects |
|---|---|---|
| Stored | `layer.effects`: `[{ id, key, enabled, params }]` | Flat keys on the layer: `offsetOn`, `offsetDist`, and so on |
| Drawn by | One SVG filter on the layer (`filter: url(#...)`) | The outline, re-derived at render and export |

### The ten, by id

`bevel`, `outline`, `threeD`, `innerShadow`, `innerGlow`, `colorOverlay`, `gradientOverlay`, `outerGlow`, `outerShadow`, `gaussianBlur`. The settings counts are the length of each entry's `params` in `src/editor/compose/layerEffects.js`. Scale with Object is `effectsRefW`; Fill Opacity is `effectsFillOpacity`. The generator is `effectsFilter()`.

### The seven, by toggle key

`offsetOn`, `smoothOn`, `puckerOn`, `twistOn`, `warpOn`, `zigzagOn`, `distressOn`. Applied in table order by `applyVectorFx`. Every toggle and range is marked `animatable: false`. The distress modes are in `src/editor/compose/distressModes.js`.

### Code map

| File | Holds |
|---|---|
| `src/editor/compose/layerEffects.js` | `LAYER_EFFECTS`, `makeEffect`, `layerEffectsOf`, `hasLayerEffects`, `effectsFilter`, `effectsFilterId` |
| `src/editor/compose/vectorEffects.js` | `VECTOR_FX_SCHEMA`, `applyVectorFx` |
| `src/editor/compose/distressModes.js` | The eight distress modes |
| `src/editor/shell/windows/WindowLayerEffects.jsx` | The Layer Effects window |
| `src/editor/ui/MenuEffects.jsx` | `VECTOR_EFFECTS` (the seven rows), the menu |
| `src/editor/shell/Properties.jsx` | The rows and the cards for both |
| `src/editor/compose/build.js` | Writes the filter into the export (`effectsFilter`) |
