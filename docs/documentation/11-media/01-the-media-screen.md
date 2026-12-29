---
title: The Media screen
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The Media screen at #/media: a read-only browser of the media buckets, with folders, search and a grid or list. It lists, it does not upload, and it needs no sign in.
tags:
  - project/kol-fxr
  - editor/media
  - domain/cdn
aliases:
  - media-screen
  - the-media-screen
related:
  - "[[INDEX|Media]]"
  - "[[04-the-media-library|the media library and its proxy]]"
  - "[[03-drop-and-the-picker|drop and the picker]]"
  - "[[../01-frame/01-app-strip-and-addresses|the switcher and addresses]]"
  - "[[../02-home-and-library/04-library|the Library]]"
covers:
  - the route
  - what the screen lists
  - what a signed out visitor sees
sources:
  - src/editor/pages/Library.jsx
  - src/editor/KolboxView.jsx
  - src/editor/app/sampleMedia.js
  - src/editor/library/mediaLibrary.js
  - src/App.jsx
---

# The Media screen

![[media-screen-r2-buckets.png]]
*The Media screen on its first bucket, R2 media: eight folders at the top level, no files loose at the root.*

Route `#/media` (an image icon, labelled Media). It opens from the main menu's Screens row, not from a tile on the switcher. It shows what is in the media buckets, the pictures and clips the Editor can place, so you can look through them without opening a file. An older `#/library/media` address lands here too.

## What is on it

| Part | What it does |
|---|---|
| Breadcrumb in the top bar | `Media`, then each folder down to the open one. Each but the last walks back to it |
| Headline | The open folder's name, `Media` at the top |
| Bucket dropdown | The buckets the client offers. A change goes back to the top of the new bucket |
| Search | An icon that opens a field. It looks through every folder of the bucket by name; Escape clears it |
| Count | `8 folders, 0 files` for the folders and files directly in view |
| Grid and List | Two buttons. Grid is cards, List is a table sorted by modified date |

A folder is a card; double click it or press Enter to open it. A file is a card with its name and size, and a thumbnail when it is an image; a clip shows a video icon with no thumbnail. The folders come from the keys: the bucket is listed once, flat, and the folder tree is cut from the paths on the screen. The screen keeps no place between visits.

## On mobile

The large title Media over KOL's media explorer: the bucket button, a search field, then the folders and files as rows, 16 from the sides. It is the last row of More in the bottom bar.

## What it does not do

It reads. There is no upload, rename, delete or pick on this screen, and no door from a card to the Editor. Placing a picture is the Editor's job ([[02-media-on-a-shape|media on a shape]], [[03-drop-and-the-picker|the picker]]). The code says why: the package can upload, but that needs a shared admin password a browser app cannot hold, so writes go through the `bucket-r2` command line tool.

## Signed in or out

Nothing on this screen needs an account. The list is public. The client offers 4 buckets in its table, and the dropdown shows the 3 that are open: `R2 media`, `B2 website` and `B2 vault`. The fourth, `R2 private`, is held back until the client's `session()` says the visitor is signed in; the app never calls it, so a visitor signed in to fxr sees the same 3 as one signed out.

When the app is given no media client it shows a sample library instead (one bucket, 4 SVG pictures drawn in code) with the line `Sample library: the app hosting the editor has connected no media.` fxr always passes its own client, so this is for embedders.

## Build notes

- The screen is the `Media` export of `src/editor/pages/Library.jsx`, mounted by `src/editor/KolboxView.jsx`. The folder tree is cut from the keys by `level()` in `WindowMediaPicker.jsx`.
- The no-upload note comes from `mediaLibrary.js`. The client is built in `src/App.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Library.jsx` | `Media` (the page, the breadcrumb) and `MediaView` (bucket, search, cards, table) |
| `src/editor/KolboxView.jsx` | The `/media` route (image icon) and the page table |
| `src/editor/library/mediaLibrary.js` | The client the screen reads |
| `src/editor/app/sampleMedia.js` | The sample client and `SAMPLE_LINE` |
| `src/App.jsx` | Builds the client and passes it to the editor |
