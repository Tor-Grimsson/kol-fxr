---
title: Windows
type: reference
status: active
updated: 2026-12-17
verified: 2026-12-17
description: Every window the frame can open, its title, what opens it and where it is mounted: the 13 registered windows, the hosts beside them, and the shell's doors.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - windows
  - modals
  - panes
sources:
  - src/editor/shell/Windows.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/app/Providers.jsx
  - src/editor/labs/LabsWindows.jsx
  - src/editor/shell/MenuBar.jsx
  - src/editor/files/Autosave.jsx
related:
  - "[[INDEX|frame]]"
  - "[[04-wave-mark-menus|the wave mark's menus]]"
  - "[[05-search-and-shortcuts|search and shortcuts]]"
  - "[[../10-export/INDEX|export]]"
---

# Windows

A window is a dialog that floats over a screen and leaves the canvas live behind it (it does not block), or a pane that opens at a rail's edge. Windows are not rails. There are three layers: 13 registered windows, seven helpers that open beside them, and four doors that every screen can open.

## The 13 windows

A menu row opens a window only if it is one of these 13; any other row is greyed.

| Window | Opened by |
|---|---|
| Batch export | File › Batch export…; the Output pane's Batch export row |
| Color Modes | Edit › Color Modes, Tools › Color Modes, Window › Left rail › Color Modes; Labs' "Edit in Color Modes" |
| The shortcuts sheet | S, Help › Show / hide shortcuts; toggles. See [[05-search-and-shortcuts\|search and shortcuts]] |
| Display settings (Editor), Settings (elsewhere) | Cmd+,, Window › Show / hide settings, the main menu's Settings…, the switcher's Settings tile, `#/settings`; toggles |
| Layer Effects | Layer › Layer Effects… (greyed with no editable layer) |
| Assets | Window › Left rail › Assets |
| History | Window › Left rail › History |
| Navigator | Window › Left rail › Navigator |
| Stroke | Window › Left rail › Stroke |
| Color | Edit › Color and Window › Left rail › Color (greyed with nothing selected); Tools › Fill and stroke color… |
| Swatches | Window › Left rail › Swatches |
| Output | Window › Left rail › Output; the dock's Output slot in Labs |
| File | Window › Left rail › File; the dock's File slot in Labs |
| Export | File › Export…; the Export button at the top of the right rail in the Editor, Labs and Morph; `Cmd+Shift+E` in the Editor. A press outside it closes it, unless a file is being written |

Eight of them are panes: Assets, History, Navigator, Stroke, Color, Swatches, Output and File are what the old left rail's tabs became. Each is a popover whose left edge is the left rail's right edge, top level with the rail's, 320 wide, titled by the tab.

Settings and Shortcuts toggle. Settings has three tabs (Settings, Shortcuts, About), and Account first while signed in; `kol:open-settings` carries the tab asked for (`detail.tab`); on the Editor the Settings tab keeps the Editor's own Display rows above the shared ones (Theme, Mode, Preview resolution and more), see [[07-themes-and-roles|themes and roles]]. Under 768 Settings is the phone's full screen instead.

Windows are available in the Editor, Labs and Morph. In Labs and Morph only four ids are reached, by the dock and the main menu's Window rows: Output, File, Shortcuts and Settings.

## Helper windows

Seven more things open beside the 13, on their own.

| What it opens | Title | Opened by |
|---|---|---|
| the generator window, 880 by 656 | the preset's name | Tools › Generate…, Repeat…, Paratype letter…; a double click on a generate or repeat layer |
| the motion window | the motion's label | the Effects menu's Generate › Motion |
| a progress dialog with a count ("3 / 12") | Baking loop… | Labs' File › Export loop (webm) |
| the name box | Save as | File › Save as…, Shift+Cmd+S, Cmd+S on a file never saved, the file name's menu |
| the media picker | Media | Labs' Media row and any part that asks for a picture |
| no window: samples a colour from the canvas into the paint target | none | Edit › Eyedropper, key I |
| no window: a hidden file picker (any image); the pick becomes a photo layer, scaled down to at most 720 | none | the dock's Insert image, Tools › Insert image |

Four windows share one frame: the generator, the motion window, Color Modes and Export. It is movable by its header, the title and a kind label in it, then actions; a body of up to three columns (a steps list, the controls, a preview); the footer is the caller's.

