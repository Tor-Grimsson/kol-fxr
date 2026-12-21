---
title: Effects catalog
type: reference
status: active
updated: 2026-12-21
verified: 2026-12-21
description: Every shader effect, 77 in 13 categories, one row each with what it does, its tier and every menu or window path that reaches it (Editor, Live Filters, Labs, Randomiser, FX), plus FX's own presets, the Preset setting and the Live Filters menu.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - effects-catalog
  - effect-catalog
sources:
  - src/filters/index.js
  - src/filters/fxGpu.js
  - src/editor/compose/inspectors/effectCategories.js
  - src/editor/shell/Properties.jsx
  - src/editor/shell/MenuBar.jsx
  - src/filters/pixi/defs.js
  - src/filters/gl/catalog.js
  - src/fx/settings.js
  - src/fx/palettes.js
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[06-adding-and-editing-effects|adding and editing effects]]"
  - "[[../21-fx/01-the-screen|The FX screen]]"
  - "[[../05-generative/07-labs|Labs]]"
  - "[[../05-generative/08-randomiser|Randomiser]]"
---

# Effects catalog

The one list of every shader effect: 77 filters in 13 categories (32 Canvas-2D, 35 Pixi, 6 GL engine, 4 FX's GPU). Each row says what the effect does, its tier, and every place it is reached with the menu or window path. The screens' own docs link here instead of keeping lists of their own.

A layer that cannot host a GL engine sees 71, the 6 engines left out ([[01-filter-chain|filter chain]]). Two or more selected layers also see 71.

## Where effects are reached

| Surface | Path | What it lists |
|---|---|---|
| Editor | Effects section's + menu (or the menu bar's Effects menu), **Shader effects**, then a category | All 77 by the 13 categories below, in the table's order |
| Editor, Layer menu | **Live Filters**, then a group | The same 77 in 13 groups of its own, see Live Filters below |
| Editor, other kinds | Effects + menu, **Layer effects** and **Vector effects** | Not shader effects; see [[09-layer-and-vector-effects|Layer Effects and Vector effects]] |
| Labs | Left rail, **Effects**, then a family; the rack families sit under **FX rack** | The 77 by the families of the rail ([[../05-generative/07-labs|Labs]]) |
| Labs, a generator | Style tab, **Post-Processing**, **Add FX** | The Canvas-2D and FX's GPU effects, up to 8, less Media motion |
| Randomiser | Live panel, **Effects** tab, **Add effect**, then a category | The same categories as the Editor; engines only on a layer that hosts one ([[../05-generative/08-randomiser|Randomiser]]) |
| FX | Right rail, the tabs **Dither**, **ASCII**, **Halftone**, **Glitch**, **Art**, **More**; Post Process stacks any of them | The tabs hold 25 of them; More holds every other Editor Shader effect, the 6 GL engines included ([[../21-fx/01-the-screen|The FX screen]]) |
| FX, Place | FX **File** menu, **Place** | Puts the FX source and stack in as one layer of the last open Editor file, its effects as that layer's Shader effects. With no Editor file open it reads **Place in a new design** |
| Monitor | none | Its modules are patch modules, not the filter catalog |
| Type | none | Its Effects are Tune and Ink, not shader effects ([[../14-type/01-the-screen|Type]]) |

The table's order is the Editor menu's. A filter appears once, under the first category that names it, so `fx-rgb`, `fx-posterize` and `fx-threshold`, which Post-processing also names, are listed under Color adjustments, Artistic effects and Utility.

Tier: **C** Canvas-2D ([[03-canvas-tier|canvas tier]]), **P** Pixi GPU ([[04-pixi-tier|Pixi tier]]), **G** GL engine ([[05-gl-engine-tier|GL engine tier]]), **F** FX's GPU: FX's own engine (`src/fx/engine/pipeline.js`), which draws the same frame in the Editor as on the FX screen.

In the Where column, "Editor" is the Shader effects submenu; the Live Filters group follows where the filter has one.

