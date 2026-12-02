# Plan — The parked list, against Figma

**Raised:** 2026-11-28, the user, as notes while plan 58 was built, each "park for later", then *"lets fold what was parked into a plan"*. Points verbatim, under the phase each one answers. Source: plan 58 § "Also noted from the same session".
**Status:** built in part — 2026-11-28, by agents. It was reported done with work left; that work is plan 60 (`60-what-plan-59-left.md`), built 2026-11-28. 2.4 Dynamic and Brush parked, greyed.
**Results (2026-11-28, each measured in a browser against its acceptance line; `pnpm build` green; the built app walked on `vite preview`, 0 console errors on Home, Library, Media, Editor, Labs, Morph, Randomiser, Monitor, Settings):**
- 1.1: the shape is drawn live (0 dashed rectangles for the five shape tools); Shift gave 120 by 120 with 1 diagonal equal to the box; 1 undo. 1.2: count drag 5 to 7 left `points: 7`, 14 corners; ratio tag 50.4% stored 0.504; fields write; polygon "Count 3". 1.3: a quarter turn left sweep 269.9, area 74.96%; ratio 50% a 118 hole in 234; export `d` equals the stage's. New: `compose/ShapeHandles.jsx`, `shell/properties/Shape.jsx`, `compose/shapeMath.check.mjs`.
- 2.1: 100 square weight 10 measured 110 / 100 / 120 (Center / Inside / Outside) on stage and export, shape and pen path; arrow at its end only. 2.2: join miter, round, bevel on stage and export; taper 20 to 0, flip swaps; only the two greyed tabs do nothing. 2.3: radius 20 arc measured 20.000 to 20.005, 4 nodes kept. One stroke string for stage and export: `compose/stroke.js`.
- 3.1: linear samples 6 / 127 / 249; stage against export per kind: linear 1, radial 6, angular 1, diamond 5; stop drag 1 undo; survives reopen. 3.2: image, pattern, generator and video fills on a circle: 5 of 5 inside, 5 of 5 outside, through move, resize, node edit and reopen; PNG and SVG carry image and pattern; the webm carries the video moving (the bake now seeks videos per frame). `compose/gradient.js`, `ui/PopoverPaint.jsx`.
- 4.1: the cause was that arrows moved only the first selected layer; now 1 and 10 with Shift for every selected layer and for selected nodes; a run is 1 undo. 4.2: the rows are in `shell/layers/LayerMenu.jsx` (kolbox's menu): Copy properties, Paste properties, Copy as SVG, Add motion added; Paste here centres on the pointer (0.000 off). 4.3: xs 20, 130, 240 and frame 360; gap 20 gives 20, 140, 260; fill child 220 in 500; reorder by list and by stage drag (the child follows the pointer within 3 px); delete closes the gap; drag out leaves the frame; each 1 undo; reopen and export match. `compose/autoLayout.js` with its check.
- 5.1: path and shape rows draw their own outline, 0 pen icons, same-frame update. 5.2: avatar 24 (48 px at 2x in his shot), Design and a disabled Prototype tab. 5.3: Monitor's preset list 8 px, equal to its label (cause: `--text-body: 14px` in `kolbox.css`, removed).
- 6.1: 0 paths under `src/editor/kolbox/`; its folders moved up (`kolbox/editor` into `shell/`, `kolbox/morph` to `morphScreen/`, labs and library merged). Only 5 unreachable files could be retired (`_tmp/2026-11-28-old-chrome/`): the older chrome (`shell/`, `modes/`, `mobile/`, `Editor.jsx`, `EditorShell.jsx`, `Compose.jsx`) is still imported (`EditorProviders` lives in `Editor.jsx`; `index.jsx` imports `LabsView` and `MobileView`), so it stays until that is split.
- 7.1: `_screenshots/01-phone-before-after.html` (earlier 40 pt; before the fix rows 24, tabs 20, mark 28). 7.2: cause was one height, `--kol-kolbox-ctl` 24, carried to the phone; now 44 on a phone for every kolbox screen but the Editor: 0 controls under 44 on Home, Library, Media, Labs, Randomiser, Settings at 390 by 844; desk unchanged. 7.3: stage 390 wide and drawing on all three screens; menus rise from the bottom and close on a 120 px swipe; 0 doubled icons; labelled Back; Rail fill 91 to 100%.
- Also fixed on the way: a plain click no longer adds an undo entry (`commitTransaction`); a ring keeps its hole through Convert to path, masks, blend, tune; a shape converted for node editing keeps a non-solid fill; uploaded video fills survive a reopen.
**Left unfinished (now plan 60):** gradient strokes not built (the stroke picker shows no dead buttons instead); KOL's colour picker still shows its dead paint row in other places (page and frame fill, pattern colour, styles, effect parameters); join does not reach a variable-width outline (greyed there); a rounded corner next to a curved side stays sharp; groups are not auto layout containers, wrap has one gap, a layer dropped into a stack joins at the end; phone row text is still 11 px inside the 44 rows; the Library's RANDOMISER tab text is 2 px wider than its tab at 390; an uploaded-video fill test and the phone were checked under emulation only. Three checks fail and failed before this plan too (`params/rolls`, `params/schemas`, `generate/lineSwell.motion`).
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2), no KOL tickets for editor work; his Figma shots are the spec, built as shown, nothing added; the kolbox look and KOL parts for the chrome; a drag is one undo entry; never `rm` (retire to `_tmp/`); user-facing text stays verbatim.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his own words and shots; drags on a recording.

