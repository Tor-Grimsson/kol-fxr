---
title: Settings and theme
type: reference
status: active
updated: 2026-12-15
verified: 2026-11-29
description: The Settings window's tabs and rows, the app settings store (kol-editor-settings, every field and default), and the theme keys (kol-theme for light and dark, kolbox-theme-variant for the four themes).
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - settings
  - app-settings
  - 04-app-settings
  - documentation/11-persistence/04-app-settings
related:
  - "[[INDEX|files and accounts]]"
  - "[[04-the-account|the account]]"
  - "[[06-storage-map|the storage map]]"
  - "[[../01-frame/04-wave-mark-menus|the wave mark menus]]"
  - "[[../01-frame/05-search-and-shortcuts|search and shortcuts]]"
  - "[[../13-write/INDEX|Write]]"
covers:
  - the Settings window
  - appSettings
  - theme variant and mode
sources:
  - src/editor/lib/appSettings.js
  - src/editor/shell/windows/WindowSettings.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/lib/previewScale.js
  - src/editor/variant.js
  - src/main.jsx
  - index.html
  - vite.config.js
---

# Settings and theme

Settings is one window, reached with ⌘, from every screen, from the wave mark's menu, or at `#/settings`. It holds your defaults and how the app looks. Everything in it is kept in this browser and none of it goes to an account ([[04-the-account|the account]]).

## The window

![[settings-window-defaults.png]]
*The Settings window opened on Home with ⌘, : the shorter row set, Display, Defaults, Transport and Write.*

