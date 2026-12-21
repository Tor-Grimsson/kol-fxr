---
title: The rest of the app on a phone
type: reference
status: active
updated: 2026-12-21
verified: 2026-12-17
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
  - node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx
  - src/editor/pages/Labs.jsx
  - src/editor/pages/Morph.jsx
  - src/editor/phone/PhoneRail.jsx
  - src/editor/randomiser/Screens.jsx
  - src/editor/kolbox.css
related:
  - "[[INDEX|Phone]]"
  - "[[01-screens-and-tabs|Screens and tabs]]"
---

# The rest of the app on a phone

Only Home, Settings, signing in and a design file have phone screens ([[01-screens-and-tabs|Screens and tabs]]); Labs and Morph have a phone layout of their own, the picture with one rail over it ([[../20-navigation/02-making-in-labs|Making in Labs]]). Write opens on a phone too. Monitor, Type, Library and Media are desk places: under 768 each draws one card in its place, the place's name, the file's when the address names one, "Needs a window at least 768 wide", "Labs and the randomiser work at this size.", and Labs, Randomiser and Home. The main menu's Chromes lists the phone's places only and has no Media row. Each row below was opened in a 390 by 844 window with touch on (2026-11-29; Labs, Morph and the Randomiser again 2026-12-17); "draws" means the screen loaded, showed its content and the page had no horizontal scroll.

## Screen by screen at 390

| Screen | Address | At 390 | Bottom bar |
|---|---|---|---|
| Home | `#/home` | The phone's Recents and tabs | Yes |
| File (Editor) | `#/editor` | View-only file, not the Editor | No |
| Media | `#/media` | Draws the desk-only card, not the screen | Yes; the screen ends above it |
| Library | `#/library` | Draws the desk-only card, not the screen | Yes; the screen ends above it |
| Labs | `#/labs` | The phone layout: the picture, one rail with three rests over it. An empty stage opens the catalog: From a picture, Effects, Generative, Morph, Vector, Composition | At the rail's bottom rest |
| Morph | `#/morph` | Labs' phone layout, the timeline a tab in the rail | At the rail's bottom rest |
| Randomiser | `#/randomiser` | Opens Labs on its Randomiser tab. A saved Randomiser file and the Effects door open its own screen: the picture, then a rail with Generate and Effects | As Labs |
| Monitor | `#/monitor` | Draws the desk-only card, not the screen | Yes; the screen ends above it |
| Write | `#/write` | Opens (his ruling 2026-12-09); More in the tab bar lists it, and on Write More ends with Main menu (`src/editor/app/PhoneNav.jsx` `MENU_IN_MORE`) | Yes; the screen ends above it |
| Type | `#/type` | Draws the desk-only card, not the screen | Yes; the screen ends above it |
| Tuner (retired) | `#/tune` | Not a screen: it redirects to Home's LYR place (`src/editor/pages/TuneOpen.jsx`). What a phone's Home shows for that address was not checked | Not checked |

Where the bar is drawn, every screen but Home's ends 104 above the window's foot, the bar's strip; Home's own screens scroll under the pill.

The switcher is never drawn under 768. The ways between screens on a phone are the landing, the bottom bar's tabs (which only reach Home's four addresses), a file you open, and the main menu where a screen draws its wave mark.

## How the stacked layout works

