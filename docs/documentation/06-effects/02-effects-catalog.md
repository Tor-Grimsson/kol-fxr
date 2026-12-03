---
title: Effects catalog
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: Every shader effect the Effects menu offers, 73 in 13 categories, with its label, id and tier, plus the preset each one carries and the second menu (Live Filters) that lists the same 73.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - effects-catalog
  - effect-catalog
sources:
  - src/filters/index.js
  - src/editor/compose/inspectors/effectCategories.js
  - src/editor/shell/Properties.jsx
  - src/editor/shell/MenuBar.jsx
  - src/filters/pixi/defs.js
  - src/filters/gl/catalog.js
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[06-adding-and-editing-effects|adding and editing effects]]"
---

# Effects catalog

The **Shader effects** submenu of the Effects menu lists 73 filters in 13 categories (32 Canvas-2D, 35 Pixi, 6 GL engine). A layer that cannot host a GL engine sees 67, the 6 engines left out ([[01-filter-chain|filter chain]]). Two or more selected layers also see 67.

The table's order is the menu's. A filter appears once, under the first category that names it, so `fx-rgb`, `fx-posterize` and `fx-threshold`, which the Post-processing category also names, are listed under Color adjustments, Artistic effects and Utility.

Tier: **C** Canvas-2D ([[03-canvas-tier|canvas tier]]), **P** Pixi GPU ([[04-pixi-tier|Pixi tier]]), **G** GL engine ([[05-gl-engine-tier|GL engine tier]]).

## Halftone (5)

| Label | Id | Tier | Note |
|---|---|---|---|
| Halftone Dither | `fx-halftone-dither` | C | Takes sweeps |
| ASCII | `fx-ascii` | C | Takes sweeps |
| Bitmap | `fx-bitmap` | C | Takes sweeps |
| Riso | `fx-riso` | C | Two inks over paper, dots or a maze screen |
| Growing line | `fx-growth` | C | One closed line grows over the picture; animated |


## Scanline (1)

| Label | Id | Tier | Note |
|---|---|---|---|
| Scanline | `scanline` | C | Takes sweeps |


## CRT (4)

| Label | Id | Tier | Note |
|---|---|---|---|
| Disco | `gl-disco` | G | |
| Slitscan | `gl-slitscan` | G | |
| Rutt-Etra | `gl-scan` | G | The one engine with camera drag |
| Trails | `gl-trails` | G | |


## Refraction (4)

| Label | Id | Tier | Note |
|---|---|---|---|
| Lens | `gl-lens` | G | |
| Distortion | `gl-distort` | G | |
| Chromatic Aberration | `fx-chromatic` | C | |
| Glass | `glass` | C | |


## Color adjustments (16)

| Label | Id | Tier |
|---|---|---|
| HSL | `fx-hsl` | C |
| HSV | `fx-hsv` | C |
| Brightness | `fx-brightness` | C |
| Contrast | `fx-contrast` | C |
| RGB | `fx-rgb` | C |
| Invert | `fx-invert` | C |
| Sepia | `fx-sepia` | C |
| Grayscale | `fx-grayscale` | C |
| Enhance | `fx-enhance` | C |
| Adjustment | `filter-adjustment` | P |
| HSL Adjustment | `filter-hsl-adjustment` | P |
| Color Gradient | `filter-color-gradient` | P |
| Color Map | `filter-color-map` | P |
| Color Overlay | `filter-color-overlay` | P |
| Color Replace | `filter-color-replace` | P |
| Multi Color Replace | `filter-multi-color-replace` | P |


## Blur/Sharpen (7)

| Label | Id | Tier |
|---|---|---|
| Blur | `fx-blur` | C |
| Radial Blur | `filter-radial-blur` | P |
| Zoom Blur | `filter-zoom-blur` | P |
| Motion Blur | `filter-motion-blur` | P |
| Kawase Blur | `filter-kawase-blur` | P |
| Tilt Shift | `filter-tilt-shift` | P |
| Backdrop Blur | `filter-backdrop-blur` | P |

`fx-sharpen` is named in the Blur/Sharpen category but no filter has that id, so there is no Sharpen row. Sharpening comes from Enhance and Convolution.


## Distortion (4)

| Label | Id | Tier |
|---|---|---|
| Displacement Map | `filter-displacement` | P |
| Twist | `filter-twist` | P |
| Bulge/Pinch | `filter-bulge-pinch` | P |
| Shockwave | `filter-shockwave` | P |


## Artistic effects (13)

| Label | Id | Tier |
|---|---|---|
| Pixelate | `fx-pixelate` | C |
| Posterize | `fx-posterize` | C |
| Solarize | `fx-solarize` | C |
| Emboss | `fx-emboss` | C |
| Noise | `fx-noise` | C |
| ASCII Grid | `filter-ascii` | P |
| Cross Hatch | `filter-cross-hatch` | P |
| Dot Screen | `filter-dot` | P |
| CRT | `filter-crt` | P |
| Old Film | `filter-old-film` | P |
| Glitch | `filter-glitch` | P |
| RGB Split | `filter-rgb-split` | P |
| Simplex Noise | `filter-simplex-noise` | P |


