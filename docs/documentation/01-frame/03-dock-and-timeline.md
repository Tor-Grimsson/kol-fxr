---
title: Dock, transport and timeline
type: reference
status: active
updated: 2026-12-09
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
  - node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx
  - node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx
  - node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx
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

The dock is a small rounded bar that floats at the bottom centre of the canvas, 12 above its foot. Three kinds of bar use that place or the strip under it. They are three separate bars.

| Bar | Where it sits | What it is for |
|---|---|---|
| Tool dock | bottom centre of the canvas | pick a tool |
| Transport | the same place; in the Editor, above the timeline's top left | play, pause, rewind, stop, loop |
| Timeline | the canvas's foot, full width of the canvas, over the dock | tracks, keys, the playhead |

The Editor's tool dock is drawn in the picture on [[01-app-strip-and-addresses|the switcher's page]]. A screen never draws both a tool dock and a transport in the dock's place at once.

## The tool dock

| Part | Value |
|---|---|
| Bar | the panel fill, rounded corners, 8 padding, 8 between tools, on the one floating surface, which carries a shadow |
| Slot | 32 square (never under 24, nor 44 on a touch screen), corners 4, the glyph 22 with a 1 px line |
| Slot states | at rest bare; hover the field fill; a lit slot holds the field fill; the armed tool the solid accent with its ink |
| Tooltip | the label and the key |
| Divider | a rule 1 by 24 in the line ink between groups; a second group can follow one |
| A tool with variants | a split button: the tool, and a chevron that opens a menu "Tool variants" with its members; the tool shows its current member's glyph |
| A one-shot | a button with an icon, a label and a key; greyed when disabled |
| Under 768 | the dock sits in the column under the canvas, not over it, and its end wraps to a second row; Labs' transport leaves out Output (plan 79 1.1) |

What each screen puts in it:

| Screen | Dock | Notes |
|---|---|---|
| Editor | Select (with Node select), Frame, Pen (with Line), Rectangle (with Ellipse, Triangle, Polygon, Star), Text (with Kinetic type when the motion pack is on), a rule, Hand (with Zoom and Orbit), a rule, Insert image, Crop image (greyed with "Crop image: select an image first" until an image is selected) | the tools and their keys are [[../04-editor/INDEX\|the Editor's]] |
| Monitor | one-shot slots for the rack's keys (Show, Lock, the cables, Modules, "Search modules…") with a rule between groups | |
| Type | Select, Type, a fold of Knot, Node, Draw and Add point, a fold of Rectangle and Circle; hidden while Animate is on | |
| Deck | Select, Shape, Text, Image, a rule, Slide view and Grid view; floats above the notes rail, inside the canvas | see [[../19-decks/04-the-stage-and-the-dock\|the stage and the dock]] |
| Labs, Morph | the transport, below | |
| Write, Tuner | none | |

## The transport

The transport has slots on the same bar and the same slot size as the tool dock.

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

The timeline is the strip at the canvas's foot. It is the full width of its container, 200 high, 480 expanded, on the panel fill.

Header, left to right:

| Control | Label | Does |
|---|---|---|
| Play or Pause | "Play" or "Pause" | |
| Key | "Add a key at the head" | adds a key at the playhead on the selected track; greyed with "Select a layer to key" |
| Time | "Seconds", "Milliseconds" | two fields, seconds and milliseconds; type a number and Enter to move the playhead |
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

## Build notes

The dock and the transport are KOL's (kol-shell's `ToolRail variant="dock"` and `AppFloatNav variant="toolbar"`); the timeline dock is KOL's `TimelineDock layers` (kol-component 0.421.0). The tool dock is `ToolRail` and `ToolRailSlot` (`node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx`) in the shell's `toolbar` slot, on `surface-secondary` with corners `--kol-radius-13`, on `kol-kolbox-surface` (`--shadow-dock`); the slot floor is `--kol-kolbox-ctl`; states are `lit` and `active`; tooltips are `KbdKeys`; `end` starts a second group; a one-shot is `{ id, icon, label, kbd, onClick }`. Labs' transport leaves out Output under 768 (plan 79 1.1). The transport is `AppFloatNav` (`node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx`). The timeline is `TimelineDock` (`node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx`) in the `canvasFooter` slot, with `--kol-kolbox-timeline-h` and `--kol-kolbox-timeline-h-expanded`; its time fields are `s` and `ms`.

Who builds each dock: the Editor's is `src/editor/shell/tools/ToolDockEditor.jsx`, Monitor's is `src/editor/shell/tools/ToolDockMonitor.jsx`, Type's is in `src/typelab/TypeScreen.jsx`, the Deck's is in `src/deck/DeckScreen.jsx`, Labs' transport is `src/editor/labs/Transport.jsx`, Morph's is in `src/editor/pages/Morph.jsx`.

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-shell/src/ToolRail.jsx` | `ToolRail` and `ToolRailSlot` |
| `node_modules/@kolkrabbi/kol-component/src/organisms/TimelineDock.jsx` | the timeline |
| `node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx` | the `toolbar` and `canvasFooter` slots |
| `node_modules/@kolkrabbi/kol-shell/src/AppFloatNav.jsx` | the transport (`AppFloatNav`) |
| `src/editor/shell/tools/ToolDockEditor.jsx` | the Editor's dock |
| `src/editor/shell/tools/ToolDockMonitor.jsx` | Monitor's dock |
| `src/editor/labs/Transport.jsx` | Labs' transport and its extras |
| `src/editor/pages/Editor.jsx` | `EditorTimeline`: the tracks, the keys, the transport above the timeline |
| `src/editor/pages/Morph.jsx` | Morph's transport and timeline |
