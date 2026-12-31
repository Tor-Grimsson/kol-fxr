---
title: Media on a shape
type: reference
status: active
updated: 2026-12-31
verified: 2026-11-29
description: How a picture, a clip or the camera reaches a layer under layer model 3: as an Image or Video paint on a rectangle, with the modes, the trim and clip knobs, crop, and what is stored for each.
tags:
  - project/kol-fxr
  - editor/media
  - editor/persistence
aliases:
  - media-sources
  - photo-source
  - video-source
  - webcam-source
related:
  - "[[INDEX|Media]]"
  - "[[03-drop-and-the-picker|drop and the picker]]"
  - "[[04-the-media-library|the media library and its proxy]]"
  - "[[../04-editor/07-paints-and-stroke|paints and stroke]]"
  - "[[../04-editor/03-layers|layers]]"
  - "[[../06-effects/INDEX|effects]]"
  - "[[../10-export/04-formats|export formats]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
covers:
  - Image and Video paints and their modes
  - the photo schema (fit, speed, trim, loop, muted, mirror)
  - the camera source
  - clip storage in IndexedDB
sources:
  - src/editor/compose/layerModel.js
  - src/editor/ui/PopoverPaint.jsx
  - src/editor/params/schemas/photo.js
  - src/editor/compose/LayerRenderer.jsx
  - node_modules/@kolkrabbi/kol-component/src/utilities/CropOverlay.jsx
  - src/editor/compose/CanvasArea.jsx
  - src/editor/compose/paintSlot.js
  - src/editor/lib/clipStore.js
  - src/editor/lib/webcam.js
  - src/editor/lib/stillUpload.js
  - src/editor/shell/windows/WindowFile.jsx
  - src/editor/labs/Effect.jsx
---

# Media on a shape

Under layer model 3 there is no photo layer to make in the Editor. A picture or a clip is a paint: the rectangle the Rectangle tool draws, with an **Image** or **Video** paint in its Fill. Every door that used to make a photo layer (Insert image, a dropped or pasted file, the Media picker, a file or draft from before) now makes that rectangle. The paint holds what the photo layer held: its source, mode, fit and crop rectangle. The paint kinds in the Fill picker are Solid, Gradient, Pattern, Image and Video ([[../04-editor/07-paints-and-stroke|paints and stroke]]).

## How each source reaches a layer

| Source | Door in the Editor | What is stored in the file |
|---|---|---|
| Picture from the computer | Fill picker, Image, `Choose image…`; Tools, Insert image (`Shift+Cmd+K`); drop a file | The picture as a data URL in `src`. A drop is downscaled first (below) |
| Clip from the computer | Fill picker, Video, `Choose video…`; drop a file | A `blob:` URL in `src`, which dies on reload; the clip's bytes are kept in IndexedDB (below) |
| Picture or clip from the library | Fill picker, `Library…`; the media picker | The bucket's URL through the proxy, `/media/<key>` for R2 ([[04-the-media-library\|the library]]) |
| Camera | None in the Editor | `srcType: 'webcam'` and no `src` |

The camera is set in Labs and in the Randomiser, on their one layer (`Camera` on the source card, `Webcam` in the File window). The renderers draw a webcam paint wherever it sits, but the Editor's Fill picker has no Camera kind.

## The modes

| Paint | Modes (a dropdown in the picker) |
|---|---|
| Image | `Fill`, `Fit`, `Crop`, `Tile`. Crop is offered where the canvas can crop the paint; Tile adds a size slider, 2 to 100 percent |
| Video | `Fill`, `Fit` |