The window is KOL's, kol-shell's settings window (`HubSettingsRail frame="window"`); fxr hands it its rows. The title is Display settings on the Editor and Settings elsewhere. Signed in there are four tabs, **Account** first (Profile and Invites, [[04-the-account|the account]]); signed out three: **Settings**, **Shortcuts** (the keymap of the screen you came from) and **About** (the app's text, three links and the colophon). The foot has one key, Reset to defaults. Under 768 px wide the Settings tab is the phone's full screen instead.

The window opens on Settings, or on the tab it is asked for (`openSettings('account')`, on every screen). The Settings tab holds the rows. The Editor shows the editor's rows; every other screen, Labs and Morph included, shows the shorter set, plus Write.

| Section | Row | Editor | Other screens |
|---|---|---|---|
| Display | Mode (the window's own) | Yes | Yes |
| Display | Style (Default, Kolbox; the window's own, the skin) | Yes | Yes |
| Display | Preview resolution (Full, Half) | Yes | No |
| Defaults | Default aspect | Yes | Yes |
| Defaults | Loop theme | When the generators are loaded | When the generators are loaded |
| Defaults | Clip to frame | Yes | Yes |
| Defaults | Modulation dots | Yes, the bind dots switch | Yes, the same switch |
| Canvas | Grab (C) | Yes | No |
| Canvas | Interactions | Yes | No |
| Canvas | Zoom lock (Z) | Yes | No |
| Canvas | Show grid | Yes, the document's grid | No |
| Transport | Autoplay | Yes | Yes |
| Transport | Loop length (2, 4, 8, 12, 16 s) | Yes | Yes |
| Write | Paper, Ink, Left, Right, Top, Bottom | No | Yes |

Default aspect offers every aspect but Custom: 1:1, 4:5, 3:5, 9:16, 5:4, 5:3, 16:9. Write's four margins take 0 to 400 and show 80 as the placeholder; Paper and Ink can be cleared to fall back to the app's ground and text. An existing document keeps its own page.

**Reset to defaults** writes the default aspect 4:5, loop theme kol, autoplay off, clip to frame on and loop length 4 back; on the shorter set it also resets the modulation dots and the Write page. The window then puts Mode back to System and Style back to Kolbox. It does not touch the other switches.

## The settings store

The settings are one object kept in the browser, read once at load and written on every change.

| Field | Default | Meaning |
|---|---|---|
| `version` | 1 | A stored object with a different version is dropped whole, never migrated |
| `defaultAspect` | `4:5` | Seeds the canvas frame at boot |
| `defaultTheme` | `kol` | The loop palette new loop layers start with. Not the interface theme |
| `autoplay` | false | The transport plays on load |
| `clipToFrame` | true | New layers and exports crop to the aspect frame |
| `labsModDots` | false | Read by nothing; the Modulation dots row works on every screen |
| `rollScopes` | `{}` | Randomize all: scope id to on or off; absent means the default (look on, motion off) |
| `rollEffects` | true | Randomize all also rolls the effect chain. Both are set in the roll scopes dialog in Labs |
| `defaultLoopSeconds` | 4 | The loop length seeded at Labs boot |
| `previewRes` | `full` | `full` or `half`: the live canvas's backing ratio. Exports stay full |
| `grab` | false | Grab is C's state, as a switch |
| `interactions` | true | Off: the pointer reaches no generator |
| `zoomLock` | false | Freezes the stage zoom |
| `style` | `default` | `default` or `kolbox`; read by nothing, the phone's Style row still writes it |
| `writePage` | null | What a new document's page starts with: `{ paper, ink, margins: { l, r, t, b } }` |

While signed in, the account keeps a copy (plan 77 1.5): at sign-in the account's copy lands and wins, an account with none takes this browser's, and every change goes up. Signed out, the browser's copy is the only copy.

## The theme

Two keys, written by the Settings window and read before first paint so the page does not flash.

| Key | Values | Set by |
|---|---|---|
| `kol-theme` | `dark`, `light`, `system` | The Mode row; `system` follows the operating system |
| `kol-style` | `default`, `kolbox` | The Style row, the skin (`data-theme-variant` on `<html>`); unset is Kolbox |

The page starts dark. Write's own palette, accent and reading size are Write's viewer state, not these keys ([[06-storage-map|the storage map]]).

## Build notes

### The window, in code

`src/editor/shell/windows/WindowSettings.jsx`; the phone screen and the opening (⌘, and `#/settings`) are `SettingsHost.jsx`. The Editor's rows are `Windows` with no view. Default aspect comes from `shell/aspects.js`. `DEFAULTS` in `WindowSettings.jsx` is what Reset writes, plus `labsModDots` and `writePage` on the shorter set.

Stored as:

| Row | Stored as |
|---|---|
| Mode | `kol-theme` |
| Style | `kol-style` |
| Preview resolution | `previewRes` |
| Default aspect | `defaultAspect` |
| Loop theme | `defaultTheme` |
| Clip to frame | `clipToFrame` |
| Modulation dots | `kol-editor-show-dots`, the M key's |
| Grab | `grab` |
| Interactions | `interactions` |
| Zoom lock | `zoomLock` |
| Autoplay | `autoplay` |
| Loop length | `defaultLoopSeconds` |
| Show grid | The compose state, not a setting |
| Write | `writePage` |

### The store, in code

`src/editor/lib/appSettings.js`, one object under `kol-editor-settings`. A reactive hook (`useAppSettings`) and plain reads (`getAppSettings`, `setAppSetting`) share it. A different `version` is dropped in `load`. `labsModDots` is read by nothing; the Modulation dots row writes `kol-editor-show-dots`. `previewRes` is `lib/previewScale.js`. `style` is read by nothing.

A host can attach a store (`setSettingsStore`, `{ load, save }`); its copy wins when it arrives and every later write goes through to it. `src/App.jsx` attaches the account's `prefs.settings` while signed in.

### The theme, in code

`src/main.jsx` stamps the saved Style (`kol-style`, or Kolbox) as `data-theme-variant` on `<html>` before the sheet loads, and `src/App.jsx`'s `useStyle('kolbox')` (kol-shell) keeps it after. Mode sets `data-theme` on `<html>`, and `system` removes the attribute so the theme package follows the operating system. Read by the boot script `index.html` injects from `@kolkrabbi/kol-framework` (`vite.config.js`, `kol-theme-boot`), and the line after it that drops `data-theme` for a saved `system`. `<html>` starts as `data-theme="dark"` (`index.html` line 2). Write's viewer state is under `folio-demo-4`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/lib/appSettings.js` | The store, defaults, the host store seam |
| `src/editor/shell/windows/WindowSettings.jsx` | fxr's rows as data for kol-shell's window, what Reset writes, the phone's rows |
| `src/editor/app/SettingsHost.jsx` | Opens it: ⌘, `#/settings`, the phone screen |
| `src/editor/lib/previewScale.js` | `previewRes` |
| `src/editor/variant.js` | `STYLE_OPTIONS` |
| `src/main.jsx`, `index.html`, `vite.config.js` | The theme variant stamp and the boot script |
