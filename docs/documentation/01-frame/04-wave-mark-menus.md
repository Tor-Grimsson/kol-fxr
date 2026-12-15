---
title: The wave mark's menus
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The menu under the wave mark at the top of the switcher, what it holds on each screen, the other menus the frame draws (zoom, preview, file name, page, tool variants), and where a menu opens.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - main-menu
  - wave-mark
  - menus
sources:
  - src/editor/ui/MenuMain.jsx
  - src/editor/ui/MenuZoom.jsx
  - src/tooltips.check.mjs
  - src/editor/shell/MenuBar.jsx
  - src/editor/app/chrome.js
  - src/editor/KolboxView.jsx
  - src/editor/pages/Editor.jsx
  - src/editor/pages/Morph.jsx
related:
  - "[[INDEX|frame]]"
  - "[[01-app-strip-and-addresses|switcher and addresses]]"
  - "[[05-search-and-shortcuts|search and shortcuts]]"
  - "[[06-windows|windows]]"
---

# The wave mark's menus

![[frame-wave-mark-main-menu.png]]
*The wave mark's menu on the Editor: Home, Actions, the nine editor menus, then the app's own rows. Each menu opens a child menu beside it.*

The wave mark is the top tile of the switcher, a 32 square button at 8 in and 8 down. It opens one menu, the main menu (196 wide at least), on every screen. There is no menu bar: what a bar would hold is a row here that opens its rows as a child menu. With the switcher hidden the mark moves to the left rail's header on the Editor (and to the pill when undocked).

The menu is the same shape everywhere, in four groups:

| Group | Rows |
|---|---|
| 1 | Home |
| 2 | Actions… (the search glyph, Cmd+K), which opens [[05-search-and-shortcuts\|search]] |
| 3 | the screen's own menus, each a row that opens its rows as a child menu |
| 4 | Landing, Chromes, Dev (dev server only), Media, Sign in (Signed in once signed in), Settings… (Cmd+,) |

| App row | Does |
|---|---|
| Landing | `#/home/start`, the app carousel |
| Chromes | a child menu: every screen (the screens of `SPACES`), the current one checked; under 768 only the phone's places, Home, File, Labs, Morph, Randomiser, and no Media row in the group (plan 80 1.3) |
| Dev | `#/dev/controls` |
| Media | the media picker window |
| Sign in or Signed in | the Sign in window, or "Sign out? Your files stay on this device." |
| Settings… | the Settings window (Cmd+,) |

## The screen's own menus

A screen hands its menus to the mark while it is shown; a screen that hands none shows only the app's rows. Counted on the running app, 2026-11-29:

| Screen | Menus in group 3 |
|---|---|
| Home, Library, Media, Randomiser | none |
| Editor | File, Edit, Layer, Text, Vector, Tools, View, Window, Help (9) |
| Labs | File, Window |
| Morph | File, Window (its Window rows differ) |
| Monitor | File (one row, Version history…) |
| Write | File, Edit, Insert, Format, View, Tools, Help |
| Type | File, Edit, View, Tools |
| Tuner | File, View |

Write, Type and the Tuner build their own; their rows are in their own sections. The Editor's nine, with the number of rows each holds at its top level:

| Menu | Rows | What it holds |
|---|---|---|
| File | 14 | New, Files…, Starters, Save (Save… until the file is saved), Save as…, Version history…, Open file…, Export as file…, Aspect, Clear, Library, Export…, Batch export…, Open output window |
| Edit | 9 | Undo and Redo (named by the step they undo), Duplicate selection, Delete selection, Select all layers, Deselect, Eyedropper, Color, Color Modes |
| Layer | 21 | Insert, Duplicate, Delete, Group, Ungroup, Align, Flip, Rotate, Skew, Corner radius…, Transform origin, Constrain proportions, Live Filters, Adjustment, Layer Effects…, masks, Toggle lock, Toggle visibility |
| Text | 5 | Alignment, Vertical alignment, Case, Italic, Convert to path |
| Vector | 9 | Unite, Subtract, Intersect, Exclude, Release boolean, Edit nodes, Shape parameters…, Convert to path, Blend… |
| Tools | 12 | Generate…, Repeat…, Paratype letter…, Generative, Pattern, Type, Color Modes, Insert image, Search…, Swap fill and stroke, Set paint to none, Fill and stroke color… |
| View | 11 | Zoom, Preview mode, rulers, grid, modulation dots, Snap, Layout, Minimize left navigation bar, Minimize UI, Show/Hide UI, Panels |
| Window | 6 | Left rail (Layers, Assets, History, Navigator, Stroke, Color, Swatches, Color Modes, Output, File), Right rail (Inspector, Parameters, Effects), Timeline, Workspace, Show / hide rail, Show / hide settings |
| Help | 1 | Show / hide shortcuts |

Rows that open a window are listed in [[06-windows|windows]] for which row opens which.

## The other menus

All are the one base menu: corners 12, two drops and two inset hairlines for a shadow.

