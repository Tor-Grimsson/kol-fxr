---
title: The FX screen
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-21
description: "The FX screen: its address, the Input Source and Effects rails, the dither, ASCII and dot passes, the Post Process stack, binding, Capture, Record, Place, and the fx file."
tags:
  - project/kol-fxr
  - domain/effects
aliases:
  - fx-screen
sources:
  - src/editor/pages/Fx.jsx
  - src/fx/FxScreen.jsx
  - src/fx/ColorModesFx.jsx
  - src/fx/Stage.jsx
  - src/fx/SourceRail.jsx
  - src/fx/EffectsRail.jsx
  - src/fx/Rows.jsx
  - src/fx/source.js
  - src/fx/settings.js
  - src/fx/fxFiles.js
  - src/fx/toDesign.js
  - src/fx/engine/pipeline.js
  - src/fx/engine/passes.js
  - src/fx/engine/gl.js
  - src/fx/engine/ordered.js
  - src/fx/engine/diffuse.js
related:
  - "[[INDEX|FX]]"
  - "[[../06-effects/INDEX|Effects]]"
  - "[[../06-effects/02-effects-catalog|Effects catalog]]"
  - "[[../07-parameters-and-binding/02-binding-and-sources|Binding and sources]]"
---

# The FX screen

## Lookup

| Thing | Where |
|---|---|
| Open | Home, Create, More, New FX; or `#/fx` |
| A file | `#/fx/<id>`; kind `fx`, its settings in the file's `fx` field |
| The settings in the address | `?s=` after the route, base64url JSON; Copy link copies `#/fx?s=…` |
| Left rail | Input source: Media or Shader, then Animation and Adjustments |
| Right rail | Play, Export, the five tabs, the edited effect, Palette and Bloom for a dither, Post Process |
| Stage bar | Record (its menu: Record one loop, the format), Capture, Copy link, Settings |
| Corner buttons | Over a 3D source: Frame the model, Reset the view |

| Key | Does |
|---|---|
| Space | Play or pause |
| `[` and `]` | The left and right rail |
| ⌘S | Save now |
| ⌘Z and ⇧⌘Z | Undo and redo the settings |

## The source

Media is an image, a video, a GIF, a 3D model (`.glb`, `.gltf`, `.obj`, `.stl`) or one of fxr's primitives. A file comes from Upload, the media Library, or a drop on the canvas (KOL's `DropZone`, "Drop to set the source"); the ones brought this visit are listed under Yours. A file under 8 MB is kept in the FX file as a data address; a larger one, and any video, is kept for the visit only.

A picture is fitted into the frame (Contain or Cover), then scaled, on its background colour. A GIF's frames are decoded and played at their own delays. A 3D source is the Loops' 3D scene: its colour, background, material and motion are in the Model section. A drag turns it, the wheel zooms, a right drag moves it, a double press frames it again.

Shader is one of the Loops' engines: Forms, Mesh gradient, Environment and Ribbon, each with its own settings. FX starts Forms spinning and the Ribbon's camera orbiting, so the source moves.

Animation holds Loop and Speed for video, GIF, 3D and shaders. Adjustments (brightness, contrast, saturation) run on the GPU before any effect.

## The effects

The first effect is the tab's own; the effects after it are Post Process, run in order. Each has an eye, and the stacked ones move up and down. The tabs and the preset list edit the effect picked in the stack.

| Tab | Holds | Runs on |
|---|---|---|
| Dither | 25 modes: 6 error diffusions and 18 ordered matrices and Random | Diffused on the CPU at 1 over the point size; ordered on the GPU |
| ASCII | 9 presets of character ramps | The GPU, from a 16 by 16 glyph atlas |
| Halftone | Dots, then fxr's halftone filters | Dots on the GPU; the filters on a canvas |
| Glitch | Seven of fxr's canvas filters | A canvas |
| Art | Ten of fxr's canvas filters | A canvas |
| More | Every other Editor Shader effect, the 6 GL engines included, in the Editor's groups | A canvas, Pixi or the engine host, as in the Editor |

The preset names, the filters under each tab and where each is reached in the Editor, Labs and the Randomiser are in [[../06-effects/02-effects-catalog|the effects catalog]], one row per effect. FX's Dither, ASCII, Dots and Adjust are the FX style of Dither, ASCII, Dots and Adjustment in the Editor, running this screen's own engine. The same Style row is the first of their settings here, and picking another style in the Dither or ASCII tab hides the preset list, which is the FX style's own.

A dither draws in its palette's colours only, sorted dark to light; a preset palette (Noir and the rest) can be stepped through, and its colours changed, added and removed. Bloom runs before or after the dither.

Every number in either rail has the bind dot. A bound setting is resolved each frame on the FX clock, whose loop is 4 seconds. The Image source with no picture of its own reads the source's own light.

Tools › Color Modes opens the Editor's Color Modes window on the selected effect's colour fields: its colour rows, or a dither's palette colours (the palette then reads Custom). Apply to layer writes the palette to them; Apply to document fills them in order. Saved palettes are the app's library.

## Out

| Command | Writes |
|---|---|
| Capture | A PNG of the canvas; Export also has 2 and 4 times |
| Record | WebM or MP4 of the live canvas until stopped; Record one loop stops after the source's loop |
| Export settings… and Import settings… | The settings as JSON |
| Place | Adds the FX source and stack as one layer of the last open Editor file, its effects kept as that layer's Shader effects. With no Editor file open it reads Place in a new design: a new Editor file with the frame as a picture, the FX settings kept on the layer |

## The file

The file autosaves a second after the last change, with versions, and lists on Home under FX. Its cover is the frame at save time.

## Code map

| File | Holds |
|---|---|
| `src/fx/FxScreen.jsx` | The frame, the address, autosave, undo, the menus and keys |
| `src/fx/ColorModesFx.jsx` | Color Modes on the selected effect's colours |
| `src/fx/Stage.jsx` | The canvas, the frame loop, binding, Capture and Record |
| `src/fx/source.js` | Pictures, GIF frames, video, the 3D scene and the shader engines |
| `src/fx/engine/pipeline.js` | The passes in order, the read back for the CPU steps |
| `src/fx/engine/passes.js` | The shaders: adjust, ordered dither, ASCII, dots, bloom |
| `src/fx/engine/ordered.js` | The 18 ordered matrices |
| `src/fx/engine/diffuse.js` | The six error diffusions |
| `src/fx/settings.js` | Tabs, presets, palettes, defaults, the rows, the address |
| `src/fx/fxFiles.js` | The fx file in the library |
