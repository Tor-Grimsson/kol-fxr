---
title: Where the tools open
type: reference
status: active
updated: 2026-12-21
verified: 2026-12-21
description: "Where Generate and Tune open in the Editor: the entries, the left and right Rails, the title menu, Move and its transport, the keys, Done and Cancel."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner-screen
  - generate-and-tune-entries
sources:
  - src/tune/TuneMode.jsx
  - src/editor/shell/tune/TuneMode.jsx
  - src/editor/shell/tune/forms.js
  - src/tune/MoveStage.jsx
  - src/tune/tune.js
  - src/lyr/newForm.js
  - src/editor/ui/MenuMain.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/shell/Properties.jsx
  - src/editor/pages/Home.jsx
  - src/editor/pages/TuneOpen.jsx
related:
  - "[[INDEX|Generate and Tune]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|Files: LYR and the old tune files]]"
  - "[[09-the-engine|The Tuner's engine]]"
  - "[[10-generate-from-criteria|Generate from criteria]]"
  - "[[../04-editor/10-lyr-files|LYR files]]"
---

# Where the tools open

Purpose: where Generate and Tune start, and what the Editor shows while one is open. The Tuner screen (`#/tune`) is retired: its code is in `_local/retired/135-tuner-screen/`. The two tools now open on a layer in the Editor, and the board, the settings and the engine are the same ones the screen had.

## Entries

| From | Row | Does |
|---|---|---|
| Home, Create | New from Generate, New from Tune | Makes an LYR file with one form layer and opens the Editor with the tool on it |
| Labs, File menu | New from Generate, New from Tune | The same |
| Main menu, Screens row | New from Generate, New from Tune | The same (they stand where the Tuner entry stood) |
| Editor, File menu | New from Generate, New from Tune | Adds a form layer to the open frame and opens the tool on it |
| Editor, Effects, plus | Generate, then Form | Adds a form layer and opens Generate on it |
| Editor, Effects, plus | Tune | Opens Tune on the selected shape (greyed unless a shape can be tuned) |
| A Tune row in Effects | Click | Opens the tool again on the row's mode and settings |

New from Tune asks for a picture or an SVG first, and does nothing if you cancel. Generate's left Rail lists the rule sets you kept under Yours ([[10-generate-from-criteria|Generate from criteria]]). A form made by any entry above is a layer with a Tune row, so the file keeps its settings and reopens the tool on them ([[07-the-tune-effect|the Tune effect]]).

## The title

In the right Rail the title reads **Generate** or **Tune**, with Cancel and Done. There is no tab between them: a form is one or the other, and the title menu hands Generate's form to Tune.

| Title menu row | Does |
|---|---|
| From a saved form… | Lists the library's saved tune forms; a pick loads its mode, settings and amount. Greyed when there are none |
| Open in Tune | Generate only. Hands Generate's form, united to its outline, to Tune as its source, and the tool becomes Tune |
| Export animation… | Generate only. The moving form as an MP4 or a GIF; on once Move's To roll is set ([[06-export|export]]) |

## The Rails

While a tool is open the Editor's layout changes. The Tools dock hides, and the left Rail shows the tool's own list in place of Layers.

| Part | Holds |
|---|---|
| Left Rail, Generate with the mark | The 24 rolls of System ([[02-system|System]]) |
| Left Rail, Generate with Your own parts | Yours (kept rule sets, with a plus to keep one) and the rolls rolled from the criteria ([[10-generate-from-criteria|Generate from criteria]]) |
| Left Rail, Tune | Source: the file or mark the form is read from (its name, a click replaces it; "The layer's outline" when a shape is the source), and From the library… ([[05-sources-and-library|sources]]) |
| Canvas | The board over the frame ([[04-the-board|the board]]) |
| Canvas foot, Generate | The transport for Move |
| Right Rail | Title, Cancel and Done; the settings of the tool ([[02-system|System]], [[03-the-tuner|Tune's settings]]); at the foot the Readout in Tune and Move in Generate |

## Move

In Generate the form goes to another roll and back. It stands still until Play.

| Control | Where | Does |
|---|---|---|
| To roll | Move, in the right Rail | The roll it goes to, 1 to 999; 0 leaves it still |
| Seconds | Move, and the transport's length | There and back, 1 to 20; 4 at first |
| Play | The transport at the canvas foot | Runs it, the form alone on the board |
| Stop | The transport | The board and its handles again |
| Loop | The transport | Off, it goes there and back once |

The circles and bars themselves move, so every moment between is circles and bars too. The three settings are kept on the Tune row and undone like any other.

## Keys

| Key | Does |
|---|---|
| H | Shows the form alone and back again |
| Space, held | Shows the form alone, filled, while held |
| L | Generate with Your own parts: Lock, or Unlock when locked ([[10-generate-from-criteria|Generate from criteria]]) |
| ⌥⌘, | The locks window, once the parts are locked |
| ⌘Z, ⇧⌘Z | Undo the last change of settings, and redo it |
| Escape | Puts down an armed part tool first; then cancels the tool and writes nothing |

Every key stands down while a field, a menu or a dialog has focus. While the tool is open the Editor's own keys (tools, Delete) stand down except inside the right Rail. L here is the tool's own: the Editor's layer lock is ⇧⌘L and is untouched.

## Done and Cancel

| | Does |
|---|---|
| Done | Writes the layer's Tune row: amount, mode, settings, the Tune source and the form as geometry fitted to the layer's box. One undo step. A form that cannot be drawn keeps the tool open |
| Cancel, or Escape | Leaves with nothing written |

Nothing is written while the tool is open, and the tool saves nothing of its own: the file saves as the Editor's file does. In an LYR file the form is drawn at amount 100, because a form layer has no outline of its own to morph from.

## Undo and Reset

| What | Rule |
|---|---|
| ⌘Z | Steps back through the settings of the open tool. Changes less than 0.6 seconds apart are one step (a slider or a handle being dragged). The last 100 steps are kept. ⇧⌘Z steps forward again, until a new change is made |
| Reset | A button in Tune's first section (Start here) and at the foot of System's Randomise section. Puts every setting of the tool back to its start, as one undo step |

The source file and the reference image are not undone.

## The old addresses

`#/tune/<id>` converts that old tune file to an LYR file in place and opens it. `#/tune` lands on Home's Recents, LYR files only (`#/home?place=lyr`). See [[08-files|files]].

## Build notes

| File | What it holds |
|---|---|
| `src/tune/TuneMode.jsx` | `TuneStage` (the board and its keys), `TuneRail` (title, Cancel, Done, panels, Move), `TuneLeft` (the left Rail), `handToTune` |
| `src/editor/shell/tune/TuneMode.jsx` | The Editor's feed: `openTune`, `openInTuner` (Open as LYR file), Done writing the Tune row |
| `src/editor/shell/tune/forms.js` | `addForm` (a form layer in the open frame), the intent a new file carries (`kol.formIntent` in session storage) |
| `src/lyr/newForm.js` | `newFormFile`: New from Generate and New from Tune outside the Editor |
| `src/tune/MoveStage.jsx` | The transport, the moving form over the board, the Move section |
| `src/tune/tune.js` | The visit's store: open, set, undo, reset, the result, the effect scale stamp |
| `src/editor/pages/TuneOpen.jsx` | `#/tune` and `#/tune/<id>` |