## The shell's doors

Four windows can be opened from any screen. A screen with its own chrome (the Editor, Labs, Morph) is asked first, and only an unanswered ask opens the shell's window.

| Door | Title | Opened by |
|---|---|---|
| Settings | Settings | Cmd+, on every screen; the Settings tile; the main menu; `#/settings`; Option + 7 |
| Shortcuts | the sheet | S on a screen with no chrome |
| Media | Media | the main menu's Media row |
| Sign in | Sign in, Create account or Request an invite | the account chip, the main menu's Sign in row, a sign-in or invite link; signed in, it asks "Sign out? Your files stay on this device." |

Two more windows live elsewhere: Version history (in the Editor, opened by File › Version history…, a movable dialog) and Files (the library's own window, opened by Cmd+O and by File › Files…).

## Sizes

| For | Size |
|---|---|
| a dialog | 480 wide |
| Layer Effects | 820 wide (its list 280 beside the controls) |
| the generator window | 880 by 656 |
| the search window | 586 wide (KOL's `CommandOverlay` at `md`) |
| a pane | 320 wide |
| every dialog's corners | 12 |

## Build notes

The registry is `src/editor/shell/Windows.jsx`: `WINDOWS` is `Object.keys(WINDOWS_BY_ID)`, and a menu row calls `onWindow(id)`. An id with an `event` opens by that window event; an id with no event is set directly. `ColorModesHost` is in `src/editor/app/Providers.jsx`. The eight panes draw through `WindowPane` (`node_modules/@kolkrabbi/kol-component/src/organisms/WindowPane.jsx`), `--spacing-pane`, `data-window="<id>"`. The registry is mounted by `<Windows>` in `src/editor/pages/Editor.jsx` and, with `view="labs"`, by `LabsWindows` (`src/editor/labs/LabsWindows.jsx`; Morph passes `files={false}`). The shared frame is `WindowFrame` (`node_modules/@kolkrabbi/kol-component/src/organisms/WindowFrame.jsx`). The doors are mounted by `SettingsHost` (`src/editor/app/SettingsHost.jsx`) and a chrome answers the engine's cancelable event with `preventDefault`. Version history is `src/editor/files/Autosave.jsx` (event `kolbox:versions`); Files is `FilesDialogHost`. Sizes are from `src/editor/kolbox.css`.

### The registry

`WINDOWS` is `Object.keys(WINDOWS_BY_ID)`. A menu row calls `onWindow(id)` and is live only for these ids; a row whose id is not registered is greyed. An id with an `event` opens by that window event, so any menu, key or part of the engine can reach it; an id with no event is set directly.

| Id | Title in the app | Event | Opened by |
|---|---|---|---|
| `batch-export` | Batch export | `kol:open-batch-export` | File › Batch export…; the Output pane's Batch export row |
| `color-modes` | Color Modes | `kol:open-color-modes` | Edit › Color Modes, Tools › Color Modes, Window › Left rail › Color Modes; Labs' "Edit in Color Modes". Hosted once for each screen by `ColorModesHost` in `src/editor/app/Providers.jsx` |
| `shortcuts` | the shortcuts sheet | `kol:show-shortcuts` | S, Help › Show / hide shortcuts; toggles. See [[05-search-and-shortcuts\|search and shortcuts]] |
| `settings` | Display settings (Editor), Settings (elsewhere) | `kol:open-settings` | Cmd+,, Window › Show / hide settings, the main menu's Settings…, the switcher's Settings tile, `#/settings`; toggles |
| `layer-effects` | Layer Effects | `kol:open-layer-effects` | Layer › Layer Effects… (greyed with no editable layer) |
| `assets` | Assets | none | Window › Left rail › Assets |
| `history` | History | none | Window › Left rail › History |
| `navigator` | Navigator | none | Window › Left rail › Navigator |
| `stroke` | Stroke | none | Window › Left rail › Stroke |
| `color` | Color | none | Edit › Color and Window › Left rail › Color (greyed with nothing selected); Tools › Fill and stroke color… |
| `swatches` | Swatches | none | Window › Left rail › Swatches |
| `output` | Output | none | Window › Left rail › Output; the dock's Output slot in Labs |
| `file` | File | none | Window › Left rail › File; the dock's File slot in Labs |
| `export` | Export | none | File › Export…; the Export button at the top of the right rail in the Editor, Labs and Morph |

### The hosts

`Windows` also mounts seven hosts that open on their own events or calls.

| Host | What it opens | Title | Opened by |
|---|---|---|---|
| `GeneratorWindowHost` | the generator window, 880 by 656 | the preset's name | `kol:open-generator-window`: Tools › Generate…, Repeat…, Paratype letter…; a double click on a generate or repeat layer |
| `MotionWindowHost` | the motion window | the motion's label | `kol:open-motion-window`: the Effects menu's Generate › Motion |
| `WindowBakingHost` | a progress dialog with a count ("3 / 12") | Baking loop… | `bakeLoop(scale)`: Labs' File › Export loop (webm) |
| `SaveAsHost` | the name box | Save as | File › Save as…, Shift+Cmd+S, Cmd+S on a file never saved, the file name's menu |
| `WindowMediaPickerHost` | the media picker over the screen's media client | Media | `pickMedia()`: Labs' Media row and any part that asks for a picture |
| `EyedropHost` | no window: samples a colour from the canvas into the paint target | none | `kol:eyedrop`: Edit › Eyedropper, key I |
| `InsertImageHost` | no window: a hidden file picker (any image); the pick becomes a photo layer, scaled down to at most 720 | none | `kol:insert-image`: the dock's Insert image, Tools › Insert image |

### The doors

Mounted once for the app by `SettingsHost` (`src/editor/app/SettingsHost.jsx`), so any screen can open them with a window event. A chrome (the Editor, Labs, Morph) is asked first with the engine's own cancelable event; a screen that answers calls `preventDefault`, and only an unanswered ask opens the host's window.

| Door | Event | Title | Opened by |
|---|---|---|---|
| Settings | `kolbox:settings` | Settings | Cmd+, on every screen; the Settings tile; the main menu; `#/settings`; Option + 7 |
| Shortcuts | `kolbox:shortcuts` | the sheet | S on a screen with no chrome |
| Media | `kolbox:media` | Media | the main menu's Media row |
| Sign in | `kolbox:sign-in` | Sign in, Create account or Request an invite | the account chip, the main menu's Sign in row, `?signin` and `?invite=` on the address; signed in, the same event asks "Sign out? Your files stay on this device." |

### Sizes

From `src/editor/kolbox.css`:

| Token | Value | For |
|---|---|---|
| `--spacing-modal` | 480 | a dialog |
| `--spacing-modal-wide` | 820 | Layer Effects (its list 280 beside the controls) |
| `--spacing-modal-generator`, `-height` | 880 by 656 | the generator window |
| `--spacing-modal-search` | 576 | nothing now: the search window takes its 586 from KOL's `CommandOverlay` |
| `--spacing-pane` | 320 | a pane |
| `--radius-modal` | 12 | every dialog's corners |

### Code map

| File | What it holds |
|---|---|
| `src/editor/shell/Windows.jsx` | the registry, `useWindowEvents`, the seven hosts, `ModalEngineProvider` (the engine's prompts and confirms drawn as kolbox dialogs) |
| `src/editor/shell/windows/` | `WindowAssets`, `WindowBatchExport`, `WindowColor`, `WindowColorModes`, `WindowFile`, `WindowFrame`, `WindowHistory`, `WindowLayerEffects`, `WindowMediaPicker`, `WindowNavigator`, `WindowOutput`, `WindowPane`, `WindowSaveAs`, `WindowSettings`, `WindowShortcuts`, `WindowStroke`, `WindowSwatches`, `WindowBaking`, `eyedrop`, `InsertImage`, `Profile` |
| `src/editor/shell/export/WindowExport.jsx` | the Export window |
| `src/editor/shell/generate/GeneratorWindow.jsx`, `MotionWindow.jsx` | the generator and motion windows |
| `src/editor/app/SettingsHost.jsx` | the four doors |
| `src/editor/app/WindowSignIn.jsx` | the Sign in window |
| `src/editor/app/Providers.jsx` | the host of Color Modes |
| `src/editor/labs/LabsWindows.jsx` | the registry on Labs and Morph, and `kolbox:labs` actions |
