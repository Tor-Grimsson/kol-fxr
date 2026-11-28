# Session: Plans 59 and 60, the parked list against Figma, the old chrome retired

**Date:** 2026-11-28
**Agent:** Claude (Grim), Fable 5.2, with build agents
**Summary:** Everything he parked during plan 58 was planned (59) and built by agents; what that run left open became plan 60 and was built to its last line.

## Changes Made

### Files Modified
- `src/editor/compose/` — `ShapeHandles.jsx`, `shape-math.js` (arc ratio, ring hole), `stroke.js` (one stroke string for stage and export: position, end points, joins, width outline, paint), `gradient.js`, `GradientHandles.jsx`, `paintSlot.js`, `autoLayout.js`, `layerModel.js` (model 3), `blend.js`, `vector/pathMath.js` (corner radius, fillet beside a curve), `vector/widthOutline.js` (joins), `CanvasArea.jsx`, `state.jsx`, `LayerRenderer.jsx`, `build.js` (`mediaBox`)
- `src/editor/shell/` (was `kolbox/editor/`) — `Properties.jsx`, `properties/{Shape,AutoLayout,Vector,Sections,Canvas}.jsx`, `layers/{LayersList,LayerMenu}.jsx`
- `src/editor/ui/` (was `kolbox/ui/`) — `PopoverPaint.jsx` (fxr's picker, `PopoverSolid`), `PopoverStroke.jsx`, `RightRail.jsx`, `colorText.js`
- `src/editor/kolbox.css` — phone rule (44 pt controls on every screen but the Editor), `--text-body` removed
- `src/editor/randomiser/`, `pages/Randomiser.jsx`, `pages/Library.jsx` — the phone view
- `src/editor/EditorProviders.jsx` (split out), `src/index.jsx`, `src/core.jsx` (cut to what fxr mounts)
- Checks added: `shapeMath`, `gradient`, `autoLayout`, `stroke`, `blend`, `layerModel`, `colorText` (`*.check.mjs`); `params/rolls`, `params/schemas`, `generate/lineSwell.motion` made to pass
- Plans `59-the-parked-list-against-figma.md`, `60-what-plan-59-left.md` (results inside)

### Features Added/Removed
- Added: live shape drawing with Shift lock; star, polygon and Arc handles; Stroke rows, settings window, joins, corner radius; gradient, image, pattern, generator and video paints on fills AND strokes; one picker everywhere; auto layout (frames and groups); nudge for all selected; right-click rows incl. Copy as SVG and Add motion; path glyphs in Layers rows; Design / Prototype tabs; phone norms on the Randomiser and 44 pt controls
- Changed: layer model 3 (image, video, pattern, generator are a rectangle with that paint; old files convert on load)
- Retired: `src/editor/kolbox/` flattened; 78 unreachable files in `_tmp/2026-11-28-old-chrome/` (old screens, `mobile/`, old labs chrome, strays)

## Current State

### Working
- `pnpm build` green; all 25 checks exit 0; the built app walked on `vite preview`, 0 console errors; every acceptance line of plans 59 and 60 measured in a browser

### Known Issues
- Only one test browser exists here (the second Playwright one, webkit, is not installed), so agents test one at a time
- Plan 59 2.4 (Dynamic and Brush strokes) parked, greyed
- The rolls rule now applies to the Atlas loops and Line Swell (what Randomize all moves there changed); Labs' shipped Math file is Epicycle, not the Oscilloscope

## Next Steps
1. His picks: plan 57 W3 to W5 (Monitor's look, Create by kind, Folio)
2. The talk on fxr as a standalone Mac app with Tauri (after this or after Folio)
3. Inbox tickets: GeneratorWindowsFromDS, AtlasCubePatternGenerator
