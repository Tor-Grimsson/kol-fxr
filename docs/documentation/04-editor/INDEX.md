---
title: Editor
type: index
status: active
updated: 2026-12-21
description: The File screen: pages, frames, layers (layer model 3), the tools and the dock, vector editing, paints and stroke, auto layout, booleans, groups and masks, LYR files.
tags:
  - project/kol-fxr
  - editor/screen
aliases:
  - editor
  - 02-layers
related:
  - "[[../01-frame/02-rails|rails]]"
  - "[[../01-frame/03-dock-and-timeline|dock, transport and timeline]]"
  - "[[../01-frame/INDEX|the frame]]"
  - "[[10-lyr-files|LYR files]]"
  - "[[../06-effects/INDEX|effects]]"
  - "[[../08-motion/INDEX|motion]]"
  - "[[../09-type-layers/INDEX|type layers]]"
  - "[[../10-export/INDEX|export]]"
  - "[[../11-media/INDEX|media]]"
---

# Editor

The File screen is the design editor, at `#/editor`. It has a left rail (Pages and Layers), a canvas of frames, a right rail of sections for the selection and a dock of tools. A file is pages; a page is frames and layers; a layer is a shape, a path, a boolean, text, a group or a frame, and a picture, a clip, a pattern or a generator is a paint on a shape, not a layer. Effects, binding, motion, type layers and export are other sections and are linked, not described, here.

| Doc | What it holds |
|---|---|
| [[01-the-screen\|the screen]] | The parts of the screen, the right rail by selection, the ten menus |
| [[02-pages-and-frames\|pages and frames]] | Pages, frames, the seven size presets, how an older file opens |
| [[03-layers\|layers]] | The 14 layer types the canvas draws, the 9 a file holds, fills, rows, load conversion, the Layers list |
| [[04-tools-and-the-dock\|tools and the dock]] | Every tool with its fold and key, the two dock actions, the editor's keys |
| [[05-selection-and-the-layer-menu\|selection and the layer menu]] | Selecting, moving, nudging, snapping, every right-click row |
| [[06-vector-editing\|vector editing]] | Entering a path, the vector strip's eight tools, points and handles, the Vector section |
| [[07-paints-and-stroke\|paints and stroke]] | The five paint kinds, the picker, fill and stroke rows, position, sides, ends, joins, the stroke settings window |
| [[08-auto-layout\|auto layout]] | Stacks on frames and groups, sizing, wrap, how the reflow behaves |
| [[09-booleans-groups-and-masks\|booleans, groups and masks]] | The four operations, flatten and release, group, mask, the shape builder |
| [[10-lyr-files\|LYR files]] | A file kind with a set size that opens locked on its one frame, the infinite view, Document size, form layers |

Elsewhere: [[../15-tuner/INDEX|Generate and Tune]] (the tools that open on a layer), [[../06-effects/INDEX|effects]], [[../07-parameters-and-binding/INDEX|parameters and binding]], [[../08-motion/INDEX|motion]], [[../09-type-layers/INDEX|type layers]], [[../10-export/INDEX|export]], [[../11-media/INDEX|media]], and [[../01-frame/INDEX|the frame]] every screen shares, whose [[../01-frame/02-rails|rails]] and [[../01-frame/03-dock-and-timeline|dock, transport and timeline]] this screen is built from.

## Build notes

The screen is `src/editor/pages/Editor.jsx`.

### Where things are

| Folder | What it holds |
|---|---|
| `src/editor/pages/` | `Editor.jsx`, the screen |
| `src/editor/shell/` | The rails, the menus, the dock (`tools/`), the right rail's sections (`properties/`), the Layers list (`layers/`), the frame layout (`frame/`) |
| `src/editor/compose/` | The document store, the canvas, the layer model, the renderer, paints, stroke, auto layout, booleans, masks |
| `src/editor/compose/vector/` | Node editing: the overlay, the strip, path maths, paint regions, variable width, the shape builder |
| `src/editor/state/` | The keymap and the active tool |
| `src/editor/ui/` | The pickers and menus the sections open (`PopoverPaint.jsx`, `PopoverStroke.jsx`, `MenuBoolean.jsx`, `MenuVector.jsx`) |

### The checks beside the code

7 check files state the model's rules; each runs with `node <path>`.

| File | Holds |
|---|---|
| `src/editor/compose/layerModel.check.mjs` | Layer model 3's conversion |
| `src/editor/compose/autoLayout.check.mjs` | The stack maths and the reflow |
| `src/editor/compose/stroke.check.mjs` | Stroke position and the variable width join |
| `src/editor/compose/gradient.check.mjs` | The gradient kinds |
| `src/editor/compose/blend.check.mjs` | Object blend |
| `src/editor/compose/shapeMath.check.mjs` | Ellipse arcs |
| `src/editor/compose/vector/pathMath.check.mjs` | Path maths |
