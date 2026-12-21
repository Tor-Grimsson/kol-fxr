---
title: FX
type: index
status: active
updated: 2026-12-21
verified: 2026-12-21
description: "FX: a picture, a video, a GIF, a 3D model or a shader through live effects (dither, ASCII, halftone, glitch, art), as a screen and a file kind of its own."
tags:
  - project/kol-fxr
  - domain/effects
aliases:
  - fx
sources:
  - src/editor/pages/Fx.jsx
  - src/fx/FxScreen.jsx
  - src/fx/engine/pipeline.js
related:
  - "[[01-the-screen|The FX screen]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../07-parameters-and-binding/02-binding-and-sources|Binding and sources]]"
---

# FX

FX is one screen (`#/fx`) where a source runs through effects live, at 60 frames a second. The left rail picks the source, the right rail the effects. A file of kind `fx` keeps the source and every setting, and the address carries them too, so a copied link opens the same frame.

| Doc | What it holds |
|---|---|
| [[01-the-screen\|The FX screen]] | The route and address, the two rails, the effects and their stack, binding, Capture and Record, the file, the keys, the code map |

The canvas filters under Halftone, Glitch and Art are fxr's own, one row each in [[../06-effects/02-effects-catalog|the effects catalog]], which also lists the Dither and ASCII presets and what More holds. A setting's bind dot is the one in [[../07-parameters-and-binding/02-binding-and-sources|Binding and sources]].
