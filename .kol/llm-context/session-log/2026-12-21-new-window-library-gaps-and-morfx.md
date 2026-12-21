# Session: The New window, KOL library gaps, and Morfx

**Date:** 2026-12-21
**Agent:** Claude (Grim), Opus 5.5 / Fable 5.2
**Summary:** Plan 116 (New window with presets, LYR without a name prompt) and plan 117 (what the KOL Figma library has for fxr) closed; plan 118 W1 built: Morfx, type under a field, a new screen.

## Changes Made

### Files Modified
- `src/editor/pages/Home.jsx`, `src/editor/home/newSizes.js` — KOL `WindowNew` with Design, LYR and Labs presets, saved presets, ⌘N; New LYR makes a file with no prompt (plan 116).
- `src/morfx/` (engine, settings, screen, `engine.check.mjs`), `src/editor/pages/Morfx.jsx`, `App.jsx`, `nav/spaces.js`, `landing/boot.js` — the Morfx screen at `#/morfx` (plan 118).
- `docs/documentation/00-overview/02-names-and-icons.md` — FX and Morfx blocks; other docs for the New window and storage keys.
- Checks fixed (6) and KOL raw controls swapped; 58 checks green.
- `package.json` — kol-folio 0.18.1, kol-component 0.462.1, kol-theme 0.302.0.

### Features Added/Removed
- New window (KOL 0.462.x, built in kol-ds-ui on fxr's ticket).
- Plan 117: 18 screens read, 98 parts: 42 have, 22 missing a variant, 34 don't have; ticket `FigmaLibraryForFxrScreens` in kol-ds-ui's inbox, receipt in `lobby/outbox/`.
- Morfx (identity MFX, his name): a point moves over one loop, letters near it change weight, width, stretch, slant, pull; falloff curve; uploaded TTF/OTF; PNG capture and WebM loop.

## Current State

### Working
- Morfx: 0 console errors light and dark, 60 fps on screen (clock in the Stage only), widths read on a 50-unit axis grid, WebM matches drawn frames within 1 grey level.

### Known Issues
- Two dev servers in one repo share `node_modules/.vite` and break each other's react-dom; run a second one with its own `cacheDir`.
- ffmpeg `tblend` + `signalstats` misreads WebM frame changes; measure with plain pixel arithmetic.
- Button has no published master in the KOL Figma library.

## Next Steps
1. His play with Morfx, then plan 118 W2 (file kind, Labs' Kinetic moves in, second effect) on his word.
2. Plan 118 PARKED: blob outlines (paper.js spike), font export, MFX mark ticket.
3. Plan 117 3.2 (screens built in Figma) when the library ticket returns.
