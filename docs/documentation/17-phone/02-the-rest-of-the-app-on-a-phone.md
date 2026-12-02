---
title: The rest of the app on a phone
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: Each screen of the app at 390 wide, what draws, what is covered by the bottom bar, and the Editor's three widths.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-support
  - narrow-window
sources:
  - src/editor/KolboxView.jsx
  - src/editor/app/PhoneNav.jsx
  - src/editor/app/GateNarrow.jsx
  - src/editor/shell/frame/EditorShell.jsx
  - src/editor/pages/Labs.jsx
  - src/editor/pages/Morph.jsx
  - src/editor/randomiser/Screens.jsx
  - src/editor/kolbox.css
related:
  - "[[INDEX|Phone]]"
  - "[[01-screens-and-tabs|Screens and tabs]]"
---

# The rest of the app on a phone

Only Home, Settings, signing in and a design file have phone screens ([[01-screens-and-tabs|Screens and tabs]]). Every other screen draws its desk layout in a window under 768, folded into one column. Each row below was opened in a 390 by 844 window with touch on (2026-11-29); "draws" means the screen loaded, showed its content and the page had no horizontal scroll (`scrollWidth` 390).

## Screen by screen at 390

| Screen | Address | At 390 | Bottom bar |
|---|---|---|---|
| Home | `#/home` | The phone's Recents and tabs | Yes |
| File (Editor) | `#/editor` | View-only file, not the Editor | No |
| Media | `#/media` | Draws the desk page (R2 folders and files); no phone layout | Yes; the screen ends above it |
| Library | `#/library` | Draws; files are full-width cards | Yes; the screen ends above it |
| Labs | `#/labs` | Draws stacked: stage on top, rails below. An empty stage opens a picker of Color, Effects, Generative, Morph, Vector, Composition. The timeline starts closed | No |
| Morph | `#/morph` | Draws stacked; the timeline starts closed | No |
| Randomiser | `#/randomiser` | Draws: the stage, then a bottom rail "Randomiser" with the rows Generate and Effects; the wave mark top left | No |
| Monitor | `#/monitor` | Draws the rack and its toolbar; the rack sits on its canvas, wider than the window, and pans and pinches; the toolbar wraps to two rows | Yes; the screen ends above it |
| Write | `#/write` | Draws: the page, the word count line, then the Text and Code panel | Yes; the screen ends above it |
| Type | `#/type` | Draws: the letter, the dock, then the Design and Animate panel | Yes; the screen ends above it |
| Tuner | `#/tune` | Draws: the board, then the Generate and Modify panel | Yes; the screen ends above it |

Where the bar is drawn, every screen but Home's ends 104 above the window's foot, the bar's strip (`kolbox.css`, `body:has([data-mobile-tab-bar])`); Home's own screens scroll under the pill.

The left strip of tiles is never drawn under 768 (`Switcher` returns null, `KolboxView.jsx:78`). The ways between screens on a phone are the landing, the bottom bar's tabs (which only reach Home's four addresses), a file you open, and the main menu where a screen draws its wave mark.

## How the stacked layout works

`EditorShell` (`src/editor/shell/frame/EditorShell.jsx:16`), the frame of Editor, Labs, Morph and Monitor, folds under 768: the canvas first, the timeline under it (kept 768 wide, sliding sideways), then both rails in one column at half the window's height (`50dvh`), the right rail first. The Randomiser lays itself out (`src/editor/randomiser/Screens.jsx:24`, `(max-width: 767px), (pointer: coarse)`): its menus take the form of a rail from the bottom edge that a swipe down closes.

## The Editor's three widths

| Window width | `#/editor` shows |
|---|---|
| 1024 and wider | The Editor |
| 768 to 1023 | A card on the dim: "Editor", "Needs a window at least 1024 wide", "Labs and the randomiser work at this size.", then Labs, Randomiser and Open the editor anyway (`GateNarrow.jsx`) |
| 767 and under | The view-only file; its More menu has Open the editor anyway |

Checked at 900 (the card shows, with no bar) and at 390 (the file).

## What a phone cannot do

From the code and the 390 run:

| Cannot | Why |
|---|---|
| Edit a design | `ScreenFile` draws the page and takes no press, no tool |
| Save from the file view | The draft is off there |
| Leave a comment | The rail opens empty; nothing stores comments |
| See Activity or Mirror content | Both are empty states, nothing is behind them |
| Use the left strip of tiles | Not drawn under 768 |
| Reach Library, Media, Monitor, Write, Type or Tuner from the tabs | The four tabs lead to Home's addresses; reach them from the landing's cards (Library and Media have none), a file you open, or the address |

Not checked: whether Monitor, Write, Type and Tuner are usable by touch. They draw, and have no phone layout of their own.

## Code map

| File | Holds |
|---|---|
| `src/editor/KolboxView.jsx` | Switcher hidden under 768, the bare address going to `#/home/start` |
| `src/editor/app/PhoneNav.jsx` | Where the bar is and is not drawn |
| `src/editor/app/GateNarrow.jsx` | The 1024 gate |
| `src/editor/shell/frame/EditorShell.jsx` | The stacked frame |
| `src/editor/pages/Labs.jsx` | The phone start picker (line 85) |
| `src/editor/pages/Morph.jsx` | Timeline closed under 768 (line 209) |
| `src/editor/randomiser/Screens.jsx` | The Randomiser's bottom rails |
