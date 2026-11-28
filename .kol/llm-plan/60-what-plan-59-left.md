# Plan — What plan 59 left unfinished

**Raised:** 2026-11-28, the user, after plan 59 was reported done with a list of things left: *"so did you just decide you were finished, without being finished? wrap these to a /p"*. His points on that list, verbatim: *"gradient strokes dont have to built do they? its just applying gradient on a stroke?"*, *"what do you mean old editor chrome is still imported? where? why? how?"*, *"didnt we solve gradient and image? and why dont we just use video instead of a specific video layer like we did? and pattern? whats the issue?"*.
**Status:** built — 2026-11-28, every phase, each acceptance line measured in a browser by agents; `pnpm build` green; all 25 `*.check.mjs` exit 0; the built app walked on `vite preview` with 0 console errors (Home, Library, Media, Editor, Labs, Morph, Randomiser, Monitor, Settings, `/output`, the phone Randomiser).
**Results (2026-11-28):**
- 1.1: a stroke has its own paint (`strokePaint`, the fill's model), drawn as the paint masked by the stroke's own markup, so Center, Inside, Outside, width outlines and end points all carry it. Black to white on a 20 stroke of a 200 rectangle: 2 / 255 (Center), 13 / 242 (Inside), 0 / 255 (Outside), 5 / 249 on a variable-width line; stage against export worst 2, 1, 0, 2 (linear, radial, angular, diamond); the picker's five kinds all write; 1 undo; survives reopen.
- 1.2: fxr's picker in every place; a sweep pressed every button in every colour picker (Editor 99 across 9 swatches, Labs 18, effect 5, text 6): 0 did nothing; page and frame take gradient and image and export with them; a second fill row draws over the first; three shapes take one gradient in 1 undo; Libraries lists the file's colours and styles. `ui/colorText.js` with its check.
- 1.3: layer model 3: every Insert door builds the rectangle with the picker's paint; insert against rectangle plus picker deep-equal for image, video, pattern, generator (4 of 4); old drafts convert on load: stage difference 0.00% on 8 layers and 0.42% on the tiled pattern, export 0.00% on 9; crop, trim, transport, parameters, node editing and all three exports hold. `compose/layerModel.check.mjs`.
- 1.4: gradient text, stage against export worst 1, SVG and PNG.
- 2.1: `EditorProviders` in its own file; `index.jsx` and `core.jsx` cut to what fxr mounts; 73 unreachable files to `_tmp/2026-11-28-old-chrome/`; the walker finds 0 unreachable under `src/`; main entry chunk 4,130 kB to 366 kB (first load in all 4,391 kB), total JS 11,930 to 11,601 kB. 2.2: the three checks pass (finer steps where the default was right, `exact` for cube-lattice's two constants, the rolls rule applied to the Atlas loops and Line Swell, the line-swell fixture inside the repo).
- 3.1: joins on a width outline: miter corner filled (reach 14 stage, 13.75 export), round reach 10.75 and 10, bevel 8 and 6.75; Join pressable with a profile. 3.2: fillet beside a curve r 20, joints 0 degrees, 3 nodes, steady through a 24-step handle drag. 3.3: ring to disc hole area 1809, 1017, 452, 113, 0. 3.4: `compose/stroke.check.mjs` asserts 110 / 100 / 120.
- 4.1: a group holds auto layout and stays a group (20, 130, 240, width 360); line gap 30 puts the second line 30 below; a drop joins at index 1; rectangle menu 2 entries, text 3; W and H leads and names; a frame turned 30 degrees lays out at 30 (29.999 on stage).
- 5.1: Add motion selects the layer and brings the timeline up on it; one press adds 1 key and 1 undo entry; undo removes it. 5.2: Library tabs 0 wider than their tab at 390; Settings over the Editor 0 controls under 44, the Editor's own chrome unchanged.
- Fixed on the way: M opens Shape builder (the modulation-dots key had taken it); a layer inside a frame draws (the frame's clip box was 0 by 0); every Home example draws on its cover and stage (14 of 14 over 2%; unknown pattern shape ids heal on load); a clip's frame is placed by one function on stage and in export (`mediaBox`; worst difference 8 over Fill, Fit and Crop in 1:1 and 3:1); the rotation field no longer reads NaN once rotation has motion; blend keeps fill opacity; Enter on a shape in a frame keeps it in its frame.
**Shape:** W › phase › list.
**Laws carried:** plan 59's (the editor is this repo's source, his Figma shots are the spec, kolbox look and KOL parts, one undo entry per gesture, never `rm`, text verbatim). Added: a phase is not reported built while any line of it is open; what an agent calls a "limit" or "not done" is a line of this plan, not a footnote.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against the line; drags on a recording.

**Source:** every item below is from the builders' own "not done" and "decided for review" lists in plan 59's run (2026-11-28). Paths are after the folder move (`src/editor/shell/` is the kolbox editor's chrome, `src/editor/ui/` its popovers).

---

## W1 — Paint everywhere

### 1.1 — A stroke takes any paint a fill does — ✅ built 2026-11-28
- The stroke's colour is the same paint model as the fill (`compose/gradient.js`, `ui/PopoverPaint.jsx`): solid and the four gradients first, since a gradient is only a paint applied to the stroke. The stroke picker gets the paint row back, with every kind in it working.
- It holds for every way a stroke is drawn in `compose/stroke.js`: Center, Inside, Outside, a variable-width outline, end points, on shapes and paths, on stage and in export.
- **Acceptance:** a black to white linear gradient on a 20-weight stroke of a 200-wide rectangle samples under 20 at the left edge of the stroke, over 235 at the right, at Center, Inside and Outside; the same on a variable-width line; stage against export within 6 at five points for linear, radial, angular and diamond; 0 buttons in the stroke picker's row that do nothing; 1 undo per change; survives reopen.

### 1.2 — One picker, no dead rows — ✅ built 2026-11-28
- Every place that still opens KOL's packaged colour picker with its paint row doing nothing (page fill, frame fill, pattern colour, styles, effect and generator parameters, colour modes; about ten places) opens fxr's: with the paint row where that thing can hold a paint (page and frame fill), solid only (`PopoverSolid`) where it is one colour.
- The Libraries tab in the picker either lists the file's colours and styles or is not drawn.
- Fill stack rows and a multi-selection's fill take every paint kind, not solid only.
- **Acceptance:** a script opens every colour swatch in the Editor, Labs, the Randomiser and Settings and presses every button in each picker: 0 buttons with no effect; a page and a frame take a gradient and an image fill and export with it; a second fill row on a shape takes a gradient and both rows draw; three selected shapes take one gradient in 1 undo.

### 1.3 — Video and pattern are one thing, not two — ✅ built 2026-11-28
*"why dont we just use video instead of a specific video layer like we did? and pattern?"*
- State the model first, from the code (`shell/layerModel.js`): whether a video, image, pattern or generator layer in kolbox is already a shape with that content, and where a separate layer type still exists beside the fill.
- Make it one: inserting a video, image, pattern or generator makes a shape with that fill, the same object the Fill picker makes; files with the older layer types open as that with no visible change.
- **Acceptance:** after Insert video, Insert image, a pattern and a generator, each new layer's stored form deep-equals the one made by drawing a rectangle and picking that kind in the Fill picker (but for id, name and box); a draft saved before this change with one of each older layer type opens with a pixel difference under 1% per layer; 1 code path renders each kind (0 second copies of a renderer).

### 1.4 — Text keeps its gradient in export — ✅ built 2026-11-28
- Text with a gradient draws it on stage and keeps a solid colour in export today.
- **Acceptance:** a gradient text layer's PNG and SVG exports match the stage within 6 at five points.

## W2 — The old chrome goes

*"what do you mean old editor chrome is still imported? where? why? how?"* The copied package holds several chromes. kolbox takes its state setup (`EditorProviders`) from `src/editor/Editor.jsx`, and that file also imports the older screens (`Compose.jsx`, `EditorShell.jsx`, `modes/`, `mobile/device`); `src/index.jsx` imports `LabsView` and `MobileView`. So the older chrome cannot be moved out by a move alone.

### 2.1 — Split the setup from the old screens, retire the rest — ✅ built 2026-11-28
- `EditorProviders` moves to its own file with only what it needs; `index.jsx` drops the older views fxr does not mount.
- Everything then unreachable from the entry points goes to `_tmp/2026-11-28-old-chrome/` with its paths kept: the older editor screens, `mobile/`, and the files outside `src/editor` nothing reaches (`src/components/AccountPanel.jsx`, `FileCard.jsx`, `NewFileDialog.jsx`, 13 in `src/monitor`).
- `shell/` then holds one chrome. If older files are still in it beside kolbox's, they go too.
- **Acceptance:** a script walking imports from the entry points finds 0 unreachable files under `src/`; `pnpm build` green and the main chunk no larger than before; the built app's Home, Library, Media, Editor, Labs, Morph, Randomiser, Monitor, Settings and the phone Randomiser load with 0 console errors; every check that passed before still passes.

### 2.2 — The three failing checks — ✅ built 2026-11-28
- `params/rolls.check.mjs` (137 problems), `params/schemas.check.mjs` (defaults off their step grid) and `generate/lineSwell.motion.check.mjs` (reads a file outside the repo) failed before plan 59 and still do.
- Fix the data or the check, whichever is wrong, case by case; the line-swell check reads a fixture inside the repo.
- **Acceptance:** `for f in $(find src -name "*.check.mjs"); do node $f; done` exits 0 for all 21.

## W3 — Stroke and corners

### 3.1 — Join on a variable-width stroke — ✅ built 2026-11-28
- Join and Miter angle are greyed when a width profile is set, because the outline is sampled. The outline takes the join at each corner.
- **Acceptance:** an L-shaped path of weight 20 with a width profile shows a square outer corner at miter, an arc at round and a cut at bevel (corner pixel filled, arc radius 10 within 1, cut present), on stage and export; Join is pressable with a profile set.

### 3.2 — A rounded corner beside a curve — ✅ built 2026-11-28
- Corner radius on a node works only between two straight sides. It works beside a curved side too.
- **Acceptance:** radius 20 on a node between a straight and a curved segment leaves a fillet tangent to both (the outline's direction changes by under 2 degrees at each joint) and the node count unchanged.

### 3.3 — Blend between shapes with different hole counts — ✅ built 2026-11-28
- A blend between two layers whose hole counts differ draws its steps solid.
- **Acceptance:** a blend from a ring (1 hole) to a disc (0 holes) in 5 steps shows the hole shrinking step by step (hole area strictly falling, last step 0), on stage and export.

### 3.4 — A check for the stroke maths — ✅ built 2026-11-28
- `compose/stroke.js` has no runnable check (its imports do not load under node). It gets one, loaded the way `shapeMath.check.mjs` is.
- **Acceptance:** the check asserts 110 / 100 / 120 for Center / Inside / Outside on a 100 square of weight 10 and passes.

## W4 — Auto layout, the rest

### 4.1 — What was left out — ✅ built 2026-11-28
- A group can be an auto layout container, not only a frame.
- Wrap has its own gap between lines, as Figma's (two values).
- A layer dropped into a stack joins where the pointer is, not at the end.
- Hug is offered only where it means something (text, containers), not on a plain rectangle where it acts as fixed.
- A rotated frame lays its children out in its own turned space.
- The W and H sizing dropdowns can be told apart (each labelled or placed with its field), after they were stacked as two identical rows.
- **Acceptance:** Shift+A on a group leaves a group with auto layout (type unchanged) whose children sit at 20, 130, 240 for gap 10 padding 20; wrap with gap 10 and line gap 30 puts the second line 30 below the first; a layer dropped between the first and second child becomes index 1; a rectangle child's sizing menu has 2 entries and a text child's 3; in a frame turned 30 degrees the children's centres lie on a line at 30 degrees (within 0.5); each sizing dropdown has an accessible name naming its axis.

## W5 — Small ends

### 5.1 — The right-click row Add motion — ✅ built 2026-11-28
- It opens the Motion window today. In fxr a layer's motion is its animation: the row selects the layer and opens the place its motion is edited, with that layer's first animatable value ready to bind.
- **Acceptance:** after Add motion on a rectangle, the motion editor is open for that layer (its id in the editor's target) and 1 press there adds a motion to it; 1 undo removes it.

### 5.2 — Phone leftovers — ✅ built 2026-11-28
- The Library's RANDOMISER tab text is 2 px wider than its tab at 390.
- Settings opened over the Editor on a phone keeps 24 pt controls.
- **Acceptance:** at 390 wide 0 tab labels wider than their tab on Library; Settings over `#/editor` on a phone has 0 controls under 44 pt.
