# Session: Plan 96, every fxr Figma screen reads 0

**Date:** 2026-12-06
**Agent:** Claude (Grim)
**Summary:** All nine fxr screens in fxr--kol (`uaSKxmR49yOgWg9c3fTwpi`) read 0 on `_local/tmp/050-plan-96/check.mjs`; only Inter width boxes remain on Type and Deck.

## Changes Made

### Files Modified
- `_local/tmp/050-plan-96/check.mjs` — fxr's `Icon (fxr copy)` maps to IconLoader.
- `_local/tmp/050-plan-96/compact2readback.mjs` — a slot hidden by its show boolean reads false.
- `_local/tmp/050-plan-96/readback-multi.js`, `readback-figma.js` — effective opacity rounded; size guard (returns cap at 48KB, run 2 to 3 screens per call).
- `lobby/outbox/FigmaLibraryAfterFinalPass.md` — closed; it was the one ticket, no more.

### Figma (fxr--kol)
- MenuRow glyphs bound per instance to `menu/icon-ink` (home-menu, all-folders); pressed glyphs to `button/icon-pressed-fg` (Type, Deck); Deck New slide to `kol-color/surface/on-primary`.
- Type: disabled Input and Dim Join group bound to `button/disabled-opacity`; Metrics Dropdown outline; document tabs in the Inter typography mode; RailHeader subtitle row override (no left pad, centred) so the saved check sits at 65,41 as the code.
- Editors: EditorShell `showCanvasFooter=false`; Layers rows' TreeRow swapped to the freshly published one, lead gap 2 (glyph at 77 as code).

## Current State

### Working
- home, home-menu, home-search, all-folders, trash, editor-frame, editor-export: 0 on every line.
- Type and Deck: 0 except boxes from Inter setting wider than the code's (title "Untitled 1" 72 vs 69.4, zoom dropdown 47 vs 49.1); he accepted those.

### Known Issues
- The library's RailHeader subtitle row still carries pad 4 and top alignment; fxr overrides it on Type only. No ticket: he allowed one and it is spent.
- Parked: the ruler differs between Writer and Editor.

## Next Steps
1. None owed on plan 96.

## Amended — 2026-12-06

- Plan 98 built (`.kol/llm-plan/98-the-figma-file-has-docs.md`): `docs/operations/08-the-figma-file/` (INDEX, the screens, the parts, the check, the overrides) and its row in `docs/operations/INDEX.md`.
- The check moved into the repo: `scripts/figma/` holds `check.mjs`, `bill.mjs`, `compact2readback.mjs`, `grab-multi.py`, `readback.figma.js`, `report.mjs`, `screens.json` and `data/`. All nine screens read 0 from there; `report.mjs` writes the doc tables and is stable on a second run.
- `bill.mjs` and the Figma readback were not re-run from the new location, only the saved data. `pnpm docs:check` is green (148 docs). No gate added to `docs:check`.
