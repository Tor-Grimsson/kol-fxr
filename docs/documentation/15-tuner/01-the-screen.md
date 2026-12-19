---
title: The Tuner screen
type: reference
status: active
updated: 2026-12-17
verified: 2026-11-29
description: "The Tuner's place in the app: its route, its two rails, the board, the form's menu, the keys, and how a form is saved."
tags:
  - project/kol-fxr
  - domain/generative
aliases:
  - tuner-screen
sources:
  - src/editor/pages/Tuner.jsx
  - src/tune/TunerScreen.jsx
  - src/tune/TuneMode.jsx
  - src/tune/tune.js
  - src/App.jsx
  - src/editor/KolboxView.jsx
related:
  - "[[INDEX|Tuner]]"
  - "[[02-system|System]]"
  - "[[03-the-tuner|The Tuner's settings]]"
  - "[[04-the-board|The board]]"
  - "[[05-sources-and-library|Sources and the library]]"
  - "[[06-export|Export frame]]"
  - "[[07-the-tune-effect|The Tune effect]]"
  - "[[08-files|The Tuner's files]]"
  - "[[09-the-engine|The Tuner's engine]]"
---

# The Tuner screen

The Tuner is one of the app's twelve screens: the screen named Tuner in the main menu's Chromes row (the bezier icon). It holds one form at a time and has two tools on one board: **Generate** (System) and **Modify** (the Tuner). The screen is loaded when you first open it, not with the app.

![[tuner-generate-screen.png]]
*The Tuner in Generate: the 24 rolls in the left rail, the board, the System panel in the right rail.*

## Where it opens

| Address | Opens |
|---|---|
| `#/tune` | a new form, not a file yet |
| `#/tune/<id>` | the form with that id: one of your files, one of the 24 examples, or a form the Editor just handed over (Open in Tuner) |

An unknown id opens a new form. A new form becomes a file on its first change, and the address then names it.

## The parts