## Halftone (9)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Halftone Dither | `fx-halftone-dither` | C | Turns the picture into a screen of dots, lines or dither marks sized by tone, in one of several modes. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Halftone tab |
| ASCII | `fx-ascii` | C | Redraws the picture as a grid of text characters picked by brightness, with algorithms and character sets. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: More tab > Halftone |
| Bitmap | `fx-bitmap` | C | Draws the picture as a one-colour bitmap halftone field from its luma, with a palette. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Halftone tab |
| Riso | `fx-riso` | C | Splits the picture by tone into two inks over paper, each on its own dot or maze screen. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Halftone tab |
| Growing line | `fx-growth` | C | Grows one closed line over the picture, packed tighter where it is darker; animated. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Halftone tab |
| FX Dither | `fx-gpu-dither` | F | FX's Dither: 25 modes (error diffusion or ordered matrices), a palette and optional bloom, on FX's own engine. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Dither tab |
| FX ASCII | `fx-gpu-ascii` | F | FX's ASCII: a GPU glyph pass with 9 presets of character ramps and colour options, on FX's own engine. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: ASCII tab |
| FX Dots | `fx-gpu-dots` | F | FX's Dots: a GPU dot screen with cell, angle, dot size and shape, ink and paper, on FX's own engine. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Halftone tab, Dots |
| FX Adjust | `fx-gpu-adjust` | F | FX's source settings (Brightness, Contrast, Saturation), run on FX's own engine; what Place puts first on a layer. | Editor: Shader effects > Halftone; Layer menu > Live Filters > Halftone; Labs: Effects > Halftone; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Halftone; FX: Input Source rail, Adjustments |

## Scanline (1)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Scanline | `scanline` | C | Draws marks along scan lines, sized by the picture's luma, with a Preset of looks. | Editor: Shader effects > Scanline; Layer menu > Live Filters > Scanline; Labs: Effects > Scanline; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Scanline; FX: Glitch tab |

## CRT (4)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Disco | `gl-disco` | G | Kaleidoscope and mirror with pan, zoom and spin, and a 70s palette lock. | Editor: Shader effects > CRT (a layer that hosts an engine); Layer menu > Live Filters > CRT; Labs: Effects > CRT; Randomiser: Effects > Add effect > CRT; FX: More tab > CRT |
| Slitscan | `gl-slitscan` | G | Takes a slit across the time axis and smears it; best on a moving source. | Editor: Shader effects > CRT (a layer that hosts an engine); Layer menu > Live Filters > Distort; Labs: Effects > CRT; Randomiser: Effects > Add effect > CRT; FX: More tab > CRT |
| Rutt-Etra | `gl-scan` | G | Rutt-Etra scan-line relief in 3D, the one engine with camera drag. | Editor: Shader effects > CRT (a layer that hosts an engine); Layer menu > Live Filters > CRT; Labs: Effects > CRT; Randomiser: Effects > Add effect > CRT; FX: More tab > CRT |
| Trails | `gl-trails` | G | Phosphor feedback: each frame decays into the next with taps, spacing and transform. | Editor: Shader effects > CRT (a layer that hosts an engine); Layer menu > Live Filters > CRT; Labs: Effects > CRT; Randomiser: Effects > Add effect > CRT; FX: More tab > CRT |

## Refraction (4)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Lens | `gl-lens` | G | A refracting surface over the picture: Glass, Ripple, Ice, Mirror, Kaleido or Waves. | Editor: Shader effects > Refraction (a layer that hosts an engine); Layer menu > Live Filters > Distort; Labs: Effects > Refraction; Randomiser: Effects > Add effect > Refraction; FX: More tab > Refraction |
| Distortion | `gl-distort` | G | Pointer or auto-path displacement with RGB shift, and a cursor record and replay. | Editor: Shader effects > Refraction (a layer that hosts an engine); Layer menu > Live Filters > Distort; Labs: Effects > Refraction; Randomiser: Effects > Add effect > Refraction; FX: More tab > Refraction |
| Chromatic Aberration | `fx-chromatic` | C | Pulls the colour channels apart, as a lens fringe does. | Editor: Shader effects > Refraction; Layer menu > Live Filters > Colors; Labs: Effects > Refraction; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Refraction; FX: Glitch tab |
| Glass | `glass` | C | Refracts the picture through a sheet of glass, with a pattern per look. | Editor: Shader effects > Refraction; Layer menu > Live Filters > Refraction; Labs: Effects > Refraction; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Refraction; FX: More tab > Refraction |

