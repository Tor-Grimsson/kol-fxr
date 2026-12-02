# Session: The lobby cleared (plan 76)

**Date:** 2026-11-29
**Agent:** Grim (Claude Opus 5.5), lead, with two kol-build-agent builders (W4, W5)
**Summary:** The three inbox tickets were built and closed, and all 19 outbox remainders answered. The lobby is at 0 queued and 0 owed.

## Changes Made

### Files Modified
- `package.json`: kol-component 0.386.0, kol-shell 0.133.0, kol-theme 0.232.0, pinned exact.
- `src/editor/ui/TileButton.jsx`, `SplitButton.jsx`, `src/editor/nav/RailSwitcher.jsx`: the DS's `Tooltip variant="kolbox" asChild`; `Tip.jsx` retired to `_local/retired/078-plan76-retired/`.
- `src/writer/Writer.jsx`, `Rich.jsx`, `parts.jsx`: pickers on `Dropdown variant="kolbox"`, `DropdownUnder` retired beside Tip, the New folder… work-round gone. `EditorChrome.jsx`, `src/pages/DevWriteTop.jsx`: `text` on the fields.
- `src/editor/kolbox.css`: the accent block sets only Figma's blue (his ruling); the secondary joins the `revert-layer` hand-back, because `kol-brand-color.css` was rebinding it to red-200.
- `src/generate/lineSwell/engine/` (new: core, swell, line, osc, roll, export), `tiles.js`, `library.js`, `index.js` (`rowDrawing`), `labs.js`, `row.js`, `spec/`; `src/editor/labs/LineSwellHandles.jsx`, `src/editor/shell/lineSwell/LineSwellSettings.jsx`, `src/editor/shell/export/lineSwellMarks.js`, `WindowExport.jsx`, `src/editor/lib/appSettings.js`; three Line Swell checks. The first engine is now a check fixture, and its spec builder is in `_local/retired/079-line-swell-first-port/`.
- `src/loops/shape/cubePattern.js` (new) and its check, `cubeLattice.js` split into `latticeClocks` and `drawCubeLattice`, `presets.js`.
- Docs: `01-frame/04-wave-mark-menus.md`, `05-generative/` (01, 02, 04 to 08, INDEX), `10-export/01-the-export-window.md`, `02-home-and-library/04-library.md`, `00-overview/01-repo-map.md`.
- Lobby: `AtlasCubePatternGenerator`, `LogoShapes`, `LogoShapesReorganized` to `done/` with resolutions; 19 outbox stubs end on `Remainder here: none`; `INDEX.md` queue, outbox column and history updated.
- `.kol/llm-plan/76-the-lobby-holds-work-already-done.md`: BUILT, results at the foot.

### Features Added/Removed
- Line Swell from the reorganized canvas: 16 new forms (Gen, Image, Gradient) as Labs loops and effect rows; variant tiles; saved slots; drags written back to the controls; a Mark export at 9 ratios.
- The Cube pattern loop (Simple › Grids): Pattern 06 at its own clocks, with a Loop toggle that tiles and closes.

## Current State

### Working
- `pnpm build`, `pnpm checks` (37 files), `pnpm docs:check` (130 docs) green. Walked on `vite preview`: 7 screens with 0 console errors, the tooltip recorded and watched, the pickers, the folder prompt, and the accent in both themes.
- Cube pattern: 0 px from Pattern 06 at 10 times. Line Swell: his strings on all shared and new boards; 33 drawings from the first engine are unchanged.

### Known Issues
- The cube pattern tiles side to side only with Loop on (it rounds sweep, node pitch and breath).
- Line Swell handles are in Labs only. A photo-source mark export runs through the same lookup as the outline one but was not walked. There are no 12-moment sheets for band and capsules, and his `ice-` images are not in the library.
- Home's search keeps `pl-2! gap-2.5!` while it keeps its glyph.
- fxr imports nothing from kol-shell, but the package is still a dependency.

## Next Steps
1. His review of the new Line Swell forms, the Cube pattern and the decisions listed in plan 76's results.
2. Plan 75 W3's other parked work: the 119 app findings, and the Write and Home audit.
