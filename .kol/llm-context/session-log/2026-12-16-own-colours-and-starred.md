# Session: The user's own colours, and the starred role

**Date:** 2026-12-16
**Agent:** Grim (Claude Opus 5.5)
**Summary:** ColourOwnSwatches-fxr closed (no brand swatches, no colour read from CSS, old files open in their hex); StarredColourRole filed and adopted (`--kol-status-starred`).

## Changes Made

### Files Modified
- `src/editor/color/legacyColors.js` (new) — the retired brand token names as hex, for old files only; `legacyToHex` runs on preset and draft load; `resolveCssVar` answers those names from it.
- `src/editor/modes/palette/pools.js` — one seed pool on a neutral six; the brand ramps and pools gone.
- `src/editor/compose/state.jsx`, `library/LibraryProvider.jsx` — default pool `seed`; loads pass through `legacyToHex`.
- `src/editor/modes/pattern/state.jsx`, `shell/properties/Pattern.jsx`, `shell/windows/WindowSwatches.jsx` — the pattern starts #1F1F1F on #F2F2F2; its swatches and random colours are the user's saved ones (`useCustomSwatches`), else a rolled OKLCH pair.
- `src/editor/home/samples.js` — the example files hold their six colours as their own data.
- `src/index.lib.css`, `src/editor/kolbox.css` — no `kol-brand-color.css`, no `kol-color-handback.css`.
- `src/editor/pages/Home.jsx` — the folder star reads `--kol-status-starred`.
- `.kol/llm-context/ARCHITECTURE.md` §3 — rewritten to his ruling: the colours are the user's own.
- Docs: overview decision row, Home's star line.
- Packages: kol-theme 0.293.0, kol-component 0.454.0, kol-framework 0.87.0, kol-brand 0.3.0.
- Retired: `_local/retired/129-brand-swatches/`.

### Features Added/Removed
- Lobby: ColourOwnSwatches-fxr closed; StarredColourRole filed to kol-ds-ui and adopted.

## Current State

### Working
- A draft saved with `var(--kol-color-red-200)` opened as #AD5038; a new file's palette is neutral; stars #FABD2F dark, #B57614 light; editor accent unchanged; build and docs check pass.

### Known Issues
- The deck keeps `var(--grey-N)` as its own tokens, defined on the slide from `GREYS` (reads nothing from KOL).

## Next Steps
1. None owed; lobby clear.
