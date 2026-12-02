---
title: Dock, transport and timeline
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: The three bars that float at the foot of a canvas, the tool dock, the transport and the timeline, what each holds, and which screen mounts which.
tags:
  - project/kol-fxr
  - editor/screen
  - editor/transport
aliases:
  - dock
  - tool-dock
  - transport
  - timeline-dock
sources:
  - src/editor/shell/frame/ToolRail.jsx
  - src/editor/shell/frame/TimelineDock.jsx
  - src/editor/shell/frame/EditorShell.jsx
  - src/editor/nav/Transport.jsx
  - src/editor/shell/tools/ToolDockEditor.jsx
  - src/editor/shell/tools/ToolDockMonitor.jsx
  - src/editor/labs/Transport.jsx
  - src/editor/pages/Editor.jsx
  - src/editor/pages/Morph.jsx
  - src/typelab/TypeScreen.jsx
related:
  - "[[INDEX|frame]]"
  - "[[02-rails|rails]]"
  - "[[../08-motion/INDEX|motion]]"
  - "[[../04-editor/INDEX|editor]]"
---

# Dock, transport and timeline

The dock is a small rounded bar that floats at the bottom centre of the canvas, 12 above its foot. Three kinds of bar use that place or the strip under it. They are three parts, all fxr's own copies of the shared ones (`src/editor/shell/frame/` and `src/editor/nav/`).

| Bar | Part | Where it sits | What it is for |
|---|---|---|---|
| Tool dock | `ToolRail`, `ToolRailSlot` | `toolbar` slot, bottom centre of the canvas | pick a tool |
| Transport | `AppFloatNav` (`src/editor/nav/Transport.jsx`) | the same slot; in the Editor, above the timeline's top left | play, pause, rewind, stop, loop |
| Timeline | `TimelineDock` | `canvasFooter` slot, full width of the canvas, over the dock | tracks, keys, the playhead |

The Editor's tool dock is drawn in the picture on [[01-app-strip-and-addresses|the strip's page]]. A screen never draws both a tool dock and a transport in the `toolbar` slot at once.

## The tool dock

`src/editor/shell/frame/ToolRail.jsx`.

| Part | Value |
|---|---|
| Bar | the panel fill (`--color-panel`), corners `--kol-radius-13`, 8 padding, 8 between tools, on the one floating surface (`kol-kolbox-surface`, which carries `--shadow-dock`) |
| Slot (`ToolRailSlot`) | 32 square (never under `--kol-kolbox-ctl`, 24, nor 44 on a touch screen), corners 4, the glyph 22 with the 1 px kolbox line |
| Slot states | at rest bare; hover the field fill; `lit` the field fill held; `active` (the armed tool) the solid accent with its ink |
| Tooltip | the label and the key as `KbdKeys` |
| Divider | a rule 1 by 24 in the line ink between groups; `end` is a second group after one |
| A tool with variants | a split button: the tool, and a chevron that opens a menu "Tool variants" with its members; the tool shows its current member's glyph |
| A one-shot | `{ id, icon, label, kbd, onClick }`; greyed when `disabled` |
| Under 768 | the dock sits in the column under the canvas, not over it, and its end wraps to a second row; Labs' transport leaves out Output (plan 79 1.1) |

What each screen puts in it:

