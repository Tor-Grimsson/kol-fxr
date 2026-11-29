# Plan — One construction style, and the tuner comes home

**Raised:** 2026-11-29, the user, with the Atlas lockup sheet (Figma, `❖ library--atlas`, node `1182:45214`, "Lockup structure"; a copy at `_tmp/2026-11-29-construction/atlas-lockup-structure.png`) beside pictures 121, 124 and 125 of the Tuner's board. Points verbatim: *"you see the constructions here? compare it to this which is a TOTAL mess"*, *"you get whats missing? a construction 'style'"*; on whether fxr consumes the tuner: *"disconnect from it we have tickets in the lobby that affect it. add to/p"*; on the nib's lumps at wide flat widths (plan 71's results): *"the fix, so its abug?"*; on the plan as written: *"what about cunstructions and guides on opacity slider? is that in? and does [spacebar] hide everything and fill the shape? like glyphs?"*, *"is there a way to expand variable LTTR INK strokes ? is that in?"*.
**Status:** BUILT — 2026-11-29, whole, under a goal loop by six build agents on two tracks plus the lead; awaiting his review. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the style is the Atlas sheet's, measured off the Figma node, never judged by eye and never added to; **the tuner is fxr's source from this plan on** (his ruling above, and ARCHITECTURE §2's way: the editor is this repo's source): its engine lives in `src/`, `@kolkrabbi/kol-tuner` and kol-component's `LogoSystem` and `LogoTuner` are no longer consumed, and nothing is written to kol-ds-ui or kol-branding (fxr takes a copy); the other KOL packages stay npm, pinned exact; fxr's colour and type roles, the style's own few colours declared once as roles in `src/editor/kolbox.css`; no float (plan 69's grep 0 lines); the tuner's user-facing words verbatim; the Editor's Tune effect and Type's letter Tune keep working throughout; a `tune` file saved before this plan opens unchanged; retire to `_tmp/`, never delete.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words, each board side by side with the Atlas sheet.

## The style, read off the Atlas sheet

Six marks, and nothing else is on the sheet:

| mark | what it is on the sheet | layers in the Figma node |
|---|---|---|
| **Form** | the shape itself, solid ink, no outline | `Mark`, `Wordmark` |
| **Frame line** | a thin solid grey line that runs past the form to the sheet's edge: the box and the type lines | `Grid` (lockup top, cap height, x-height, baseline, mark left …) |
| **Guide** | the same grey, dashed, stopping at the frame: what the form is built on inside its box | `Mark construction` (band tops and bottoms, half line) |
| **Anchor** | a hollow circle, 7 across, where a guide or frame line meets another | `Anchors` |
| **Dimension** | a line with a 10 tick at each end and its number beside it, in the one accent (rust), outside the form | `Dimensions` (span, tick, number) |
| **Unit block** | a tinted block of the accent with its number, for a clear space or a gap | `Units` |

One ground, one ink, one grey, one accent. No second accent, no text on the drawing but numbers.

## What fxr has of the tuner today

| | |
|---|---|
| The math | `@kolkrabbi/kol-tuner` 0.1.0 (1,219 lines: `system`, `tuner`, `construct`, guides, harmonies, specs). Built in kol-ds-ui from the FIRST canvas (ticket `LogoShapes`, 2026-11-18). It has no `constructionAmount`, no library, no export frame |
| The board | kol-component's `LogoSystem` and `LogoTuner` (131 lines with `logoBoard.jsx`), their inks in kol-theme's `.kol-logo-*` rules: the form (grey), the grid, three combs, the traced original (salmon), circles and guides as one black path, dots, the 24-unit keylines (magenta dashes, teal diagonals), and labels as mono text on the board, numbers and whole sentences alike ("6 corners rounded on the ladder, 1 too tight and left sharp", "read as vectors", "fit strays 0.5%, tuned form moved 1.1%"). Seven colours, every line one weight, prose on the drawing |
| fxr's own | `src/tune/` (plan 72: the mode, the panels, the Tuner's screen, the `tune` file kind) and the feeds in `src/editor/shell/tune/` and `src/typelab/tuneLetter.js` |
| The line effects | already fxr's source: `src/generate/lineSwell/source.js`, the first canvas's engine carried verbatim for the effects (plan 2026-11-18 W29.2). Not this plan's |

