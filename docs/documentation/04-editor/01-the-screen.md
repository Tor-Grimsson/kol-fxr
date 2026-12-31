---
title: The File Screen
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: The Editor at #/editor, part by part: the left rail, the canvas, the dock, the right rail and the ten menus.
tags:
  - project/kol-fxr
  - editor/screen
  - editor/compositor
aliases:
  - the-screen
  - file-screen
  - editor-screen
related:
  - "[[02-pages-and-frames|pages and frames]]"
  - "[[03-layers|layers]]"
  - "[[04-tools-and-the-dock|tools and the dock]]"
  - "[[05-selection-and-the-layer-menu|selection and the layer menu]]"
  - "[[07-paints-and-stroke|paints and stroke]]"
sources:
  - src/editor/pages/Editor.jsx
  - node_modules/@kolkrabbi/kol-component/src/utilities/ChassisEditor.jsx
  - node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx
  - src/editor/shell/Properties.jsx
  - src/editor/shell/properties/Canvas.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/shell/layers/LayersList.jsx
---

# The File Screen

The Editor is the design editor: a canvas of frames with a Layers list on the left, a Design rail on the right and a tool dock at the foot. It lives at `#/editor` and is the tile named Editor in the switcher, lit on every screen that holds a file. It is one screen of eleven; the frame every screen shares (the switcher, the menus under the wave mark, Cmd+K, windows) is in [[../01-frame/INDEX|the frame]].

![[editor-file-screen-rails-canvas-dock.png]]
*The Editor with a frame, a rectangle, an ellipse and a path. Left: the file name, Pages, Layers. Right: Position, Layout and the other sections of the selected layer. Foot: the dock.*

## The parts

| Part | Where | What it holds |
|---|---|---|
| File header | top of the left rail | The file name as a split button (press the name to edit it (Enter saves, Escape cancels), press the chevron for the file menu) and its saved state ("Draft saved" once a canvas not in the library has something on it, "Not saved" while it is empty; a saved file shows its folder as a small chip that opens it on Home) |
| Pages | left rail | The file's pages. With one page: a title and a plus. With more: one row each, selected row is the open page |
| Layers | left rail | The layer tree of the open page; Collapse layers (Option+L) at its head's right while a frame or group is open |
| Canvas | centre | The open page: rulers, frames, layers, guides. Zoom and pan; the grid and rulers can be switched off |
| Dock | foot of the canvas | The tools, then Insert image and Crop image. See [[04-tools-and-the-dock\|tools and the dock]] |
| Vector strip | above the dock | Appears only while a path's nodes are edited. See [[06-vector-editing\|vector editing]] |
| Design rail | right | Sections for the selection. Design is the one tab; Prototype is greyed and not pressable |
| Rail top | top of the right rail | The account, play (a split button: its chevron holds Present and Preview, the last used ticked and run by play), Export, and the zoom field |
| Timeline | over the canvas foot | Off until Window, Timeline pins it or a layer carries a track. See [[../08-motion/INDEX\|motion]] |

The panel button in the left rail's header is Dock / undock (`Cmd+Shift+§`): the left rail becomes a pill over the canvas with its chosen sections under it, and the right rail floats whole as one card. Show / hide UI (`§`) hides everything but the canvas. `Shift+\` hides the left rail alone and leaves a pill with the file name; `\` minimizes the switcher. View, Panels chooses which of the left rail's sections float under the pill while undocked: Pages and Layers.

## The right rail by selection

What the rail shows follows what is selected.

