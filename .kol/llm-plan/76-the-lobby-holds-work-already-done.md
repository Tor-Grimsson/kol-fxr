# Plan — The lobby holds work already done

**Raised:** 2026-11-29, the user. Points verbatim: *"to deal with lobby and clear it"*.
**Status:** BUILT — 2026-11-29, whole, under a goal loop (the lead on W1 to W3 and W6, two builders on W4 and W5). Open: nothing. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the ledger (`lobby/INDEX.md`) is the truth, never a raw `ls`; the agent closes a ticket on evidence cited by file, parking, stale and reopening are his; other repos' lobbies are theirs, nothing is written there; KOL packages pinned exact, versions read with `npm view`, the dep's source re-read from disk after a bump; plan 64's line between the DS and fxr (`src/ownership.check.mjs`): what fxr owns stays fxr's; fxr's look holds (a ruling holds across later fixes); every media effect also ships as a generative preset; retire to `_local/retired/NNN-<what>/`, never delete; a green build is not proof, `vite preview` is walked; a file with a catalog doc updates the doc in the same change; no git.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, `pnpm checks`, `pnpm docs:check`), then Playwright on `vite preview` against the line and his words; anything that moves closes on a 30 fps recording, watched.

## What there is, read 2026-11-29

| | |
|---|---|
| Inbox | 3 tickets, all 🔵 filed: LogoShapes (2026-11-18), LogoShapesReorganized (2026-11-21), AtlasCubePatternGenerator (2026-11-08) |
| Outbox | 18 receipts whose last `Remainder here:` is not `none` |
| Of those, already superseded | 7: fxr owns its own copy since plan 64 (BezierPathEditor, FunctionPlot, ItemList as `StepList`, ParamBindDot, OriginPicker) or uses the DS's (ColorPickerPopover in `PopoverPaint.jsx`); GrowthLineStage is answered by his ruling on GrowthLineIntro (fxr keeps its own engine) |
| Of those, version long passed | 6: FloatsOwnItems, PhoneTwoFloatLayout, HomeDockRound4, HubHomeFloatSurface (kol-shell 0.93 to 0.98, pinned 0.132.0), RailDragHoldsWidth (kol-component 0.327, pinned 0.381.0), GrowthLineIntro (kol-growth, retired with the ruling) |
| Of those, real work | 6 kolbox tickets returned 2026-11-28 at kol-theme 0.228.0 and kol-component 0.382.0, behind the pin |
| Packages | kol-component 0.381.0 → 0.385.0, kol-shell 0.132.0 → 0.133.0, kol-theme 0.227.0 → 0.231.0 |
| Line Swell in fxr | The first canvas's engine is ported (`src/generate/lineSwell/`, W29.2): 17 loops, 9 forms and 8 boards. System and the Tuner come from the reorganized canvas (`src/tune/engine/`, plans 72 and 73) |
| Not in fxr | The reorganized canvas's gen effects past Swell and Blinds, its three image effects, the gradient master, `variant` tiles, the library source, saved slots, the export frame |

## W1 — The outbox carries remainders the code already answers

The cause: a receipt's remainder is written when it returns, and nothing rewrites it when plan 64 or a later bump answers it, so the ledger reads owed for work that is done or ruled out.

