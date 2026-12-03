---
title: Media
type: index
status: active
updated: 2026-12-03
description: Pictures, clips and the camera in the app: the Media screen, how they reach a layer, dropping files, the media picker, and the media library with its proxy.
tags:
  - project/kol-fxr
  - editor/media
  - domain/cdn
aliases:
  - media
  - 09-media
  - documentation/09-media/INDEX
related:
  - "[[01-the-media-screen|the Media screen]]"
  - "[[02-media-on-a-shape|media on a shape]]"
  - "[[03-drop-and-the-picker|drop and the picker]]"
  - "[[04-the-media-library|the media library and its proxy]]"
  - "[[../04-editor/INDEX|the Editor]]"
  - "[[../10-export/INDEX|Export]]"
  - "[[../13-write/INDEX|Write]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
---

# Media

Media is a picture, a clip or the camera. The **Media screen** (`#/media`, opened from the main menu's Chromes row) lists the media buckets and does nothing else. In the Editor a picture or clip is a paint on a rectangle, put there by the Fill picker, by Insert image, by dropping a file, or by the media picker window. The files come from Kolkrabbi's buckets through one client package and a same-origin `/media` rewrite.

| Doc | What it covers |
|---|---|
| [[01-the-media-screen\|The Media screen]] | The route, what it lists, search, grid and list, what a signed out visitor sees |
| [[02-media-on-a-shape\|Media on a shape]] | Image and Video paints, modes, trim and clip knobs, crop, the camera, what is stored |
| [[03-drop-and-the-picker\|Drop and the picker]] | Dropping a file on the stage, Insert image, the picker window and its call sites |
| [[04-the-media-library\|The media library and its proxy]] | The 4 buckets, the list API, the `/media` rewrite |

What Write does with images is one line: it has its own image picker over the same buckets, in [[../13-write/INDEX|Write]]. The Media screen is drawn by the same page file as the Library, which is described in [[../02-home-and-library/INDEX|Home and Library]].

## Build notes

### Where things are

| Path | What it holds |
|---|---|
| `src/editor/pages/Library.jsx` | The Media screen (`Media`, `MediaView`) |
| `src/editor/library/mediaLibrary.js` | The client facade |
| `src/editor/shell/windows/WindowMediaPicker.jsx` | The picker window |
| `src/editor/compose/` | `layerModel.js`, `LayerRenderer.jsx`, `CropOverlay.jsx`, `CanvasArea.jsx` (drop) |
| `src/editor/params/schemas/photo.js` | The clip and camera knobs |
| `src/editor/lib/` | `clipStore.js`, `webcam.js`, `stillUpload.js` |
| `vercel.json`, `vite.config.js` | The `/media` rewrite |
