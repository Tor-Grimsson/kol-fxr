# Session: The docs reader, the landing and demo, Type as a font editor (plans 85, 86, 87)

**Date:** 2026-12-03
**Agent:** Claude Opus 5.5 (Grim), with two kol-build-agents
**Summary:** Plan 85 docs reader taken into fxr and grouped by feature; plan 86 landing, sandboxed demo, Home at the plain address, no tabs on the website; plan 87 all 26 lowercase letters, Dylgjur defaults, per-letter layers, Transform and the Font window.

## Changes Made

### Files Modified
- `src/docs/` — plan 85: fxr's own docs reader (content, rails, page, blocks, css), sections by feature with Home holding files and accounts
- `src/landing/`, `src/main.jsx`, `src/App.jsx` — plan 86: landing page, `boot.js` decides it, demo sandbox and bar
- `src/editor/tabs/` and the frame — tab bar only under Tauri
- `src/typelab/engine/letters.js`, `params.js` — the 13 missing lowercase letters; Dylgjur defaults (781, 684, 488, -195, sb 31, weight 62, contrast 0.74, width 0.81)
- `src/typelab/layout.js`, `engine/index.js` — per-letter own values (`project.own`), side-bearings `sbL`/`sbR`
- `src/typelab/letterState.js` (new) — layers and Transform/Align maths
- `src/typelab/RailSections.jsx` — rail cut to the picked letter: Layers, letter numbers, Transform, History, Font settings
- `src/typelab/FontWindow.jsx` (new) — Metrics, Shape (locks, Randomise, Reset), Spacing and nibs, Project
- `src/typelab/TypeScreen.jsx`, `canvas/Canvas.jsx`, `views/Editor.jsx` — ghosts, box letters open with the pen, live/drawn marks on tiles, Construction in the zoom menu
- `docs/documentation/14-type/` and the frame and Home docs — updated
- `_local/retired/001-docs-on-workshop/`, `_local/retired/002-type-rail-before-plan87/`

### Features Added/Removed
- Signed out: landing at `/`, Try the demo (14 examples, nothing kept), Sign in
- Signed in: `/` opens Home on Recents, no `#`
- Type: layers per letter with ghost compare, Transform, per-letter values, Font window

## Current State

### Working
- Build, checks and docs check green; Playwright acceptance passed for 86 (1440 and 390) and 87 (1440)

### Known Issues
- Undo does not cover a layer switch, side-bearings or a letter's own values
- Plan 87 2.2 (the reshaped hello) and 3.1 (per-letter values) are live proposals
- Plan 86: the landing look is a proposal; signed-out visitors no longer reach their browser's files

## Next Steps
1. His word on the landing's look and on signed-out access to browser files
2. His word on the reshaped hello (`_local/tmp/045-working-pictures/041-plan87-hello-vs-dylgjur.png`) and on per-letter values
3. Plan 87 1.3 (capitals and figures), parked
