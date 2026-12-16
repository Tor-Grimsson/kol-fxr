# Session: Plan 101 and the landing on KOL

**Date:** 2026-12-16
**Agent:** Grim (Claude Opus 5.5)
**Summary:** Plan 101 built (sign-in on one connection, Account tab, account menu, stars), the landing handed to KOL and adopted, BrowseAlignment-fxr and four returned tickets taken in.

## Changes Made

### Files Modified
- `src/editor/library/connection.js` (new), `libraryApi.js`, `LibraryProvider.jsx`, `src/App.jsx` — fxr's AccountConnection for kol-shell's `useSession`; sign-out waits for the server; any 401 is a lapse that opens the sign-in window.
- `src/editor/app/SettingsHost.jsx`, `WindowSignIn.jsx`, `shell/Windows.jsx`, `shell/windows/WindowSettings.jsx` — Account tab opens by name; phone Mode row on `useTheme`.
- `src/editor/pages/Home.jsx`, `Library.jsx` — account menu (name, Account settings…, Sign out), no plan tag; KOL's BrowserTopBar, BrowseControls and theme toggle; stars only when starred or hovered.
- `src/landing/Landing.jsx`, `words.js`, `scripts/stills.mjs`, `public/previews/landing/` — KOL's AppLanding with the FXR mark, one action, 16:10 hero picture and five screens (Home only as the hero).
- `src/editor/kolbox.css` — `@source` for the new KOL parts.
- `package.json` — kol-shell 0.171.0, kol-component 0.451.0, kol-theme 0.290.0, kol-framework 0.86.0, kol-folio 0.13.0.
- Docs: home, folders, account, settings, windows, app strip rows.
- Retired: `_local/retired/126-sign-in-before-connection/`, `127-browse-alignment/` (fxr's BrowserTopBar).

### Features Added/Removed
- Lobby: SignInProtocol-fxr and BrowseAlignment-fxr closed; FileStarAtRest, SettingsAccountTabInset, SignedOutLanding and CarouselRulesInTheme filed to kol-ds-ui and adopted.

## Current State

### Working
- Every KOL package at latest; build and `pnpm docs:check` pass; landing checked in light and dark at 1440.

### Known Issues
- kol-ds-ui built SignedOutLanding without the TALK he asked for; he has the pictures (`_local/screenshots/099`, `102`, `103`).

## Next Steps
1. None owed; lobby clear.

## Amended — 2026-12-16

- Ticket MinimizedUI-fxr closed: kol-theme 0.291.0, kol-component 0.452.0, kol-shell 0.172.0, kol-brand 0.2.4.
- `src/editor/pages/Editor.jsx`: the right rail floats whole in kol-shell's `RailPillRight` under its `RailTop`; the one-card-per-section trick and View › Panels' right-rail rows are gone; `EditorShell docked rulers={showRulers}`.
- `src/editor/ui/RightRail.jsx` re-exports kol-shell's `RailPillRight`; `app/chrome.js` notes updated.
- Measured at 1440×900: pill 48 at radius 12, Layers 8 under it, card level with the pill, 12 inside the rulers or 12 from the edges.
- Docs: rails, the screen, wave mark menus, app strip. Old files in `_local/retired/128-minimized-ui-sections/`. Pictures `_local/screenshots/104`, `105`.
