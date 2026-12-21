---
title: Layers and Layer Model 3
type: reference
status: active
updated: 2026-12-17
verified: 2026-12-17
description: The layer types the canvas draws (14), which of them a file made today holds (9), what became a paint on a shape, what became an effect row, and how an older file converts when it loads.
tags:
  - project/kol-fxr
  - editor/layers
  - editor/compositor
aliases:
  - layers
  - layer-model
  - compositor
  - 02-layers
  - 01-layers
  - documentation/02-layers/INDEX
related:
  - "[[01-the-screen|the screen]]"
  - "[[02-pages-and-frames|pages and frames]]"
  - "[[05-selection-and-the-layer-menu|selection and the layer menu]]"
  - "[[07-paints-and-stroke|paints and stroke]]"
  - "[[08-auto-layout|auto layout]]"
  - "[[09-booleans-groups-and-masks|booleans, groups and masks]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../05-generative/INDEX|Generative]]"
  - "[[../09-type-layers/INDEX|Type layers]]"
  - "[[../15-tuner/INDEX|Tuner]]"
covers:
  - the 14 types LayerRenderer draws
  - the 9 types layer model 3 keeps as layers
  - fills and rows that replaced the other 5
  - the seam where a layer becomes what is drawn
  - the load conversion
sources:
  - src/editor/compose/layerModel.js
  - src/editor/compose/layerModel.check.mjs
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/compose/state.jsx
  - src/editor/compose/labels.js
  - src/editor/compose/frame.js
  - src/editor/shell/layers/LayersList.jsx
  - src/editor/ui/layerRows.js
---

# Layers and Layer Model 3

The File screen draws a page as a flat list of layers. **Layer model 3** is the rule for what a layer is: layers are shapes, text and frames; a picture, a clip, a pattern and a generator are a **paint** on a shape; kinetic type, Generate, Repeat, Tune, Morph and Line Swell are **rows** on a layer. The File screen turns it on and a saved file carries `layerModel: 3`.

## The layer types, counted

The canvas can draw 14 types. Layer model 3 keeps 9 of them as layers and converts the other 5.

| Type | In a model 3 file | Made by |
|---|---|---|
| `shape` | Layer. Kinds: logo, rect, ellipse, triangle, line, polygon, star, flatten (8) | Rectangle, Ellipse, Triangle, Polygon, Star and Line tools |
| `path` | Layer | Pen tool; Convert to path; Flatten |
| `bool` | Layer, a container with `children` and an `op` | Boolean operation on two or more shapes |
| `text` | Layer | Text tool |
| `group` | Layer, a container with `children` | Group selection (`Cmd+G`) |
| `frame` | Layer | Frame tool; Add auto layout |
| `misc` | Layer, not converted | Layer, Insert, Misc |
| `repeat` | Layer (copies of another layer by `sourceId`); not converted | No tool or Insert row makes one; a new Repeat is a row |
| `background` | Layer (a cover) | No tool or Insert row makes one. A file that holds one opens it as a rectangle named Background at its frame's box (`src/editor/compose/background.js`), so it selects and resizes as any shape |
| `photo` | Becomes a rectangle with an Image or Video fill | |
| `pattern` | Becomes a rectangle with a Pattern fill | |
| `loop` | Becomes a rectangle with a Pattern fill whose source is `loop` (the Generator) | |
| `kinetic` | Becomes a row on a rectangle | |
| `generate` | Becomes a row on a rectangle | |

Counts: 14 drawn, 9 kept as layers, 5 converted (3 into a fill, 2 into a row). The tools, menus and keys of the File screen make 7 of the 9 (shape, path, bool, text, group, frame, misc); `repeat` and `background` are not offered.

## What became a fill

Every door that used to make a photo, a clip, a pattern or a generator layer (Insert, a dropped or pasted file, the Media picker, the menus) now makes the object the Rectangle tool and the Fill picker make: the drawn rectangle (colour `#d9d9d9` at fill opacity 0.2) with the paint the picker writes.

