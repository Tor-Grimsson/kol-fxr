---
title: Text layer
type: reference
status: active
updated: 2026-12-17
description: "A text layer as the Editor has it: every control in its Typography section and Type settings, the families and how they load, and how text leaves as outlines."
tags:
  - project/kol-fxr
  - domain/typography
  - editor/text-layer
aliases:
  - text-layer
  - 01-text-layer
  - 07-type-family/01-text-layer
  - documentation/07-type-family/01-text-layer
verified: 2026-12-17
sources:
  - src/editor/shell/properties/Typography.jsx
  - src/editor/shell/Properties.jsx
  - src/editor/shell/properties/Parameters.jsx
  - src/editor/modes/type/families.js
  - src/editor/modes/type/fontLoader.js
  - src/editor/modes/type/textSettings.js
  - src/editor/modes/type/textOutline.js
  - src/editor/compose/state.jsx
  - src/editor/compose/build.js
  - src/editor/compose/styles.js
  - src/editor/shell/MenuBar.jsx
covers:
  - how a text layer is made and what it stores
  - every control of the Typography section and the Type settings overlay
  - the families, their weights and how each loads
  - outline export and the foreignObject fallback
related:
  - "[[INDEX|Type layers]]"
  - "[[02-kinetic-type|Kinetic type]]"
  - "[[03-para-type|Para Type]]"
  - "[[../04-editor/03-layers|Layers]]"
  - "[[../04-editor/07-paints-and-stroke|Paints and stroke]]"
  - "[[../10-export/INDEX|Export]]"
---

# Text layer

A text layer is a box of text on the canvas. It has a family, a weight and an italic, and a long list of settings for case, spacing, lists and OpenType features. The Type screen ([[../14-type/INDEX|Type]]) is a different thing; this is the layer you make in the Editor.

| What | Where |
|---|---|
| Make one | Text tool (T), click on the canvas, then type |
| Change its words | Double-click it, or `Enter` with it selected: its letters are selected, and the box grows as you type. `Escape` or a click away ends it, one undo step |
| Edit it | The right rail: Position, Layout, a resizing row, Typography, Appearance, Fill, Stroke, Flatten, Effects, Export |
| Menu | Text, in the main menu: Alignment, Vertical alignment, Case, Italic, Convert to path |

![[type-layers-text-layer-typography-rail.png]]
*A text layer selected: Typography holds the family, the weight, the size, line height, letter spacing, the two alignments and the Type settings button. Fill, Stroke and Flatten follow.*

## What a new layer holds

The Text tool places a box 600 by 120 .

| Field | New layer | Note |
|---|---|---|
| Family | Inter | |
| Weight | 600, Semi Bold | |
| Italic | off | |
| Size | 12 | |
| Line height | 1.05, shown as 105 % | |
| Letter spacing | -0.01 em, shown as -1 % | |
| Horizontal align | left | Absent on an older layer, it reads as centre |
| Vertical align | top | Absent on an older layer, it reads as middle |
| Resizing | Fixed size | |
| Fill | The dark palette colour, which reads white in the default palette | |
| Text | empty; only the caret shows | |

## The rail's text rows

| Control | Label | Values |
|---|---|---|
| Resizing | Fixed size, Auto width, Auto height | Fixed keeps the box; the auto modes measure the text |
| Typography header | Styles | Opens the text styles (see below) |
| Style in use | name, size, Detach style | Shown while a style is applied |
| Font | Font family | 47 families (see Fonts) |
| Weight | Weight | Each named weight of the family and its italic |
| Size | Font size | A number from 1 up; the chevron, Size presets, offers 12, 16, 24, 32, 48, 64, 96, 128, 160, 192, 256, 320 |
| Line height | Line height | A percent of the size |
| Letter spacing | Letter spacing | A percent of the size; commits in steps of 0.5 % |
| Horizontal | Align text left, Center text, Align text right | |
| Vertical | Align top, Align middle, Align bottom | |
| Type settings | Type settings | Opens the overlay below |

