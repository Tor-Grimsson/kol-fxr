---
title: Type layers
type: index
status: active
updated: 2026-12-03
description: "Type as layers in the Editor: the text layer, kinetic type and Para Type. Not the Type screen."
tags:
  - project/kol-fxr
  - domain/typography
  - editor/text-layer
aliases:
  - type-layers
  - type-family
  - 07-type-family
  - documentation/07-type-family/INDEX
verified: 2026-11-29
sources:
  - src/editor/shell/properties/Typography.jsx
  - src/editor/modes/type/families.js
  - src/kinetic/KineticType.js
  - src/loops/paratype/glyph.js
related:
  - "[[01-text-layer|Text layer]]"
  - "[[02-kinetic-type|Kinetic type]]"
  - "[[03-para-type|Para Type]]"
  - "[[../14-type/INDEX|Type]]"
  - "[[../04-editor/INDEX|Editor]]"
  - "[[../04-editor/03-layers|layers]]"
---

# Type layers

This section is type as layers in the Editor. The Type screen, the type lab where letters are drawn from a centre line, is another thing: it is section [[../14-type/INDEX|Type]], with its own screen, files and tools.

Three kinds of layer set type in the Editor. (Their layer rows are in [[../04-editor/03-layers|layers]].) They share no engine: a text layer is a font, a kinetic composition is animated SVG text, and Para Type draws letters from numbers.

| Doc | What it is |
|---|---|
| [[01-text-layer\|Text layer]] | A box of text: family, weight, every setting, the fonts, outline export |
| [[02-kinetic-type\|Kinetic type]] | Animated compositions of text on paths, grids and rings; 90 presets |
| [[03-para-type\|Para Type]] | Letters drawn from anatomy numbers; 13 glyphs, 22 presets |

## How they differ

| | Text layer | Kinetic type | Para Type |
|---|---|---|---|
| Add it | Text tool, T | Tools, Type, Kinetic type; or Add effect, Kinetic type | Tools, Type, Para Type |
| Layer in the File screen | `text` | A row on a rectangle (layer model 3) | `misc` |
| What you type | The text, on the canvas | Each element's text, in the rail | Nothing: no text |
| Animation | None; its size, spacing and line height can be bound | Built in, a loop of whole cycles | None; its numbers can be bound |
| Edited in | Typography and Type settings | Generate, Style, Animation tabs | Generate, Style, Animation tabs |
| Leaves as | Glyph outlines (Inter, Malromur), else HTML in a `foreignObject` | The live SVG, fonts inline | Flatten to vector: shapes |

## Build notes

### Where things are

| Folder | What it holds |
|---|---|
| `src/editor/modes/type/` | Families, font loading, text settings, outline layout, glyph morph |
| `src/editor/shell/properties/Typography.jsx` | The Typography section of the right rail |
| `src/kinetic/` | The kinetic engine, presets, knobs, fonts |
| `src/loops/paratype/` | Para Type's glyph engines, presets and flatten |
| `src/editor/labs/Kinetic.jsx` | The kinetic rail body |
| `src/packs/motion.js` | Registers kinetic type with the Editor |