| Screen | Dock | Built by |
|---|---|---|
| Editor | Select (with Node select), Frame, Pen (with Line), Rectangle (with Ellipse, Triangle, Polygon, Star), Text (with Kinetic type when the motion pack is on), a rule, Hand (with Zoom and Orbit), a rule, Insert image, Crop image (greyed with "Crop image: select an image first" until an image is selected) | `src/editor/shell/tools/ToolDockEditor.jsx`; the tools and their keys are [[../04-editor/INDEX\|the Editor's]] |
| Monitor | one-shot slots for the rack's keys (Show, Lock, the cables, Modules, "Search modules…") with a rule between groups | `src/editor/shell/tools/ToolDockMonitor.jsx` |
| Type | Select, Type, a fold of Knot, Node, Pen and Add point, a fold of Rectangle and Ellipse; hidden while Animate is on | `src/typelab/TypeScreen.jsx` |
| Labs, Morph | the transport, below | `src/editor/labs/Transport.jsx`, `src/editor/pages/Morph.jsx` |
| Write, Tuner | none | |

## The transport

`AppFloatNav` is the transport: slots on the same bar and the same slot size as the tool dock.

| Order | Control | Label |
|---|---|---|
| 1 | Play (lit while playing) | "Play" |
| 2 | Pause (lit while not playing) | "Pause" |
| 3 | Rewind | "Rewind" (Type calls it "To the start") |
| 4 | Stop | "Stop" |
| 5 | the time, mono 12 on 16, two decimals | `0.00 s` |
| rule | | |
| 6 | Loop (lit while looping) | "Loop" |
| 7 | the loop's length, a field with the prefix "Loop /" | "Loop length in seconds"; the value reads `4 s`; committed on Enter or blur, a number above 0 |
| 8 | Timeline, when the screen can open one | "Timeline" (lit while it is up) |
| 9 | the screen's own extras | Labs adds Undo, Redo, Output, File and the rails toggle (Expand or Collapse navigation, `Shift + \`) |

The Editor shows its transport above the timeline's left edge (not in the dock slot), and only when Window › Left rail › Transport has turned it on; the row is a check, and a second press hides the bar. Type shows it above its timeline the whole time Animate is on. Labs shows it as its only dock. Morph shows it until its timeline is turned on, then the timeline replaces it.

## The timeline

`TimelineDock` (`src/editor/shell/frame/TimelineDock.jsx`) is the strip at the canvas's foot. It is the full width of its container, 200 high (`--kol-kolbox-timeline-h`), 480 expanded (`--kol-kolbox-timeline-h-expanded`), on the panel fill, every line the line ink.

Header, left to right:

| Control | Label | Does |
|---|---|---|
| Play or Pause | "Play" or "Pause" | |
| Key | "Add a key at the head" | adds a key at the playhead on the selected track; greyed with "Select a layer to key" |
| Time | "Seconds", "Milliseconds" | two fields, `s` and `ms`; type a number and Enter to move the playhead |
| Loop | "Loop on" or "Loop off" | |
| the document | its title and the layer count ("3 layers") | |
| the word "Keyframes" | | |
| Fit the loop | "Fit the loop" | back to the whole loop; greyed with "The whole loop is in view" |
| Zoom | "Zoom the lanes" | steps 100, 200, 400 percent; at 200 and 400 the window follows the playhead |
| Expand | "Expand the timeline" or "Fit the timeline to its lanes" | 200 and 480 high |
| Close | "Timeline" | the panel toggle at the far right |

Under the header a ruler 24 high ("Layers" over the names column, the seconds over the lanes; a press or drag on it moves the playhead), then one row for each track: its name column, as wide as a rail (240), and its lane. A track row can carry an eye ("Hide layer" or "Show layer"), a lock ("Lock layer" or "Unlock layer") and, for a morph, a fold ("Hide the morph's tracks"). In a lane the clip is the field fill, a key is a mark in the ink, the playhead is the accent. A press on an empty lane adds a key there, a drag moves it, Alt + click deletes it; the last key of a track always stays.

| Screen | When the timeline shows |
|---|---|
| Editor | while pinned: Window › Timeline (a checked row), offered when the motion pack is on; closing it unpins |
| Morph | when its Timeline slot is pressed |
| Type | while the Animate tab is on |

## Code map

| File | What it holds |
|---|---|
| `src/editor/shell/frame/ToolRail.jsx` | `ToolRail` and `ToolRailSlot` |
| `src/editor/shell/frame/TimelineDock.jsx` | the timeline |
| `src/editor/shell/frame/EditorShell.jsx` | the `toolbar` and `canvasFooter` slots |
| `src/editor/nav/Transport.jsx` | the transport (`AppFloatNav`) |
| `src/editor/shell/tools/ToolDockEditor.jsx` | the Editor's dock |
| `src/editor/shell/tools/ToolDockMonitor.jsx` | Monitor's dock |
| `src/editor/labs/Transport.jsx` | Labs' transport and its extras |
| `src/editor/pages/Editor.jsx` | `EditorTimeline`: the tracks, the keys, the transport above the timeline |
| `src/editor/pages/Morph.jsx` | Morph's transport and timeline |