**Source facts (2026-11-28, read from `src/editor/`):** arrow-key nudging is in the code (`compose/CanvasArea.jsx`, 1 unit, 10 with Shift, `nudgeEdit`); he reports it as missing, so 4.1 starts by finding why. Shift on a shape draw is read only in resize (`constrain`, line 876), not while drawing. The star already stores `points` and `innerRatio` (`compose/shape-math.js`), with no handle or field for them. The canvas has a right-click menu (`ctxMenu`), with fxr's own rows. Stroke lives in `color/StrokePanel.jsx` and `shell/Properties.jsx`. The fill picker shows five kinds; by his report only solid works (not tested by me).

---

## W1 — Drawing shapes

*"shift doesnt lock aspect. shape doesnt preview only rectangle dash previes"*, *"here in figma you get diagonal dash that represents aspect lock (shift)"*, *"shapes 'arc' for oval"*, *"star has also"*, *"polygon also has count and radius"*.

### 1.1 — The drag draws the shape, Shift locks it — ✅ built 2026-11-28
- While a shape tool is dragged, the shape itself is drawn (filled, with its selection box and the size tag), not a dashed rectangle.
- Shift held makes the box square and draws a dashed diagonal across it, corner to corner; released, the box is free again.
- **Acceptance:** mid-drag with Ellipse, the stage holds 1 ellipse element sized to the drag and 0 dashed preview rectangles; with Shift, w equals h within 1 unit and 1 diagonal line runs from the start corner to the opposite one; the same holds for Rectangle, Triangle, Polygon and Star; the whole draw is 1 undo entry.

### 1.2 — Star and polygon handles — ✅ built 2026-11-28
- A selected star shows three dots: corner radius, point count and ratio, each with a tag while dragged ("Ratio 38.2%", "Count 5"). A polygon shows two: corner radius and count ("Count 3").
- Appearance gains the fields beside the dots: count and ratio for the star, count for the polygon.
- **Acceptance:** dragging the count dot of a 5-point star to 7 leaves `points: 7` and 14 outline corners; dragging ratio sets `innerRatio` to the tag's value within 0.5%; typing 6 in the count field gives 6; each drag is 1 undo entry.

### 1.3 — The oval's Arc — ✅ built 2026-11-28
- A selected ellipse shows an Arc dot on its edge with an "Arc" tag; dragging it opens the ellipse into a pie. Appearance gains start angle, sweep and ratio (the hole).
- **Acceptance:** dragging the dot a quarter turn leaves sweep 270 (within 1) and a rendered area of 75% of the full ellipse (within 1%); ratio 50% leaves a ring whose hole is half the width; the three fields read and write the same values; export matches the stage.

## W2 — Stroke

*"stroke settings are weird vs. figma"*, and plan 58 W4's open part (per-node corner radius, stroke position, end caps).

### 2.1 — The Stroke rows as Figma's — ✅ built 2026-11-28
- Rows in order: colour and opacity; position (Center, Inside, Outside) with the weight; the two end-point dropdowns (start, end) for open paths.
- **Acceptance:** a closed 100 by 100 rectangle with weight 10 measures 110 wide at Center, 100 at Inside and 120 at Outside on the stage and in the export (within 1); an open path with an arrow end has the arrow at that end only; each change is 1 undo entry.

### 2.2 — The Stroke settings window — ✅ built 2026-11-28
- As his shot: Basic, Dynamic, Brush tabs; Style dropdown with a line sample; Width profile dropdown with the drawn profile and a flip button; End points row; Join as three icon buttons; Miter angle.
- Width profile writes the same `widths` the Variable width tool does (plan 58 W5.3), so the two never disagree. Dynamic and Brush are drawn greyed (his ok, 2026-11-28).
- **Acceptance:** Join's three buttons give `miter`, `round`, `bevel` on the rendered path; a taper profile on a 400-long weight-20 line measures 20 at the start and under 2 at the end; flip swaps them; 0 controls that do nothing other than the two greyed tabs.