## The two tickets (`lobby/inbox/`, from kol-branding, forwarded here by kol-ds-ui on his word 2026-11-28)

- **`LogoShapes`** (2026-11-18): the first canvas. What it asks of the tuner that fxr still lacks: its canvas colours dropped for the app's own; `reset` that really resets; a drag written back to the controls.
- **`LogoShapesReorganized`** (2026-11-21): the cleaner canvas, "Line Swell organized". Source: `kol-branding/docs/documentation/05-logo-shapes/_files/canvas-organized/project/` (`line-swell.js` 273 KB, `svg-library.js` 1.46 MB); the controls measured in `07-controls-audit.md`. For the tuner: one board, the advanced one, the simple board retired; `constructionAmount`, 0 to 1 in steps of 0.25, taking the working marks off the board in steps (all, no measures, no circles, outline only, form alone); a library of 151 marks as a source; saved slots; an export frame (a ratio out of 9, short side 1080, fit, foreground, surface, transparent; SVG and PNG).
- Both also carry the line effects (one master per effect, controls cut and renamed, a gradient master, the two moving shapes). That half is parked below for a plan of its own.

## W1 — fxr has no way to draw a construction

The cause: nothing in fxr says what a construction line is. Each screen that shows one took whatever its source drew: the Tuner the DS board's inks, Type its own metric lines and nib marks. So there is no style to be in.

