# Session: Plan 77, everything left in one place, and plan 78, fxr in Figma

**Date:** 2026-12-02 (work of 2026-11-29)
**Agent:** Grim (Claude Opus 5.5), lead, with kol-build-agent and kol-figma-agent builders
**Summary:** Stale plan items were swept and the live ones folded into plan 77, which was built whole: the 119 app findings, Write and Home, tooltips, document tabs, the phone landing and the Mac icon. Then fxr got its own Figma file, `fxr--kol`, with 34 screens on fxr's own masters.

## Changes Made

### Files Modified
- `.kol/llm-plan/77-what-is-left-in-one-place.md`, `77-w1-findings.md`, `77-w2-audit.md`: BUILT. Older plans' open items are marked STALE or FOLDED in place (37, 44, 45, 53, 56, 59, 65, 67, 75); plans 47 and 64 headers corrected.
- `.kol/llm-plan/78-fxr-has-no-figma-file.md`: BUILT.
- W1 (`77-w1-findings.md`, 122 rows: 87 fixed, 33 not a defect, 2 by plan 75): `src/editor/files/openFile.js` (one open path), `placesSync.js` (folders, Trash, stars and settings on the account), Write's MW1 and MW3 to MW8, the dock's effect-setting tracks, `src/middots.check.mjs` (0 middots in `src/`), dead code to `_local/retired/080-w1-dead-code/`, kol-dashboards removed.
- W2: `src/writer/Rich.jsx` (Fonts window on one edge), Home's folder colour (`places.js` `setFolderColor`, `SectionText`, `FileCard`, `Table`, `folder-solid`).
- W3 to W5: plan 64 marked against its lines; `LineSwellHandles.jsx` over Editor rows; kol-shell removed.
- W7: `AppCarousel.jsx` phone stills (`public/previews/apps/phone/`), `pnpm stills` (`scripts/stills.mjs`).
- W8: `scripts/mac-icon.mjs`, `pnpm mac:icon`, `src-tauri/icons/` on Apple's grid.
- W9: `src/tooltips.check.mjs`; tips only on icon-only controls.
- W10: `src/editor/tabs/` (`tabs.js`, `TabsDocument.jsx`), `KolboxView.jsx`, `src-tauri/tauri.conf.json` (overlay title bar).
- KOL pins: kol-component 0.392.0, kol-theme 0.238.0, kol-icons 0.75.0.
- Docs: the gates table rebuilt from the files (49 checks); `01-frame/08-tabs.md` new; Write, Home, phone, export, Mac app docs updated.
- Lobby: `KolboxPromptFieldText`, `FolderSolidIcon`, `TooltipUnderOpenLayer`, `FigmaFileSetupFxrKol` filed to kol-ds-ui and returned the same day; `LibraryKolboxBehindCode` filed and open.
- Figma `fxr--kol` (uaSKxmR49yOgWg9c3fTwpi): 01 Frame and 02 Panels masters, local `fxr`, `ctl`, `rack` collections and `fxr/` text styles, 34 screens on 7 pages.

### Features Added/Removed
- Document tabs (Home tab, a tab per open file, ⇧⌘T, ⇧⌘Y search tabs), unsaved state and views kept per tab.
- Coloured folders draw the solid folder; phone landing pictures the phone; Mac icon at the right size.
- Removed: Settings' Theme row, Sentence case in the Text menu, tooltips over named controls.

## Current State

### Working
- `pnpm build`, `pnpm checks` (49), `pnpm docs:check` (131) green; the built bundle at 1600 and 390 over 12 screens, 0 console errors.
- `fxr--kol`: 0 loose frames, the walked audit 0 errors bar four items for his ruling, boxes within ±4 of the DOM or named to the library ticket.

### Known Issues
- For his ruling: `list-no-gap` where the code's rows touch, `sheet-wrapper` on AppFloatNav, TreeRow's lit fill against LAW 16.
- `LibraryKolboxBehindCode` open at kol-ds-ui: the library's Figma masters behind the kolbox code (the code itself is fine).
- His eye: the installed Mac app's icon and the traffic lights against the Home tab; the Figma file's thumbnail is his click.
- On the web, ⌘W, ⇧⌘T and ⌃Tab belong to the browser; tabs cannot be dragged to reorder.
- Plan 77 W6 (zip to another drive) parked for his drive; plan 78 W3 Code Connect parked.

## Next Steps
1. His rulings on the four audit items, then the exemptions or the fixes.
2. When `LibraryKolboxBehindCode` returns: one pass over `fxr--kol` closing the misses named on each screen.
