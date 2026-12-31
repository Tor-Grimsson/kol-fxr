---
title: Adding and editing effects
type: guide
status: active
updated: 2026-12-31
verified: 2026-11-29
description: How an effect is added, ordered, switched and edited in the Editor today: the Effects section of the right rail, the Effects menu, the effect rows, the effect card, and the other two ways in (Live Filters and the Layer Effects window).
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - effects-panel
  - adding-effects
  - 06-effects-panel
  - documentation/04-effects/06-effects-panel
sources:
  - src/editor/shell/Properties.jsx
  - src/editor/shell/properties/Effects.jsx
  - src/editor/ui/MenuEffects.jsx
  - src/editor/ui/PickerEffects.jsx
  - src/editor/ui/effectPictures.js
  - src/editor/ui/PopoverEffect.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/shell/LiveFilterRows.jsx
  - src/editor/shell/windows/WindowLayerEffects.jsx
  - src/editor/shell/properties/Canvas.jsx
  - src/editor/compose/inspectors/effectCategories.js
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[02-effects-catalog|effects catalog]]"
  - "[[08-sweeps|sweeps]]"
  - "[[09-layer-and-vector-effects|Layer Effects and Vector effects]]"
  - "[[../05-generative/INDEX|generative]]"
  - "[[../15-tuner/07-the-tune-effect|Tune effect]]"
  - "[[../07-parameters-and-binding/INDEX|parameters and binding]]"
---

# Adding and editing effects

Effects are added and edited in the **Effects** section of the Editor's right rail. The section has a plus button (**Add effect**), a list of rows, and, when you click a row, a card that opens beside the rail with that effect's settings. There is no Effects tab and no separate Effects panel.

## The ways in

| Way | Where | What it adds |
|---|---|---|
| The Effects menu | Plus in the Effects section of the right rail | Any row below, on the selected layer |
| The Effects menu on several layers | The same plus, with two or more layers selected | The same menu and the same picker; a pick goes on every layer that can take it. Engine effects are not offered |
| The Effects menu on a frame | The plus in a frame's own inspector | The same menu with Shader, Vector and Generate greyed: a frame takes Layer Effects only |
| Live Filters | Menu bar, Layer, Live Filters | One shader effect, from 13 groups ([[02-effects-catalog\|effects catalog]]) |
| Layer Effects window | Menu bar, Layer, Layer Effects… | The ten Layer Effects ([[09-layer-and-vector-effects\|Layer Effects and Vector effects]]) |

Window, Right rail, Effects brings the rail to the Effects section. Labs has its own Effect tab on its own screen, built from the same filter catalog. The picker below is how a shader effect is chosen.

## The Effects menu

One flat list of 13 rows, no submenus: Bevel / Emboss, Outline, 3D, Inner Shadow, Inner Glow, Color Overlay, Gradient Overlay, Outer Glow, Outer Shadow and Gaussian Blur, then Shader, Vector and Generate. One of the first ten adds that Layer Effect ([[09-layer-and-vector-effects\|Layer Effects and Vector effects]]); one that does not stack is greyed while it is on. The last three open the picker.

### The picker

A window beside the rail: a search box and two tiles in a row under their category's heading. The same picker opens from the name in an open effect's card, and a pick there swaps the effect.

| Kind | Tiles | Greyed when |
|---|---|---|
| Shader | The shader effects, by category ([[02-effects-catalog\|effects catalog]]). A tile is the effect drawn once on one sample picture, the picture as it was on the left half and the effect on the right. It is made the first time the picker opens and kept for the session; an effect that cannot be drawn that way has its icon | The layer cannot host an effect, or the chain is full (8) |
| Vector | The seven vector effects, each drawn on a star, before and after | The layer is not a shape or a path, or that one is already on |
| Generate | Screens, Arrays, Repeat, Pattern, Kinetic type, Motion, Morph, Line Swell and Motion… (the motion window), with their icons | Morph: not a text layer, or it already has one |

A Generate family adds a Generate row and opens its window; Repeat, Pattern, Kinetic type, Motion and Morph add their row. Line Swell opens its own picker: 30 tiles (made from 25 forms) in six groups (Swell 4, Half 3, Line effects 7, Gen 12, Image 3, Gradient 1), and a pick adds a Line Swell row. See [[../05-generative/INDEX|generative]].

Tune and Form are not in the menu since 2026-12-31: the layer's own menu opens them ([[../04-editor/05-selection-and-the-layer-menu|the layer menu]]). A tuned layer keeps its Tune row in this list ([[../15-tuner/07-the-tune-effect|Tune effect]]).

Shader lists up to 66 effects (60 on a layer that cannot host a GL engine). Dither, ASCII, Dots, Glow and Adjustment have a **Style** as the first of their settings, which picks what draws them ([[02-effects-catalog|the effects catalog]]). Why a layer cannot host one, and the two messages the menu uses, are in [[01-filter-chain|filter chain]].


## The rows

Each effect on the layer is one row in the Effects section. The rows are listed in this order, and a small heading is drawn wherever the group changes.

| Heading | Rows under it |
|---|---|
| Generate or Layer Effects | The rows that draw in the layer (`layer.content`), in their list order: a Generate or Repeat row sits under Generate, the others (Pattern, Kinetic type, Motion, Morph, Tune, Line Swell) under Layer Effects |
| Layer Effects | The Layer Effects (the ten), in list order |
| Shader effects | The filter chain's stages, in chain order |
| Vector effects | The vector effects that are on |

