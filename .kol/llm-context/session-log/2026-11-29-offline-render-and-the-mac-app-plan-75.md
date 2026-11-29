# Session: Offline render on one clock, and fxr as a Mac app (plan 75)

**Date:** 2026-11-29
**Agent:** Grim (Claude Fable 5.2), lead, with kol-build-agent builders and a kol-docs-agent
**Summary:** A render now steps one clock, so sims, engines and clips are calculated frame by frame and repeat exactly; fxr builds as a Mac app (Tauri) that writes a render to disk as a PNG sequence, ProRes 4444 or H.264.

## Changes Made

### Files Modified
- `src/editor/params/clock.js` (new), `transport.js`: the one clock (`now`, `dt`, `frame`, `wallFrame`, `beginRender`, `step`), a readiness registry, `renderSteps`. Every time reader in `src/loops`, `src/filters`, `src/kinetic`, `src/editor/compose` goes through it.
- `src/editor/shell/export/render.js`: `render({ …, sink })`, the one seek and encode loop, with `webmSink`; `onExportWebm` and `seekVideos` retired to `_tmp/2026-11-29-plan75/retired/`.
- `src/editor/shell/export/WindowExport.jsx`, `renderQueue.jsx`, `nativeSink.js`: Length, Rate, Warm up, Cancel; in the app Codec, Folder, Scale to 8, a queue, Show in Finder.
- `src/editor/compose/build.js`, `LayerRenderer.jsx`, `clipFrame.js`, `src/editor/lib/previewScale.js`: a render copies a 2D loop's own canvas (no second draw); clips in a render are decoded from the file.
- `src/editor/pages/Labs.jsx`, `Morph.jsx`, `src/editor/labs/LabsWindows.jsx`: the Export button opens the Export window.
- `src-tauri/` (new): Tauri 2 shell, `sink.rs` (frames to disk, ffmpeg child), self-report (`selftest.js`). `package.json`: `mac`, `mac:build`, `mac:ffmpeg`; `@tauri-apps/cli` 2.12.6, `@tauri-apps/api` 2.12.5.
- `src/App.jsx`, `src/editor/library/mediaLibrary.js`: the media base is the direct host inside the app.
- Checks: `clock.check.mjs`, `clockReads.check.mjs`, `render.check.mjs` (34 check files now).
- Docs: `docs/documentation/10-export/` revised (`06-clocks.md` rewritten), transport, effects render, media, storage map; new `docs/operations/06-the-mac-app/INDEX.md` (run, build, install, what the build leaves on disk).
- `.kol/llm-plan/75-the-bake-moves-one-clock-of-three.md`: BUILT, results at the foot; W3 (the other outstanding work) parked there in one place.

### Features Added/Removed
- Frame-by-frame render of free-running sims; the old two bakes are one.
- The Mac app, `src-tauri/target/release/bundle/macos/FXR.app`.

## Current State

### Working
- `pnpm build`, `pnpm checks` (34), `pnpm docs:check` (130 docs) green.
- Frame 30 equal across two renders on 727 of 727 presets; live canvas after 30 steps equals render frame 30 on 156 of 156 free-running presets; two built-app renders byte-equal.
- App self-report: 11 of 11 screens, 0 console errors. Minimised render equals shown, 600 of 600 frames.

### Known Issues
- Heavy files render at about 4 frames a second at 2160 by 2700, about 1 hidden.
- The app (WebKit) and Chromium do not match pixel for pixel; ProRes is 2 levels off the PNG at hard edges.
- A render reads the mounted layers: edits during a render are not safe, the queue takes the open file's frames only.
- Unseen or unproven in the app: the Dock bar, Show in Finder, sign-in and sync (needs `VITE_FXR_API` at build), a synced file's `/media/` picture, stills by download, `window.open`. The screen eyedropper does nothing there.
- ffmpeg is Homebrew's on this machine; a shipped one needs `pnpm mac:ffmpeg <path>`.
- 27 GB of proof frames in `_tmp/2026-11-29-plan75/` and 4 GB in `src-tauri/target/`: his to remove. Disk was at 5 GB free.

## Next Steps
1. His review of a render from Labs and of the app.
2. Plan 75 W3, on his word: the 119 app findings, the Write and Home audit, the LogoShapes line effects, the Atlas cube ticket, the owed bumps (kol-component 0.383.0, kol-theme 0.229.0).

## Amended — 2026-11-29

- Plan 75 closed on his word. W3 (other outstanding work) and 4.5 (the zip to another drive) are carried out of it, not built.
- 2.4: the Mac app doc gained Install it, When to build again, What the build leaves on disk, Giving it to someone else.
- W4: `_tmp/` and `_screenshots/` are gone from the root. `_local/` holds `retired/` (kept), `tmp/` (scratch), `screenshots/` (his, flat, numbered) and `trash/` (only on his word); folders are `NNN-<what>`. The 134 old folders were sorted (`_local/SORTED.md`), files and bytes equal before and after. Docs, context, `scripts/generate-match.mjs` and two memories repointed.
- On his word, all of `tmp/` and `screenshots/` then moved to `_local/trash/` (2.2 GB); emptying it is his. He deleted `_tmp/2026-11-29-plan75/` himself before the move.
- Three counting scripts the docs cite were kept in the repo at `scripts/docs-counts/`.
- W5: his ask to make `_local/` the rule for every repo is filed to dotfiles as `local-folder-replaces-tmp`; what dotfiles does is its call.
- Known issue struck: the 27 GB of proof frames are gone. `src-tauri/target/` (4 GB) remains, safe to remove once `FXR.app` is in Applications.