Labs and Morph no longer use it on a phone (plan 102). `EditorShell`, the frame of the Editor and Monitor, folds under 768: the canvas first, taking what is left, the dock or transport under it in the column (never over the canvas's foot), the timeline under that (kept 768 wide, sliding sideways), then both rails in one column up to half the window's height, the right rail first. Every screen but the Editor and the phone's own takes the touch size: controls 44 high and the UI text 16 on 20. The media browser hides the media card under it. The Randomiser lays itself out: its menus take the form of a rail from the bottom edge that a swipe down closes.

## The Editor's three widths

| Window width | `#/editor` shows |
|---|---|
| 1024 and wider | The Editor |
| 768 to 1023 | A card on the dim: "Editor", "Needs a window at least 1024 wide", "Labs and the randomiser work at this size.", then Labs, Randomiser and Open the editor anyway |
| 767 and under | The view-only file; its More menu has Open the editor anyway |

Checked at 900 (the card shows, with no bar) and at 390 (the file).

## Windows left out on a phone

| Window | Why | Left out of |
|---|---|---|
| Color Modes | Two columns of wheels and swatches, made for a desk window | The triangle beside Palette, and the catalog's Color row |

Opened at 390 on 2026-12-17 and whole: Export, Save as, File, the colour picker, what Randomize all rolls, Preview.

## What a phone cannot do

From the code and the 390 run:

| Cannot | Why |
|---|---|
| Edit a design | The view-only file draws the page and takes no press, no tool |
| Save from the file view | The draft is off there |
| Leave a comment | The rail opens empty; nothing stores comments |
| See Activity or Mirror content | Both are empty states, nothing is behind them |
| Use the switcher | Not drawn under 768 |
| Reach Library, Media, Monitor, Write or Type from the tabs | The four tabs lead to Home's addresses; reach them from the landing's cards (Library and Media have none), a file you open, or the address |

Not checked: whether Monitor, Write and Type are usable by touch. They draw, and have no phone layout of their own.

## LYR files and Generate and Tune on a phone

From the code, not run in a phone window: an LYR file is left out of the Designs list (`NOT_DESIGN` in `src/editor/mobile/screens/HomePhone.jsx`), so File does not list it; Recents lists every file, and opening one goes to `#/editor`, the design file's phone screen. Whether that screen draws an LYR file's locked frame, and whether the export window and the Generate and Tune tools (opened from Effects, Tune, in the right rail) can be reached by touch there: not checked. The phone's Create has no New LYR, New from Generate or New from Tune row (a tuned form is made on a desk). The desk landing's Tuner card goes to `#/tune`, which lands on Home's LYR place.

## Build notes

| File | Holds |
|---|---|
| `src/editor/KolboxView.jsx` | Switcher hidden under 768, the bare address going to `#/home/start` on a phone's first visit only, Recents at the plain address after (plan 86) |
| `src/editor/app/PhoneNav.jsx` | Where the bar is and is not drawn |
| `src/editor/app/GateNarrow.jsx` | The 1024 gate |
| `node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx` | The stacked frame |
| `src/editor/pages/Labs.jsx`, `src/editor/pages/Morph.jsx` | The phone layout, from `usePhone()` |
| `src/editor/phone/` | The phone layout's parts: the rail, the top bar, the catalog, the rolls, the sliders' drag, the size table |
| `src/editor/randomiser/Screens.jsx` | The Randomiser's cards, KOL's `RandomiserScreens` with fxr's cap, way out and lists |

### Details moved from above

- The desk-only card is `src/editor/app/GatePhone.jsx`; the phone's places are `PHONE_SPACES` in `src/editor/nav/spaces.js` (plan 80 1.2, his word 2026-12-02). In the table, the card rows are drawn by `GatePhone`.
- "Draws" meant `scrollWidth` 390 in the 390 by 844 run.
- The bar's strip: `src/editor/kolbox.css`, `body:has([data-mobile-tab-bar])`. The switcher: `Switcher` returns null, `src/editor/KolboxView.jsx:101`.
- Stacked frame: `node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx (EditorShellDocked)`, rails up to `max-h-[50dvh]` (plan 79 1.1). Touch size: `--kol-kolbox-ctl` set on body, UI text `--kol-ui-text` set on the root where kol-theme resolves it, both in `src/editor/kolbox.css` (plan 79 1.2). One card over the canvas (plan 79 1.3).
- Randomiser layout: KOL's `useSheetFrame` (kol-component `organisms/RandomiserScreens.jsx`), `(max-width: 767px), (pointer: coarse)`; the cards end `--kol-phone-nav-clear` above the bottom while the tab bar shows.
- The 768 to 1023 card: `GateNarrow.jsx`. The view-only file is `ScreenFile`.