| Was | Now | The fill |
|---|---|---|
| `photo` with a picture | rectangle | An Image fill |
| `photo` with a clip | rectangle | A Video fill |
| `pattern` | rectangle | A Pattern fill |
| `loop` | rectangle | A Pattern fill whose source is the loop, shown as Generator |

The picker's mode is one of `fill`, `fit`, `crop` (when the image has a crop box) or `tile`. The pattern and generator fills draw live, clipped to the outline. They can sit in four places on a layer: the own fill, the own stroke, a fill row or a stroke row. The picker, the paint kinds and the stroke are in [[07-paints-and-stroke|paints and stroke]].

## What became a row

A row is an entry on the layer: a key, a type, an on or off switch and its settings. It draws in the layer's box, clipped to its outline, above the layer's own fill. The settings are what the old layer of that type carried, minus the box.

| Row label | Type | Draws | Section |
|---|---|---|---|
| Kinetic type | `kinetic` | the old kinetic layer | [[../09-type-layers/INDEX\|type layers]] |
| Generate | `generate` | the old Generate layer | [[../05-generative/INDEX\|generative]] |
| Repeat | `repeat` | copies of the layer the row sits on, without its Repeat rows | [[../05-generative/INDEX\|generative]] |
| Line Swell | `lineSwell` | a generate vehicle of its form | [[../06-effects/INDEX\|effects]] |
| Tune | `tune` | nothing of its own: reshapes what the body draws | [[../15-tuner/INDEX\|the Tuner]] |
| Morph | `morph` | nothing of its own: turns a text layer's weight axis morph on or off | [[../09-type-layers/INDEX\|type layers]] |
| Pattern | `pattern` | a pattern row an older file or a user added over the layer's own colour | [[../05-generative/INDEX\|generative]] |
| Motion | `loop` | a motion (loop) row, the same | [[../05-generative/INDEX\|generative]] |

(8 labels.)

## How the canvas gets from a layer to pixels

One step turns a layer into what is drawn, and the canvas and the export both go through it. A layer with an image or source fill, or with enabled rows, or with several fills or strokes, is expanded into what is drawn, bottom first:

1. its image or source fill, as the old photo or pattern layer;
2. its own body, split into the own fill, each fill row, the own stroke and each stroke row (each a copy of the body painting that one thing);
3. its rows, each as the old layer of its type.

A layer with none of these is drawn as itself. Whole-layer systems (the filter chain, layer effects) go to the first thing drawn only.

## How an older file converts

Conversion runs when a file loads, on the screen that turns the model on.

| File | What happens |
|---|---|
| Saved with layer model 3 | Opens as it is; a heal pass swaps a pattern shape id the catalog no longer holds for the default shape |
| Saved before (no layer model mark) | Each layer is converted: `photo`, `pattern`, `loop` into a filled rectangle, `kinetic` and `generate` into a row on a rectangle |
| Model 2 (patterns and generators as rows) | A host whose only row was the old layer takes that row as its fill; a hidden row becomes a hidden fill. A pattern row over a layer that has its own colour is kept as a row |
| Paints from before | An image fill holding a clip becomes a Video paint; the older tiled pattern paint becomes a Pattern paint whose scale is the old tile |
| A draft | The draft restore converts the same way unless the draft is already model 3 |

The converted layer keeps every old field inside its fill or its row, so nothing is lost before the file is saved again. Frames and pages convert the same way ([[02-pages-and-frames|pages and frames]]).

A check holds these rules: a photo, a clip, a pattern and a generator become the drawn object's fill; kinetic stays a row; a model 3 layer comes back as the same object; Insert gives the drawn rectangle with the picker's paint; a missing pattern shape heals to the default.

## The Layers list

The left rail's Layers section lists the page's layers, top of the stack first, inside a Canvas root row. The rows are built in `src/editor/ui/layerRows.js`, which the Editor and Labs both draw. A group or boolean is a container with its children one step in; a frame holds the layers that carry its `frameId`.

