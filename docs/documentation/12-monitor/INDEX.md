---
title: Monitor
type: index
status: active
updated: 2026-12-03
description: The Monitor screen, a rack of 59 modules patched with cables to make video, and a patch kept as a library file.
tags:
  - project/kol-fxr
  - editor/monitor
aliases:
  - monitor
  - rack
  - documentation/12-monitor/INDEX
related:
  - "[[01-the-screen|the screen]]"
  - "[[02-modules|modules]]"
  - "[[03-signals-and-cables|signals and cables]]"
  - "[[04-patches-as-files|patches as files]]"
  - "[[../01-frame/INDEX|the frame]]"
  - "[[../02-home-and-library/INDEX|Home and the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../../operations/05-sources/INDEX|sources]]"
---

# Monitor

Monitor is a rack of modules that you patch together with cables, in the manner of a modular synth, to make moving image and signal. It lives at `#/monitor` and opens from the main menu's Chromes row (and from Home, for a patch file). It is for building a patch (clocks, oscillators, generators, processors) and watching it run on display modules such as Output and Raster.

![[monitor-rack-init-patch.png]]
*The `init` patch on the rack: the Library rail at left, the rack on its dark stage, the Rack rail at right, the dock along the bottom.*

| | |
|---|---|
| Route | `#/monitor` (a fresh rack with the `init` patch), `#/monitor/<name>` (a shipped patch), `#/monitor/<id>` (a saved patch) |
| Modules | 59 (12 control, 22 math, 14 generators, 8 display, 3 utility) |
| A patch | a library file of kind `monitor`, listed on Home under Patches and in the Library on the MONITOR tab |
| Shipped examples | 41 patches in the Library's MONITOR tab (the rack's preset list holds 43 names, two of them not shown in the Library) |
| Where it came from | the rack of the kol-monitor repo, copied in; fxr never writes back to it |

## Docs

| Doc | What it holds |
|---|---|
| [[01-the-screen\|the screen]] | What is where: the two rails, the stage, the dock, the keys, the address |
| [[02-modules\|modules]] | All 59 modules, by category: name, key, size, what each does |
| [[03-signals-and-cables\|signals and cables]] | The four signal types, scalar range, what sources and outputs are, the Patch table |
| [[04-patches-as-files\|patches as files]] | A patch as a library file, Save, Export and Import, autosave and versions, Home, the Library tab, Open file, the examples |

## History

- 2026-11-28: the rack was copied in from kol-monitor and put on the kolbox frame. Its own Home, Library, Settings and account sync were left behind; fxr's are used.

## Build notes

### Detail moved from the text

- Entry: `src/editor/pages/Monitor.jsx` mounts `src/monitor/rack/VideoModulo.jsx`.

### Where things are

| Path | What it holds |
|---|---|
| `src/editor/pages/Monitor.jsx` | The route: providers, the rack, the autosave |
| `src/monitor/rack/` | The screen: `VideoModulo.jsx`, the viewport, both rails, the module search, patch autosave |
| `src/monitor/modules/` | The modules by category, the registry, the rack hardware parts (`utility/`, `parametric/`) |
| `src/monitor/hooks/` | Rack state, routing, signals, the library store, patch files, the changed signal |
| `src/monitor/data/patches.js` | The 43 named patches |
| `src/monitor/monitor.css` | The rack's own styles |