## Lighting (5)

| Label | Id | Tier |
|---|---|---|
| Bloom | `filter-bloom` | P |
| Advanced Bloom | `filter-advanced-bloom` | P |
| Glow | `filter-glow` | P |
| God Ray | `filter-godray` | P |
| Simple Lightmap | `filter-simple-lightmap` | P |


## Stylize (4)

| Label | Id | Tier |
|---|---|---|
| Bevel | `filter-bevel` | P |
| Drop Shadow | `filter-drop-shadow` | P |
| Outline | `filter-outline` | P |
| Reflection | `filter-reflection` | P |


## Utility (2)

| Label | Id | Tier |
|---|---|---|
| Threshold | `fx-threshold` | C |
| Convolution | `filter-convolution` | P |


## Post-processing (7)

| Label | Id | Tier | Note |
|---|---|---|---|
| Edge Detect | `fx-edge` | C | |
| Pixel Sort | `fx-pixelsort` | C | |
| Mirror | `fx-mirror` | C | |
| Kaleidoscope | `fx-kaleido` | C | |
| Blocks | `fx-blocks` | C | Block corruption |
| Media motion | `fx-media` | C | Pinned to the first stage |
| Slice wave | `fx-slice-wave` | C | The picture cut into cells, a band zooms them; animated |


## Dither (1)

| Label | Id | Tier | Note |
|---|---|---|---|
| Dither | `dither` | C | Reaction-diffusion (Gray-Scott) seeded from the picture; animated |

The category is labelled Dither, and it holds only `dither`. Each effect has one name: the Halftone category's `fx-halftone-dither` is Halftone Dither, `fx-chromatic` is Chromatic Aberration beside the pixi tier's RGB Split, and the pixi tier's `filter-ascii` is ASCII Grid beside `fx-ascii`'s ASCII.


## Counts

| Check | Result |
|---|---|
| Categories | 13 |
| Rows in the table | 73 (5+1+4+4+16+7+4+13+5+4+2+7+1) |
| Canvas-2D | 32 |
| Pixi | 35 |
| GL engine | 6 |
| Registered but not in the menu | 0 |
| Named in a category but not registered | 1 (`fx-sharpen`) |


## Presets

Seven filters carry one setting that the effect card shows as **Preset**, above the tabs. Picking one writes that setting, and for Glass also writes its whole look.

| Filter | Preset setting |
|---|---|
| Halftone Dither (`fx-halftone-dither`) | `mode` |
| ASCII (`fx-ascii`) | `algorithm` |
| Bitmap (`fx-bitmap`) | `palette` |
| Glass | `pattern` |
| Scanline | `look` |
| Dither (`dither`) | `palette` |
| Lens | `type` |

ASCII's character sets (`charset`, the Density algorithm) are `CHARSETS` in `src/filters/fxAscii.js`, the one list the looping ASCII field and the generate ASCII style also read: Classic, Extended, Blocks, Blocks fine, Minimal, Binary, Hex, Katakana, Strokes, Dots, Data, Glyphs. Since plan 88 (2026-12-03) it holds the generate style's old sets too.

## The second menu: Live Filters

The menu bar's **Layer** menu has **Live Filters**, a submenu over the selected layer that adds the same filters in 13 groups of its own. A filter is listed once, with "…" after its label, and a check marks the ones already in the chain. **None** at the top clears the chain. One label differs from the Effects menu: `fx-blur` reads Gaussian Blur.

| Group | Rows |
|---|---|
| Blur | 9 |
| Sharpen | 2 |
| Distort | 13 |
| Noise | 3 |
| Lighting | 3 |
| Colors | 22 |
| (divider) | |
| Halftone | 8 |
| Scanline | 1 |
| CRT | 4 |
| Refraction | 1 |
| Dither | 1 |
| Stylize | 3 |
| Post-processing | 3 |
| Total | 73 |

On a layer that cannot host an engine, or that already has one, the engine rows are not listed. With no layer selected the whole catalog shows, greyed.

## Build notes

### Where the lists come from

`FILTERS` in `src/filters/index.js` has 73 entries, read from the running app. The Preset setting is `PRESET_PARAM` in `src/editor/compose/inspectors/effectCategories.js`. The Live Filters groups are `LIVE_FILTER_GROUPS` in the same file.

### Code map

| File | Holds |
|---|---|
| `src/filters/index.js` | `FILTERS`, `filterById` |
| `src/editor/compose/inspectors/effectCategories.js` | The categories (`CATEGORIES`, `FX_RACK_GROUPS`), `flatCategories`, `PRESET_PARAM`, `LIVE_FILTER_GROUPS` |
| `src/editor/shell/Properties.jsx` | Builds the Shader effects submenu from `flatCategories` |
| `src/editor/shell/MenuBar.jsx` | Builds Live Filters |
| `src/editor/shell/LiveFilterRows.jsx` | `useEffectTarget`: the layer a menu pick lands on |
| `src/filters/pixi/defs.js`, `src/filters/gl/catalog.js` | The Pixi and GL entries |
