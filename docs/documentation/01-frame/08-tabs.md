---
title: Tabs
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The row of open files along the top of the window, Figma's model: the Home tab, a tab per open file, closing and reopening, the keys, the search panel, what a tab keeps, and the strip as the Mac app's title bar.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - tabs
  - document-tabs
  - search-tabs
sources:
  - src/editor/tabs/tabs.js
  - src/editor/tabs/TabsDocument.jsx
  - src/editor/tabs/tabs.check.mjs
  - src/editor/KolboxView.jsx
  - src/editor/files/openFile.js
  - src/editor/library/UrlIntents.jsx
  - src/editor/files/Autosave.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/Canvas.jsx
  - src/editor/files/useFileVerbs.js
  - src/typelab/canvas/Canvas.jsx
  - src/typelab/TypeScreen.jsx
  - src/editor/pages/TuneOpen.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Rich.jsx
  - src/monitor/rack/RackViewport.jsx
  - src-tauri/tauri.conf.json
related:
  - "[[INDEX|frame]]"
  - "[[01-app-strip-and-addresses|switcher and addresses]]"
  - "[[05-search-and-shortcuts|search and shortcuts]]"
  - "[[../../operations/06-the-mac-app/INDEX|the Mac app]]"
---

# Tabs

The open files, one row along the top of every screen on a desk, as Figma's desktop app draws it. Raised by him on 2026-11-29 with a shot of Figma's window: *"we need tabs in the app"* (plan 77 W10).

| Part | What it is |
|---|---|
| The strip | 40 high, the full width, on the ground colour; every screen sits under it unchanged in width |
| Home tab | The house alone, 40 square, tooltip "Home". Lit on Home, the Library, Media, and any screen reached with no file |
| A file tab | The kind's glyph (Home's: desktop for a design, globe for motion, swap for a morph, rack for a patch, pen for a document, type, bezier) and the file's name, cut with an ellipsis (the name at most 220 wide); the tabs shrink to 64 each before the strip scrolls |
| The lit tab | On KOL's active wash, with its × |
| Other tabs | Muted name; the × shows on hover or focus. A middle click closes |
| + | Opens Home's Create menu (on Home). Tooltip "Create" |
| Tabs button | At the far right, a chevron; opens the search panel. Tooltip "Search tabs" |
| The empty run | Between + and the tabs button. In the Mac app it moves the window |

Under 768 there is no strip: the phone keeps its own tab bar ([[../17-phone/INDEX|the phone]]).

## The keys

| Key | Does |
|---|---|
| ⌘W | Closes the lit tab (not Home) |
| ⇧⌘T | Opens the last closed tab again, in the place it held |
| ⌃Tab, ⌃⇧Tab | The next or previous tab, Home among them, round the ends |
| ⇧⌘Y | Opens the search panel with its field focused |

A browser keeps ⌘W, ⇧⌘T and ⌃Tab for its own tabs, so on the web they reach fxr only where the browser lets them; in the Mac app they are fxr's. They are not in the keymap, so the S sheet does not list them.

## The search panel

The tabs button or ⇧⌘Y. A field ("Search tabs", ⇧⌘Y beside it), then "Tabs in this window" (the lit one checked) and "Recently closed" (⇧⌘T on its first row). Typing filters both by name; a section with no match goes. Enter opens the row the arrows lit, else the first left: a closed file comes back as a tab. Escape closes the panel.

## What a tab is

| | |
|---|---|
| Store | the tabs in open order, the lit one, the Home tab's address, the closed ones (20 at most, newest first), and each file's view |
| Kept | For this window across a reload; a new window starts with Home alone |
| Added | By the address. An address that names a file (`?open=<id>`, or `#/monitor/<id>`, `#/write/<id>`, `#/type/<id>`, `#/tune/<id>`) adds its tab or lights it. So Home, the Files window (Files… and ⌘O open Home), the search window, File › Open file… (it opens the file on the screen it was picked on), Home's Open file…, a link and a reload all open a tab the same way, and the file on screen keeps its own tab |
| A screen naming its own file | Type and the Tuner write a new file's address in place; its tab is added or lit without mounting the screen again |
| A screen that took `?open=` off | Keeps its file's tab while it shows the same screen |
| Any other address | The Home tab's, which remembers it: pressing Home goes back there |
| Closing the lit tab | Its right neighbour is lit, or its left at the end, or Home |
| Reload | The lit tab's file goes back on the address before the screen mounts, so the Editor opens that file, not the draft |
| Moving between tabs | The screen is mounted again on the other file (the lit tab after a move). Before it goes, a pending save is written and the move waits for it, at most 2 s (the Editor's autosave, Type's and the Tuner's) |
| Unsaved state | Labs, Morph and the Randomiser have no autosave (their Save makes a new file). What their screen holds when it goes (the document and the morph's steps) is kept per file for the window (also on a reload) and opened in place of the stored file when its tab comes back; the Editor does the same. A closed tab keeps it for ⇧⌘T |
| The view | What each screen showed comes back with its file: the Editor's zoom and pan from the first frame and its selection once the layers are in (4 frames, 177 ms; kept as places in the layer tree, since an opened file's layers get new ids); Write's zoom and page scroll; Type's zoom and pan on the string; Monitor's rack pan and zoom in place of the snap to the top left. The Tuner's board has no zoom or pan |

A check runs the moves: open, close, reopen, step, address.

## In the Mac app

The window has an overlay title bar (the title hidden, traffic lights at 14, 20): the strip is the title bar. It starts 80 in, right of the traffic lights; its empty parts move the window.

## Not done

| What | Why |
|---|---|
| A new form or project in place (Type's New project, the Tuner's New form) | A tab once its first save names it; until then the screen is the Home tab's |
| Type's letter depth | Only the string's zoom and pan are kept; a letter opened in the editor fits again |
| Dragging a tab to reorder it | Not built |

## Build notes

Tabs are kept in `src/editor/tabs/tabs.js` and drawn by `TabsDocument.jsx` (`src/editor/tabs/TabsDocument.jsx`); the keys are bound there, not in the keymap. The strip is KOL's `TabsDocument` (the Home tab `pinned`, `closeLabel="Close tab"`, `shrink`, the tabs button in `trailing`); its look is kol-theme's `--kol-doctabs-*`. State is in `sessionStorage` under `fxr.tabs`; unsaved screen state is `fxr.tabs.doc.<id>` (`keepDoc`). Every routed address goes to `syncAddress`; `fileOfAddress` in `files/openFile.js` reads the file out of it; File › Open file… goes through `openFile`. Type and the Tuner write a new file's address with `replaceState` and `adoptAddress` adds or lights the tab. `KolboxView` keys the screen on `screen`; `useSaveOnLeave` in `tabs.js` waits on `fxr:tab-leave`. `node src/editor/tabs/tabs.check.mjs` runs the moves. In the Mac app, `src-tauri/tauri.conf.json` sets `titleBarStyle: Overlay` with traffic lights at 14, 20, the empty parts carry `data-tauri-drag-region`, and `src-tauri/capabilities/default.json` needs `core:window:allow-start-dragging`.
