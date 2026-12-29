# Plan — Close out: everything left open after plan 113

**Raised:** 2026-12-21, his "plan to solve for all outstanding issues, so you can close everything after this", after plan 113 closed. Points verbatim: "for this single file version I might want a export dialog like that. can we not repurpose the modal?"; "whats wrong with having 2 ways of doing things? you can export form menu or from the right panel?"
**Status:** 2026-12-21: W1 to W4 built (1.1, 2.1 to 2.4, 3.1, 4.1), 5.1 decided; 5.2 (plan 112) stopped at groundwork, waits on his yes; 6.1 waits on his yes; 6.2 parked; W7 waits on 5.2.
**Shape:** W › phase › list.
**Laws carried:** KOL source edits stay unpublished without his yes. Never delete: what leaves the tree goes to `_local/retired/`. Rail, never panel. No middot. Two ways in to one window is fine; two windows for one job is not.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording.

## W1 — An LYR file exports through a frame window

### 1.1 — Export in an LYR file is KOL's WindowExportFrame, set up for the file — ✅ built 2026-12-21
- In an LYR file, File › Export… and the Export button at the top of the right Rail open the same window: KOL's `WindowExportFrame` through fxr's `src/tune/WindowExportFrame.jsx`, which today nothing opens.
- Frame: the document size, as an LYR preset or your own W and H; a change resizes the file from the centre (`setDocumentSize`). Color: the surface is the frame's fill, and the transparent switch. Format: SVG or PNG, and the name. Preview: the whole frame as it will export.
- Fit and foreground go: an LYR file holds many layers, not one form. An infinite file keeps the Editor's Export window from both places.
- Acceptance: in an LYR file both entries open the frame window (2 of 2) and in an infinite file neither does (0 of 2); a 1920 by 1080 change in the window gives a 1920 by 1080 frame; the PNG it writes equals `renderComposePngBlob` at that size (pixel diff 0); the SVG parses and its viewBox is the frame's size; transparent gives alpha 0 at the frame's corners.
- Result: `src/lyr/LyrExport.jsx`, routed in `shell/Windows.jsx`. Both entries 2 of 2 in an LYR file, 0 of 2 in a design; 1920 by 1080 from the window gives a 1920 by 1080 frame; PNG pixel diff 0 against the Editor's frame export; SVG viewBox `0 0 1920 1080`; corners alpha 0 (`_local/trash/186-release-compare/lyrx.mjs`).

## W2 — What plan 113 left short

### 2.1 — A form layer draws the engine's own path — ✅ built 2026-12-21
- Today a Tune row keeps the form as united rings and the layer redraws those, so an export differs from the old screen on edge pixels (32 to 136 of 1,166,400).
- The row also keeps the engine's path and fill rule; at amount 100 the layer draws that path, and below 100 the morph stays as it is.
- Acceptance: New from Generate, a converted Generate file, a converted file read from a picture and the 24 examples each export at 1:1 equal to the screen's export of the same settings (pixel diff 0); a row saved before the change still draws (its rings, pixel diff 0 against before).
- Result: the row keeps `enginePath` (`compose/tune.js enginePathOf`), the body carries `formPaint` at 100, and the export (`build.js`) and canvas (`LayerRenderer.jsx`) paint it; `lyr/formLayer.js placed` rounds scale and centre as the old frame did. New from Generate 0 of 1,166,400 differing; the 24 examples 0 each; a converted Generate file 0 and a file read from a picture 0 (`lyr4.mjs`, `lyr5.mjs`). A row without `enginePath` takes the rings path unchanged.

### 2.2 — No tune files left, so no Tuner place — ✅ built 2026-12-21
- Every `mode: 'tune'` file converts once when the library loads (`src/lyr/fromTune.js`), each kept as a version first, so Home's Tuner place has nothing to list.
- Home's Tuner place and the `tune` kind row go. The Library's Tuner tab is named Generate and its 24 examples open as LYR, as they do now.
- Acceptance: after one load, 0 `tune` files in the library and each converted file's settings deep equal to before; Home lists no Tuner place; the Library's tab reads Generate and its 24 tiles each open an LYR file.
- Result: `LibraryProvider.jsx` converts every tune file once on load or merge (version kept first); Home's Tuner place, view and kind gone; `library/files.js` names the tab Generate. Two seeded tune files: 0 left, both `lyr` with settings equal and `enginePath` kept; Home lists no Tuner; tab reads GENERATE with 24 tiles; tiles 1, 12 and 24 open LYR files (`tune22.mjs`, twice).