## Color adjustments (16)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| HSL | `fx-hsl` | C | Shifts hue, saturation and lightness. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| HSV | `fx-hsv` | C | Shifts hue, saturation and value. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Brightness | `fx-brightness` | C | Makes the picture lighter or darker. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Contrast | `fx-contrast` | C | Widens or narrows the gap between lights and darks. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| RGB | `fx-rgb` | C | Scales the red, green and blue channels on their own. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: Art tab |
| Invert | `fx-invert` | C | Flips every colour to its opposite. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Sepia | `fx-sepia` | C | Tints the picture to a brown, aged tone. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: Art tab |
| Grayscale | `fx-grayscale` | C | Removes colour, leaving grey. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Enhance | `fx-enhance` | C | Sharpens and evens out the picture's tones. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Sharpen; Labs: Effects > FX rack > Color adjustments; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Adjustment | `filter-adjustment` | P | Pixi colour adjustment: gamma, saturation, contrast, brightness and per-channel gain, in one pass. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| HSL Adjustment | `filter-hsl-adjustment` | P | Pixi hue, saturation and lightness shift with a colourise option. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Color Gradient | `filter-color-gradient` | P | Overlays a gradient of colours on the picture. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Color Map | `filter-color-map` | P | Maps the picture's tones through a colour lookup strip. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Color Overlay | `filter-color-overlay` | P | Washes one colour over the picture at a set strength. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Color Replace | `filter-color-replace` | P | Swaps one colour for another within a tolerance. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |
| Multi Color Replace | `filter-multi-color-replace` | P | Swaps several colours for others within a tolerance. | Editor: Shader effects > Color adjustments; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Color adjustments; Randomiser: Effects > Add effect > Color adjustments; FX: More tab > Color adjustments |

## Blur/Sharpen (7)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Blur | `fx-blur` | C | Softens the picture with a Gaussian blur. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |
| Radial Blur | `filter-radial-blur` | P | Blurs in a spin around a centre point. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |
| Zoom Blur | `filter-zoom-blur` | P | Blurs outward from a centre point, as a fast zoom does. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |
| Motion Blur | `filter-motion-blur` | P | Blurs along one direction, as a moving camera does. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |
| Kawase Blur | `filter-kawase-blur` | P | A fast multi-pass blur with a quality setting. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |
| Tilt Shift | `filter-tilt-shift` | P | Blurs the top and bottom and keeps a band sharp, for a miniature look. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |
| Backdrop Blur | `filter-backdrop-blur` | P | Blurs the picture as frosted glass does. | Editor: Shader effects > Blur/Sharpen; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Blur/Sharpen; Randomiser: Effects > Add effect > Blur/Sharpen; FX: More tab > Blur/Sharpen |

## Distortion (4)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Displacement Map | `filter-displacement` | P | Pushes pixels by a noise map, with a scale on each axis. | Editor: Shader effects > Distortion; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Distortion; Randomiser: Effects > Add effect > Distortion; FX: More tab > Distortion |
| Twist | `filter-twist` | P | Twists the picture around a centre. | Editor: Shader effects > Distortion; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Distortion; Randomiser: Effects > Add effect > Distortion; FX: More tab > Distortion |
| Bulge/Pinch | `filter-bulge-pinch` | P | Swells or pinches the picture around a centre. | Editor: Shader effects > Distortion; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Distortion; Randomiser: Effects > Add effect > Distortion; FX: More tab > Distortion |
| Shockwave | `filter-shockwave` | P | Sends a ring of distortion outward from a centre; animated. | Editor: Shader effects > Distortion; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Distortion; Randomiser: Effects > Add effect > Distortion; FX: More tab > Distortion |

## Artistic effects (13)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Pixelate | `fx-pixelate` | C | Reduces the picture to large square blocks of colour. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Artistic effects; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Artistic effects; FX: Art tab |
| Posterize | `fx-posterize` | C | Cuts each channel to a few levels. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Artistic effects; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Artistic effects; FX: Art tab |
| Solarize | `fx-solarize` | C | Inverts tones above a threshold. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Artistic effects; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Artistic effects; FX: Art tab |
| Emboss | `fx-emboss` | C | Turns edges into a raised relief. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Artistic effects; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Artistic effects; FX: Art tab |
| Noise | `fx-noise` | C | Adds film grain; the one rack filter that animates, with a Flicker setting. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Noise; Labs: Effects > FX rack > Artistic effects; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Artistic effects; FX: Art tab |
| ASCII Grid | `filter-ascii` | P | Pixi ASCII: draws the picture as text cells with a size and colour. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Halftone; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| Cross Hatch | `filter-cross-hatch` | P | Draws the picture as pen cross-hatching. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Halftone; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| Dot Screen | `filter-dot` | P | Draws the picture as a rotated dot screen. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Halftone; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| CRT | `filter-crt` | P | Old tube screen: curvature, scan lines, vignette and noise. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > CRT; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| Old Film | `filter-old-film` | P | Worn film: sepia, scratches, grain, vignette and flicker. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Noise; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| Glitch | `filter-glitch` | P | Slices and shifts the picture with a colour split, as a broken signal. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| RGB Split | `filter-rgb-split` | P | Offsets the red, green and blue channels in separate directions. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |
| Simplex Noise | `filter-simplex-noise` | P | Mixes in drifting simplex noise. | Editor: Shader effects > Artistic effects; Layer menu > Live Filters > Noise; Labs: Effects > FX rack > Artistic effects; Randomiser: Effects > Add effect > Artistic effects; FX: More tab > Artistic effects |