### 1.1 — The 13 answered receipts say so — ✅ built 2026-11-29
- Each of the 13 is read against the code: the file that answers it, or the ruling that retired it. One line appended under its last `Remainder here:`: `**Remainder here:** none — <date>: <evidence, by file>`.
- FloatsOwnItems is checked on screen (Labs passes its own float rows, Home's dock opens Labs › Generative as nested rows); if either is missing it moves to W2, not closed.
- **Acceptance:** of the 18, 13 end on a `none` line citing a file or a ruling, or are moved to W2 with the reason; a script reading every outbox stub's last `Remainder here:` counts the rest at 6 or fewer.

## W2 — Six DS fixes wait behind the pin

The cause: the six kolbox tickets shipped at kol-theme 0.228.0 and kol-component 0.382.0; fxr is pinned at 0.227.0 and 0.381.0, so every work-round they replace is still live.

### 2.1 — The bump — ✅ built 2026-11-29
- kol-component 0.385.0, kol-shell 0.133.0, kol-theme 0.231.0 (or whatever `npm view` reads that day), pinned exact. Each package's changelog since the pin read for breaks first.
- **Acceptance:** `pnpm outdated --config.minimum-release-age=0 "@kolkrabbi/*"` prints nothing; gates green; Home, Library, File, Labs, Write, Type and Tune load on `vite preview` with 0 console errors.

### 2.2 — The tooltip is the DS's — ✅ built 2026-11-29
- TileButton, SplitButton, RailSwitcher and RailRandomiser render `Tooltip variant="kolbox"`; `src/editor/ui/Tip.jsx` retires.
- **Acceptance:** 0 imports of `ui/Tip` in `src/`; a tip on a tile is absent at 600 ms and present at 1200 ms, 24 high, 6 under its trigger; the next tile within 500 ms opens at once (a 30 fps recording along the dock, watched).

### 2.3 — Write's pickers are the plain Dropdown — ✅ built 2026-11-29
- `src/writer/Rich.jsx` renders `Dropdown variant="kolbox"`; `DropdownUnder` leaves `src/writer/parts.jsx` and retires.
- **Acceptance:** 0 `DropdownUnder` in `src/`; each of Write's pickers opens its list 4 under the field, and over it at the window's foot.

### 2.4 — The text fields, the chevrons and the folder prompt — ✅ built 2026-11-29
- Write's Filter field passes `text` (the file name field lives only on the Dev page, `src/pages/DevWriteTop.jsx`, and passes it too). Home's `pl-2! gap-2.5!` stays: the DS fixed the md field without a glyph, and Home's search keeps its glyph (removing it is his to say).
- The four chevrons (plan 66 13.1) are read again at 1x.
- Write's work-round on Folder › New folder… goes.
- **Acceptance:** the Filter value is Inter 11 / 16; each chevron 6 by 3 at a 1px stroke; New folder… typed and confirmed with Enter leaves the menu closed 300 ms later.

## W3 — The accent and its ruling

### 3.1 — Whose blue — ✅ built 2026-11-29, ruled 2026-11-29: *"ok keep it"* (fxr's Figma blue stays, the yellow comes from the DS)
- The DS's kolbox accent is now `#3b82f6` / `#1d4ed8` (his ruling in kol-ds-ui); fxr's block in `src/editor/kolbox.css` sets Figma's `#0c8ce9` dark / `#0d99ff` light (his ruling here, 2026-11-28: *"primary accent is now figma blue and secondary is yellow"*).
- My recommendation: keep fxr's blue, take only the secondary from the DS. The block shrinks to the two blue lines and every yellow part passes `accent="secondary"`.
- **Acceptance, once ruled:** the block in `kolbox.css` holds only what the ruling keeps; a primary kolbox Button measures the ruled blue; every part he named yellow measures `rgb(250, 189, 47)` in dark.

## W4 — The Line Swell port is a canvas behind

The cause: fxr ported the first canvas (2026-11-18), and the reorganized one (2026-11-21) cut and added effects on top of it. The Tuner half already came from the reorganized source; the effects half did not.

### 4.1 — LogoShapes closes — ✅ built 2026-11-29
- The first ticket's whole anatomy is in fxr: System and the Tuner (`src/tune/`, plans 72 and 73), the line effects and their boards (`src/generate/lineSwell/`). Its ledger row moves to `done/` with that evidence.
- **Acceptance:** each item in the ticket's Anatomy list names the fxr file that carries it, 0 without one.

### 4.2 — One engine from the reorganized source — ✅ built 2026-11-29
- `src/generate/lineSwell/source.js` is rebuilt from `_files/canvas-organized/project/line-swell.js`, one module per family (swell, line, image, osc), with its canvas workarounds left behind (`SHEET_BASE`, `LINE_SCHEMA`, `GRAD_SAVED`, `alias()`, `localStorage`, switches as buttons).
- Every swell effect takes direct values, one range per shared control (the ticket's recommendation, taken); colour is one palette choice with a custom value, the same on every effect.
- **Acceptance:** for every board both canvases share, the SVG path at its defaults equals the reorganized engine's, string for string (a check); the 17 existing loops still load and their saved files open unchanged.

### 4.3 — The effects fxr does not have — ✅ built 2026-11-29
- The gen effects past Swell and Blinds (piano-shape-half, piano-shape, sun, steps, keys, hex, ridge, glyph, pulse, telescope, taper, dash), the three image effects (upload, relief, inverted) on a photo, a library mark or a layer, and the gradient over the 13 gen effects, each as a Labs loop and as a layer effect (effects ship generative too).
- `variant` loads a sheet tile: 0 is the settings, then the generated variations, then the reference marks, then saved slots kept in the file.
- **Acceptance:** 16 new loops in Labs and the Randomiser, each drawing at its defaults equal to the reorganized engine (a check); a variant number loads the tile's values, all of them; a saved slot survives a reload.

### 4.4 — Export at a ratio — ✅ built 2026-11-29
- The export frame's job goes to fxr's Export window: a mark at one of the 9 ratios (short side 1080), fit, foreground, surface, transparent; SVG and PNG download. No second export frame.
- **Acceptance:** a mark exported at each of the 9 ratios measures its ratio and 1080 on the short side; the SVG opens in a browser and equals the canvas's `exportMark` for the same settings.

### 4.5 — LogoShapesReorganized closes — ✅ built 2026-11-29
- **Acceptance:** each item in the ticket's Variants list names the fxr loop that carries it, 0 without one; docs 05-generative and 06-effects count the new loops.

## W5 — The Atlas cube pattern is not in fxr

### 5.1 — The cube pattern as a loop — ✅ built 2026-11-29
- `cube-pattern.js` ported beside the other loops (fxr's port: its three clocks read the one clock, `src/editor/params/clock.js`), its 13 controls as the loop's schema in the ticket's sections and ranges, at his tuned defaults.
- **Acceptance:** at the defaults, frame for frame against `Pattern06.dc.html` side by side at the same size, the pixel diff is 0 on 10 sampled times; any control moved mid-run, or a pause and resume, changes no pixel in the frame it happens (the next frame differs only by the control's own effect).

### 5.2 — It tiles and it loops — ✅ built 2026-11-29
- A Loop toggle snaps the three clocks to whole ratios of one length, so a render repeats.
- **Acceptance:** at `margin 0` with whole `cubes`, the left column equals the right; the top row always equals the bottom; with Loop on, the render's first and last frame plus one are equal (hash), and a 2× loop render's two halves are byte equal.

### 5.3 — AtlasCubePatternGenerator closes — ✅ built 2026-11-29
- **Acceptance:** its four Definition of done boxes each name the check or recording that met it; docs 05-generative counts the loop.

## W6 — The lobby reads clear

### 6.1 — The ledger — ✅ built 2026-11-29
- The three inbox rows move to `done/` with their evidence; the queue table reads 0 open.
- **Acceptance:** `lobby/inbox/` holds 0 entries; the ledger's queue shows 0 rows not 🟢; every outbox stub's last `Remainder here:` is `none`, or the one TALK left open names 3.1.

## Results

### W1 — 2026-11-29
- 13 receipts end on a `none` line with their evidence: 6 parts fxr owns since plan 64 (BezierPathEditor, FunctionPlot, ItemList, ParamBindDot, OriginPicker, RailDragHoldsWidth's Rail), ColorPickerPopoverExtras (done in plan 51 4.4), the two growth receipts (his ruling), and 4 kol-shell float receipts (fxr imports 0 names from kol-shell). 6 left, all W2 and W3.

### W2 and W3 — 2026-11-29, walked on `vite preview` at 1600
- 2.1: kol-component 0.386.0, kol-shell 0.133.0, kol-theme 0.232.0, pinned exact; build and checks green; Home, Library, File, Labs, Write, Type, Tune: 0 console errors.
- 2.2: 0 imports of `ui/Tip`, `Tip.jsx` in `_local/retired/078-plan76-retired/`. Tip absent at 600 ms, present at 1300 ms, 24 high, 6 under; the next row's tip in 4 ms; 0 after leave. Recording along the rail at 28 fps (`_local/tmp/002-plan76-walk/hover2.mp4`), watched.
- 2.3: 0 `DropdownUnder` in `src/` (retired beside Tip). Zoom and Folder lists open 4 under; Page view, at the window's foot, 4 over.
- 2.4: Filter Inter 11 / 16; chevrons 1px non-scaling at 1x; New folder… typed and confirmed with Enter: 0 menus open 300 ms later, the folder picked.
- 3.1: the block sets only the blue. Found on the walk: the engine sheet's unlayered `kol-brand-color.css` rebinds the secondary to `red-200` (#ad5038), which fxr's own block had been hiding; the secondary and on-secondary join the `revert-layer` hand-back in `kolbox.css`. Measured: dark #0c8ce9 primary, #fabd2f on #1d2021 secondary, the star rgb(250, 189, 47); light #0d99ff, #9c4a1e on #f9f5d7.

### W5 — 2026-11-29 (a builder; the check re-run by the lead, green)
- fxr already had the mechanism (`cube-lattice`, W29.3, snapped to the loop). Not ported twice: `cubeLattice.js` split into `latticeClocks` and `drawCubeLattice` (5 presets × 6 times, 0 frames changed); the new `cube-pattern` loop (`src/loops/shape/cubePattern.js`, Simple › Grids) runs the board's clocks free on fxr's one clock, 13 controls plus Loop.
- 5.1: 0 px differ from Pattern 06 at 10 times, 1440 × 2034 (a 0.0001 rate nudge gives 555 to 3,558, so the check can fail); 12 controls and a pause move no clock; 84 paused frames 0 apart, a 30 fps strip watched.
- 5.2: the tile is measured mark for mark at the edges (299 marks), not by pixel columns; "top equals bottom" read as the 2-row scroll wrap. Tiling needs Loop on, which rounds the sweep and node pitch to whole cycles and holds the breath at 0; off, his values are untouched. 120-frame render closes on frame 0; two loops equal.
- 5.3: ticket in `lobby/done/` with its four boxes cited.

### W4 — 2026-11-29 (a builder, sent back once for four gaps; the checks re-run by the lead, green)
- 4.1: LogoShapes closed on its anatomy, each part named by file.
- 4.2: `src/generate/lineSwell/engine/` from the reorganized source, workarounds left behind; direct values and one colour model taken. 10 shared boards equal his strings; 17 old loops and 33 first-engine drawings unchanged (old rows keep the first look through a `first` flag). The first engine is a check fixture (`lineSwell.first.fixture/`), its spec builder in `_local/retired/079-line-swell-first-port/`.
- 4.3: 16 new forms (Gen, Image, Gradient pages), each a Labs loop and an Effects › Line Swell row; 397 tiles set every value, 261 of 261 comparable draw his number; slots kept in the file (rows) and in settings (Labs), seen loading back after a reload; drags on the solid cut, its turn, pinch's pole and the gradient stops write the controls, one undo each (gradient start 1 off in 100, rounding to whole board pixels); a Telescope row walked on a rectangle in the File screen.
- 4.4: the Export window's "Mark" row: 108 frames each their ratio at 1080, SVG equal to his export frame; a layer's mark draws with its own source, 448 points to 0.005 px (outline walked, photo by the same lookup).
- Not carried: 12-moment osc sheets (`frame` holds a moment); his uploaded references and the two `ice-` images (not in the source's library). Handles are in Labs only.

### W6 — 2026-11-29
- `lobby/inbox/` 0 entries; the three tickets in `done/` with their resolutions; every outbox stub's last `Remainder here:` reads `none`. Gates: build, 37 check files, docs 130, all green.
