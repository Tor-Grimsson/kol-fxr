---
title: Search and shortcuts
type: reference
status: active
updated: 2026-11-29
verified: 2026-11-29
description: Cmd+K, the search window every screen shares, what it lists and how it ranks; the shortcuts sheet on S, its sections and counts per screen; the keys the frame itself binds.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - cmd-k
  - search
  - shortcuts
  - keymap
sources:
  - src/editor/search/ModalSearchHost.jsx
  - src/editor/search/rows.js
  - src/editor/shell/windows/WindowShortcuts.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/state/keymap.js
  - src/editor/shell/engine.js
  - src/editor/KolboxView.jsx
related:
  - "[[INDEX|frame]]"
  - "[[04-wave-mark-menus|the wave mark's menus]]"
  - "[[06-windows|windows]]"
  - "[[08-tabs|tabs]]"
---

# Search and shortcuts

![[frame-cmd-k-search.png]]
*Cmd+K on the Editor, opened on Overview: the field, four tabs, the Pages group, the key hints at the foot.*

Cmd+K (Ctrl+K off a Mac) opens one search window; S opens the shortcuts sheet. Both are the kit's `CommandOverlay`, drawn in kolbox. Each screen mounts the search window once (`ModalSearchHost`, `src/editor/search/ModalSearchHost.jsx`) and it listens for the `kolbox:search` event, which toggles it.

## Cmd+K

| What sends it | Where |
|---|---|
| the key Cmd or Ctrl + K | Editor, Labs and Morph (bound by the strip's host, `KolboxView.jsx`); Home, Library, Randomiser, Type and the Tuner (each binds it itself). Never while a field, text area or editable text has the focus |
| Actions… in the main menu | every screen; see [[04-wave-mark-menus\|the wave mark's menus]] |
| Tools › Search… | the Editor's Tools menu |

Two screens do not open it: Write (Cmd+K is its Link command) and Monitor (Cmd+K and the dock's "Search modules…" open the rack's own module search, `ModalSearchModules`).

### What it lists

| Group | Holds | Tab | On |
|---|---|---|---|
| Files | the library's saved presets, not the shipped ones: the name, "Edited 12 Nov, 14:05" under it; Enter opens it as Home opens one (`?open=<id>`, in the Editor or Morph) | Overview | every screen |
| Layers | every layer of the open document at every depth, by its row label; Enter selects it | typed only | Editor |
| Pages | the destinations: Home, Library, Editor, Labs, Randomiser, Morph, Dev (dev server only), Media, Sign in (Signed in), Settings | Pages | every screen |
| Shortcuts | the screen's keymap, one fold for each section | Overview | every screen |
| Recent | the last four rows run in this session; seeded with Text, Rectangle and Pen | Overview | |
| Tools | the Editor's dock tools and more: 18 rows (19 with the motion pack, which adds Kinetic type) | Tools | Editor |
| Actions | every leaf row of the screen's menus that has a verb and is not greyed, its menu as its hint | Actions | every screen |

Tabs, in order: Overview, Actions, Tools, Pages. Empty, Overview lists Files, Pages, the Shortcuts folds and Recent; the Tools and Actions rows wait on their own tabs. Typed, Overview lists every group that matches. A shortcut row performs its key: it presses it on the page and whatever the screen binds answers, with every guard the key itself has; a range such as "1 to 9" is a name, not a key, and does nothing when pressed.

### Ranking

Typed, the window uses `@kolkrabbi/kol-search`. A row is an item (its label the title, its hint the description, its tab the kind). The order of the groups never changes (Files, Layers, Pages, Shortcuts, Tools, Actions); inside a group the engine ranks: an exact title, a title that starts with the words, a word that starts with them, a title that holds them, then the hint. Every word typed must match.

| Typed | Means |
|---|---|
| `shortcut grid` | a kind's name is a filter: only shortcuts that hold "grid" |
| `-legacy` | leaves rows with that word out |
| `"zoom to fit"` | quotes keep a phrase |

Tools and Actions together are capped at 40 rows. Empty, the Editor's window says "Search files, layers, pages, tools, menu actions and shortcuts by name."; the others drop "layers" and "tools". Keys inside: Up and Down navigate, Enter runs, Esc closes, Cmd+Enter collapses all.

The last 8 runs are kept for the session, across screens, not across reloads.

## The shortcuts sheet (S)

| Part | Value |
|---|---|
| Opens | S, not while typing; Help › Show / hide shortcuts; Settings' Shortcuts tab holds the same list |
| Window | `WindowShortcuts`, the search window with no tabs: the field "Search shortcuts…", each section a fold that starts open |
| Empty result | "No shortcut by that name." |
| Typed | the engine lists the keys that match; Enter presses the lit one |
| Toggles | S again closes it |

Who answers S: the Editor, Labs and Morph answer through their own windows (the engine's `kol:show-shortcuts`); on every other screen the shell's host (`src/editor/app/SettingsHost.jsx`) opens the sheet, except Write, Type and the Tuner, which answer with a sheet of their own keys (`sections`).

What the sheet lists depends on the view (`SHORTCUTS` in `src/editor/state/keymap.js`, 88 entries, 13 hidden):

| View | Sections (rows) | Rows | Screens |
|---|---|---|---|
| editor | Edit 6, Selection 4, Layer 16, Tools 12, View 21, Color 5 | 64 | Editor |
| labs | Tools 1, View 9, Labs 10 | 20 | Labs, Morph |
| home | View 8 | 8 | Home, Library, Media, Randomiser, Monitor (the keys that hold everywhere) |

The keymap also holds a `randomiser` view (11 rows) that no sheet asks for: the Randomiser's sheet is the 8 of `home`.

## The keys the frame binds itself

| Key | Does | Source |
|---|---|---|
| Cmd+K | search | above |
| S | the shortcuts sheet | above |
| Cmd+, | Settings, on every screen and in a field | `SettingsHost.jsx` (rebinds the engine's bare `,`) |
| Cmd+O | Files | `SettingsHost.jsx` |
| Option + 1 to 7 | Home, Library, Editor, Labs, Randomiser, Morph, Settings | [[01-app-strip-and-addresses\|app strip and addresses]] |
| `\` | hide or show the strip | `chrome.js` |
| Shift+`\` | Show / hide rail | the Editor's keymap |
| § and Shift+Cmd+§ | the Editor's Show/Hide UI and Minimize UI | `chrome.js` |

## Code map

| File | What it holds |
|---|---|
| `src/editor/search/ModalSearchHost.jsx` | the window: tabs, groups, the Editor's tools and layers |
| `src/editor/search/rows.js` | the rows, the ranking, `press`, the folds, the recents |
| `src/editor/shell/windows/WindowShortcuts.jsx` | the sheet, `keymap(view)`, `ShortcutsList` |
| `src/editor/state/keymap.js` | `SHORTCUTS`, `shortcutsBySection`, the combo grammar |
| `src/editor/shell/engine.js` | the rebind of Settings to Cmd+, |
| `src/editor/app/SettingsHost.jsx` | S, Cmd+, and Cmd+O on screens with no chrome |
| `src/editor/KolboxView.jsx` | Cmd+K for the Editor, Labs and Morph |