| Row part | Behaviour |
|---|---|
| Icon | A path or shape draws its own outline as the row glyph; other types use a type icon |
| Name | Double-click, or `Cmd+R` with the layer selected, renames in place from the name shown; an emptied name falls back to the type label |
| Eye, lock | Shown on hover, kept visible while hidden or locked |
| Click | Selects; Shift or Cmd click adds to or removes from the selection |
| Right-click | The layer menu ([[05-selection-and-the-layer-menu\|selection and the layer menu]]) |
| Drag | Into and out of frames and groups, and in the z-order |
| Group N button | Under the rows while two or more layers are selected |


## History

- 2026-11-29: rewritten for layer model 3. The earlier page described the 13 layer types of model 1 and a layers panel that no longer exists.

## Build notes

### Where the model lives

The model lives in `src/editor/compose/layerModel.js`; the File screen turns it on with `layerModel` on `Providers` in `src/editor/pages/Editor.jsx`. `renderLayerBody` in `src/editor/compose/LayerRenderer.jsx` has 14 cases. `expandLayer(layer)` in `layerModel.js` is the one seam; the canvas (`LayerRenderer`) and the export (`build.js`, `useComposeFile`) both go through it; the result is cached on the layer's identity; the body is split by `paintStack`. Conversion is `toModelDeep` in `layerModel.js`. Paint places are `paintAt` and `paintPatch` in `src/editor/compose/paintSlot.js`. Rows are listed by `CONTENT_LABELS` (8 labels). The check is `src/editor/compose/layerModel.check.mjs`. The fill words come from `filledRect` and `fillOf` (`kind: 'rect'`).

### Drawn as

| Type | Drawn as |
|---|---|
| `shape` | `ShapeLayer` |
| `path` | `PathLayer` |
| `bool` | `BoolLayer` |
| `text` | `TextLayer` |
| `group` | `GroupLayer` |
| `frame` | `FrameLayer` |
| `misc` | the loop vehicle |
| `repeat` | `RepeatLayer` |
| `background` | `BackgroundLayer` (only a document without frames; in a frame it is a rectangle) |
| `photo` | `PhotoLayer` |
| `pattern` | `PatternLayer` |
| `loop` | `LoopLayer` |
| `kinetic` | `KineticLayer` |
| `generate` | `GenerateLayer` |

### The fills, as stored

| Was | Now | The fill |
|---|---|---|
| `photo` with a picture | rectangle | `{ type: 'image', srcType, src, mode, fit, imgX, imgY, imgW, imgH }` |
| `photo` with a clip | rectangle | `{ type: 'video', srcType: 'video', src, mode, fit }` |
| `pattern` | rectangle | `{ type: 'pattern', source: 'pattern', params }` |
| `loop` | rectangle | `{ type: 'pattern', source: 'loop', params }`, shown as Generator |

`mode` is the picker's word for `fit`. A row is `layer.content` entries: `{ key, type, enabled, params }`; `params` is what the old layer of that type carried, minus the box.

A saved file carries `layerModel` 3. A model 3 file opens as it is; a heal pass swaps a pattern shape id the catalog no longer holds for the default shape. Older files have no `layerModel`. The draft restore converts the same way unless the draft is already model 3. A frame holds the layers that carry its `frameId`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/layerModel.js` | `LAYER_MODEL`, `FILL_TYPES`, `CONTENT_TYPES`, `CONTENT_LABELS`, `toModel`, `toModelDeep`, `filledRect`, `expandLayer`, `paintStack` |
| `src/editor/compose/layerModel.check.mjs` | The model's rules as assertions |
| `src/editor/compose/LayerRenderer.jsx` | `renderLayerBody`, the 14 cases |
| `src/editor/compose/state.jsx` | `addLayer` (turns picture, clip, pattern, generator requests into the filled rectangle), `layerTypes`, load seams |
| `src/editor/compose/labels.js` | Type labels and shape kind labels |
| `src/editor/compose/paintSlot.js` | The four places a paint can sit |
| `src/editor/shell/layers/LayersList.jsx` | The Layers tree; each row is kol-component's `LayerRow`, given the layer, the selection, the hover and the drag |
