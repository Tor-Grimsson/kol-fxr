---
title: The screen
type: reference
status: active
updated: 2026-12-17
verified: 2026-11-29
description: What is where on the Monitor screen: the left rail, the rack on its stage, the right rail, the dock, the keys, and the address that opens a patch.
tags:
  - project/kol-fxr
  - editor/monitor
aliases:
  - monitor-screen
  - the-screen
related:
  - "[[INDEX|Monitor]]"
  - "[[02-modules|modules]]"
  - "[[03-signals-and-cables|signals and cables]]"
  - "[[04-patches-as-files|patches as files]]"
  - "[[../01-frame/INDEX|the frame]]"
sources:
  - src/editor/pages/Monitor.jsx
  - src/monitor/rack/VideoModulo.jsx
  - src/monitor/rack/RailModules.jsx
  - src/monitor/rack/RailRack.jsx
  - src/monitor/rack/RackViewport.jsx
  - src/monitor/rack/ModalSearchModules.jsx
  - src/monitor/hooks/useKeybindings.js
  - src/monitor/hooks/transport.js
  - src/editor/shell/tools/ToolDockMonitor.jsx
---

# The screen

The screen is the kolbox frame (switcher, rails, dock) round Monitor's rack. The rack, its modules, its cables and its stage keep Monitor's own look: a near-black ground with a dot grid, in the dark theme whatever the app's theme is.

![[monitor-rack-init-patch.png]]
*Left rail on its Library view, the rack, the right rail with the Patch table and Presets, the dock at the bottom.*

## What is where

| Part | Where | What it holds |
|---|---|---|
| Left rail | left, titled by its view | Three views: Edit, Rack, Library (see below) |
| Stage | centre | The rack: rows of modules in a case, with the cables drawn over them |
| Right rail | right, titled Rack | Sections View, Patch table, Presets |
| Dock | bottom centre | 9 tools and 2 dividers (see below) |
| Output in the corner | bottom right of the stage | The patch's picture, small and live, wherever the rack is scrolled to; a press takes the rack to its module |
| Frame rate chip | bottom right of the stage | Shown by `F`, reads `NN fps` |

## The rack

A rack is a case with rows. A row is 1U or 3U tall. Modules are placed in a row by width in HP; a new rack's case is 104HP wide, and the case width can be changed on the left rail's Edit view. A module that has no row of its height with room for it shows `No room` in the left rail and cannot be added.

| Thing | Value |
|---|---|
| Case width | 104HP at first, set in Edit under Case |
| Row heights | 1U or 3U; the Edit view adds a `3U row` or a `1U row`, switches a row between them, or removes it |
| Modules by height | 25 are 1U, 34 are 3U |
| Widest module | Console, 48HP |

## Left rail

Titled by the view it shows. The tabs are Edit, Rack and Library, and it opens on Library.

