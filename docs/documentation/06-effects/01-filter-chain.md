---
title: The filter chain
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: The per-layer list of shader effects, layer.filters: the stage shape, the cap of 8, the one-engine rule, the three render tiers and the helpers that split a chain by tier.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/filter-chain
aliases:
  - filter-chain
  - 01-filter-chain
  - documentation/04-effects/01-filter-chain
covers:
  - the layer.filters stage shape
  - MAX_FILTERS and the one-engine rule
  - tier order and the tier helpers
  - the normalizer and legacy chains
sources:
  - src/editor/compose/filterChain.js
  - src/editor/compose/state.jsx
  - src/filters/index.js
  - src/packs/effects.js
related:
  - "[[INDEX|effects]]"
  - "[[02-effects-catalog|effects catalog]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[05-gl-engine-tier|GL engine tier]]"
  - "[[06-adding-and-editing-effects|adding and editing effects]]"
  - "[[07-render-export|render and export]]"
  - "[[08-sweeps|sweeps]]"
  - "[[09-layer-and-vector-effects|Layer Effects and Vector effects]]"
---

# The filter chain

The filter chain is the list of **shader effects** on one layer. It lives in `layer.filters`, holds at most 8 stages, and is drawn in three tiers: Canvas-2D filters first, then a batch of Pixi GPU filters, then at most one GL engine. It is one of three effect systems on a layer; the other two are in [[09-layer-and-vector-effects|Layer Effects and Vector effects]].

| Fact | Value |
|---|---|
| Stored at | `layer.filters`, an array of stages |
| Cap | 8 stages (`MAX_FILTERS` in `src/editor/compose/filterChain.js`) |
| Filters registered | 73: 32 Canvas-2D, 35 Pixi, 6 GL engine ([[02-effects-catalog\|effects catalog]]) |
| GL engines per layer | 1, always the last stage |
| Registry | `FILTERS` in `src/filters/index.js`, reached through the effects pack (`src/packs/effects.js`) |
| Tier of a filter | its `kind`: absent is Canvas-2D, `pixi` is the GPU batch, `engine` is the terminal GL stage |

## A stage

```js
layer.filters = [{ id, key, enabled, params }, ...]
```

| Field | Meaning |
|---|---|
| `id` | The filter's id in the registry, for example `fx-ascii` |
| `key` | A unique id for this stage. It keys the React row and the simulation pool, so reordering a Dither stage does not reseed it |
| `enabled` | The eye on the effect row. A stage that is off stays in the list and is skipped |
| `params` | This stage's own values, nested. Two stages of one filter never collide, and a param named like a layer prop never leaks |

`makeStage(filterId)` builds a new stage with every param at its default. A filter that takes sweeps also gets `params.sweeps = []` ([[08-sweeps|sweeps]]).

## Rules the store enforces

These live in `src/editor/compose/state.jsx` (`addFilter`, `moveFilter`, `replaceFilter`).

| Rule | What happens |
|---|---|
| Cap | `addFilter` does nothing at 8 stages. The Effects menu shows "Chain is full (8 effects)" and disables Shader effects |
| One engine | A second GL engine is refused. The engine is added at the end |
| Tiers in order | `moveFilter` refuses any order the render does not use: Canvas-2D stages, then Pixi, then the engine last (`inTierOrder` in `filterChain.js`). The effect card's Move up and Move down are dimmed where the move would be refused. `replaceFilter` only swaps to an engine on the last stage |
| Insert by tier | A new Canvas-2D stage goes before the first Pixi or engine stage. A new Pixi stage goes before the engine |
| Pinned first | A filter with `first: true` (only `fx-media`, Media motion) goes to position 0, once per chain |

Moving a stage by hand is free otherwise: a Pixi stage can be moved above a Canvas-2D stage in the list. The renderer ignores the list order across tiers (below), so the list can read in an order the renderer does not use.

## Tier order

The renderer sorts the chain by tier, whatever the list says:

```
Canvas-2D stages, in list order
  then one Pixi batch (every enabled Pixi stage, in list order)
    then the one GL engine
```

Three helpers in `filterChain.js` slice a chain for the renderer.

| Helper | Returns | Used by |
|---|---|---|
| `enabledCanvasStages(layer)` | enabled stages whose filter is neither `engine` nor `pixi` | `runChain` ([[03-canvas-tier\|canvas tier]]) |
| `pixiStages(layer)` | enabled `pixi` stages | `applyPixiStack` ([[04-pixi-tier\|Pixi tier]]) |
| `enabledEngineStage(layer)` | the last enabled `engine` stage, or null | the engine hosts ([[05-gl-engine-tier\|GL engine tier]]) |

Others in the file: `bareChain(layer)` (the stages, normalized), `resolvedChain(layer)` (each stage plus its `def`; a stage whose filter no longer exists keeps `def: null`, the rail still lists it and the renderer skips it), `hasEnabledFilters(layer)` (gates the export snapshot, see [[07-render-export|render and export]]) and `firstFilterDef(layer)`.

## Which layers take a chain

`effectHost(layer)` in `src/editor/compose/inspectors/effectCategories.js` is the one rule the Effects menu, Layer › Live Filters, Labs and the Randomiser read. It reads the layer that carries the chain: in layer model 3 a picture is a shape whose fill is an image, drawn as a photo layer that is handed the whole chain (`expandLayer` in `src/editor/compose/layerModel.js`), so the rule asks that layer.

| Layer | Takes Canvas-2D and Pixi | Takes a GL engine |
|---|---|---|
| `photo`, a `loop` or `misc` that is a 2D loop, and a shape or path whose image fill or 2D generator fill or row draws first | yes | yes |
| any other `shape`, `text`, `pattern`, `path` | yes | no |
| a `loop` or `misc` whose loop is a GL engine | yes (its own canvas is the chain's source, `EngineLoopLayer`) | no |
| anything else | no ("This layer can't host an effect.") | no |

Layers of type `photo` and `loop` come from Labs and from older files; in the Editor a picture is a rectangle with an image fill and takes the six GL engines all the same.

## Old chains

`normalizeLayerFilters(layer)` is the one reader for old data. A layer from before chains held one `filterId` with the filter's params flat on the layer; the normalizer turns that into a one-stage chain, lifts the flat values, folds the old single sweep (`animate`, `sweepShape`, and the other flat keys) into `params.sweeps`, and names the stage `legacy-<filterId>`. The flat keys stay on the layer, because a layer prop can share a name with a filter param. A layer that is already in chain form is returned as the same object, so render caches do not reset on load. `normalizeLayersDeep(list)` does this for a whole layer tree and is the load path for drafts, library files and presets.

## GL layers and chains

A generator that is a GL engine can still carry a chain: the engine's canvas is copied each tick into a source, the Canvas-2D and Pixi tiers run on it, and the result is shown under the engine canvas (see [[07-render-export|render and export]]). That path never takes a GL engine stage, since there is no GL to GL route.

## Code map

| File | Holds |
|---|---|
| `src/editor/compose/filterChain.js` | `MAX_FILTERS`, `makeStage`, the normalizer, the tier helpers |
| `src/editor/compose/state.jsx` | `addFilter`, `removeFilter`, `toggleFilter`, `moveFilter`, `patchFilter`, `replaceFilter` |
| `src/filters/index.js` | `FILTERS` and `filterById` |
| `src/packs/effects.js` | The effects pack: registers the catalog; `loadPixiPipeline` and `loadGlHost` are its lazy loaders |
| `src/editor/compose/inspectors/effectCategories.js` | `effectHost`, the categories |
