---
title: The rest of the app on mobile
type: reference
status: active
updated: 2026-12-29
verified: 2026-12-29
description: Each screen of the app on mobile, a phone and an upright tablet, what draws, when the bottom bar shows, and the Editor's widths.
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

# The rest of the app on mobile

Home, Settings, signing in, a design file and Media have mobile screens ([[01-screens-and-tabs|Screens and tabs]]); Labs and Morph have a mobile layout of their own, the picture with one rail over it, or beside it on an upright tablet ([[../20-navigation/02-making-in-labs|Making in Labs]]). Write opens on mobile too. Type, Deck, FX and Morfx are desktop places: on mobile each draws one card in its place, the place's name, the file's when the address names one, what it needs ("Needs a window at least 768 wide", or "Turn the tablet on its side"), "Labs and the randomiser work at this size.", and Labs, Randomiser and Home. The main menu's Screens lists mobile's places only. Home, Files, the file view, Labs, Morph, Media, Settings and the cards were opened at 390 by 844 and 820 by 1180 with touch on (2026-12-29).

## Screen by screen at 390

| Screen | Address | On mobile | Bottom bar |
|---|---|---|---|
| Home | `#/home` | Start, then Recents | Yes |
| Editor | `#/editor` | The file view, not the Editor | No |
| Media | `#/media` | The large title over KOL's media explorer: the bucket, search, and the folders and files as rows | Yes; the last row scrolls clear of it |
| Library | `#/library` | Opens Files | Yes |
| Labs | `#/labs` | The picture under one rail with three rests. With nothing chosen: the title Labs, the way back to Home, More, and the catalog; no picture, transport, undo, Export or Done | At the rail's bottom rest; always on an upright tablet |
| Morph | `#/morph` | Labs' mobile layout, the timeline a tab in the rail | As Labs |
| Randomiser | `#/randomiser` | Opens Labs on its Randomiser tab. A saved Randomiser file and the Effects door open its own screen: the picture, then a rail with Generate and Effects, at the side on an upright tablet | Until it goes live; always on an upright tablet |
| Write | `#/write` | The writer. Its More ends with Delete once the document is saved: it goes to Trash, and Files opens | No: the writer's own bar stands there |
| Type, Deck, FX, Morfx | their own | The card, not the screen | Yes; the screen ends above it |

Where the bar is drawn, every screen but Home's ends 104 above the window's foot, the bar's strip; Home's own screens scroll under the pill.

The switcher is never drawn on mobile. The ways between screens are the bottom bar, a file you open, and the main menu where a screen draws its wave mark.

## How the stacked layout works

Labs and Morph no longer use it on a phone (plan 102). `EditorShell`, the frame of the Editor, folds under 768: the canvas first, taking what is left, the dock or transport under it in the column (never over the canvas's foot), the timeline under that (kept 768 wide, sliding sideways), then both rails in one column up to half the window's height, the right rail first. Every screen but the Editor and the phone's own takes the touch size: controls 44 high and the UI text 16 on 20. The media browser hides the media card under it. The Randomiser lays itself out: its menus take the form of a rail from the bottom edge that a swipe down closes.

## The Editor's widths

| Window width | `#/editor` shows |
|---|---|
| 1024 and wider | The Editor |
| 768 to 1023, wider than tall | A card on the dim (KOL's `Card`): "Editor", "Needs a window at least 1024 wide", "Labs and the randomiser work at this size.", then Labs, Randomiser and Open the editor anyway |
| Mobile, an upright tablet too | The file view; its More has Open the editor anyway |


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
| See Activity or Mirror content | Both are empty states, nothing is behind them |
| Use the switcher | Not drawn on mobile |
| Reach Type, Deck, FX or Morfx from the bar | They are desktop places; a file you open or the address lands on the card |

Not checked: whether Write and Type are usable by touch. They draw, and have no phone layout of their own.

## LYR files and Generate and Tune on a phone

From the code, not run in a phone window: an LYR file is left out of the Designs list (`NOT_DESIGN` in `src/editor/mobile/screens/HomePhone.jsx`), so File does not list it; Recents lists every file, and opening one goes to `#/editor`, the design file's phone screen. Whether that screen draws an LYR file's locked frame, and whether the export window and the Generate and Tune tools (opened from Effects, Tune, in the right rail) can be reached by touch there: not checked. The phone's Create has no New LYR, New from Generate or New from Tune row (a tuned form is made on a desk). The desk landing's last card goes to `#/tune`, which lands on Home's LYR place.

## Build notes

| File | Holds |
|---|---|
| `src/editor/KolboxView.jsx` | Switcher hidden on mobile, Home at the plain address |
| `src/editor/app/PhoneNav.jsx` | Where the bar is and is not drawn |
| `src/editor/app/GateNarrow.jsx` | The 1024 gate |
| `node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx` | The stacked frame |
| `src/editor/pages/Labs.jsx`, `src/editor/pages/Morph.jsx` | The mobile layout, from KOL's `useMobile()` |
| `src/editor/pages/Library.jsx` | Media on mobile (`PhonePage` over `MediaLibrary variant="explorer"`) |
| `src/editor/phone/` | What fxr adds to KOL's phone parts (`PhoneTopBar`, `PhoneRail`, `PhoneCatalog`, `PhoneHoldButton`, `PhoneButton`): the rail's rest kept per screen, the loop chip, the touch rows, the size table |
| `src/editor/randomiser/Screens.jsx` | The Randomiser's cards, KOL's `RandomiserScreens` with fxr's cap, way out and lists |

### Details moved from above

- The desk-only card is `src/editor/app/GatePhone.jsx`, drawn by `CardGate.jsx`, as the Editor's is; the phone's places are `PHONE_SPACES` in `src/editor/nav/spaces.js` (plan 80 1.2, his word 2026-12-02). In the table, the card rows are drawn by `GatePhone`.
- "Draws" meant `scrollWidth` 390 in the 390 by 844 run.
- The bar's strip: `src/editor/kolbox.css`, `body:has([data-mobile-tab-bar])`. The switcher: `Switcher` returns null, `src/editor/KolboxView.jsx:101`.
- Stacked frame: `node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx (EditorShellDocked)`, rails up to `max-h-[50dvh]` (plan 79 1.1). Touch size: `--kol-kolbox-ctl` set on body, UI text `--kol-ui-text` set on the root where kol-theme resolves it, both in `src/editor/kolbox.css` (plan 79 1.2). One card over the canvas (plan 79 1.3).
- Randomiser layout: KOL's `useSheetFrame` (kol-component `organisms/RandomiserScreens.jsx`), `(max-width: 767px), (pointer: coarse)`; the cards end `--kol-phone-nav-clear` above the bottom while the tab bar shows.
- The 768 to 1023 card: `GateNarrow.jsx`, drawn by `CardGate.jsx`. Upright is `useTabletUpright` there: KOL's mobile rule on a touch screen 768 or wider. The view-only file is `ScreenFile`.
