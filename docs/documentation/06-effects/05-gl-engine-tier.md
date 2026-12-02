---
title: GL engine tier
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: The 6 three.js engine effects, the terminal tier of the chain: why there is one per layer and it is last, the host surface, the feed canvas, which layers can host one and how camera drag works.
tags:
  - project/kol-fxr
  - domain/effects
  - editor/effects
aliases:
  - gl-engine-tier
  - 04-gl-engine-tier
  - documentation/04-effects/04-gl-engine-tier
covers:
  - the six engine filters
  - host.js and the loader in the effects pack
  - the feed canvas and the three hosts
  - camera drag on Rutt-Etra
sources:
  - src/filters/gl/catalog.js
  - src/filters/gl/host.js
  - src/packs/effects.js
  - src/editor/compose/LayerRenderer.jsx
  - src/editor/compose/inspectors/effectCategories.js
  - src/editor/shell/properties/Effects.jsx
related:
  - "[[INDEX|effects]]"
  - "[[01-filter-chain|filter chain]]"
  - "[[02-effects-catalog|effects catalog]]"
  - "[[03-canvas-tier|canvas tier]]"
  - "[[04-pixi-tier|Pixi tier]]"
  - "[[07-render-export|render and export]]"
---

# GL engine tier

A GL engine effect is a three.js engine that reads the picture the earlier tiers produced and draws the layer's final canvas. It is the last thing in the chain, and a layer has at most one ([[01-filter-chain|filter chain]]). The entries are in [[02-effects-catalog|effects catalog]]: Disco, Slitscan, Rutt-Etra and Trails under CRT, Lens and Distortion under Refraction.

| Id | Label | Engine | Params | Note |
|---|---|---|---|---|
| `gl-trails` | Trails | `trails` | 15 | Phosphor feedback: decay, taps, spacing, transform, colour |
| `gl-scan` | Rutt-Etra | `scan` | 16 | Scan-line relief. The only one with `orbit: true` |
| `gl-slitscan` | Slitscan | `slitscan` | 8 | A slit across the time axis; best on a moving source |
| `gl-disco` | Disco | `disco` | 21 | Kaleidoscope and mirror with pan, zoom and spin, and a 70s palette lock |
| `gl-distort` | Distortion | `distort` | 13 | Pointer or auto-path displacement and RGB shift, with a cursor record and replay |
| `gl-lens` | Lens | `lens` | 18 | A refracting surface: Glass, Ripple, Ice, Mirror, Kaleido, Waves. Its Preset is `type` |

The Params column counts the entries in each def of `src/filters/gl/catalog.js`.

## Why terminal, and why one

The engines are feedback or time-accumulating (trail buffers, scan-line integration) and run free, not seamless in the loop. That suits a dedicated renderer, not a pass in the middle of a chain. So `enabledEngineStage` returns one stage, and the store keeps it last (the rules are in [[01-filter-chain|filter chain]]). While the transport plays, an engine advances by the frame's `dt`; stopped, it repaints the held frame.

## Data and host

| File | Role |
|---|---|
| `src/filters/gl/catalog.js` | Data only: `GL_FILTERS`, the six defs with their schemas. No three.js import |
| `src/filters/gl/host.js` | The only module that imports the engines. Loaded when a filtered layer mounts |

The engines are reached through the effects pack: the hosts call `fx().loadGlHost()`, and `src/packs/effects.js` holds `import('../filters/gl/host.js')`. (Generators have a different `loadGlHost`, in `src/packs/generators.js`, that loads `src/loops/gl/host.js`.) The host exposes one surface for all six, because every engine shares the `synthBase.js` contract:

```
createEngine(def, canvas)
setSource(def, engine, srcCanvas)
touchSource(def, engine)
applyParams(def, engine, params)
driveEngine(def, engine, { dt, u })
setCameraDrag(def, engine, on)
destroyEngine(engine)
```

## The feed canvas

The engine reads one stable canvas, so the earlier tiers are composited into one canvas the engine's texture stays bound to. `chainIntoFeed` in `LayerRenderer.jsx` runs the Canvas-2D stages, then the Pixi batch, into a reused feed canvas, in that order. A moving source (video, webcam) or a chain that repaints in place redraws the feed and calls `touchSource`, so the texture uploads again.

## Hosts

| Component | When |
|---|---|
| `EngineFilterLayer` | A photo, video or webcam layer whose chain ends in a GL engine |
| `EngineLoopFilterLayer` | A 2D loop layer whose chain ends in a GL engine. The loop's live canvas is the source |

`effectHost(layer)` in `src/editor/compose/inspectors/effectCategories.js` decides who may host: a layer of type `photo`, a `loop` or `misc` that is a 2D loop, or a shape or path whose image fill (a picture in layer model 3) or 2D generator draws first, since that is the layer the chain is handed to. Any other shape, text, pattern or path takes Canvas-2D and Pixi only, and so does a loop that is itself a GL engine. The menu hides the six engines on a layer that cannot host one, and when it already has one.

## Camera drag

Rutt-Etra carries real three.js orbit controls, which start disabled. The host enables them (`setCameraDrag`) while the **Orbit tool** (key C) is active, or while the layer's **Camera drag** switch is on, and never when the engine's `orbit` param is false (`cameraDragOn` in `src/editor/compose/filterChain.js`). While on, the layer canvas swallows the pointer press as it bubbles, after the orbit controls on that canvas have it, so the Editor's move drag never sees it, and the cursor is a grab hand (swallowed in the capture phase the press never reached the canvas and the camera did not turn). The effect card shows the **Camera drag** row for such an effect (`StageHead` in `src/editor/shell/properties/Effects.jsx`); it writes `layer.cameraDrag`, which both engine hosts read. On a shape whose fill is a picture the switch rides with the effect chain to the picture the chain draws on (`CHAIN_KEYS` in `src/editor/compose/layerModel.js`).

## Code map

| File | Holds |
|---|---|
| `src/filters/gl/catalog.js` | The six defs |
| `src/filters/gl/host.js` | The surface above |
| `src/filters/gl/synthBase.js` | The base class the four synth engines share (`trailsEngine.js`, `scanEngine.js`, `slitscanEngine.js`, `discoEngine.js`) |
| `src/filters/gl/distortionEngine.js`, `refractEngine.js` | Distortion and Lens |
| `src/filters/gl/orbit.js` | The orbit helper |
| `src/editor/compose/LayerRenderer.jsx` | `EngineFilterLayer`, `EngineLoopFilterLayer`, `chainIntoFeed` |
| `src/packs/effects.js` | `loadGlHost` |