### 2.3 — Ratio labels are placed by the board, not beside the part — ✅ built 2026-12-21
- The ratio labels of Your own parts are written at a fixed point beside each part, so on a busy form they crowd. They go to the board's own number placement (`placeNumbers` in `src/tune/Board.jsx`), as the System's numbers do.
- Acceptance: across the 24 rolls of 3 circles and 1 rectangle, no two ratio labels' boxes overlap and none lies on the form's fill.
- Result: the labels already went through `placeNumbers`; it now also keeps clear of the brackets' lines and their own numbers (`src/tune/Board.jsx`). 24 rolls: 0 overlaps, 0 on the fill, 0 on a bracket line, 0 on another number (`labels23.mjs`).

### 2.4 — The phone docs stop naming the Tuner screen — ✅ built 2026-12-21
- `docs/documentation/17-phone/01-screens-and-tabs.md` and `02-the-rest-of-the-app-on-a-phone.md` say what a phone does with LYR files and with Generate and Tune.
- Acceptance: `grep -rn "Tuner screen" docs/documentation/17-phone` gives 0 lines that describe it as current; `pnpm docs:check` ok.
- Result: both phone docs mark the Tuner retired and `#/tune` a redirect to Home's LYR place; LYR and Generate and Tune on a phone have their own section, with what was not checked said so. One grep line remains, describing it as retired. The docs for 1.1 to 2.3 changed in the same pass (LYR files, the Export window, the Tune effect, files, Home, Library). `pnpm docs:check` ok, 158 docs.

## W3 — The lobby ticket ButtonSevenLooks-fxr

### 3.1 — Button's new names, everywhere fxr uses the old ones — ✅ built 2026-12-21
- Bump the KOL packages to the ticket's versions; move every old name in its table to the new one (the `pressed` uses, `tone`, `ButtonSplit variant="joined"`, `Dropdown` to `MenuDropdown`, `ToolRail variant="dock"`, and the rest).
- Close the ticket in `lobby/` with its receipt, as the lobby protocol says.
- Acceptance: 0 uses of an old name from the ticket's table in `src/`; 0 KOL dev warnings in the console across Home, the Editor, Labs, Type, FX, Deck and the tool open in Generate and Tune; light and dark pictures of those screens at the plan's look.
- Result: the packages were already at the ticket's versions; Button's 13 old uses moved (RailFieldButton, ButtonBase, Toggle, `aria-expanded`, `aria-current`, ButtonSplit `variant`), and every other KOL old name (Transport, ToolSplit, MenuDropdown, ButtonGroup, ControlSlider and the rest) across about 40 files. Sweep of 12 screens in dark and light: 0 KOL warnings on all 24 (`sweep.mjs`). Ticket closed to `lobby/done/`, receipt returned to kol-ds-ui. Pictures at the W7 look.

## W4 — Plan 110 W6, as written there

### 4.1 — FX and the Editor share one effects list
- Build `.kol/llm-plan/110-fx-a-tool-of-its-own.md` W6 (6.1 to 6.4) on its own acceptance lines, and mark plan 110 closed.
- Acceptance: each of 6.1 to 6.4 marked built with its measured result in plan 110.

## W5 — Plan 112, as written there

### 5.1 — A new deck's starting layouts — TALK
- Plan 112's 2.3 waits on his ruling on what a new deck starts with. Nothing in it is decided for him.

### 5.2 — Deck on the Editor's document
- Build `.kol/llm-plan/112-deck-on-the-editors-document.md` W1 to W6 on its own acceptance lines, 2.3 as he rules, and mark plan 112 closed.
- Acceptance: each phase of plan 112 marked built with its measured result.

## W6 — What waits on someone else

### 6.1 — Publishing the KOL source changes — TALK
- The KOL source edits made from fxr sessions are unpublished. They go out on his yes, through kol-ds-ui's own release, and fxr bumps to them.
- Acceptance: his word; then the released versions in `package.json` and 0 fxr references to a local-only KOL change.

### 6.2 — Plan 111, the new colour and gradient parts — PARKED: waits on kol-ds-ui's freeform plan W6
- Built from `.kol/llm-plan/111-fxr-takes-the-new-colour-and-gradient-parts.md` once KOL ships its W6. Plan 110's 4.3 (Export code) stays PARKED on his word.

## W7 — Look once, the plans close
- Light and dark: the LYR export window, a form exported and the old screen's export side by side, Home and the Library without the Tuner, a busy rolled form's labels, and the screens W3 touched. Every check from plans 110, 112, 113 and this one rerun on the final build.
- Working pictures from plans 110, 113 and this one that nobody is pointed to move to `_local/tmp/NNN-<plan>-pictures/`. The plans' status lines read closed.
- Acceptance: every phase above marked built, TALK ruled or PARKED with its reason; 0 errors in the reruns.