| View | What it shows |
|---|---|
| Edit | Case (the case width in HP, each row's height button and its used HP, remove row, the two add-row buttons); Parked (modules taken out of the rack, each drawn whole; a press returns it, the trash deletes it) |
| Rack | The modules in this rack, row by row, each with a trash button; a search field at the top |
| Library | Every module under its category (Control, Math, Generators, Display, Utility), each with its size and an `Add` button that drops it into the first row with room; a search field at the top |

Right-click a module in the Rack view or a parked module for a menu with Park (Return when parked) and Delete. Park takes a module out of its row and keeps its cables; Delete removes it and every cable on it.

## Right rail

| Section | Rows |
|---|---|
| View | Zoom (minus, a percent field, plus; 50 to 200 percent); Cables (a lock button and a dropdown On, Trans, Off) |
| Patch table | Every cable as `From out → To in` with a remove button; the plus in the section head opens an add row (From module and port, To module and port, Add cable). See [[03-signals-and-cables\|signals and cables]] |
| Presets | Export and Import in the head; then every named patch (43) with its cable count, then your saved patches with a delete button. See [[04-patches-as-files\|patches as files]] |

## Dock

| Tool | Key | What it does |
|---|---|---|
| Output in the corner | | Shows or hides the small picture; kept across reloads |
| Run or stop | `Space` | Toggles the patch's timing roots (see below) |
| Modules | `E` | Turns edit mode on and off: a module under the pointer shows arrows to move it along its row or to the row above or below, and a button to park it |
| Mute all | `M` | Turns every module off or on |
| Lock | `L` | Locks the view: the wheel and pinch no longer pan or zoom the rack |
| Cable visibility | `O` | Cycles On, Off, Trans |
| Cable lock | `C` | Locks the cables (the Cables row on the right rail shows the same lock) |
| Show | `D` | Hides both rails for a clear display, or shows them again |
| Search modules… | `⌘K` | Opens the module search |

The module search is a two step overlay: it first lists the five categories and the two sizes (1U, 3U) with a module count each; picking one lists its modules, and Backspace on an empty field goes back. Typing searches every module by label, key or category. A module with no row to land in is a disabled row marked `no room`.

`Space` as run and stop: a clean tap of `Space` walks upstream from every cable that drives a `clk`, `trig` or `gate` input, through every inbound cable, to the modules with no inputs patched, and toggles those. Holding `Space` pans the rack instead.

## Keys

| Key | What it does |
|---|---|
| `H` | Shows or hides the right rail |
| `P` | Opens the Patch table's add row |
| `E` | Edit mode (also the dock's Modules) |
| `M`, `L`, `C`, `O`, `D`, `⌘K` | As the dock |
| `F` | Shows or hides the frame rate chip |
| `+`, `-`, `0` | Zoom in, out, to 100 percent (10 to 200 percent on the viewport) |
| `Z` | Fits the rack's height to the view |
| `1` to `9` | Snaps the view: 7 8 9 top, 4 5 6 middle, 1 2 3 bottom, left, centre, right |
| `Space` | Run and stop on a tap; pan while held |
| Wheel | Pans the rack |
| `Ctrl` and wheel, or a trackpad pinch | Zooms toward the pointer |

## The address

| Address | What opens |
|---|---|
| `#/monitor` | A fresh rack. If it has no modules the `init` patch loads |
| `#/monitor/<name>` | A shipped patch by name, for example `#/monitor/trail-spin`. A name with hyphens also matches its camel case key (`consoleMixer`) |
| `#/monitor/<id>` | A saved patch by its library id (an id that starts `usr-`, or the id of any library file of kind `monitor`) |
| `#/monitor/custom` | The patch held in session storage under `customPatch` |

The address is read again on every hash change, so Home and the Library open a patch by writing it.

## What is kept for the session

The zoom, the pan, the cable lock and the cable visibility are held in session storage under `kol-monitor-state`, so a reload keeps them and a new tab does not. The patch's name and description are held in session storage as `caseName` and `caseDescription` so that Save and Export use them. The patch itself is kept only when you Save it, and then it is a library file ([[04-patches-as-files|patches as files]]).

## Build notes

### Detail moved from the text

- The screen is laid out by `src/monitor/rack/VideoModulo.jsx`.
- A new rack's case width is `TOTAL_HP` in `src/monitor/modules/utility/eurorack.js`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Monitor.jsx` | The route: modal and rack providers, the screen, patch autosave |
| `src/monitor/rack/VideoModulo.jsx` | The screen: dock tools, address reading, loading a patch, the frame |
| `src/monitor/rack/OutputCorner.jsx` | The small picture: `pictureModule` picks the module (the Output first, then the Console and the other screens with a cable in) and its canvas is copied once a frame |
| `src/monitor/rack/RailModules.jsx` | The left rail: KOL's `RailModules` (Edit, Rack, Library) on fxr's module catalog and menu |
| `src/monitor/rack/RailRack.jsx` | The right rail: KOL's `RailRack` (View, Patch table, Presets) on fxr's registry, routing and patches |
| `src/monitor/rack/RackViewport.jsx` | The stage: pan, zoom, snap, `F`, `Z`, `Space` |
| `src/monitor/rack/ModalSearchModules.jsx` | The `⌘K` module search |
| `src/monitor/rack/MenuModule.jsx` | The right-click menu on a module |
| `src/monitor/hooks/useKeybindings.js` | `H`, `P`, `E`, `M`, `L`, `C`, `O`, `D`, `⌘K` |
| `src/monitor/hooks/transport.js` | What a tap of `Space` toggles |
| `src/editor/shell/tools/ToolDockMonitor.jsx` | The dock's look |
