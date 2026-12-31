---
title: Where the tools open
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-21
description: "Where Generate and Tune open in the Editor: the entries, the left and right Rails, the title menu, Move and its transport, the keys, Done and Cancel."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner-screen
  - generate-and-tune-entries
sources:
  - src/tune/RailTypes.jsx
  - src/tune/TuneMode.jsx
  - src/editor/shell/tune/TuneMode.jsx
  - src/editor/shell/tune/forms.js
  - src/tune/MoveStage.jsx
  - src/tune/tune.js
  - src/lyr/keptForms.js
  - src/lyr/draftFile.js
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

Purpose: where Generate and Tune start, and what the Editor shows while one is open. The Tuner screen (`#/tune`) is retired: its code is in `_local/retired/135-tuner-screen/`. The two tools now open in the Editor, over the open file, and the board, the settings and the engine are the same ones the screen had.

## Entries

| From | Row | Does |
|---|---|---|
| Editor, Tools menu | Form… | Opens Generate on a new form, over the open file |
| Editor, Tools menu | Tune… | Opens Tune on the selected layers it can tune (greyed when it can tune none of them). With no layer selected, or a frame alone, asks for a picture or an SVG and opens Tune on that as a new form |
| Editor, a layer's right-click menu | Form | The same as Form… |
| Editor, a layer's right-click menu | Tune | Opens Tune on the selected shape (greyed unless a shape can be tuned) |
| A Tune row in Effects | Click | Opens the tool again on the row's mode and settings |

No entry makes a file. A new form has no layer while the tool is open: Done makes it. If you cancel the ask for a picture, nothing happens. Generate's left Rail lists the rule sets you kept under Your own parts, in Yours ([[10-generate-from-criteria|Generate from criteria]]). A form made by any entry above is a layer with a Tune row, so the file keeps its settings and reopens the tool on them ([[07-the-tune-effect|the Tune effect]]).

## The title

In the right Rail the title reads **Generate** or **Tune**, with Cancel and Done. There is no tab between them: a form is one or the other, and the title menu hands Generate's form to Tune.

| Title menu row | Does |
|---|---|
| From a saved form… | Lists the library's saved tune forms; a pick loads its mode, settings and amount. Greyed when there are none |
| Open in Tune | Generate only. Hands Generate's form, united to its outline, to Tune as its source, and the tool becomes Tune |
| Export animation… | Generate with The mark only. The moving form as an MP4 or a GIF; on once Move's To roll is set ([[06-export|export]]) |

## The Rails

While a tool is open the Editor's layout changes. The Tools dock hides, and the left Rail shows the tool's own list in place of Layers.

| Part | Holds |
|---|---|
| Left Rail, Generate | Types, a list with a picture each: The mark, Your own parts, and the four families of drawn marks, Flow, Piano, Shape and Radial. The picked type's tiles stand under the list |
| Under The mark | Its 24 rolls ([[02-system|System]]) |
| Under a family | Its own marks from the library; a pick puts the mark on the board in Tune, and the types stay listed ([[05-sources-and-library|sources]]) |
| Under Your own parts | Yours (kept rule sets, with a plus to keep one) and the rolls rolled from the criteria ([[10-generate-from-criteria|Generate from criteria]]) |
| Left Rail, Tune | Source: the file or mark the form is read from (its name, a click replaces it; "The layer's outline" when a shape is the source), and From the library… ([[05-sources-and-library|sources]]) |
| Canvas | The board over the frame ([[04-the-board|the board]]) |
| Canvas foot, Generate with The mark | The transport for Move |
| Right Rail | Title, Cancel and Done; the settings of the tool ([[02-system|System]], [[03-the-tuner|Tune's settings]]), under three tabs: Form, Layout and View in Generate, Form, Corners and View in Tune. View has the Readout |

## Move

In Generate the form goes to another roll and back. It stands still until Play. Only The mark moves, so Your own parts has no Move.

| Control | Where | Does |
|---|---|---|
| To roll | Move, under Layout in the right Rail | The roll it goes to, 1 to 999; 0 leaves it still |
| Seconds | Move, once To roll is set, and the transport's length | There and back, 1 to 20; 4 at first |
| Play | The transport at the canvas foot | Runs it, the form alone on the board |
| Stop | The transport | The board and its handles again. While it stands paused, any change (a roll, the rule set, a setting, the reference) does the same |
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

Every key stands down while a field, a menu or a dialog has focus. While the tool is open the Editor's own keys (tools, Delete) stand down. Inside the right Rail they work, except Delete and Cut, which would take the form's own layer. L here is the tool's own: the Editor's layer lock is ⇧⌘L and is untouched.

## Done and Cancel

| | Does |
|---|---|
| Done | Writes the layer's Tune row: amount, mode, settings, the Tune source and the form as geometry fitted to the layer's box. One undo step. A form that cannot be drawn keeps the tool open; when the layer is gone a toast says so and the tool stays open |
| Done, on a new form | Makes one layer with that Tune row, in the frame that was open when the tool started, or on the page. One undo step |
| Cancel, or Escape | Leaves with nothing written, and a new form adds no layer |

Nothing is written to the layer while the tool is open. Its settings are kept in the Editor's draft (`forms` in `kol.editor.draft`) on every change, the reference image and a new source among them, so going back, a reload or another tab brings the tool back as it stood. Done and Cancel end that. One tool is kept per file, the five newest. A new form is kept with the frame it will land in. The draft names the file it was written from, so Back, Forward or the switcher's File opens that file, with its tool, and never an unnamed copy of it. When the draft cannot be written (the browser's storage is full or blocked) the Editor says so once in a toast. In an LYR file the form is drawn at amount 100, because a form layer has no outline of its own to morph from.

## Undo and Reset

| What | Rule |
|---|---|
| ⌘Z | Steps back through the settings of the open tool. Changes less than 0.6 seconds apart are one step (a slider or a handle being dragged). The last 100 steps are kept. ⇧⌘Z steps forward again, until a new change is made |
| Reset | A button in Tune's first section (Start here) and at the foot of System's Randomise section. Puts every setting of the tool back to its start, as one undo step; in Generate it takes the reference image away too |

The reference image is undone with the settings. The source file is not.

## The old addresses

`#/tune/<id>` converts that old tune file to an LYR file in place and opens it. `#/tune` lands on Home's Recents, LYR files only (`#/home?place=lyr`). See [[08-files|files]].

## Build notes

| File | What it holds |
|---|---|
| `src/tune/TuneMode.jsx` | `TuneStage` (the board and its keys), `TuneRail` (title, Cancel, Done, panels, Move), `TuneLeft` (the left Rail), `handToTune` |
| `src/tune/RailTypes.jsx` | Generate's types and the picked type's tiles |
| `src/editor/shell/tune/TuneMode.jsx` | The Editor's feed: `openTune`, `openForm` (a form with no layer yet), `openInTuner` (Open as LYR file), Done writing the Tune row or making the layer |
| `src/lyr/keptForms.js` | The settings of a tool left open, one entry per document, which the draft carries |
| `src/editor/shell/tune/forms.js` | `KeptFormHost` (keeps the open tool and brings it back), `startForm` (a new form, with no layer until Done) |
| `src/lyr/draftFile.js` | `openDraftFile`: the draft's own file put back on an address that names none |
| `src/tune/MoveStage.jsx` | The transport, the moving form over the board, the Move section |
| `src/tune/tune.js` | The visit's store: open, set, undo, reset, the result, the effect scale stamp |
| `src/editor/pages/TuneOpen.jsx` | `#/tune` and `#/tune/<id>` |