A row has the effect's icon (a vector effect has none) and name, then two buttons.

| Control | Does |
|---|---|
| The name | Opens the effect's card. The row gets an accent outline while its card is open. A Generate or Repeat row opens its family's window instead. A Tune row opens Tune |
| Eye (Hide effect, Show effect) | Switches the effect off or on without removing it |
| Minus (Remove effect) | Removes it |
| Right click on a Tune row | A menu with Open as LYR file |

With several layers selected the rows show only if every layer has the same rows in the same order; otherwise the section reads "Click + to replace mixed content".


## The effect card

The card holds one effect's settings. It is generic: it draws a row for each setting by its type.

| Part | What it is |
|---|---|
| Header: icon, name, chevron | Swaps the effect for another of its kind: a shader, vector or Generate one from the picker, a Layer Effect from a list of the ten. A swapped shader effect or Layer Effect starts from the new effect's defaults and keeps its place and its on or off state |
| More button | Move up, Move down, Disable effect or Enable effect, Reset to defaults, Delete effect (the set depends on the kind; vector and Line Swell rows have no Move) |
| Preset | For the seven filters that carry one ([[02-effects-catalog\|effects catalog]]) |
| Note | "Filters don't apply to cropped photos." on a cropped photo |
| Camera drag | A switch on Rutt-Etra: on, the camera takes the pointer without the Orbit tool. See [[05-gl-engine-tier\|GL engine tier]] |
| Tabs Effect and Animation | A shader effect's settings are split by tab. Settings named time, speed and the motion ones sit on Animation |
| Setting rows | A range is a slider with a number box; a select or segmented setting is a dropdown; a toggle is a switch; a colour is the colour row; an X and Y pair of ranges share one row. A shader effect's ranges carry the bind dot (`M` shows the dots) and, with the timeline open, every setting has its keyframe diamond ([[../08-motion/03-keyframes-and-duration\|keyframes]]) |
| Seed, Randomize all, Reset to defaults, scope buttons | The rolls. The Animation tab's button reads **Randomize motion**. Holding Alt on a button resets what it would roll. The seed box shows once there are enough settings |
| Sweeps | On the Animation tab of a filter that takes them: add a preset or a custom sweep, then each sweep's controls ([[08-sweeps\|sweeps]]) |

## Order

| What | How the order is decided |
|---|---|
| Rows | By the table above: drawn rows first, then Layer Effects, shader stages, vector effects. Inside each, by list order |
| Shader effects | New Canvas-2D stages go before the first Pixi or engine stage, new Pixi stages before the engine, and Media motion goes first. Move up and Move down in the card change the order by one place. An engine cannot move and nothing can move below it |
| Layer Effects | By list order, but drawn in a fixed way whatever the list says: below the fill Outer Shadow and Outer Glow; above it Color Overlay, Gradient Overlay, Inner Shadow, Inner Glow, Bevel / Emboss, 3D and Outline. Order only matters between two of the same kind |
| Vector effects | Applied in a fixed order, not a list. Each is on or off |

The renderer applies shader effects by tier whatever the list order says ([[01-filter-chain|filter chain]]).

## Build notes

### The menu, as built

`MenuEffects` is a menu 202 wide with its 13 rows in the file; `addFx` in `src/editor/shell/Properties.jsx` takes the pick. The picker is `PickerEffects`: KOL's `AssetGrid` in KOL's `PopoverPanel`. The shader tiles are drawn by `effectPictures.js`, one after another. The Labs Effect tab is `src/editor/labs/Effect.jsx`. The old panel `EffectsPanel.jsx`, which nothing mounted, left with plan 77 W1.

### The card, as built

The card is KOL's `PopoverEffect`, wrapped in `src/editor/ui/PopoverEffect.jsx` with fxr's colour picker. A shader effect's settings are split by the `tab` each param declares. Param kinds: `range`, `select`, `segmented`, `toggle`, `color`.

### What the writes do

Every add, switch, remove, move and param edit goes through the layer's edit path in the engine's store. Each shader stage keeps its own params under `layer.filters[i].params`, Layer Effects keep theirs under `layer.effects[i].params`, and a vector effect's settings are flat keys on the layer (`offsetOn`, `offsetDist`, and the rest).

### Code map

| File | Holds |
|---|---|
| `src/editor/shell/Properties.jsx` | The Effects section: `fxRowsOf`, `addFx`, `swapFx`, `multiFxOff`, the row actions, the card's per-kind settings |
| `src/editor/shell/properties/Effects.jsx` | `StageHead` (Preset, note, Camera drag), `StageRolls` (the rolls), `FX_TABS` |
| `src/editor/ui/MenuEffects.jsx` | The menu's 13 rows, and the seven vector effects |
| `src/editor/ui/PickerEffects.jsx` | The picker of Shader, Vector and Generate |
| `src/editor/ui/effectPictures.js` | The shader tiles' pictures |
| `src/editor/ui/PopoverEffect.jsx` | The card (KOL's, with fxr's colour picker) |
| `src/editor/shell/properties/Canvas.jsx` | A frame's Effects section |
| `src/editor/shell/MenuBar.jsx`, `src/editor/shell/LiveFilterRows.jsx` | Live Filters, and which layer a pick lands on |
| `src/editor/shell/windows/WindowLayerEffects.jsx` | The Layer Effects window |
| `src/editor/labs/Parts.jsx` | `SweepStack` |
