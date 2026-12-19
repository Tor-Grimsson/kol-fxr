---
title: Export frame
type: reference
status: active
updated: 2026-12-17
verified: 2026-11-29
description: "The Tuner's export window: the form in a frame of one of 9 ratios, its fit, colours and format, written as SVG or PNG."
tags:
  - project/kol-fxr
  - domain/export
aliases:
  - tuner-export
sources:
  - src/tune/WindowExportFrame.jsx
  - src/tune/exportFrame.js
  - src/tune/TunerScreen.jsx
  - src/tune/tunerFiles.js
related:
  - "[[INDEX|Tuner]]"
  - "[[01-the-screen|The Tuner screen]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|The Tuner's files]]"
  - "[[09-the-engine|The Tuner's engine]]"
---

# Export frame

The tuned form, centred in a frame, written as an SVG or a PNG. It is the Tuner's own export window, built on the Editor's window frame; the Editor's export is another thing ([[../10-export/INDEX|export]]).

![[tuner-export-frame-window.png]]
*The export window on a System form: Frame, Color and Format at the left, the preview at the right.*

## Where it opens

| From | How |
|---|---|
| The right rail | Export, top right |
| The form's menu | Export… |
| Cmd+K | Export… |

The window takes the form as it is on screen when it opens (the tab on screen, its settings, with `effect` and the rest applied).

## The controls

| Section | Control | Range or options | Default |
|---|---|---|---|
| Frame | `ratio` | the 9 ratios below | 1:1 |
| Frame | `fit` | 0.2 to 1, step 0.01 | 0.7 |
| Color | `foreground` | colour; swatches #1e1e1e, #fafafa, #0a1fff, #e5303f | #1e1e1e |
| Color | `surface` | colour; swatches #fafafa, #1e1e1e, #0a1fff, #35363a | #fafafa |
| Color | `transparent` | switch | off |
| Format | SVG or PNG | two tabs | SVG |
| Format | Name | text; `.svg` or `.png` follows | the form's name |

Under them, Use in a new design opens the Editor on a new design holding this frame: the surface as the frame's fill and the form as one path, at the same size and place. With a roll to go to set, Export animation… stands beside it.

The footer holds Reset (back to the defaults above, and SVG), Cancel and Export. Export downloads `<name>.svg` or `<name>.png` and closes the window. The preview is the very SVG that is written, on a checker ground, with the pixel size under it. The settings are remembered while the app is open, not after.

## The 9 ratios

The short side is 1080 for all of them.

| Ratio | Pixels | | Ratio | Pixels |
|---|---|---|---|---|
| 1:1 | 1080 by 1080 | | 5:4 | 1350 by 1080 |
| 4:5 | 1080 by 1350 | | 3:2 | 1620 by 1080 |
| 3:5 | 1080 by 1800 | | 5:3 | 1800 by 1080 |
| 9:16 | 1080 by 1920 | | 16:9 | 1920 by 1080 |
| 2:3 | 1080 by 1620 | | | |

## How the frame is made

| Step | Rule |
|---|---|
| The form's box | Measured by the browser from the path |
| Scale | The form's larger side becomes `fit` of the frame's short side |
| Place | Centred in the frame |
| Surface | A rectangle of `surface` over the whole frame, unless `transparent` is on, when there is none |
| Form | The path in `foreground`, with the fill rule the tuner gave it |
| PNG | That SVG drawn at its own size, one pixel to one unit |

`foreground` and `surface` are the frame's own. The form's `palette`, `ink` and `ground` colour its cover and the Preview, not this export ([[02-system|System]]).

## The form as a clip

Export animation… (here, in the form's menu and in Cmd+K) opens the window Type's animation uses.

| Control | Options | Default |
|---|---|---|
| Format | MP4 (H.264), GIF | MP4 |
| Size | 1:1, 4:5, 9:16, 16:9 | 1:1 |
| Colours | Black on white, White on black | Black on white |
| Frames a second | 24, 25, 30 | 30 |

The form's square is 0.7 of the frame's short side. The length is Move's Seconds, and a loop's last frame runs on into its first. See [[../10-export/04-formats|formats]].

## Preview is another thing

The play button in the right rail opens the form's SVG in a new browser tab: the 1200 by 800 board frame, the form in the settings' ink on their ground, with no frame choice.

## Build notes

| File | What it holds |
|---|---|
| `src/tune/WindowExportFrame.jsx` | The window, KOL's `WindowExportFrame` on fxr's `exportFrame.js`: controls, preview, Reset, Cancel, Export |
| `src/tune/exportFrame.js` | `RATIOS` (the 9), `FRAME_SPEC`, `FRAME_START`, `frameSvg`, `framePng`, `boxOf` |
| `src/tune/toDesign.js` | `designLayers`, `openInDesign`: the frame as an Editor file |
| `src/tune/move.js` | `moveClip`: a clip's frames |
| `src/tune/tunerFiles.js` | `formSvg`: the Preview's and the cover's SVG |
| `src/tune/TunerScreen.jsx` | `exportSvg`: opens the window on the form's result |
