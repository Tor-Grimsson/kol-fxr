# Session: Monitor inside fxr, the pen fix, vector editing like Figma (plans 57, 58)

**Date:** 2026-11-28
**Agent:** Claude (Grim), Fable 5.2
**Summary:** kol-monitor's rack runs as a screen in fxr with patches as files (plan 57 W1, W2), the pen's misplaced nodes are fixed, and node editing became fxr's own with Figma's vector tools (plan 58).

## Changes Made

### Files Modified
- `src/monitor/` — kol-monitor's `modules/ rack/ stage/ hooks/ data/ components/ overlays/` copied in; `monitor.css` (class packs, Monitor's own colours on `[data-monitor]`); `hooks/useLibraryStore.js` rewritten over fxr's library
- `src/editor/kolbox/pages/Monitor.jsx`, `src/App.jsx`, `KolboxView.jsx` — `#/monitor`, lazy, a rail place
- `src/editor/kolbox/pages/Home.jsx`, `library/files.js`, `pages/Library.jsx`, `files/portable.js`, `library/LibraryProvider.jsx` — Patches place, Create › New patch and New folder, Library MONITOR tab, Open file takes a Monitor export, `patch` kept by the validator
- `src/editor/shell/CanvasView.jsx` — the stage box takes the canvas's real ratio (the pen fix)
- `src/editor/compose/vector/` — `PathNodeOverlay.jsx`, `pathMath.js` (+ `pathMath.check.mjs`), `editStore.js`, `VectorStrip.jsx`, `regions.js`, `PaintLayer.jsx`, `widthOutline.js`, `WidthLayer.jsx`, `ShapeBuilder.jsx`
- `src/editor/compose/{CanvasArea.jsx,LayerRenderer.jsx,build.js,boolean-ops.js,state.jsx,path-math.js,blend.js}` — Enter, Shape builder, regions and width in render and export, closed flag into the bounds
- `src/editor/kolbox/editor/properties/Vector.jsx`, `Properties.jsx` — the rail's Vector section
- `package.json` — `gsap`, `use-context-selector`, `webm-muxer`
- plans 57, 58 (results and the parked notes)

### Features Added/Removed
- Added: Monitor screen, patches as fxr files, Monitor patch import; vector tools (Enter, strip, handle select and delete, Bend, Lasso, Cut, Erase, Paint, Shape builder, Variable width), the Vector rail section, curve-fitting selection box
- Left behind in `_tmp/2026-11-28-monitor-copy-left-out/`: Monitor's two sheets and its own library store

## Current State

### Working
- All of it walked with Playwright on dev and `vite preview`, 0 console errors; `pnpm build` green; `pathMath.check.mjs` and `mergeRemote.check.mjs` pass

### Known Issues
- Monitor's frame rate was not judged (the test browser paints the live Monitor at 8 fps too)
- Patches have no autosave or versions; Monitor's preset dropdown text is too big
- Plan 58 W4's second part is open: per-node corner radius, stroke position, end caps

## Next Steps
1. His picks: plan 57 W3 (Monitor's look in kolbox) and W4 (Create by kind), then W5 Folio
2. The parked list in plan 58 "Also noted": shape drawing (Arc, Shift lock, live preview, star and polygon handles), fill types beyond solid, stroke settings, right-click menu, layer thumbnails, Design / Prototype tabs, avatar size, nudging, auto layout, folder nesting