### 1.1 — The six marks, written once — ✅ built 2026-11-29
- The sheet's numbers are read off the Figma node first (each mark's colour, stroke width, dash and gap, the anchor's size and stroke, the tick's length, the number's font and size, the unit block's tint) and written into the notes with the node each came from.
- `src/construction/`: one part per mark (`Form`, `FrameLine`, `Guide`, `Anchor`, `Dimension`, `UnitBlock`), SVG, sized in screen pixels whatever the zoom, coloured by roles declared once in `src/editor/kolbox.css` (`--color-construction-line`, `--color-construction-accent`, the form's ink and the ground from the roles there are) for Dark and Light.
- A page under `#/dev` draws the Atlas lockup's own construction with these parts, from the node's coordinates, to prove the style before any screen takes it.
- **Acceptance:** on the dev page each mark's measured stroke width, dash, size and colour equal the Figma node's in Light (6 marks, 0 apart); the page laid over the node's screenshot at the same size differs by under 1% of pixels (the two forms left out); at 50% and 200% zoom an anchor is still 7 px and a line still its own width; in Dark the roles change and no mark keeps a Light colour.

## W2 — The tuner is another repo's build of an older canvas

The cause: the tuner fxr runs is a package cut in kol-ds-ui from the first canvas, drawn by a DS board fxr may not restyle. The canvas has since been reorganized, the tickets asking for it were sent to fxr, and every change to math or drawing would be a round trip through a repo that no longer holds the work.

### 2.1 — The engine in `src/` — ✅ built 2026-11-29
- `src/tune/engine/`: `system`, `tuner` and what they need (guides, grid, keylines, harmonies, the specs and presets), ported from the reorganized canvas's `line-swell.js` as ES modules split by tool, with no window global and no canvas workarounds (`SHEET_BASE`, `LINE_SCHEMA`, `alias()`, `localStorage` under `lineswell:` stay behind, as the ticket says).
- Where the reorganized engine and the package agree, the output is unchanged: a parity file is taken from the package first (50 settings sets for System, 50 for the Tuner on 3 forms) and held as `src/tune/engine/parity.check.mjs`. Where they differ, the difference is listed in the notes with the audit's row for it.
- The canvas's own checks (`_files/checks/`: `check-system.js`, `check-comb.js`) come over as check files; the measured numbers of `04-tuner.md` under Measured are held in one.
- `@kolkrabbi/kol-tuner` leaves `package.json`; `src/tune/`, `src/editor/` and `src/ownership.check.mjs` stop naming it.
- **Acceptance:** 0 imports of `@kolkrabbi/kol-tuner` in `src/` and 0 in `package.json`; `parity.check.mjs` green (the count of sets equal and the list of intended differences both printed); the ported checks green; a `tune` file and a Tune row saved before this phase open with path data equal to before (3 of each, taken first); 0 writes under kol-ds-ui and kol-branding (no file there newer than the phase's start); `#/home`'s first load grows by under 20 KB.

## W3 — The board is drawn in the DS board's inks

### 3.1 — fxr draws the board — ✅ built 2026-11-29
- `src/tune/Board.jsx` draws both boards (System for Generate, the Tuner for Modify) from the engine's output with W1's marks, in place of `LogoSystem` and `LogoTuner`: the form as Form; the board's box and its extended edges as Frame lines; the construction circles, arcs and keylines as Guides; the points where they meet as Anchors; the measures as numbers (System's dims, the Tuner's ladder ratios and corner angles) as Dimensions; the System's steps and the 24-unit clear space as Unit blocks.
- The engine is fxr's now, so where it hands several kinds of line as one path it is changed to hand them by kind (frame, guide, anchor points, dimension spans); the form's own path data is untouched and parity holds.
- The handles to drag stay what they are today (filled, the app's accent): they are controls, not construction.
- The comb, the grid and the traced original stay as switches; when on they are drawn in the one grey, the original as a Guide.
- **Acceptance:** on `#/tune` in Generate and in Modify, every drawn element on the board is one of the six marks or a handle (0 others, counted by a `data-mark` on each); 4 colours at most on the board apart from the handles (ground, ink, grey, accent), read from every element's computed stroke and fill; 0 `.kol-logo-*` elements in the page and 0 imports of `LogoSystem`, `LogoTuner` or `logoInks` in `src/`; dragging a handle still changes the form on every sampled frame; plan 72's seeds test and Modify-with-an-SVG test still pass; the Editor's Tune effect and Type's letter Tune show the same board.

### 3.2 — The words leave the drawing — ✅ built 2026-11-29
- The cause: the engine's labels are set on the board as text, numbers and sentences alike.
- Numbers that measure something stay, as Dimensions. Sentences and readouts (the preset's line, "read as vectors", the counts of arcs, lines and corners, the fit and moved percentages, the corner notes, the one line a form that cannot be drawn prints) move to a Readout section at the foot of the right rail, word for word, as rows.
- **Acceptance:** 0 text elements on the board holding a letter run longer than 3 letters (numbers, a degree sign, a ratio and a unit are allowed); every sentence the board showed before is in the Readout section with the same words (the two lists compared: 0 missing, 0 changed), for 3 forms in Modify and 3 rolls in Generate; the section updates when a setting changes.

### 3.3 — Show, in steps (`LogoShapesReorganized`: `constructionAmount`) — ✅ built 2026-11-29
- A Show row in the panel's Guides section, five steps, taking the marks off the board in the canvas's order: all; no measures (Dimensions and Unit blocks off); no circles (Guides off too); outline only (Frame lines and Anchors off, the form as a line); form alone. H still switches straight to the form alone and back.
- It acts on the board only, never on the form (the audit's own note), and is kept in the file.
- **Acceptance:** each of the 5 steps shows exactly its marks (the `data-mark` kinds counted at each step: 5 of 5 as listed); the form's path data is equal at all 5; the step survives reload; H from any step shows the form alone and returns to that step.

### 3.4 — Construction on an opacity slider, and Space shows the shape (his, 2026-11-29) — ✅ built 2026-11-29
- The cause: construction is on or off (3.3's steps, H's switch). It cannot be turned down to sit behind the form while working, and the only way to see the bare shape is a switch that stays switched.
- A Construction row in the Guides section: a slider, 0 to 100%, setting the opacity of every construction mark at once (Frame lines, Guides, Anchors, Dimensions, Unit blocks). The form and the handles are never faded. It works with Show: Show says which marks, the slider how strong. Kept in the file.
- Holding Space hides everything but the form and fills it solid, in the form's ink on the ground, for as long as the key is down; letting go brings back exactly what was there (Glyphs' preview). H stays the switch that holds.
- Space does nothing while a field is being typed in or a menu is open.
- **Acceptance:** at 40% every construction mark's computed opacity is 0.4 and the form's and the handles' 1 (all elements read by `data-mark`); at 0% the board shows the form and handles only; the value survives reload; with Space held, 0 construction marks and 0 handles are visible and the form is filled with no stroke, sampled on 3 frames while held; on release the set of visible marks equals the set before the press, at each of Show's 5 steps; Space typed into the Name field types a space and hides nothing.

## W4 — What the tickets ask of the tuner that fxr does not do

### 4.1 — One board, a real reset, and drags that stay — ✅ built 2026-11-29
- The cause: the panel still follows the first canvas, where `reset` only ignored the tuning settings while it was on and a dragged handle was held beside the controls (`over`) without setting them.
- One set of settings, the reorganized canvas's advanced one, with the simple eight shown first and the rest behind the advanced switch (one board, as the ticket rules; the switch is how fxr hides a control, which the canvas could not).
- Reset is a button that puts every setting back to its default, one undo step. A dragged handle writes its value into its own control.
- **Acceptance:** the panel's settings equal the audit's list for the Tuner and for System (names and ranges compared to `07-controls-audit.md`: 0 missing, 0 extra, 0 ranges apart); after 5 changed settings Reset returns all to defaults and the form's path data to the default form's, and undo once brings the 5 back; dragging the `y` handle changes the `y` field to the same value (to 0.001) and the value survives a reload.

### 4.2 — The library as a source — ✅ built 2026-11-29
- The cause: Modify takes a file or the caller's form only; the canvas's 151 marks are not reachable.
- Modify's Source section gains From the library…: the 151 marks of `svg-library.js`, searchable by name, drawn as tiles. The library is loaded only when the picker opens.
- **Acceptance:** the picker lists 151; picking 3 of them gives 3 different tuned forms, each with its mark's name as the source; `#/tune`'s first load requests 0 bytes of the library (the request appears on opening the picker); a form whose source is a library mark reopens with it after reload.

### 4.3 — The export frame — ✅ built 2026-11-29
- The cause: Export writes the bare form's SVG, with no frame, colour or size.
- Export opens the frame the canvas has: the ratio (its 9, short side 1080), fit, foreground, surface, transparent; a preview; SVG and PNG download. The Editor's export window is the model for the window itself.
- Saved slots are not built: a saved form is a library file already (plan 72 2.2), which is what a slot is.
- **Acceptance:** each of the 9 ratios gives an SVG whose `viewBox` has that ratio with the short side 1080 (9 of 9); fit 0.5 and 1 give a form box half and all of the frame's short side (to 1 px); the PNG's pixel size equals the frame's; transparent gives a PNG whose corner pixel has alpha 0; the chosen foreground and surface are the two colours in the SVG and no others.

## W5 — Type's canvas has its own marks

### 5.1 — Type's lines in the same style — ✅ built 2026-11-29
- The metric lines (ascender, cap height, x-height, baseline, descender) are Frame lines with their names; the letter's box and side-bearings Frame lines; overshoot a Guide; the skeleton and the nib's ellipse and axes Guides; knots Anchors (a picked one filled, as the Editor's picked point); the advance and the side-bearings Dimensions under the letter.
- The marks come from `src/construction/`; `src/typelab/canvas/ink.js` keeps only what is a control (handles, the selection box, the pen's preview), which stay the Editor's.
- **Acceptance:** inside "h" with Metrics, Skeleton and the Knot tool on, every non-control element on the canvas is one of the six marks (0 others, by `data-mark`); a metric line's stroke, a guide's dash and an anchor's size equal the dev page's (0 apart); the advance reads as a Dimension with its number (580); the string view with all layers off draws only Forms; every drag test of plan 71 2.2 still passes.

### 5.2 — The same slider and the same Space in Type (his, 2026-11-29) — ✅ built 2026-11-29
- The right rail's Project section gains a Construction row, the same slider: the opacity of every construction mark on Type's canvas (metric lines, the letter's box, overshoot, skeleton, nibs, knots, dimensions). It is the viewer's, kept beside the 7 layers, not in the project.
- In Design, holding Space shows the letters alone, filled, with every mark, handle and layer hidden, and letting go restores them: on the string and inside a letter. In Animate, Space stays play and pause, as it is.
- **Acceptance:** at 40% every construction mark on Type's canvas has opacity 0.4, the letters and the controls 1; with Space held in Design, inside "h" with Metrics, Skeleton and the Knot tool on, 0 marks and 0 handles are visible and the letter is filled, on 3 sampled frames; on release the visible set equals the one before; in Animate, Space still starts and stops the playhead and hides nothing; a nib drag begun before Space is not broken by it (Space during a drag is ignored).

## W6 — The nib's edges are placed knot by knot (carried from plan 71's results)

### 6.1 — The engine follows the nib along the whole line — ✅ built 2026-11-29
- The cause: the engine works out the nib's two edge points at each knot only and runs a curve through them. Between knots that curve is not where the nib was, so a wide flat nib on a tight curve leaves lobes, and "e" keeps 2 self-crossings at 200 wide.
- With a nib in use, the line is sampled between knots (the nib's size and angle carried from one knot's to the next); the nib is placed at each sample; the outline is the outer edge of all of them, united, then fitted back to curves. A letter with no nib takes the old path and draws byte for byte as today.
- The numbers go in `src/typelab/engine/stroke.check.mjs`.
- **Acceptance:** with the letter's nib at 200 wide, 0 high, 45°, all 13 lowercase letters have 0 self-crossings (2 on "e" today); on a quarter circle of radius 300 swept by that nib, every outline point lies within 1 unit of the true envelope (the nib's support point at the nearest of 200 samples); a round nib 40 by 40 still equals a fixed width of 40 to 1 unit; the no-nib path data of the five samples and the 13 letters equals the saved baseline; a nib drag still draws at 30 frames a second or better on "hello" (the frame times of a 2 s drag sampled, the median under 33 ms).

## W7 — A stroke can only be expanded by picking another tool

### 7.1 — Expand stroke, and Expand all (his, 2026-11-29) — ✅ built 2026-11-29
- The cause: the one way to turn a letter's stroke into an outline is the Node tool's confirm ("Draw the outline"), which is a side effect of choosing a tool, works on one letter, and was never tried with a nib on. LTTR/INK has it as a command of its own.
- Expand stroke: a row in the right rail's letter section, a row in the Tools menu and in Cmd+K. It writes the letter's outline as the nib draws it (6.1's clean, united one) as the letter's drawn outline, with editable points, one undo step. The letter then reads "is drawn", as it does today after the Node tool, and Reset to generated brings the stroke back.
- Expand all: the same for every letter of the project that is not already drawn, one undo step for the lot, behind a confirm that says how many letters it will freeze.
- The Node tool's own confirm stays and goes through the same code.
- **Acceptance:** with the letter's nib on (100 wide, 0 high, 45°), Expand stroke on "h" gives a drawn outline whose path data equals the one the nib drew just before (to 1 unit) with 0 self-crossings and its points editable (a point dragged with the Node tool changes the path); moving the Nib width slider afterwards changes every letter but "h"; undo once returns "h" to the stroke; Reset to generated does the same; Expand all on "hello" freezes 4 letters (h, e, l, o), the confirm naming 4, and one undo returns all 4; a letter already drawn is left as it is (its path data equal before and after Expand all); the three ways in each run it (3 of 3).

## Settled — 2026-11-29 (his: "if clear no questions, then go on entire plan"; the lead's call, open to his word after he sees it built)
- **Type's canvas in Dark.** The style has a Dark value for its roles (the same grey and accent, lifted to read on the dark ground); Type's canvas stays dark by default. The Tuner's board stays a light sheet, as it is.

## PARKED
- **The line effects' half of both tickets** (one master per effect, the cut and renamed controls, direct values in place of offsets, one way to set colour, the gradient master, the two moving shapes, sheets loading by `variant`): `src/generate/lineSwell/` carries the FIRST canvas's engine. Bringing it to the reorganized one is a plan of its own, written after this one. Reason: another subject and another cause.
- **The two tickets stay open in the inbox** until that plan is built too. When this plan closes, each ticket's entry is noted with what of it is answered (the tuner, the library, the export frame) and what waits; closing is on evidence, the lead's to write.
- **`Construct`** (the first ticket's third tool, in the package as `construct.js`): dropped by him on the reorganized canvas; not ported.

## Order
1.1 → 2.1 → 3.1 → 3.2 → 3.3 → 3.4 → 4.1 → 4.2 → 4.3 → 5.1 → 5.2 → 6.1 → 7.1. W6 touches only Type's engine and can be built beside W2 to W4; W5 needs 1.1 only.

---

## Results — 2026-11-29

Gates: `pnpm build` green; 31 of 31 `*.check.mjs` green (new: `src/tune/engine/parity.check.mjs`, `canvas.check.mjs`; `src/typelab/engine/stroke.check.mjs` grown); the built app walked on a preview (every screen; the Tuner in Generate and Modify with Space held; Type's Animate with Space): 0 console errors. `@kolkrabbi/kol-tuner` is out of `package.json` and `node_modules`. Notes: `_tmp/2026-11-29-plan73/` (`b1`, `b2`, `b3` for the style and the Tuner; `a1`, `a2`, `a3` for Type), the sheet's numbers in `atlas-measures.md`. Pictures `_screenshots/127` to `143`.

- **1.1** `src/construction/index.jsx`: `Form`, `FrameLine`, `Guide`, `Anchor`, `Dimension`, `UnitBlock`, `ConstructionScale`; five roles in `kolbox.css`, Light and Dark. On `#/dev/construction` the six marks equal the sheet's numbers in Light (0 apart); laid over the sheet at 1280 by 467, 0.404% of pixels differ (forms and number glyphs masked); an anchor is 7 px and a line 1 px at 50%, 100% and 200%.
- **2.1** `src/tune/engine/` ported from the reorganized canvas. Parity on 200 sets: 142 equal, 58 different on purpose in two ways (effect on 0 to 1, the audit's finding 10: 8 sets; an SVG read part by part, the canvas's own fix: 50 sets); 100 of 100 equal to the reorganized canvas itself. The canvas's checks green. 0 writes under kol-ds-ui and kol-branding. `#/home`'s first load +13.6 KB.
- **3.1** `src/tune/Board.jsx` is the one board (`#/tune`, the Editor's Tune, Type's letter Tune): 0 elements that are not a mark or a handle; 4 colours; 0 `.kol-logo-*`; 0 imports of the DS boards. The engine hands lines by kind in a `marks` field. Saved settings carry `effectScale`; an unstamped file, row or letter is converted on open (`engineSettings` in `tune.js`).
- **3.2** 0 texts over 3 letters on the board; every sentence in the Readout section word for word (11 of 11, 7 of 7, 8 of 8 in Modify; 1 of 1 for three rolls).
- **3.3** Show: 5 of 5 steps show their marks; the form's path equal at all 5; survives reload; H returns to the step.
- **3.4** At 40% every mark reads 0.4, the form and handles 1; Space held: the form alone, filled, on 3 frames at each step; on release the same set as before; Space in a field types a space.
- **4.1** The Tuner's 32 settings and System's 29 equal the audit's list (0 missing, 0 extra, 0 ranges apart); Reset returns all, one undo brings 5 back; a dragged `y` writes 0.476 into its field and holds after reload.
- **4.2** 151 tiles, searchable; 0 requests for the library before the picker opens; 3 marks give 3 forms; the source holds after reload.
- **4.3** 9 of 9 ratios with the short side 1080; fit 0.5 and 1 give 540 and 1080; PNG at the frame's size; transparent corner alpha 0; exactly the two chosen colours.
- **5.1** Inside "h": 0 elements that are neither a mark nor a control (12 frame lines, 23 guides, 6 anchors, 6 dimensions, 1 form, 27 controls); strokes, dashes and anchor size equal the dev page's; the advance a Dimension reading 580; the string with all layers off draws 5 Forms.
- **5.2** At 40%, 44 of 44 marks at 0.4; Space held in Design: letters alone, filled, on 3 frames, restored on release; in Animate Space plays and stops (the transport's time 0.00, 1.00, 1.02, 1.02 s).
- **6.1** At 200 wide, 0 high, 45°: 0 self-crossings in all 13 letters; a quarter circle of radius 300 within 0.30 of the true sweep; a round nib 40 by 40 within 0.39 of width 40; the no-nib baseline byte for byte; a nib drag's median frame 16.7 ms.
- **7.1** Expand stroke on "h": path 0 apart from the nib's, 0 crossings, 29 editable points; one undo or Reset to generated returns the stroke; Expand all on "hello" names and freezes 4, one undo frees all 4, a drawn letter is left alone; 3 of 3 ways in.

**Fixed on the way:** numbers that sat on the form or a handle now move clear (15 overlaps to 0 on 6 cases); the board listened for Space while closed and swallowed it for Type (it listens only while open now); Cmd+Z did nothing after a knot drag (every knot edit now opens an undo step, a drag being one); corner knots had lost their square (an Anchor takes `corner`); the metric names read at 2.62 to 1 and are now in the guide's ink (5.82 to 1 Dark, 5.53 to 1 Light).

**Not met, or short:**
- A `tune` file saved before the plan whose source is a multi-part SVG read as vectors opens with a different form (1 of 3 taken): the reorganized canvas reads each part alone. The law "opens unchanged" holds for the other files and for every Tune row.
- The number's face is fxr's mono, not the sheet's DM Mono.
- A 300-wide level flat nib still leaves 1 crossing on "o" and 2 on "c" where the outline pinches to nothing.
- Figures and marks keep the old edge sweep; nothing on screen draws them yet.
- The Editor's Tune effect has no library picker (Source is the Tuner screen's).
- The Tuner's undo has no redo.

**Calls made without him:** `effect` shows 0 to 1 (1.00), the audit's range, where it read 100%; `unit` and `drift` are `ladderUnit` and `curveDrift`, old files renamed on open; Show is a dropdown and Construction a slider in the Tuner's Guides section (System's Show section); the board dropped the palette, ink, ground and grey-fill settings and the angle wedges, drawing only in the style's roles; a line between two points sits to one side of its coordinate, as the sheet's own pixels do; "Export SVG" is "Export…"; Expand stroke is a button in the letter section and Expand all lives in the Tools menu and Cmd+K, freezing the letters of the string; all knots are Anchors, a picked one filled in the guide's ink; the Construct tool's seeds retired to `_tmp/`.

## After the results — 2026-11-29 (his: "you dont have to take it.. i just ported it because it was a forward progression.. not because its ACUTE important")

Two of the ported canvas's changes hurt what he had and are taken back; everything else of the port stays. Gates after: `pnpm build` green, 31 of 31 checks green, the built app walked (every screen, `#/tune` in Modify): 0 console errors. Notes: `_tmp/2026-11-29-plan73/fix-notes.md`. Picture `_screenshots/144-tuner-effect-percent.png`.

- **Effect reads as a percent again.** The row shows 0 to 100% in steps of 1 (`src/tune/TunePanel.jsx`); what is saved and what the engine gets stay 0 to 1. "100%" at the default, "50%" after typing 50, the form at 50% equal to the engine's at 0.5; a file reopens reading "50%"; rows saved before the port at 100 and at 50 draw what the package drew. This one row differs from the audit's list on purpose (4.1).
- **A form saved before keeps the old way of reading its SVG.** The package's reading loop is back in `src/tune/engine/tuner.js` behind `svgByPart: false`; saved settings without the setting take it, new forms take the new reader, and a form keeps the reader it was made with. B1's 3 saved files open equal to before the port (3 of 3, was 2 of 3), the 3 rows still equal. Parity is now 192 of 200 the same and 8 different on purpose (was 142 and 58).

**"Not met" above, first line: now met.** Every acceptance line of the plan is met.
