---
title: Schema and controls
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The descriptor each parameter is declared with, the 6 types and what control each one gets in the rail, how rows are grouped into sections and tabs, and the live component that draws them.
tags:
  - project/kol-fxr
  - editor/params
  - domain/animation
aliases:
  - schema-and-controls
  - 01-schema-and-controls
  - documentation/05-parameters-binding/01-schema-and-controls
covers:
  - the descriptor grammar
  - the control per type
  - tabs, sections, collapsed
  - ParamList and its options
sources:
  - src/editor/params/schema.js
  - src/editor/params/schemas/shape.js
  - src/editor/params/schemas/text.js
  - src/editor/params/schemas/pattern.js
  - src/editor/params/schemas/photo.js
  - src/editor/labs/Params.jsx
  - src/editor/shell/properties/Parameters.jsx
  - src/editor/shell/windows/WindowLayerEffects.jsx
  - src/editor/params/rolls.jsx
related:
  - "[[INDEX|parameters and binding]]"
  - "[[02-binding-and-sources|binding and sources]]"
  - "[[03-response-and-expression|response and expression]]"
  - "[[../05-generative/INDEX|generative]]"
  - "[[../06-effects/06-adding-and-editing-effects|adding and editing effects]]"
---

# Schema and controls

A parameter is declared once, as data. The rail reads the list and draws one row per parameter, so there is no hand-written control per layer type, per generator or per effect. A generator's `params`, a filter's `params` and a layer type's schema all use the same grammar.

## The descriptor

```js
{ key, label, type, default,
  min, max, step, options, format, when, animatable, tab, section }
```

| Key | Meaning |
|---|---|
| `key` | The property name on the layer, or on the effect stage's own `params` |
| `label` | The row's label |
| `type` | One of 6: `range`, `color`, `select`, `segmented`, `toggle`, `text` |
| `default` | The starting value. `schemaDefaults(schema)` builds the object of defaults |
| `min`, `max`, `step` | A range's bounds; `step` is 1 if absent |
| `options` | `[{ value, label }]`, or bare values, for `select` and `segmented` |
| `format` | `(v) => string`: how a range's number is written |
| `when` | `(layer) => bool`: the row shows only while true, for example star-only rows. A hidden row drops at once |
| `animatable` | Whether the row can be bound. By default true for `range` and `color`, false for the rest (`isAnimatable`) |
| `tab` | `generate`, `style` or `anim`: which tab the row is on. No `tab`, or `color`, is `style` (`paramTab`) |
| `section` | A heading. Consecutive rows with the same section share one. A `tab: 'color'` row without a section gets `Color` (`paramSection`) |

Keys read by other code:

| Key | Read by | Meaning |
|---|---|---|
| `collapsed` | The param list | On any row of a section: the whole section is drawn shut under its heading, with an expand chevron |
| `noRandom` | The rolls | Left out of a seeded Randomize. Used for counts, seeds and Amount |
| `rMin`, `rMax` | The rolls | The span a roll lands in. Without them, the middle half of the range |
| `role` | The theme | On a `color` row: `bg`, `fg`, `accent`, `dim` or `warm`, the theme slot it takes when the theme changes |
| `labels` | The param row | On a `toggle`: `[off, on]` words, drawn as a two-way toggle instead of a switch |
| `numeric` | The param row | On a `select`: the picked value is written as a number |
| `rows`, `placeholder` | The param row | On a `text`: the textarea's height and hint |

`schemaDefaults`, `visibleParams(schema, layer)`, `isAnimatable`, `paramTab` and `paramSection` are the five helpers.

### An example

From the shape schema: the sides row shows only for polygons, and it is not bindable, since a count that changes mid-loop would jump.

```js
{ key: 'sides', label: 'Sides', type: 'range', min: 3, max: 12, step: 1, default: 5,
  when: isKind('polygon'), animatable: false, section: 'Geometry' }
```

Only the knobs particular to a type live in a schema. Position, size, fill, stroke and opacity are the rail's own sections. Four layer types have a schema: shape, text, pattern and photo. A generator's and a filter's schemas come with their own defs.