Fill covers the box (the schema's `cover`), Fit shows all of it (`contain`). Where the picture sits is worked out in one place: the crop window when there is one, else the fit centred, or the box when the fit is `fill`. The canvas and the export both use it.

**Crop** draws on the canvas: pressing Crop opens the crop overlay, with a faint ghost of what lies outside the crop. It writes the picture's draw rectangle, `imgX`, `imgY`, `imgW`, `imgH`, in the box's own pixels, and the box clips it. A cropped picture ignores filters: the filter paths need an uncropped source (`imgW == null`).

## Clips

A clip is not a movie file played on its own. It plays with the transport: play and pause follow the clock, and stop or rewind snaps it back to its trim-in. The knobs are:

| Knob | Range | Default | Notes |
|---|---|---|---|
| Fit | `cover`, `contain`, `fill` | `cover` | |
| Speed | 0.25 to 4, step 0.05 | 1 | Video only |
| Trim in | 0 to 1 of the clip | 0 | Video only, not animatable |
| Trim out | 0 to 1 of the clip | 1 | Video only, not animatable |
| Loop | on or off | on | Video only |
| Muted | on or off | on | Video only |
| Mirror | on or off | on | Camera only: the selfie flip, applied before filters |

Those rows are shown in Labs. The Editor's Video paint offers Fill and Fit only, and writes no trim, so a clip made there plays whole, looped and muted.

| Trim state | What plays |
|---|---|
| Whole clip (0 to 1), Loop on | The browser's own `loop`, seamless |
| Trimmed, Loop on | A `timeupdate` listener (about 4 times a second) wraps `trimOut` back to `trimIn` |
| Trimmed, Loop off | Holds at `trimOut` and is not resumed by later edits |

Under Muted: React drops the `muted` attribute, and Chrome refuses a script's `play()` without it, so the element re-asserts it.

Pictures and clips go through one of three drawing paths: plain (a picture or video element, no canvas cost), canvas-filtered (the source drawn to a canvas and run through the filter chain) and GL-filtered (a terminal engine). The filter paths, and why a video's source is rebuilt every tick, are in [[../06-effects/INDEX|effects]].

## The camera

A camera needs a `MediaStream`, which cannot be saved in a file or a history step. The layer carries only `srcType: 'webcam'`; the app keeps the stream by layer id. It asks once (a second request joins the first, so there is one prompt), and stopping it stops the tracks and the camera light. Changing the layer's filters does not drop it. The camera is always live: it does not follow play and pause.

## What is stored, and where

| What | Where | Survives reload |
|---|---|---|
| A picture from a drop, the File window or Labs | A data URL in the file, long side 2048 at most, webp at 0.85. GIF and SVG are kept as they came | Yes, and in a synced file |
| A picture from `Choose image…` | A data URL of the file as it was, not resized | Yes |
| A picture from Insert image | A data URL, downscaled as a drop is; a GIF and an SVG as they were | Yes |
| A clip from the computer | `blob:` URL plus the bytes kept in the browser, keyed by the layer's id | Yes: on restore a fresh URL is made from the stored bytes |
| A clip or picture from the library | The proxied URL | Yes, it is a URL |
| The camera | Nothing | The layer stays; the stream is asked for again |

The saved bytes go when a layer is deleted, and on load any clip no restored layer owns is dropped. Only `blob:` sources are stored. Storage failing (private mode, quota) is silent: the clip just does not survive.

In a still export a picture is written into the file as data, and a clip is written as its current frame ([[../10-export/04-formats|export formats]]).

## Build notes

- The photo is a rectangle with an Image or Video paint (`FILL_TYPES`, `layerModel.js`): `{ type: 'image' | 'video', src, srcType, mode, fit, imgX, imgY, imgW, imgH }`. The webcam paint is drawn by `paintSlot.js` (`paintDraws`).
- `mediaBox` in `build.js` places the picture. Crop sends `kol:enter-crop`; `CanvasArea` opens `CropOverlay`.
- Clip knobs are in `params/schemas/photo.js`; Labs lists `PHOTO_SCHEMA` through KOL's `EffectBody`, on fxr's `labs/engine.js`.
- Drawing paths: `FilteredPhotoLayer` and `EngineFilterLayer` in `LayerRenderer.jsx`.
- The camera stream is `lib/webcam.js`: `ensureWebcam(id)`, `getWebcamStream(id)`, `stopWebcam(id)`; `LayerRenderer` starts and stops it above the drawing path.
- A dropped picture is resized by `stillUpload.js`. A clip's bytes are in IndexedDB `kol-editor-clips`, store `clips`, keyed by the layer id (`<id>:<slot>` for a stroke or a fill row). `clipStore.js`: `saveClip`, `loadClip`, `deleteClip`, `gcClips`, `hydrateVideoClips`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/compose/layerModel.js` | Model 3: a photo is a rectangle with an Image or Video paint (`FILL_TYPES`, `photoOf`) |
| `src/editor/ui/PopoverPaint.jsx` | The Fill picker: Image and Video bodies, `Choose…`, `Library…`, the modes |
| `src/editor/params/schemas/photo.js` | The knobs above |
| `src/editor/compose/LayerRenderer.jsx` | `PhotoLayer`, `VideoPhotoLayer`, `WebcamPhotoLayer`, `FilteredPhotoLayer`, `EngineFilterLayer` |
| `node_modules/@kolkrabbi/kol-component/src/utilities/CropOverlay.jsx`, `CanvasArea.jsx` | Crop mode (`enterCrop`) |
| `src/editor/compose/build.js` | `mediaBox`, `photoLayerSvg` |
| `src/editor/lib/clipStore.js` | Clip persistence in IndexedDB |
| `src/editor/lib/stillUpload.js` | `stillToDataUrl`, `STILL_MAX` (2048) |
| `src/editor/lib/webcam.js` | The camera stream registry |
| `src/editor/shell/windows/WindowFile.jsx` | A photo layer's source rows in the File window: Upload image, Upload video, From library, Webcam |
