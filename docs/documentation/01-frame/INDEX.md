---
title: Frame
type: index
status: active
updated: 2026-12-09
description: What every screen shares: the tabs, the switcher, the two rails, the dock, the menus under the wave mark, Cmd+K, the shortcuts sheet, windows, themes, and the colour and type roles.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - frame
  - chrome
related:
  - "[[01-app-strip-and-addresses|switcher and addresses]]"
  - "[[02-rails|rails]]"
  - "[[03-dock-and-timeline|dock, transport and timeline]]"
  - "[[04-wave-mark-menus|the wave mark's menus]]"
  - "[[05-search-and-shortcuts|search and shortcuts]]"
  - "[[06-windows|windows]]"
  - "[[07-themes-and-roles|themes and roles]]"
  - "[[08-tabs|tabs]]"
  - "[[../16-construction/INDEX|construction]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
  - "[[../04-editor/INDEX|Editor]]"
  - "[[../05-generative/INDEX|Generative]]"
  - "[[../11-media/INDEX|Media]]"
  - "[[../12-monitor/INDEX|Monitor]]"
  - "[[../13-write/INDEX|Write]]"
  - "[[../14-type/INDEX|Type]]"
  - "[[../15-tuner/INDEX|Tuner]]"
---

# Frame

The frame is what every screen shares. fxr is one page with 12 screens; the frame is the switcher at the left that moves between them, the rails, dock and menus a working screen is built from, the search window and shortcuts sheet, the windows that float over any screen, and the themes. Every screen is drawn inside it, so a rail, a menu or a shortcut works the same wherever you are.

![[frame-editor-strip-rails-dock.png]]
*The Editor: the switcher (49 wide), the left rail, the canvas and the tool dock, the right rail with the account, Preview and Export.*

## The docs

| Doc | What it holds | Type |
|---|---|---|
| [[01-app-strip-and-addresses\|Switcher and addresses]] | the switcher and its tiles, every hash address and sub-address, the old paths that redirect, the keys that move you | reference |
| [[02-rails\|Rails]] | the shell, the left and right rails, what a rail header and section hold, resizing, undocking, the house rules as the code keeps them | reference |
| [[03-dock-and-timeline\|Dock, transport and timeline]] | the tool dock, the transport and the timeline, and which screen mounts which | reference |
| [[04-wave-mark-menus\|The wave mark's menus]] | the main menu on each screen, the Editor's nine menus, the zoom, preview, file and page menus, where a menu opens, tooltips | reference |
| [[05-search-and-shortcuts\|Search and shortcuts]] | Cmd+K, what it lists and how it ranks; the S sheet, its sections and counts; the keys the frame binds | reference |
| [[06-windows\|Windows]] | the 13 registered windows, the hosts beside them, the shell's four doors, sizes | reference |
| [[07-themes-and-roles\|Themes and roles]] | Dark, Light and System; the colour roles, type roles, sizes and radii, with their values | reference |
| [[08-tabs\|Tabs]] | the open files along the top, the Home tab, closing and reopening, the keys, the search panel, the Mac app's title bar | reference |

The construction style the Tuner and Type draw is its own section, [[../16-construction/INDEX|construction]]; its five colour roles are defined with the other colour roles, see [[07-themes-and-roles|themes and roles]].

## The 12 screens

| Screen | Address | Section |
|---|---|---|
| Home | `#/home` | [[../02-home-and-library/INDEX\|Home and Library]] |
| File (the Editor) | `#/editor` | [[../04-editor/INDEX\|Editor]] |
| Media | `#/media` | [[../11-media/INDEX\|Media]] |
| Library | `#/library` | [[../02-home-and-library/INDEX\|Home and Library]] |
| Labs, Morph, Randomiser | `#/labs`, `#/morph`, `#/randomiser` | [[../05-generative/INDEX\|Generative]] |
| Monitor | `#/monitor` | [[../12-monitor/INDEX\|Monitor]] |
| Write | `#/write` | [[../13-write/INDEX\|Write]] |
| Type | `#/type` | [[../14-type/INDEX\|Type]] |
| Tuner (retired; Generate and Tune open in the Editor) | `#/tune` | [[../15-tuner/INDEX\|Generate and Tune]] |
| Deck | `#/deck` | [[../19-decks/INDEX\|Decks]] |

## The house rules, as the code keeps them

| Rule | Where it is stated |
|---|---|
| One ground colour: a screen's page, rails and the dock are `surface-secondary`; the ground under a canvas is `surface-primary`; the stage is `--kol-kolbox-canvas`; a fill is a tint | [[02-rails#The house rules, as the code does them\|rails]], [[07-themes-and-roles#The house rules, as the colours do them\|themes and roles]] |
| Edges are lines: a docked surface ends in one 1 px `ui-line` line; only floating surfaces carry a shadow | [[02-rails#The house rules, as the code does them\|rails]] |
| No fill at rest in a rail: a row fills on hover; the place on screen is `aria-current`, and in Home's rail it is lit in the selected fill | [[02-rails#Rows in a rail\|rails]] |
| A menu opens under its button, 4 below, left edges together; the Editor's zoom menu opens over its field | [[04-wave-mark-menus#Where a menu opens\|the wave mark's menus]] |

## Build notes

The frame lives in `src/editor/` (its parts are fxr's own copies of the design system's) and is drawn by `src/editor/KolboxView.jsx`, mounted from `src/App.jsx`. The colour roles are defined in `src/editor/kolbox.css`.

### Where things are

| Folder | What it holds |
|---|---|
| `src/App.jsx` | the router split, redirects, the pages handed to the frame |
| `src/editor/KolboxView.jsx` | the frame: the hash, the switcher, the screens |
| `src/editor/nav/` | `RailSwitcher` (the switcher), `LabeledControlSection`, `Transport` |
| `src/editor/shell/frame/` | `EditorShell`, `ToolRail`, `TimelineDock` |
| `src/editor/ui/` | `LeftRail`, `RightRail`, `MenuMain`, `MenuZoom`, `Tip` |
| `src/editor/search/` | the Cmd+K window and its rows |
| `src/editor/shell/Windows.jsx`, `src/editor/shell/windows/` | the window registry and the windows |
| `src/editor/tabs/` | `tabs.js` (the open files), `TabsDocument` (the strip and its search panel) |
| `src/editor/app/` | `SettingsHost` (the doors), `chrome.js` (the shell's state), `RailResize`, `PhoneNav`, `GateNarrow` |
| `src/editor/state/keymap.js` | the keymap the sheet and the search read |
| `src/editor/lib/pressAway.js` | a press away from a field lets go of it, on every screen: mounted once in `src/main.jsx`; a document's own text (Write's source, the type lab's recipe, a slide's text) keeps its caret |
| `src/editor/kolbox.css`, `src/editor/variant.js` | the roles, the style context |