### 2.3 — Corner radius on a node — ✅ built 2026-11-28
- With nodes selected in node editing, the Vector section gets a corner radius field, as Figma's.
- **Acceptance:** radius 20 on one corner of a square leaves that corner an arc of radius 20 (within 0.5) and the other three sharp; the node count in the model is unchanged (the radius is a field, the rounding is drawn).

### 2.4 — Dynamic and Brush strokes — PARKED: ruled 2026-11-28, the two tabs are drawn greyed (2.2) until he says what they do — STALE 2026-11-29 (plan 77): built in plan 61 W5

## W3 — Fill types

*"no fill is built except solid. no gradient or types of gradient"*.

### 3.1 — Gradient — ✅ built 2026-11-28
- The picker's gradient kind works: linear, radial, angular, diamond; stops added, moved, recoloured and removed on the bar; on-canvas handles for the direction.
- **Acceptance:** a two-stop black to white linear fill on a 200-wide rectangle samples under 20 at the left edge, over 235 at the right and 118 to 138 at the middle; each of the four types renders and exports with the same samples at five points (within 6); a stop drag is 1 undo entry; the fill survives save and reopen.

### 3.2 — Image, pattern and video fills — ✅ built 2026-11-28
Ruled 2026-11-28: *"isnt this fundimental to fxr?"* They are built, as fills of a shape or path.
- Image: a picked image fills the shape (Fill, Fit, Crop, Tile as Figma's), from the Media picker or an upload.
- Pattern: any of fxr's patterns and generators fills the shape, live, with its own parameters.
- Video: a clip fills the shape and plays with the transport.
- **Acceptance:** for each of the three kinds on a circle: pixels inside the circle come from the source and pixels outside its edge are untouched (sampled at 5 points in, 5 out); the fill follows the shape through move, resize and a node edit; it survives save and reopen; image and pattern export in PNG and SVG, video in the webm; a generator fill animates (two frames 500 ms apart differ); 0 kinds in the picker's row that do nothing.

## W4 — Moving and menus

### 4.1 — Nudge — ✅ built 2026-11-28
*"increment nudge with arrows, and shift nudge"*
- Find why it reads as missing (the code is there), then make arrows move every selected layer by 1 and Shift by 10, and selected nodes the same inside node editing.
- **Acceptance:** with a layer selected in the kolbox editor, ArrowRight moves x by 1 and Shift+ArrowRight by 10; with 3 layers selected all 3 move; with 2 nodes selected in node editing those 2 move and the rest by 0; a run of presses within 600 ms is 1 undo entry.

### 4.2 — The right-click menu's rows — ✅ built 2026-11-28
*"do we have context right click on canvas?"* Ruled 2026-11-28: Copy, Paste here, Copy properties, Paste properties, Add motion, *"also copy svg for vector shapes"*.
- These rows join fxr's menu. Copy as SVG shows for shapes and paths and puts the selection's SVG on the clipboard.
- **Acceptance:** Paste here lands the copy with its centre within 1 unit of the pointer; Paste properties gives the target the source's fill, stroke and opacity and leaves its geometry; Copy as SVG on a path leaves clipboard text that parses as SVG and whose path `d` renders the same bounds (within 1); the row is absent for a photo layer; Add motion opens the layer's animation tab.

### 4.3 — Auto layout — ✅ built 2026-11-28
*"also auto layout"* Ruled 2026-11-28: it is in this plan, built as Figma's.
- A group or frame can be set to auto layout (Shift+A on a selection wraps it): direction (horizontal, vertical, wrap), gap, padding, alignment (the nine-dot grid), and each child's sizing (fixed, hug, fill).
- The rail gets Figma's Auto layout section for it; children reorder by drag inside the stack; adding, removing or resizing a child reflows the rest.
- **Acceptance:** three 100-wide children in a horizontal stack with gap 10 and padding 20 sit at x 20, 130, 240 and the frame hugs to 360; changing gap to 20 moves them to 20, 140, 260 in the same frame; a child set to fill in a 500-wide fixed frame takes the leftover width to the unit; dragging the third child before the first reorders the layers and reflows; deleting one closes the gap; each change is 1 undo entry; it survives save and reopen and exports where the stage shows it.

## W5 — The rails

### 5.1 — A path's row shows its shape — ✅ built 2026-11-28
*"shape as layer thumb, not pen tool icon"*
- The Layers row of a path draws that path, small, as its glyph, in the row's ink; shapes do the same.
- **Acceptance:** two different paths give two different row glyphs, each `d` the layer's own scaled into the glyph box; 0 pen icons on Path rows; editing a node updates the glyph in the same frame.

### 5.2 — The right rail's top — ✅ built 2026-11-28
*"user avatar is small vs figma"*, *"why dont we account for design /prototype? even though we dont have prototype now it could be greyd out, indicating location"*
- The avatar takes Figma's size from his shot. A Design and Prototype tab row sits left of the zoom, Prototype greyed and not pressable.
- **Acceptance:** the avatar measures the size read off his shot (written here before building); the row holds 2 tabs, Design selected, Prototype `aria-disabled` with 0 effect on press.

### 5.3 — Monitor's preset dropdown text — ✅ built 2026-11-28
*"way to big text here? for later in monitor"*
- The preset dropdown in Monitor's module head takes the module's label size.
- **Acceptance:** its computed font size equals the neighbouring module label's.

## W6 — Folders

### 6.1 — `src/editor/shell/` — ✅ built 2026-11-28
*"isnt this an uneccessary nesting in folder?"* Ruled 2026-11-28: flatten after the pre-kolbox chrome is retired (plan 56 W3).
- kolbox's folders move up one level and the `kolbox/` layer goes; imports follow.
- **Acceptance:** 0 paths under `src/editor/kolbox/`; `pnpm build` green; the built app's Home, Editor, Labs and Monitor load with 0 console errors.

## W7 — The phone view

*"these 3 have mobile views of fxr, I dont get them. they dont follow mobile norms?"*, *"yeah but the buttons are also super small? can we compare to previous mobile versions? not now but in the plan account for this?"* (2026-11-28, three phone shots in `~/Downloads/fxr mobile/`: Randomiser, Pick a generator, and the Scanline screen with its bottom Rail).

**Source facts (2026-11-28):** the shots are the Randomiser's phone screens (`src/editor/randomiser/Screens.jsx`) and `src/editor/mobile/` (`MobileView`, `MobileOverlay`, `CategoryScreen`, `EffectScreen`). Read off the shots at 3x: the menu rows and the Rail's buttons are about 24 pt tall and the yellow corner button about 28 pt, where the phone norm is 44 pt. The earlier phone view is in `_tmp/2026-11-27-local-editor/src/editor/mobile/` (same five files), documented in `docs/documentation/12-mobile`, and was approved by him with every control at the large size (AGENT-CONTEXT: "tabbed overlay, all controls `lg`").

### 7.1 — Compare with the earlier phone views — ✅ built 2026-11-28
- Run today's phone view and the earlier one (the `_tmp` copy, and the live deploy from before 2026-11-27 if it can be reached) at 390 wide, the same three screens each, and lay the shots side by side on one page for him.
- Write down what changed between them: control heights, where menus open, the stage's size, the way back.
- **Acceptance:** one page with 3 screens times 2 versions, each control's measured height in points beside it, and a list naming every difference; nothing is changed in this phase.

### 7.2 — Touch sizes — ✅ built 2026-11-28
- Every pressable thing on the phone screens is at least 44 pt tall; the cause is looked for once (the size group the phone view runs at), not patched per button.
- **Acceptance:** at 390 wide, 0 buttons, rows or tabs under 44 pt in height on the three screens (measured by script); desktop control heights unchanged.

### 7.3 — The phone norms — ✅ built 2026-11-28
Ruled 2026-11-28: these are fixes to make, not to ask about. 7.1's side-by-side shows him the result, it does not gate the build.
- The stage fills the screen above the controls (today a grey square between two dark bands, empty on the first two screens) and draws from the first screen.
- Menus rise from the bottom edge as a Rail and swipe down to close, not float mid-screen.
- A row is icon and label on the left with a chevron when it leads somewhere, not the icon twice.
- A labelled way back on every screen.
- The bottom Rail tells tabs from actions and fits its content, with no empty half.
- **Acceptance:** at 390 by 844: the stage's box is the full width and its drawing has non-background pixels on all three screens; every menu's bottom edge is the viewport's and a 120 px downward swipe closes it; 0 rows with two copies of one icon; each screen past the first has a back control with a text label; the Rail's content fills at least 85% of its height; plus 7.2's 44 pt.

## After this plan (not in it)
- **fxr as a standalone Mac app, with Tauri** (2026-11-28, *"either after this or after we implement folio we talk about taurus to make this standalone in mac"*): a talk to have once this plan is built, or once Folio (plan 57 W5) is in. Nothing is decided or built from this line.