| Selection | Sections, top to bottom |
|---|---|
| Nothing | Page (the colour around the frames, with a Styles button), Styles, Export |
| A frame | Position, Layout (with Clip content), Auto layout (while it is on it holds W, H and Clip content and Layout is gone), Appearance, Fill, Stroke, Effects, Export. See [[02-pages-and-frames\|pages and frames]] |
| A shape | Position, Layout, Appearance (with the shape's own fields), Fill, Stroke, Effects, Export |
| A path | The shape sections plus Path, which holds the path's own parameters (Open, Closed) |
| A path with nodes selected in edit | Vector replaces Position and Layout. See [[06-vector-editing\|vector editing]] |
| Text | Position, Layout, a resizing row (Fixed size, Auto width, Auto height), Typography, then the rest. Type layers are [[../09-type-layers/INDEX\|type layers]] |
| A group | The shape sections plus Auto layout. See [[08-auto-layout\|auto layout]] |
| Two or more layers | The multi-selection rail; its More button offers Group selection |

Every section header carries its own actions: Appearance has the eye and the blend mode; Fill and Stroke have a Styles button and a plus; Effects and Export have a plus. What each section sets:

| Section | Sets |
|---|---|
| Position | Align row (six aligns, then More actions: Tidy up, off until it has an engine, Distribute vertical spacing `Ctrl+Option+V` and Distribute horizontal spacing `Ctrl+Option+H`, on three or more layers), X, Y, rotation, Rotate 90° right, Flip horizontal, Flip vertical; the aligns and flips are fxr's own glyphs in Figma's shapes, registered in `src/editor/shell/properties/Sections.jsx` until kol-icons has them (plan 94 2.1) |
| Layout | W, H, Constrain proportions; W and H carry their sizing (Fixed, Hug, Fill) in the field when auto layout applies |
| Appearance | Hide layer, Blend mode, Opacity, Corner radius, Independent corners (one field per corner) |
| Fill | The fill rows. See [[07-paints-and-stroke\|paints and stroke]] |
| Stroke | The stroke rows, position, weight, Stroke settings, Individual sides |
| Effects | The layer's effect rows; the effects themselves are [[../06-effects/INDEX\|effects]] |
| Export | Export settings per layer or frame, with a plus; the export itself is [[../10-export/INDEX\|export]] |

The header of a selected layer also holds three actions: Use as mask, Boolean operation (with its chevron menu) and Edit object (node edit). See [[09-booleans-groups-and-masks|booleans, groups and masks]].

Parameters, binding dots, bind sources and the timeline of a layer are [[../07-parameters-and-binding/INDEX|parameters and binding]]; Photo, video and webcam sources are [[../11-media/INDEX|media]].

## The ten menus

The wave mark in the switcher opens them: FXR, File, Edit, Layer, Text, Vector, Tools, View, Window, Help. Each row that has a key shows it.

| Menu | Holds |
|---|---|
| FXR | The app's own rows (settings, chromes) |
| File | New, Files, Starters, Save, Save as, Version history, Open file, Export as file, Aspect, Clear, Library, Export, Batch export, Open output window |
| Edit | Undo, Redo, Duplicate selection, Delete selection, Select all layers, Deselect, Eyedropper, Color, Color Modes |
| Layer | Insert (Misc only), Duplicate, Delete, Group selection, Ungroup, Align, Flip, Rotate, Skew, Corner radius, Transform origin, Constrain proportions, Live Filters, Adjustment, Layer Effects, Use as mask, Mask layer, Toggle lock, Toggle visibility |
| Text | Alignment, Vertical alignment, Case, Italic, Convert to path |
| Vector | Unite, Subtract, Intersect, Exclude, Release boolean, Edit nodes, Shape parameters, Convert to path, Blend |
| Tools | Generate, Repeat, Paratype letter, Generative, Pattern, Type, Color Modes, Form, Tune, Insert image, Search, Swap fill and stroke, Set paint to none, Fill and stroke color |
| View | Zoom (In, Out, To Fit, To Width, To Selection and the real percentages), Preview mode, rulers, grid, modulation dots, Snap, Layout (Single, Social), Minimize left navigation bar, Undock (Dock while undocked), Show / hide UI, Panels; in an LYR file also Infinite canvas and Document size… ([[10-lyr-files\|LYR files]]) |
| Window | Left rail (Layers, Assets, History, Navigator, Stroke, Color, Swatches, Transport, Output, File), Right rail, Timeline, Workspace, Show / hide rail, Show / hide settings |
| Help | Show / hide shortcuts |

The File menu's file rows and the autosave are [[../03-files-and-accounts/INDEX|files and accounts]].

## How the screen is put together

Two switches are on: layer model 3 and frames as objects, which are what the rest of this section describes. The left rail, the canvas, the right rail, the dock and the timeline are laid out as one frame. Under 768 px wide the canvas goes on top and takes what is left, the dock in the column under it, the timeline under that and both rails stack below, up to half the display height. The canvas routes the pointer and runs every key from the keymap.

The state is one store: the pages, the layers, the selection, the undo history. Every write goes through it, and one gesture is one undo step.

## Build notes

### Screen and store

`src/editor/pages/Editor.jsx` mounts `Providers` with two switches on, `layerModel` and `frames`. Inside, `ChassisEditor` lays out the left rail, the canvas, the right rail, the dock and the timeline. The canvas itself is `CanvasArea` (`src/editor/compose/CanvasArea.jsx`), which routes the pointer and runs every key from the keymap. The state is `ComposeStateProvider` in `src/editor/compose/state.jsx`. The ten menus are data in `src/editor/shell/MenuBar.jsx`; each row that has a key shows it from the keymap.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Editor.jsx` | The screen: rails, pages menu, file menu, floating pieces, timeline host |
| `node_modules/@kolkrabbi/kol-component/src/utilities/ChassisEditor.jsx` | The frame layout: left, canvas, right, toolbar, canvasFooter, the phone stack |
| `node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx` | The dock's look: slots, split buttons, rules |
| `src/editor/shell/Properties.jsx` | The right rail for a layer and for several layers |
| `src/editor/shell/properties/Canvas.jsx` | The right rail for the page and for a frame |
| `src/editor/shell/properties/Sections.jsx` | Position, Layout, Appearance, paint rows, the stroke line |
| `src/editor/shell/MenuBar.jsx` | The ten menus and the file name's own rows |
| `src/editor/shell/layers/LayersList.jsx` | The Layers tree |
| `src/editor/compose/CanvasArea.jsx` | The canvas, the pointer router, the key handler |
| `src/editor/compose/state.jsx` | The document store |