## Lighting (5)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Bloom | `filter-bloom` | P | Spreads a glow from the bright parts. | Editor: Shader effects > Lighting; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Lighting; Randomiser: Effects > Add effect > Lighting; FX: More tab > Lighting |
| Advanced Bloom | `filter-advanced-bloom` | P | Bloom with a threshold, a scale and a brightness. | Editor: Shader effects > Lighting; Layer menu > Live Filters > Blur; Labs: Effects > FX rack > Lighting; Randomiser: Effects > Add effect > Lighting; FX: More tab > Lighting |
| Glow | `filter-glow` | P | Adds a coloured halo around the shapes. | Editor: Shader effects > Lighting; Layer menu > Live Filters > Lighting; Labs: Effects > FX rack > Lighting; Randomiser: Effects > Add effect > Lighting; FX: More tab > Lighting |
| God Ray | `filter-godray` | P | Throws light shafts across the picture from an angle. | Editor: Shader effects > Lighting; Layer menu > Live Filters > Lighting; Labs: Effects > FX rack > Lighting; Randomiser: Effects > Add effect > Lighting; FX: More tab > Lighting |
| Simple Lightmap | `filter-simple-lightmap` | P | Lights the picture with a colour and a brightness over a dark base. | Editor: Shader effects > Lighting; Layer menu > Live Filters > Lighting; Labs: Effects > FX rack > Lighting; Randomiser: Effects > Add effect > Lighting; FX: More tab > Lighting |

## Stylize (4)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Bevel | `filter-bevel` | P | Gives edges a lit and a shaded side. | Editor: Shader effects > Stylize; Layer menu > Live Filters > Stylize; Labs: Effects > FX rack > Stylize; Randomiser: Effects > Add effect > Stylize; FX: More tab > Stylize |
| Drop Shadow | `filter-drop-shadow` | P | Casts a soft shadow behind the shapes. | Editor: Shader effects > Stylize; Layer menu > Live Filters > Stylize; Labs: Effects > FX rack > Stylize; Randomiser: Effects > Add effect > Stylize; FX: More tab > Stylize |
| Outline | `filter-outline` | P | Draws a line round the shapes. | Editor: Shader effects > Stylize; Layer menu > Live Filters > Stylize; Labs: Effects > FX rack > Stylize; Randomiser: Effects > Add effect > Stylize; FX: More tab > Stylize |
| Reflection | `filter-reflection` | P | Mirrors the picture with a wave and a fade, as a surface does. | Editor: Shader effects > Stylize; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Stylize; Randomiser: Effects > Add effect > Stylize; FX: More tab > Stylize |

## Utility (2)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Threshold | `fx-threshold` | C | Cuts the picture to pure black and white at a level. | Editor: Shader effects > Utility; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Utility; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Utility; FX: Art tab |
| Convolution | `filter-convolution` | P | Runs a convolution kernel over the picture: sharpen, blur, edge and the like. | Editor: Shader effects > Utility; Layer menu > Live Filters > Sharpen; Labs: Effects > FX rack > Utility; Randomiser: Effects > Add effect > Utility; FX: More tab > Utility |

