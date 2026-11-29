---
title: Settings and theme
type: reference
status: active
updated: 2026-11-29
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

`src/editor/shell/windows/WindowSettings.jsx`. The title is Display settings on the Editor and Settings elsewhere. There are three tabs: **Settings**, **Shortcuts** (the keymap of the screen you came from) and **About** (the app's text, three links and the colophon). The foot has one button, Reset to defaults. Under 768 px wide the Settings tab is the phone's full screen instead (`SettingsHost.jsx`).

Signed in, the Settings tab starts with Profile and Invites ([[04-the-account|the account]]). Then the rows. The Editor shows the editor's rows (`Windows` with no view); every other screen, Labs and Morph included, shows the shorter set, plus Write.

| Section | Row | Editor | Other screens | Stored as |
|---|---|---|---|---|
| Display | Theme | Yes | Yes | `kolbox-theme-variant` |
| Display | Mode | Yes | Yes | `kol-theme` |
| Display | Style (Default, Kolbox) | Yes | Yes | `style` in `kol-editor-settings` |
| Display | Preview resolution (Full, Half) | Yes | No | `previewRes` |
| Defaults | Default aspect | Yes | Yes | `defaultAspect` |
| Defaults | Loop theme | When the generators are loaded | When the generators are loaded | `defaultTheme` |
| Defaults | Clip to frame | Yes | Yes | `clipToFrame` |
| Defaults | Modulation dots | Yes, the bind dots switch | Yes, but see the known gap | `kol-editor-show-dots` on the editor, `labsModDots` elsewhere |
| Canvas | Grab (C) | Yes | No | `grab` |
| Canvas | Interactions | Yes | No | `interactions` |
| Canvas | Zoom lock (Z) | Yes | No | `zoomLock` |
| Transport | Autoplay | Yes | Yes | `autoplay` |
| Transport | Loop length (2, 4, 8, 12, 16 s) | Yes | Yes | `defaultLoopSeconds` |
| Canvas | Show grid | Yes, the document's grid | No | The compose state, not a setting |
| Write | Paper, Ink, Left, Right, Top, Bottom | No | Yes | `writePage` |

Default aspect offers every aspect but Custom: 1:1, 4:5, 3:5, 9:16, 5:4, 5:3, 16:9 (`shell/aspects.js`). Write's four margins take 0 to 400 and show 80 as the placeholder; Paper and Ink can be cleared to fall back to the app's ground and text. An existing document keeps its own page.

**Reset to defaults** writes `defaultAspect` 4:5, `defaultTheme` kol, `autoplay` false, `clipToFrame` true and `defaultLoopSeconds` 4 back (`DEFAULTS` in `WindowSettings.jsx`); on the shorter set it also resets `labsModDots` and `writePage`. It does not touch the theme, the mode or the other switches.

## The settings store

`src/editor/lib/appSettings.js`. One object under `kol-editor-settings`, read once at load and written on every change. A reactive hook (`useAppSettings`) and plain reads (`getAppSettings`, `setAppSetting`) share it.

| Field | Default | Meaning |
|---|---|---|
| `version` | 1 | A stored object with a different version is dropped whole (`load`), never migrated |
| `defaultAspect` | `4:5` | Seeds the canvas frame at boot |
| `defaultTheme` | `kol` | The loop palette new loop layers start with. Not the interface theme |
| `autoplay` | false | The transport plays on load |
| `clipToFrame` | true | New layers and exports crop to the aspect frame |
| `labsModDots` | false | The bind dots switch the shorter row set writes |
| `rollScopes` | `{}` | Randomize all: scope id to on or off; absent means the default (look on, motion off) |
| `rollEffects` | true | Randomize all also rolls the effect chain. Both are set in the roll scopes dialog in Labs |
| `defaultLoopSeconds` | 4 | The loop length seeded at Labs boot |
| `previewRes` | `full` | `full` or `half`: the live canvas's backing ratio (`lib/previewScale.js`). Exports stay full |
| `grab` | false | Grab is C's state, as a switch |
| `interactions` | true | Off: the pointer reaches no generator |
| `zoomLock` | false | Freezes the stage zoom |
| `style` | `default` | `default` or `kolbox`; the host reads it |
| `writePage` | null | What a new document's page starts with: `{ paper, ink, margins: { l, r, t, b } }` |

A host can attach a store (`setSettingsStore`, `{ load, save }`); its copy wins when it arrives and every later write goes through to it. `src/App.jsx` does not attach one, so the browser's copy is the only copy.

## The theme

Two independent keys, both written by the Settings window and both read before first paint so the page does not flash.

| Key | Values | Set by | Read by |
|---|---|---|---|
| `kolbox-theme-variant` | `kolcore`, `kolbox`, `minimal`, `folio` | Theme row; sets `data-theme-variant` on `<html>` | `src/main.jsx` line 12 stamps it before the stylesheet loads; `kolbox` when none |
| `kol-theme` | `dark`, `light`, `system` | Mode row; sets `data-theme` on `<html>`, and `system` removes the attribute so the theme package follows the operating system | The boot script `index.html` injects from `@kolkrabbi/kol-framework` (`vite.config.js`, `kol-theme-boot`) |

`<html>` starts as `data-theme="dark"` (`index.html` line 2). Write's own palette, accent and reading size are Write's viewer state under `folio-demo-4`, not these keys ([[06-storage-map|the storage map]]).

### Known gap

On the shorter row set, Modulation dots writes `labsModDots`, and nothing in `src/` reads that field; the bind dots are driven by `kol-editor-show-dots`, which only the Editor's row sets. On every screen but the Editor, Labs included, the switch changes a value no screen uses (in Labs the M key toggles `kol-editor-show-dots`).

## Code map

| File | What it holds |
|---|---|
| `src/editor/lib/appSettings.js` | The store, defaults, the host store seam |
| `src/editor/shell/windows/WindowSettings.jsx` | The window, every row, the theme setters, Reset |
| `src/editor/app/SettingsHost.jsx` | Opens it: ⌘, `#/settings`, the phone screen |
| `src/editor/lib/previewScale.js` | `previewRes` |
| `src/editor/variant.js` | `STYLE_OPTIONS` |
| `src/main.jsx`, `index.html`, `vite.config.js` | The theme variant stamp and the boot script |