A size, line height or letter spacing that carries a binding shows "animated" in place of its field. Any edit to a type value on a layer with a style detaches the style and keeps the values.

### Type settings

A window beside the rail, a preview of the layer's text over three tabs. The preview draws in the layer's own font, weight, slant, case, spacing and features.

**Basics**

| Row | Values |
|---|---|
| Alignment | Align text left, Center text, Align text right, Justify text |
| Decoration | None, Underline, Strikethrough, and More for the underline view |
| Case | As typed, Upper case, Lower case, Title case, Small caps (dimmed if the font has no `smcp`) |
| Vertical trim | Standard, Cap height (the box's top at the first line's cap height, its foot at the last baseline); drawn under its label, the words wider than the column beside it |
| List style | None, Bullets, Numbers; drawn under its label, as Vertical trim |
| Paragraph spacing | A number of pixels between paragraphs |
| Truncate text | Off, On: the lines past the box's foot are cut and the last one ends in an ellipsis |
| Wrap style | Auto, Balanced |

**Underline view** (Basics, Decoration, More; a back arrow returns). Dimmed while the text is not underlined.

| Row | Values |
|---|---|
| Decoration | None, Underline, Strikethrough |
| Style | Solid, Dotted, Wavy |
| Thickness | 0.5 to 20 percent of the size; Auto is the font's own |
| Offset | 0 to 25 percent of the size; Auto is the font's own |
| Skip ink | The underline breaks where it crosses a letter |
| Color | Empty means the text's colour |

**Details.** A feature the layer's font does not carry is dimmed and does nothing. The font's own feature list decides which rows appear under Stylistic sets and More features.

| Group | Rows |
|---|---|
| Indentation | Hanging punctuation, Hanging lists, Paragraph indent |
| Letter case | Case, Case-sensitive forms, Capital spacing |
| Numbers | Style (Default, Lining, Old style), Position (Subscript, Normal, Superscript), Fractions, Slashed zero |
| Letterforms | Rare ligatures, Contextual alternates |
| Stylistic sets | One row for each `ss` set the font has, named as the font names it |
| Horizontal spacing | Kerning pairs |
| More features | Every other feature the font has |

Kerning, ligatures, contextual alternates and clig are on unless set off.