## Post-processing (7)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Edge Detect | `fx-edge` | C | Draws only the picture's edges. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Colors; Labs: Effects > FX rack > Post-processing; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Post-processing; FX: Art tab |
| Pixel Sort | `fx-pixelsort` | C | Sorts runs of pixels by brightness into streaks. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Post-processing; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Post-processing; FX: Glitch tab |
| Mirror | `fx-mirror` | C | Reflects part of the picture across an axis. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Post-processing; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Post-processing; FX: Glitch tab |
| Kaleidoscope | `fx-kaleido` | C | Repeats a wedge of the picture round a centre. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Distort; Labs: Effects > FX rack > Post-processing; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Post-processing; FX: Art tab |
| Blocks | `fx-blocks` | C | Corrupts a grid of blocks: drop, displace, chromatic or channel noise; animated. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Post-processing; Labs: Effects > FX rack > Post-processing; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Post-processing; FX: Glitch tab |
| Media motion | `fx-media` | C | Moves the picture itself (tile, drift, spin, zoom, tilt); pinned to the first stage. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Post-processing; Labs: Effects > FX rack > Post-processing; Randomiser: Effects > Add effect > Post-processing; FX: Glitch tab |
| Slice wave | `fx-slice-wave` | C | Cuts the picture into cells and sweeps a band that zooms them; animated. | Editor: Shader effects > Post-processing; Layer menu > Live Filters > Post-processing; Labs: Effects > FX rack > Post-processing; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Post-processing; FX: Glitch tab |

## Dither (1)

| Label | Id | Tier | What it does | Where |
|---|---|---|---|---|
| Dither | `dither` | C | Gray-Scott reaction-diffusion seeded from the picture, which grows organic dither; animated. | Editor: Shader effects > Dither; Layer menu > Live Filters > Dither; Labs: Effects > Dither; Labs: a generator's Style > Post-Processing > Add FX; Randomiser: Effects > Add effect > Dither; FX: More tab > Dither |

`fx-sharpen` is named in the Blur/Sharpen category but no filter has that id, so there is no Sharpen row. Sharpening comes from Enhance and Convolution.

Each effect has one name: the Halftone category's `fx-halftone-dither` is Halftone Dither, `fx-chromatic` is Chromatic Aberration beside the Pixi tier's RGB Split, the Pixi tier's `filter-ascii` is ASCII Grid beside `fx-ascii`'s ASCII, and the four `fx-gpu-` filters carry an FX prefix.

## FX's own presets

The four F rows run FX's own engine, so their settings are FX's. They are the Dither, ASCII and Halftone tabs of FX and sit in the Editor's Halftone category. FX's data is in `src/fx/palettes.js`.

### Dither presets (25)

Reached in FX: **Dither** tab, preset list. In the Editor: FX Dither, **Mode**. Six are error diffusions (on the CPU), 18 ordered matrices and Random run on the GPU.

| Preset | Value |
|---|---|
| Floyd-Steinberg | `floyd-steinberg` |
| Atkinson | `atkinson` |
| Jarvis, Judice and Ninke | `jarvis-judice-ninke` |
| Stucki | `stucki` |
| Burkes | `burkes` |
| Sierra | `sierra` |
| Bayer 2 by 2 | `BAYER_2x2` |
| Bayer 4 by 4 | `BAYER_4x4` |
| Bayer 8 by 8 | `BAYER_8x8` |
| Dot 4 by 4 | `DOT_4x4` |
| Dot 6 by 6 | `DOT_6x6` |
| Dot 6 by 6 2 | `DOT_6x6_2` |
| Dot 6 by 6 3 | `DOT_6x6_3` |
| Dot 8 by 8 | `DOT_8x8` |
| Vertical 5 by 3 | `VERTICAL_5x3` |
| Horizontal 3 by 5 | `HORIZONTAL_3x5` |
| Dot diagonal 6 by 6 | `DOT_DIAGONAL_6x6` |
| Dot diagonal 8 by 8 | `DOT_DIAGONAL_8x8` |
| Dot diagonal 8 by 8 2 | `DOT_DIAGONAL_8x8_2` |
| Dot diagonal 8 by 8 3 | `DOT_DIAGONAL_8x8_3` |
| Dot diagonal 16 by 16 | `DOT_DIAGONAL_16x16` |
| Dot spiral 5 by 5 | `DOT_SPIRAL_5x5` |
| Dot horizontal 6 by 6 | `DOT_HORIZONTAL_6x6` |
| Dot vertical 6 by 6 | `DOT_VERTICAL_6x6` |
| Random | `RANDOM` |

Palettes (9, dark to light): Noir, Paper, Spargo, Amber, Gameboy, CGA, Riso, Sepia, Grey. FX Dither's **Palette** picks one; Bloom is an option.

### ASCII presets (9)

Reached in FX: **ASCII** tab, preset list. In the Editor: FX ASCII, **Preset**.

