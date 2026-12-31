---
title: Search and shortcuts
type: reference
status: active
updated: 2026-12-31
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

Cmd+K (Ctrl+K off a Mac) opens one search window; S opens the shortcuts sheet. Both are the kit's command window. Each screen has the search window once, and the key toggles it.

## Cmd+K

| What sends it | Where |
|---|---|
| the key Cmd or Ctrl + K | Editor, Labs and Morph (bound by the frame); Home, Library, Randomiser and Type (each binds it itself). Never while a field, text area or editable text has the focus |
| Actions… in the main menu | every screen; see [[04-wave-mark-menus\|the wave mark's menus]] |
| Tools › Search… | the Editor's Tools menu |

One screen does not open it: Write (Cmd+K is its Link command).

### What it lists

| Group | Holds | Tab | On |
|---|---|---|---|
| Files | the library's saved presets, not the shipped ones: the name, "Edited 12 Nov, 14:05" under it; Enter opens it as Home opens one (in the Editor or Morph) | Overview | every screen |
| Layers | every layer of the open document at every depth, by its row label; Enter selects it | typed only | Editor |
| Pages | every screen (`SPACES`, on mobile its places, with Files in the Editor's place), Sign in (Signed in), Settings | Pages | every screen |
| Shortcuts | the keys that act on the screen and its selection, one fold for each section | Overview | every screen |
| Recent | the last four rows run in this session; seeded with Text, Rectangle and Pen | Overview | |
| Tools | the Editor's dock tools and more: 18 rows (19 with the motion pack, which adds Kinetic type) | Tools | Editor |
| Actions | every leaf row of the screen's menus that has a verb and is not greyed, its menu as its hint | Actions | every screen |

Tabs, in order: Overview, Actions, Tools, Pages. Empty, Overview lists Files, Pages, the Shortcuts folds and Recent; the Tools and Actions rows wait on their own tabs. Typed, Overview lists every group that matches. A shortcut row performs its key: it presses it on the page and whatever the screen binds answers, with every guard the key itself has; a range such as "1 to 9" is a name, not a key, and does nothing when pressed.

### Ranking

Typed, the window ranks the rows by label, hint and tab. The order of the groups never changes (Files, Layers, Pages, Shortcuts, Tools, Actions); inside a group the ranking is: an exact title, a title that starts with the words, a word that starts with them, a title that holds them, then the hint. Every word typed must match.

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
| Window | the search window with no tabs: the field "Search shortcuts…", each section a fold that starts open |
| Empty result | "No shortcut by that name." |
| Typed | the sheet lists the keys that match; Enter presses the lit one |
| Toggles | S again closes it |

Who answers S: the Editor, Labs and Morph answer through their own windows; on every other screen the shell opens the sheet, except Write and Type, which answer with a sheet of their own keys.

The sheet lists only what does something on the screen and selection it is opened from. The keymap has 114 entries, 10 of them hidden:

| View | Sections (rows) | Rows | Screens |
|---|---|---|---|
| editor | Edit 7, Selection 13, Layer 22, Tools 12, View 34, Color 5 | 93 with everything to act on, 50 with nothing selected | Editor |
| labs | Tools 1, View 11, Labs 10 | 22 | Labs |
| morph | View 7, Labs 2 | 9 while a step is edited, 6 else | Morph |
| randomiser | View 6, Labs 2 | 8 | Randomiser |
| home | View 3 | 3 | Home |
| page | View 4 | 4 | Library, Media |

In the Editor a key waits for what it acts on: Ungroup for a group, Distribute for three layers, Convert to path for a shape, Orbit for a 3D layer, Show / hide modulation dots (Shift+M) for a generator or a layer with an effect, Motion on / off (M) for one selected Penrose simulation. Settings' Shortcuts tab and Cmd+K list the same keys.

## The keys the frame binds itself

| Key | Does | Source |
|---|---|---|
| Cmd+K | search | above |
| S | the shortcuts sheet | above |
| Cmd+, | Settings, on every screen and in a field | the shell (rebinds the engine's bare `,`) |
| Cmd+O | Files | the shell |
| Option + 1 to 7 | Home, Library, Editor, Labs, Randomiser, Morph, Settings | [[01-app-strip-and-addresses\|switcher and addresses]] |
| `\` | hide or show the switcher | the frame |
| Shift+`\` | Show / hide rail | Editor, Labs and Home, each its own |
| § and Shift+Cmd+§ | the Editor's Show / hide UI and Dock or undock | the frame |
| Option+Cmd+Enter | Present: the frame full screen on black; Escape returns | the Editor, `src/editor/play/play.jsx` (plan 91 9.1) |
| Shift+Space | Preview: the frame in a window over the canvas; again closes it. Space alone stays play and pause | the Editor, `src/editor/play/play.jsx` (plan 91 9.1) |
| Option+L | Collapse layers: closes every open frame and group in Layers | the Editor, `src/editor/shell/layers/LayersList.jsx` (plan 91 6.3) |
| Shift+I | Inserts: its panel in the left rail; again brings the layers or slides back | the Editor (`src/editor/ui/LeftRail.jsx`) and the deck (`src/deck/DeckScreen.jsx`) |
| Shift+Option+I | show or hide placeholder text (hidden from the sheet) | `src/editor/state/useGlobalShortcuts.js` |

The first four rows sit in `src/editor/state/keymap.js` as passive entries, so the shortcuts sheet lists them; each is bound where it acts.

## Build notes

The search window is `ModalSearchHost` (`src/editor/search/ModalSearchHost.jsx`), the kit's `CommandOverlay` drawn in kolbox; it listens for the `kolbox:search` event. Cmd+K is bound for the Editor, Labs and Morph in `src/editor/KolboxView.jsx`. Files open with `?open=<id>`. Ranking uses `@kolkrabbi/kol-search`: a row is an item (label the title, hint the description, tab the kind). The sheet is `WindowShortcuts`; the Editor, Labs and Morph answer the engine's `kol:show-shortcuts`; other screens are answered by `src/editor/app/SettingsHost.jsx`; Write and Type pass `sections`. The keymap is `SHORTCUTS` in `src/editor/state/keymap.js`: `views` names the screens a key acts on, `needs` the fact it waits for. The Editor's facts are `factsOf` in `src/editor/state/keyFacts.js`, read from its layers and selection; Morph sets one, whether a step is being edited. `SettingsHost.jsx` rebinds the engine's bare `,` to Cmd+, and binds Cmd+O; `chrome.js` binds `\` , § and Shift+Cmd+§.

### Code map

| File | What it holds |
|---|---|
| `src/editor/search/ModalSearchHost.jsx` | the window: tabs, groups, the Editor's tools and layers |
| `src/editor/search/rows.js` | the rows, the ranking, `press`, the folds, the recents |
| `src/editor/shell/windows/WindowShortcuts.jsx` | the sheet (KOL's `CommandOverlay mode="shortcuts"`, each key's `run` pressing it), `keymap(view)`, `ShortcutsList` |
| `src/editor/state/keymap.js` | `SHORTCUTS`, `shortcutsBySection`, the combo grammar |
| `src/editor/shell/engine.js` | the rebind of Settings to Cmd+, |
| `src/editor/app/SettingsHost.jsx` | S, Cmd+, and Cmd+O on screens with no chrome |
| `src/editor/KolboxView.jsx` | Cmd+K for the Editor, Labs and Morph |