**Variable.** One slider for each axis of the family. Slant (Inter only, -10 to 0, step 0.5) and Weight (the family's range, step 1, with a stop at each named weight). Other families say "No variable axes".

### What the rail leaves to shared sections

| Section | What it does for text |
|---|---|
| Fill | A solid, or a gradient or an image: the paint shows through the glyphs (`background-clip: text` on the canvas, a mask in export) |
| Stroke | Centred on the glyph edge and drawn under the fill |
| Flatten | One-way: turns the text into one vector shape per glyph. The button shows only for the outline families (Inter, Malromur). Text, Convert to path runs the same flatten |
| Apply saved spec | Appears when the library holds a type spec; it sets text, width, weight, italic, size, tracking, line height, case and align |
| Morph | An effect row that morphs a text layer's weight between two values ([[../04-editor/03-layers|Layers]]) |

The Text menu's Case offers the rail's five (As typed, Upper case, Lower case, Title case, Small caps, dimmed the same way): one list.

## Fonts

A layer's font is a family, a weight and an italic switch.

| Family | Kind | Weights | How it loads |
|---|---|---|---|
| Inter | Outline family, one variable file with a slant axis | 100 to 900, any value; italic is the slant axis at -10 | Loaded when the family is picked |
| Malromur | Outline family, a roman and an italic variable file | 300 to 900, any value | Loaded when the family is picked |
| JetBrains Mono | Render family | Regular, Medium, Semi Bold (400, 500, 600), and italic | Ships with the app |
| TG Rot Mono | Render family | Thin to Extra Bold (100 to 800), and italic | Ships with the app |
| 44 Google families | Render families | Each family's own list, 1 to 7 weights | Fetched from Google Fonts the first time a family is used, with all its weights and italics |

The picker has 48 rows: Inter, Malromur, JetBrains Mono, TG Rot Mono and 44 Google families. The curated list holds 45; Inter is among them and is shown only as the Inter row. It is a fixed list, not the full Google catalogue.

An outline family has real glyph outlines, because its font file is read and fixed at the layer's weight. A render family draws live with CSS only. Morph, Flatten and vector export need the outline.

A layer saved before 2026-11-18 stored a Right Grotesk width cut. It is read as Inter at its weight, clamped into Inter's range; the old Mono cut reads as JetBrains Mono. Nothing is rewritten in the file.

## Export

Export builds one SVG.

| Font | Result |
|---|---|
| Inter, Malromur | Real outlines: one path for each line, one for each underline, laid out to match the canvas (wrap, align, case, tracking, list markers, hanging punctuation, balanced wrap, truncation) |
| JetBrains Mono, TG Rot Mono, a Google family | A `foreignObject` holding styled HTML. It draws in a browser and not in a vector tool |
| Any family, before its font has loaded | The same fallback |

Before a build, export waits for the layers' fonts. A fill that is a gradient or an image is cut by the glyphs as a mask, and the stroke goes on top of it.

## History

- 2026-11-18: Right Grotesk's width cuts left the code; the layer became family, weight, italic with variable fonts.

## Build notes

- The size default in the new-layer table is 12; the defaults table (`TEXT_DEFAULTS` in `src/editor/compose/state.jsx`) says 96, which a saved type spec and the outline fallback use. The box is placed by `addLayer` in the same file.
- Fill on a new layer is the token `palette:dark`.
- A style holds the keys in `TEXT_STYLE_KEYS` (`src/editor/compose/styles.js`).
- The Text menu's Case and the rail's Case read one list, `caseTabs` in `src/editor/shell/properties/Typography.jsx`.
- Inter loads as a `FontFace` from `/fonts/inter/Inter-VariableFont_slnt,wght.ttf`. Malromur loads from `/fonts/TG/TGMalromurRomanVF.ttf` and `TGMalromurItalicVF.ttf`. JetBrains Mono is the `@font-face` in `src/editor/kolbox.css`, files in `public/fonts/jetbrains-mono/`. TG Rot Mono is kol-theme's `@font-face`, files `TGRotMonoVF.woff2` and `TGRotMonoItalicVF.woff2` in `public/fonts/tg-typefaces/`. The 44 Google families get one stylesheet link each, added once.
- The list is `GOOGLE_FAMILIES` in `src/editor/modes/type/families.js`. An outline family is parsed with `opentype.js` in `src/editor/modes/type/fontLoader.js`.
- Export is `textLayerSvg` in `src/editor/compose/build.js`; outlines are laid out by `src/editor/modes/type/textOutline.js`; export waits on `warmTextFonts`.
- Code: `src/editor/shell/properties/Typography.jsx`, `src/editor/modes/type/`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/properties/Typography.jsx` | The Typography section, Type settings, Underline view |
| `src/editor/shell/Properties.jsx` | The rail's order, the resizing row, Fill and Stroke |
| `src/editor/shell/properties/Parameters.jsx` | The Flatten button and Apply saved spec |
| `src/editor/shell/properties/Styles.jsx` | Text styles |
| `src/editor/modes/type/families.js` | The families, weights, the old-layer migration |
| `src/editor/modes/type/fontLoader.js` | Parsing a font at a weight, its features |
| `src/editor/modes/type/textSettings.js` | The stored fields beyond font and size, the CSS |
| `src/editor/modes/type/textOutline.js` | Outline layout, wrapping, `warmTextFonts` |
| `src/editor/compose/build.js` | `textLayerSvg`, the fallback |
| `src/editor/compose/state.jsx` | The new-layer defaults, `flattenText` |
