# Session: Controls come from KOL, plan 90

**Date:** 2026-12-03
**Agent:** Claude (Grim)
**Summary:** Plan 90 built: every control in fxr is KOL's (`pnpm controls` gap 0), Cmd+K at Figma's size, files draw a kind icon and colour tile, the switcher is Home, File and Settings.

## Changes Made

- Four rounds of tickets to kol-ds-ui (17, 11, 5, 1), each adopted on its return; packages now kol-component 0.404.0, kol-theme 0.248.0. Receipts in `lobby/outbox/`, all remainder none.
- Hand-made controls swapped for KOL's parts across the app; fxr's `SplitButton`, `TileButton`, `AccountMenu` copy and the dock's own slot retired to `_local/retired/005` to `008`.
- `src/editor/lib/pressAway.js`: a press away from a field lets go of it, once at the document (3.7).
- `src/editor/files/kindIcon.js`: the one list of file kind icons and colours; Home, the tabs and the Library read it; tiles are KOL's `IconFrame size="3xs"` (3.8, 3.9).
- The switcher draws Home, File, Settings; File is lit wherever a file is held; other screens open from the logo menu's Chromes row (3.10).
- Landing: one screen, no scroll; on the dev server `/` opens the app and the landing is at `/home`.
- Docs: "app strip" replaced by "switcher" everywhere; switcher, kind icons and tiles documented.
- Old lobby receipts moved to `_local/trash/001-old-lobby-receipts/` on his word.

## Current State

### Working
- `pnpm checks`, `pnpm docs:check` (139 docs), build green; `pnpm controls` swap 0, gap 0, allowed 37, frozen 27.

### Known Issues
- `src/generate/field.check.mjs` has a speed assertion that fails when the machine is busy.
- Not checked: the tab strip inside the Mac app (browser with the flag faked only); the media picker's phone row; patch, document, type, tuned form and deck tiles in a file list (seen in the Create menu only).
- Docs disagree on 11 or 12 screens in a few pages.
- 34 allow list entries in `scripts/controls.allow.json` match no hit any more.

## Next Steps
1. His look at the changed looks listed in plan 90's Results (tabs, layer effects labels, Decks' picked slide, colour window chips).
2. Prune the stale allow list entries.

## Amended — 2026-12-03

- Docs check after the build found four stale facts, none fixed yet (waiting on his yes): the search window reads 576 wide in `docs/documentation/01-frame/06-windows.md` and `07-themes-and-roles.md` (it is 586); the screen count reads 11 in `00-overview/INDEX.md`, `00-overview/01-repo-map.md` and `15-tuner/01-the-screen.md` (the code has 12); the landing fitting one screen is written nowhere; `17-phone/01-screens-and-tabs.md` cites `KolboxView.jsx:78`, which has moved.