| Preset | Value |
|---|---|
| Standard | `standard` |
| Dense | `dense` |
| Minimal | `minimal` |
| Blocks | `blocks` |
| Braille | `braille` |
| Technical | `technical` |
| Matrix | `matrix` |
| Hatching | `hatching` |
| Aniso | `aniso` |

### Dots

Reached in FX: **Halftone** tab, preset **Dots** (`dots`), the GPU dot screen. In the Editor: FX Dots. Its **Shape** is one of Circle, Square, Diamond, Line.

| Preset | Value |
|---|---|
| Dots | `dots` |

### Adjust

FX Adjust (`fx-gpu-adjust`) is FX's source settings: Brightness, Contrast and Saturation. In FX they are the Input Source rail's Adjustments. **Place** writes it first on the layer when any of them is not 1.

## FX's More tab

More holds every Editor Shader effect the FX tabs do not (the table's rows less the Dither, ASCII, Halftone, Glitch and Art tabs' own), in the Editor's groups, the 6 GL engines included. Groups: Halftone (1), CRT (4), Refraction (3), Color adjustments (14), Blur/Sharpen (7), Distortion (4), Artistic effects (8), Lighting (5), Stylize (4), Utility (1), Dither (1).

## Counts

| Check | Result |
|---|---|
| Categories | 13 |
| Rows in the tables | 77 |
| Canvas-2D | 32 |
| Pixi | 35 |
| GL engine | 6 |
| FX's GPU | 4 |
| FX dither presets | 25 |
| FX ASCII presets | 9 |
| Registered but not in the menu | 0 |
| Named in a category but not registered | 1 (`fx-sharpen`) |

The check is `_local/tmp/065-release-compare/catalog64.mjs`: it reads `FILTERS` and FX's presets, and reports any id or preset missing from this page and any row naming no place.

## Presets

Seven filters carry one setting that the effect card shows as **Preset**, above the tabs. Picking one writes that setting, and for Glass also writes its whole look. FX's three (FX Dither's Mode, FX ASCII's Preset and FX Dots) are listed above.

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

The menu bar's **Layer** menu has **Live Filters**, a submenu over the selected layer that adds the same filters in 13 groups of its own. A filter is listed once, with "..." after its label, and a check marks the ones already in the chain. **None** at the top clears the chain. One label differs from the Effects menu: `fx-blur` reads Gaussian Blur.

| Group | Rows |
|---|---|
| Blur | 9 |
| Sharpen | 2 |
| Distort | 13 |
| Noise | 3 |
| Lighting | 3 |
| Colors | 22 |
| (divider) | |
| Halftone | 12 |
| Scanline | 1 |
| CRT | 4 |
| Refraction | 1 |
| Dither | 1 |
| Stylize | 3 |
| Post-processing | 3 |
| Total | 77 |

On a layer that cannot host an engine, or that already has one, the engine rows are not listed. With no layer selected the whole catalog shows, greyed.

## Build notes

### Where the lists come from

`FILTERS` in `src/filters/index.js` has 77 entries, read from the running code. The four F filters are `FX_GPU` in `src/filters/fxGpu.js`. The Preset setting is `PRESET_PARAM` in `src/editor/compose/inspectors/effectCategories.js`. The Live Filters groups are `LIVE_FILTER_GROUPS` in the same file. FX's tabs are `TABS` and `FILTER_TABS` and More is `MORE_GROUPS`, all in `src/fx/settings.js`.

### Code map

| File | Holds |
|---|---|
| `src/filters/index.js` | `FILTERS`, `filterById` |
| `src/filters/fxGpu.js` | FX Dither, ASCII, Dots and Adjust on FX's engine |
| `src/fx/palettes.js` | `DITHER_PRESETS`, `ASCII_PRESETS`, `DOT_SHAPES`, `PALETTES`, the rows |
| `src/fx/settings.js` | FX's tabs, `FILTER_TABS`, `MORE_GROUPS` |
| `src/editor/compose/inspectors/effectCategories.js` | The categories (`CATEGORIES`, `FX_RACK_GROUPS`), `flatCategories`, `PRESET_PARAM`, `LIVE_FILTER_GROUPS` |
| `src/editor/shell/Properties.jsx` | Builds the Shader effects submenu from `flatCategories` |
| `src/editor/shell/MenuBar.jsx` | Builds Live Filters |
| `src/editor/shell/LiveFilterRows.jsx` | `useEffectTarget`: the layer a menu pick lands on |
| `src/filters/pixi/defs.js`, `src/filters/gl/catalog.js` | The Pixi and GL entries |
