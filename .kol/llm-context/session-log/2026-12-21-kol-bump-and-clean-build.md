# Session: KOL bump and a clean build

**Date:** 2026-12-21
**Agent:** Claude (Opus 5.5)
**Summary:** A clean install failed `pnpm build` (54 missing exports); every KOL package moved to latest from npm and the build passes.

## Changes Made

### Files Modified
- `package.json`, `pnpm-lock.yaml` — kol-shell 0.177.0, kol-component 0.460.0, kol-theme 0.301.0, kol-framework 0.91.0, kol-hardware 0.14.0, kol-icons 0.84.0, kol-folio 0.18.0, all exact
- `lobby/outbox/FolioResumeToggleCheckbox.md`, `lobby/INDEX.md` — ticket filed to kol-ds-ui, returned, remainder done

### Features Added/Removed
- kol-component, kol-shell and kol-theme were linked in `node_modules` to kol-ds-ui's working source (against ARCHITECTURE §2), which hid the break locally; they now install from npm
- kol-resume is gone from the tree: kol-folio 0.18.0 carries the résumé builder itself

## Current State

### Working
- `pnpm build` passes against published packages only

### Known Issues
- Not looked at in a browser after the bump; the folio's résumé page moved packages
- `src/editor/kolbox.css:38` still has an `@source` for kol-component's `ToggleCheckbox.jsx`, which no longer exists

## Next Steps
1. One look in dev, the folio's résumé page first
2. Plan 112 still waits on his yes (see the 2026-12-21 handoff); lobby ticket MenuPartsAndPickers-fxr waits for his word

## Amended — 2026-12-21

- Home's grid or list switch drew ToggleGroup's grey track: kol-shell 0.177.0's `BrowseControls` lost `icons` without `variant="icons"`. Ticket BrowseControlsViewIcons filed to kol-ds-ui, closed as kol-shell 0.177.1
- kol-shell bumped to 0.177.1 (exact); `pnpm build` passes. His look at Home's switch in light and dark is still owed, then the receipt's remainder is done
