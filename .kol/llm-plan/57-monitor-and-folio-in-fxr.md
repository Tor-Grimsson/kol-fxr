# Plan — Monitor and Folio inside fxr

**Raised:** 2026-11-28, the user, after plan 56. Points verbatim: *"I want to incorperate monitor and folio (to start with) to the app. how should we do that? f.e. figma has different 'create' types … design, figjam, slides etc."*, *"re monitor im not talking about doing anything to that repo yet, just making monitor available in this repo, would it be its own app?"* (answered: a screen inside fxr, not its own app), *"copy rack and modules into the same src?"* (answered: yes, `src/monitor/`), *"ok plan that"*.
**Status:** W1 ✅, W2 ✅ — 2026-11-28. Open: W3 and W4 are TALK (a canvas pick first), W5 parked. Not done from W2's law: autosave and versions for patches (the rack keeps its state in refs and has no "changed" signal yet).
**Results (2026-11-28):** W1: kol-monitor's `modules/ rack/ stage/ hooks/ data/ components/ overlays/` copied to `src/monitor/` (129 files), `gsap`, `use-context-selector`, `webm-muxer` added; nothing broke on fxr's newer KOL. `#/monitor` (lazy chunk 494 KB, not in the first load; +15 KB of class packs in the first-load sheet) with a rail place; 0 console errors on dev and `vite preview`; 59 module definitions; the init patch draws. The frame rate could not be judged here: the test browser paints the rack at 8 fps, and paints monitor.kolkrabbi.io at the same 8 fps (no GPU), so it is the browser, not the copy; his own machine is the check. Left behind: Monitor's two sheets and its own library store (`_tmp/2026-11-28-monitor-copy-left-out/`), its pages, walkthrough and module pages ("Open module page" removed from the module menu). Its accent (teal) is bound on the Monitor screen only. W2.1: Monitor's saves are fxr files (`src/monitor/hooks/useLibraryStore.js` over fxr's library: `mode: 'monitor'`, the patch under `patch`, the output frame as the cover); Save on an open patch writes in place; Home has a Patches place and Create › New patch there; a patch card opens `#/monitor/<id>`; save, reload, open, re-save: rows and cables deep-equal; the Library has a MONITOR tab with the 41 patches Monitor ships (loaded with the Library, 35 KB). W2.2: Create › Open file… takes Monitor's Export file; 3 files downloaded from monitor.kolkrabbi.io (morph, trail-spin, kraftwerk) opened with the same module and cable counts and draw once their modules are on (the files were exported with every module off, and that is kept). kol-monitor's tree is unchanged.
**Monitor keeps its own colours (2026-11-28, his question: "why is the panel different color?"):** the screen's root carries `data-theme="dark"` and `monitor.css` puts KOL's palette back, so the rack is the near-black of the live Monitor, not kolbox's grey; its 6 px label class is back too. Surfaces, accent and label sizes measured equal to monitor.kolkrabbi.io.
**The pen bug, fixed 2026-11-28:** a node landed ~100 px under the pointer in his browser only. Cause: his stored draft had aspect 4:5 with a 321 by 237 canvas; the stage's box took the named aspect while every overlay, the pointer maths and the export take canvasW by canvasH, so the pen's overlay was stretched over a box of another shape. `shell/CanvasView.jsx` now sizes the box from the canvas's real ratio. Reproduced with his draft (click at y 400 drew at 661), then 400 after the fix; a clean file unchanged. Still open and his: the node tools want their own plan (Enter shows a path's nodes with a tool strip (his shot of 2026-11-28: Move, Lasso, then Paint, Bend, Cut, Erase, then More, then a close X; the active tool filled; it floats above the main toolbar), one handle can be selected and deleted, Cmd bends; his Figma shots; and the right rail while a node is selected, his shot of 2026-11-28: a Vector section with the align row, the node's X and Y, the three handle modes (no mirroring, mirror angle, mirror angle and length) and corner radius, then Stroke with position (Center), weight and the two end-cap dropdowns), the selection box is measured from the nodes not the drawn curve, and Monitor's preset dropdown text is too big ("for later").
**Shape:** W › phase › list.
**Laws carried:** the kol-monitor repo and monitor.kolkrabbi.io are not touched: fxr takes a copy, nothing is written back, no patches are moved; the editor is this repo's source (ARCHITECTURE §2): the copy lives in `src/`, no package, no link; KOL packages stay npm, pinned exact; the copy runs on fxr's versions, not monitor's; one library, one account: a new kind is a file like any other (cover, folders, star, autosave, versions, sync); the kolbox look stays; an unsettled look goes on a canvas for his pick before it is built; retire to `_tmp/`, never delete; walk it in a browser and in `vite preview`; motion closes on a recording.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his own words; motion on a recording.

**Source facts (2026-11-28):** kol-monitor `src/` is 155 files: `modules/` 81 (the 59 modules), `rack/` 7 (VideoModulo, RackView, Workbench, sidebar, search), `stage/` 5, `hooks/` 27 (render loop, signals, transport, patch routing, patch file), `pages/` 16, `walkthrough/` 7. It runs Canvas2D at 60fps, modules evaluated in topological order, state in refs. A patch is JSON (`hooks/usePatchFile.js` `snapshotPatch`); its saves are one localStorage list (`monitor-library`). It needs three packages fxr lacks (`gsap`, `use-context-selector`, `webm-muxer`) and is on older KOL (kol-component ^0.308.0, kol-shell 0.84.0, kol-theme ^0.194.0; fxr is on 0.381.0, 0.132.0, 0.227.0, past the float removal). It imports kol-shell in 7 files. Its own styles are 165 lines over the KOL theme, not kolbox. Folio is `kol-ds-ui/apps/folio` (ebook library, reader and editor), already carried onto kolbox once in kol-ds-ui.

---

## W1 — Monitor's engine runs in fxr

### 1.1 — Copy the rack in — ✅ built 2026-11-28
- Copy kol-monitor's `modules/`, `rack/`, `stage/`, `hooks/`, `data/` and the styles they need into `src/monitor/`, paths kept. Its own Home, Library, Settings, Create pages, walkthrough and account sync are left behind: fxr has those.
- Add `gsap`, `use-context-selector` and `webm-muxer`. Fix what breaks on fxr's newer KOL (the removed float parts first).
- Mount it as a screen at `#/monitor` (`src/editor/pages/Monitor.jsx`, lazy, so the rack is not in the first load), with a place in the left rail.
- **Acceptance:** `#/monitor` opens with 0 console errors on dev and `vite preview`; the module list counts 59; a patch of three modules (a generator into a display through one cable) draws, the display canvas non-blank; 60 frames in 1.0–1.1 s on a recording; the first-load bundle of `#/home` grows by under 20 KB; 0 imports from outside `src/` or `node_modules`; kol-monitor's working tree is unchanged.

## W2 — Patch is a file kind

### 2.1 — Save, open and list — ✅ built 2026-11-28
- A patch saves into fxr's library as a file of kind `monitor` (the patch JSON as its body), through the same Save and Save as window, so it syncs, autosaves and keeps versions like a design. Its cover is a frame of the display.
- Home: Create offers **Patch**, and a **Patches** place sits beside Designs and Motion. A patch card opens on `#/monitor`.
- Monitor's shipped patches and presets show in fxr's Library under a **Monitor** tab.
- **Acceptance:** save a patch, reload, open it from Home: the rack's module list and cable list are deep-equal to what was saved; the card shows a cover; Patches lists only kind `monitor`; signed in, the file is in the account after a reload in a fresh browser.

### 2.2 — Import a patch from Monitor — ✅ built 2026-11-28
- Open file… takes a patch `.json` downloaded from monitor.kolkrabbi.io (its `downloadPatch` format) and makes it a file here. This is the only crossing between the two; nothing is sent back.
- **Acceptance:** 3 patches downloaded from the live Monitor open here with the same module and cable counts and draw.

## W3 — Monitor in the kolbox look — TALK
- The copy arrives in Monitor's own look (KOL theme, its rack chrome). How far it moves to kolbox is his: the frame around it (top bar, rails, menus) is kolbox from W1; the rack, modules and cables are the open part. Proposal: keep the modules' faces as they are (they are the instrument), and put only the surrounding panels (module browser, params, transport) on kolbox parts. On a canvas first: the Monitor screen in the kolbox frame, both ways.
- **Acceptance (after his pick):** the screen matches the picked frame; 0 parts from kol-shell left in `src/monitor/`.

## W4 — Create by kind
- Home's Create becomes the kinds, as Figma's row does: Design, Motion, Patch (and Book after W5), each with its icon; New folder and Open file stay. His reference is a row of buttons above the files; whether it is that row or the menu goes on a canvas first.
- **Acceptance (after his pick):** every kind starts a new file of that kind in its own screen in one click from Home.

## W5 — Folio — replaced 2026-11-28 by plan 61 (`61-the-writer-in-fxr.md`): only the writer comes over
- The same way: `kol-ds-ui/apps/folio`'s source copied into `src/folio/` (library, reader, book editor), a screen at `#/folio`, **Book** a file kind with its own place on Home. Its books come from a corpus, not from the file library, so where a book lives (a file here, or the corpus behind a client like Media) is the first thing to settle.

## Not in this plan
- Changing kol-monitor, its live site, its accounts or its saved patches. Folding Monitor's users and patches into fxr's account is a later plan, if he wants it.