| Part | What it holds |
|---|---|
| Left rail, header | The form's name with its menu (a split button), the saved line, a button that hides the rail |
| Left rail, Generate | "Systems, 24 rolls": 24 small drawings of System, one per roll; a pick sets `random` |
| Left rail, Modify | Source: the file the form is read from, with Replace… (the upload button); From the library… |
| Board | The form and its construction on a light sheet, on the dark stage ([[04-the-board|the board]]) |
| Transport, Generate | At the board's foot: Play, To the start, Stop, Loop and the length, for the form that moves (below) |
| Right rail, top | The account, Preview (the play button: the form's SVG in a new browser tab), Export; under them the two tabs, Generate and Modify |
| Right rail, panel | The settings of the tab ([[02-system|System]], [[03-the-tuner|the Tuner]]), then the Readout at the foot |

The Modify tab names the tool (the Tuner); the screen is also called the Tuner. The effect on a shape keeps the word Tune ([[07-the-tune-effect|the Tune effect]]).

## The form's menu

The split button in the left rail's header, and File under the wave mark, hold the same rows.

| Row | Does |
|---|---|
| New form | Opens an empty Generate form, named `Untitled <n>`; the one on screen is saved first if it changed |
| Rename… | Asks for a name |
| Duplicate | A copy named `<name> copy`, opened at once |
| Open file… | Picks an SVG or an image and opens it as a new form in Modify |
| Export… | The export frame ([[06-export|export]]) |
| Export animation… | The moving form as an MP4 or a GIF; on once a roll to go to is set ([[06-export|export]]) |
| Use in a new design | Opens a new design in the Editor with the form in its export frame, as a path to edit |
| Version history… | The form's versions (on once it is a file); Restore puts one back and writes it |
| Back to library | Goes to `#/library` |

The wave mark's View menu holds Generate, Modify, Shape alone (H), Left rail (`[`) and Right rail (`]`). Cmd+K lists five commands of the screen: Generate, Modify, Export…, Open file…, New form.

## A form that moves

In Generate the form goes to another roll and back. It stands still until Play.

| Control | Where | Does |
|---|---|---|
| To roll | Move, the last section of the right rail | The roll it goes to, 1 to 999; 0 leaves it still |
| Seconds | Move, and the transport's length | There and back, 1 to 20; 4 at first |
| Play | The transport | Runs it, the form alone on the board's sheet. With no roll set it takes the next one |
| Stop | The transport | The board and its handles again |
| Loop | The transport | Off, it goes there and back once |

The circles and the bars themselves move, so every moment between is circles and bars too. How the bands join and whether the picture is inverted are the form's own all the way. The three settings are kept in the file and undone like any other.

## Keys

| Key | Does |
|---|---|
| H | Shows the form alone and back again |
| Space, held | Shows the form alone, filled, while held |
| `[` and `]` | Hide or show the left and the right rail |
| Cmd+S | Saves the form now |
| Cmd+Z, Shift+Cmd+Z | Undo the last change of settings, and redo it |
| S | Opens the shortcuts sheet, which has a Tuner heading listing H, `[`, `]`, Cmd+S, Cmd+Z and Shift+Cmd+Z |

Every key but Cmd+S stands down while a field, a menu or a dialog has focus. Space is also left alone while a menu or an overlay is open.

## Saved as you go

There is no Done and no Cancel on this screen. A form is a library file of kind `tune` ([[08-files|the file]]) and is written to its file one second after the last change (a moved setting, a picture read in, a rename). Cmd+S writes at once. The left rail's saved line reads "Not saved yet" until the first write, then "Saved <time ago>", or "Not saved" if the write failed. Switching to another form (New form, Duplicate, Open file…) saves the one on screen first if it changed.

## Undo and Reset

| What | Rule |
|---|---|
| Cmd+Z | Steps back through the settings of both tabs. Changes less than 0.6 seconds apart are one step (a slider or a handle being dragged). The last 100 steps are kept. Shift+Cmd+Z steps forward again, until a new change is made |
| Reset | A button in Modify's first section (Start here) and at the foot of Generate's Randomise section. Puts every setting of the tab on screen back to its start, as one undo step |

What is a setting: everything in the panels. The form's name, its source file and the reference image are not undone.

## Build notes

| File | What it holds |
|---|---|
| `src/editor/pages/Tuner.jsx` | The page box: loads the screen lazily |
| `src/tune/TunerScreen.jsx` | The screen: address, menus, keys, autosave, export and library windows; its frame is KOL's `TunerScreenChrome` |
| `src/tune/TuneMode.jsx` | `TuneBoard` (the stage), `TunePanels` (the panels and the Readout), and the Editor's `TuneStage` and `TuneRail` |
| `src/tune/MoveStage.jsx` | The transport, the moving form over the board, the Move section |
| `src/tune/move.js` | `partsOf`, `movesOf`, `between`, `swing`, `partsSvg`, `moveClip`: the move, drawn as SVG circles cut with masks |
| `src/tune/tune.js` | The visit's store: open, set, undo, reset, the result of a visit, the effect scale stamp |
| `src/tune/TunePanel.jsx` | System's and the Tuner's panels, the starts, the 24 rolls |
| `src/editor/KolboxView.jsx` | The Tuner entry in `SPACES` and the page table |

### Where the pieces are

| Part | Where |
|---|---|
| Route `#/tune` | `PAGES` in `src/App.jsx`, `src/editor/pages/Tuner.jsx` |
| Route `#/tune/<id>`, example ids `ship:tune:<n>` | `openForm()` in `src/tune/TunerScreen.jsx` |
| Cmd+Z, Shift+Cmd+Z | `createTuneStore` in `src/tune/tune.js` |
| Reset | `reset` in `src/tune/tune.js`, `TunerPanel` and `SystemPanel` in `src/tune/TunePanel.jsx` |