## The control each type gets

`ParamRow` draws a row as a labelled line with the control at its right.

| Type | Control | Writes |
|---|---|---|
| `range` | A slider with a number box. A number sets a constant, and a formula binds an expression ([[02-binding-and-sources#Direct input on the value\|binding and sources]]). A bind dot sits at the end of the row | the number |
| `color` | The colour row: a swatch and hex that open the solid colour picker. No bind dot | a hex, or a palette reference such as `palette:primary` |
| `select` | A dropdown | the option's value |
| `segmented` | A tab track across the row | the option's value |
| `toggle` | A switch, or an Off and On tab track when the row has `labels` | true or false |
| `text` | A multi-line text box | the string |

A row whose value differs across the layers a card was opened on reads "Mixed" beside its label.

A `range` row with `animatable: false` has no bind dot and takes numbers only, no expression. The effect card draws the same dot on its range rows. `isAnimatable` is used by the Modulate and Inputs lists, which skip a range with `animatable: false`, a missing `min` or `max`, or a key containing "seed" ([[02-binding-and-sources|binding and sources]]).

## `ParamList`

The one component that draws a schema.

```jsx
<ParamList schema layer setProp palette tab emptyHint flat wide />
```

| Prop | Meaning |
|---|---|
| `schema` | The descriptors |
| `layer` | The object the values are read from. For an effect stage that is its params merged over the layer |
| `setProp(key, value)` | The write. In the Editor it is the layer's edit path, so history and coalescing apply |
| `palette` | For resolving a colour reference |
| `tab` | Keep only the rows of this tab |
| `emptyHint` | Text shown when nothing is left |
| `flat` | Rows only, no section frames. For a block already inside a section, such as an effect under its row |
| `wide` | A label column of 160 instead of 76, for windows with longer names |

It filters by `when`, then by `tab`, groups consecutive rows by section, and draws each group as a section. A section whose heading equals its first row's label gets no heading. A section with a `collapsed` row is shut until its chevron (Expand, Collapse) is pressed. Each row sits in a wrapper carrying `data-param="<key>"`.

## Where it is drawn

| Place | Tab or use |
|---|---|
| Right rail, a generative layer | `GenerativeBody` draws Generate, Style and Animation, each a `ParamList` over the loop's schema |
| Right rail, a text or pattern layer | The type's own panel passes its schema |
| Layer Effects window | `flat` and `wide`, over an effect's params |
| A sweep's card | `flat`, over the sweep's own schema |
| Labs | The same components on its own screen |

The Editor's effect card for a shader effect (`PopoverEffect`) is a different drawer: it reads the same descriptors but draws its own rows, without a bind dot ([[../06-effects/06-adding-and-editing-effects|adding and editing effects]]).

## Build notes

Helpers and grammar: `src/editor/params/schema.js`. Theme roles: `src/loops/theme.js`. Rolls that read `noRandom`, `rMin`, `rMax`: `src/editor/params/rolls.jsx`. Example row: `src/editor/params/schemas/shape.js`; the four per-type schemas are `shape.js`, `text.js`, `pattern.js`, `photo.js` in `src/editor/params/schemas/`. `ParamList`, `ParamRow` and `RangeRow` are in `src/editor/labs/Params.jsx`. `GenerativeBody` is in `src/editor/labs/Generative.jsx`; text and pattern layers go through `src/editor/shell/properties/Parameters.jsx` and `Pattern.jsx`.

### Code map

| File | Holds |
|---|---|
| `src/editor/params/schema.js` | The grammar and the five helpers |
| `src/editor/params/schemas/` | `shape.js`, `text.js`, `pattern.js`, `photo.js` |
| `src/editor/params/schemas.check.mjs` | Checks every range slider can reach its own default |
| `src/editor/labs/Params.jsx` | `ParamList`, `ParamRow`, `RangeRow`, `CommitInput`, `OffOn`, `ParamSelect` |
| `src/editor/params/rolls.jsx` | The rolls that read `noRandom`, `rMin`, `rMax` |
| `src/editor/params/controlSize.js` | The control size ramp the older rail used |
