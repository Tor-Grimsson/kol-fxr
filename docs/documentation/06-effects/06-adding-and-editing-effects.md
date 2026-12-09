---
title: Adding and editing effects
type: guide
status: active
updated: 2026-12-03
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

![[effects-menu-shader-submenu.png]]
*The Effects menu on a rectangle: the plus button of the Effects section, and its submenu of shader effects by category.*

## The ways in

| Way | Where | What it adds |
|---|---|---|
| The Effects menu | Plus in the Effects section of the right rail | Any row below, on the selected layer |
| The Effects menu on several layers | The same plus, with two or more layers selected | The same rows on every layer that can take them; engine effects are not offered |
| The Effects menu on a frame | The plus in a frame's own inspector | Layer Effects only |
| Live Filters | Menu bar, Layer, Live Filters | One shader effect, from 13 groups ([[02-effects-catalog\|effects catalog]]) |
| Layer Effects window | Menu bar, Layer, Layer Effects… | The ten Layer Effects ([[09-layer-and-vector-effects\|Layer Effects and Vector effects]]) |

Window, Right rail, Effects brings the rail to the Effects section. Labs has its own Effect tab on its own screen, built from the same filter catalog. The submenu below is how a shader effect is chosen.

## The Effects menu

On a single layer the menu has seven entries.

| Entry | Opens or adds | Greyed when |
|---|---|---|
| Layer effects | Submenu: the ten Layer Effects, then Pattern, Kinetic type and Motion | A Layer Effect that does not stack and is already on the layer |
| Shader effects | Submenu of the 13 categories, each listing its filters ([[02-effects-catalog\|effects catalog]]). Picking one adds a stage and opens its card | The layer cannot host an effect, or the chain is full (8) |
| Vector effects | Submenu of the seven ([[09-layer-and-vector-effects\|Layer Effects and Vector effects]]) | The layer is not a shape or a path, or that one is already on |
| Generate | Submenu: Screens, Arrays, Repeat, Motion. A family adds a Generate row and opens its window; Repeat adds a Repeat row; Motion opens the motion window | Never |
| Tune | Opens the Tuner's board on the layer, as an effect row | The layer cannot be tuned. See [[../15-tuner/07-the-tune-effect\|Tune effect]] |
| Morph | Adds the Morph row | Not a text layer, or it already has one |
| Line Swell | Opens the Line Swell picker: 30 tiles (made from 25 forms) in six groups (Swell 4, Half 3, Line effects 7, Gen 12, Image 3, Gradient 1). A pick adds a Line Swell row. See [[../05-generative/INDEX\|generative]] | Never |

The Shader effects entry lists up to 73 effects (67 on a layer that cannot host a GL engine). Why a layer cannot host one, and the two messages the menu uses, are in [[01-filter-chain|filter chain]].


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
| The name | Opens the effect's card. The row gets an accent outline while its card is open. A Generate or Repeat row opens its family's window instead. A Tune row opens the Tuner |
| Eye (Hide effect, Show effect) | Switches the effect off or on without removing it |
| Minus (Remove effect) | Removes it |
| Right click on a Tune row | A menu with Open in Tuner |

With several layers selected the rows show only if every layer has the same rows in the same order; otherwise the section reads "Click + to replace mixed content".


## The effect card

The card holds one effect's settings. It is generic: it draws a row for each setting by its type.

| Part | What it is |
|---|---|
| Header: icon, name, chevron | The chevron opens a menu to swap the effect for another of its kind. A swapped shader effect or Layer Effect starts from the new effect's defaults and keeps its place and its on or off state |
| More button | Move up, Move down, Disable effect or Enable effect, Reset to defaults, Delete effect (the set depends on the kind; vector and Line Swell rows have no Move) |
| Preset | For the seven filters that carry one ([[02-effects-catalog\|effects catalog]]) |
| Note | "Filters don't apply to cropped photos." on a cropped photo |
| Camera drag | A switch on Rutt-Etra: on, the camera takes the pointer without the Orbit tool. See [[05-gl-engine-tier\|GL engine tier]] |
| Tabs Effect and Animation | A shader effect's settings are split by tab. Settings named time, speed and the motion ones sit on Animation |
| Setting rows | A range is a slider with a number box; a select or segmented setting is a dropdown; a toggle is a switch; a colour is the colour row; an X and Y pair of ranges share one row. The card draws no bind dot. A shader effect's setting can still be bound, from Labs' Effect tab, where its rows carry the dot ([[../07-parameters-and-binding/INDEX\|parameters and binding]]) |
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

`MenuEffects` is a menu 202 wide; its entries come from `menuGroups` in `src/editor/shell/Properties.jsx`. The Labs Effect tab is `src/editor/labs/Effect.jsx`. The old panel `EffectsPanel.jsx`, which nothing mounted, left with plan 77 W1, and so did the searchable picker with tiles.

### The card, as built

The card is KOL's `PopoverEffect`, wrapped in `src/editor/ui/PopoverEffect.jsx` with fxr's colour picker. A shader effect's settings are split by the `tab` each param declares. Param kinds: `range`, `select`, `segmented`, `toggle`, `color`.

### What the writes do

Every add, switch, remove, move and param edit goes through the layer's edit path in the engine's store. Each shader stage keeps its own params under `layer.filters[i].params`, Layer Effects keep theirs under `layer.effects[i].params`, and a vector effect's settings are flat keys on the layer (`offsetOn`, `offsetDist`, and the rest).

### Code map

| File | Holds |
|---|---|
| `src/editor/shell/Properties.jsx` | The Effects section: `fxRowsOf`, `menuGroups`, `multiFxGroups`, the row actions, the card's per-kind settings |
| `src/editor/shell/properties/Effects.jsx` | `StageHead` (Preset, note, Camera drag), `StageRolls` (the rolls), `FX_TABS` |
| `src/editor/ui/MenuEffects.jsx` | The menu, and the seven vector rows |
| `src/editor/ui/PopoverEffect.jsx` | The card (KOL's, with fxr's colour picker) |
| `src/editor/shell/properties/Canvas.jsx` | A frame's Effects section |
| `src/editor/shell/MenuBar.jsx`, `src/editor/shell/LiveFilterRows.jsx` | Live Filters, and which layer a pick lands on |
| `src/editor/shell/windows/WindowLayerEffects.jsx` | The Layer Effects window |
| `src/editor/labs/Parts.jsx` | `SweepStack` |