| Menu | Opened by | Rows |
|---|---|---|
| Zoom | the zoom field in the right rail's second row, or the Editor's right pill | a field holding the live percent (a number and Enter zooms to it), Zoom in (Cmd +), Zoom out (Cmd -), Zoom to fit (Cmd 0), Zoom to 50%, Zoom to 100% (Cmd 1). 199 wide. Write and Type pass their own rows and their own show and hide groups |
| Preview options | the arrow half of the Preview split button | one checked row, Preview |
| File menu | the Editor's file name, either half of its split button | Save, Save as…, Rename…, Duplicate, Open file…, Export as file…, Files… |
| Page | a right click on a page row | Copy link to page, Rename…, Duplicate, Move up, Move down, Delete (greyed with one page) |
| Tool variants | a dock tool's chevron | the tool's members, the current one checked, with their keys |
| Account | the account chip on Home's rail | the host's rows |

Each screen's keys for Zoom are the Editor's own (Cmd =, Cmd -, Cmd 0, Cmd 1), not Figma's Shift 1 and Shift 0.

## Where a menu opens

| Menu | Place |
|---|---|
| Main menu | 4 below the mark, its left edge on the mark's (measured: mark bottom 40, menu top 44) |
| Preview options | 4 below the arrow; the menu is kept inside the window, so it slides left from the arrow |
| Tool variants | 4 below its chevron; with no room below (the dock is at the screen's foot) it opens above it |
| Zoom, in the Editor | over its field, the menu's field lying on the zoom field |
| Zoom, in Write and Type | under the field, the menu's right edge on the field's, the field taking focus with its text selected |

The base menu's own rule is under its anchor, 4 below, left edges together, flipped or moved only when it would leave the window. The Editor's zoom menu is the one that does not follow it.

## Tooltips

The switcher, the tile button and the split button use the kit's tooltip, with no wrapper in the layout: shown 1 second after the pointer rests on the control; once one has shown, the next control's comes at once while the pointer keeps moving between controls (within half a second). A box 24 high on `#1e1e1e` with the label in white (Inter 11 on 16 at 450), a 14 by 7 point toward the control, 6 clear of it, centred under it; over it when there is no room. The dock and the rails use the same tooltip. In a rail's rows the tip stands level with the control, at its left; in a rail's head (`data-rail-head`: the rail header, a section's head, the right rail's top rows) it opens under the control like everywhere else (plan 97, kol-component 0.413.0).

Which controls carry one:

| Control | Tip |
|---|---|
| Shows no name of its own (an icon alone, a swatch, a dot) | its name |
| Its words are on it (a button or tab with text, a menu item, a field showing its value), or it stands in a labelled row | none |
| Dimmed, and the tip says why it does nothing (Export, Use, Apply, a dimmed section) | the reason, only while dimmed |
| Its menu is open (the wave mark, both halves of a split button, View options, the account chip, the bind dot, More tools) | none while open; a tip already showing closes |
| A native title | only on a control with neither words nor a tooltip; never the same name twice |

A check fails on a tip over words. A tip on another control while a menu is open elsewhere is the design system's to stop.

## Build notes

The main menu is `src/editor/ui/MenuMain.jsx` (`aria-label` "Main menu", `appRows`, `openSearch`, Labs' two menus `LABS_MENUS`); the Chromes row lists `SPACES` from `src/editor/nav/spaces.js`. A screen hands its menus over with `useMainMenu` (`src/editor/app/chrome.js`); Write, Type and the Tuner build theirs with `mainMenus` (`node_modules/@kolkrabbi/kol-folio/src/EditorChrome.jsx`). The Editor's nine menus are data in `useMenus` and the file name's menu is `useFileRows` (`src/editor/shell/MenuBar.jsx`); rows that open a window call `onWindow(id)`. Every menu is the base `Menu` (`variant="kolbox"`, corners `--radius-menu` 12, `--shadow-menu`). Zoom placement is `over` in the Editor and `under` in Write and Type.

Tooltips are the kit's `Tooltip variant="kolbox"` (`asChild`). fxr's own `Tip` retired when the kit's took Figma's measures (plan 76 2.2). The rules for which control carries a tip are plan 77 W9 (his: "its consistently in the way of me reading ui names and titles"). A control keeps its `aria-label` when it has no tip. An open menu's trigger gets `disabled={open}`. `node src/tooltips.check.mjs --list` reads every `Tooltip` and `title=` in `src/` and fails on one over words; it runs in `pnpm checks`. A tip under an open layer is asked of kol-ds-ui as `TooltipUnderOpenLayer`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/ui/MenuMain.jsx` | the main menu, `appRows`, `openSearch`, Labs' two menus (`LABS_MENUS`) |
| `src/editor/shell/MenuBar.jsx` | `useMenus` (the Editor's nine menus as data), `useFileRows` (the file name's menu) |
| `src/editor/ui/MenuZoom.jsx` | the zoom menu |
| `ButtonSplit` (KOL), `variant="action"` | the split button and its menu |
| `src/editor/app/chrome.js` | `useMainMenu`, the screen's published menu |
| `src/editor/KolboxView.jsx` | the switcher, the mark and the `MenuMain` mount (`Switcher`) |
| `src/editor/pages/Editor.jsx` | the Editor's page menu, file menu and pill menu |
