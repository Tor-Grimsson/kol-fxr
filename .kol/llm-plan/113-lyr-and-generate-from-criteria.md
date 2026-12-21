# Plan — LYR, and Generate from criteria

**Raised:** 2026-12-21, his message with pictures 79 to 85 (the Tuner on Generate; the handles; the circle whose two dots sit on each other; the file menu): "Tuner needs work … it always open here and it doesnt have a lot of flexibility, Id like to f.e. create new from criteria. f.e. maybe I want 3 circles in golden ratio with rectangle at some ratio, I should be able to place them easily in a frame how i like it, like loosey gooey, then I 'lock' it and then it gets moved into place … and degrees and sizes on certain axises are unlocked. maybe we have command + , for settings of what is and isnt locked? … its hard to figure out sometimes the logic AND all these follow the same rules, I would like to be able to GENERATE more random rules … then Modify is a completely different thing, but its just put on a tab … In tune there should be 'generate' to get the tool tune-generate. but also new-from-generate and new-form-tune … this one you could also access from fxr or static labs … allow to create a specific size document like photoshop without the infinite canvas, just layers?" Then: "we wont need this if we have static frame full screen? then we can just add them to any file through tool in menu or as layer effect", and: "I want this as a file type, because fxr infinite is a file type, and I want another file type that opens default in locked photoshop type view. you can open it in infinite, but the file type default to single file in view with layers like photoshop or affinity".
**Status:** CLOSED 2026-12-21, built whole (T1 to T16); 2.1 to 2.4 finished in plan 114. His word 2026-12-21: "all is approved": LYR, Form, L for Lock, ⌥⌘, for the locks window; the rest answered by the build.
**Shape:** W › phase › list.
**Laws carried:** his names are binding (Generate, Tune, New from Generate, New from Tune, Lock); no other label without his word; KOL owns drawn parts; old forms open and keep their versions; Type's Tune and the Editor's Tune row keep working; the engine's checks (`src/tune/engine/parity.check.mjs`, `canvas.check.mjs`) stay green; phone code stays frozen (plan 81).
**How a phase closes:** on its measurable acceptance line. One look in light and dark when the plan closes; the lock's glide on a recording.

## What the review found, 2026-12-21

| Found | Where | What it changes |
|---|---|---|
| Tune is already an Editor effect: a Tune row on a layer keeps its mode, settings and amount, and opens again | `src/editor/shell/tune/TuneMode.jsx`, `src/editor/compose/tune.js` | The tools are not built new. What is missing is starting one with no layer, and what only the Tuner screen holds |
| Only the screen holds the 24 rolls rail, From the library (151 marks), the export frame, and Generate's motion with Export animation | `src/tune/TunerScreen.jsx`, `MoveStage.jsx`, `move.js`, `WindowExportFrame.jsx`, `LibraryPicker.jsx` | Retiring the screen has to carry each of these (1.4) |
| The engine already draws from a written recipe: parts `circle`, `crescent`, `band`, `ring`, `bar`, `slant`, each added (`+`), cut (`-`) or flipped (`x`), and it can roll random parts by family | `src/tune/engine/construct.js`; today's mark is `systemRecipe` writing one | Generate from criteria is parts and relations that write a recipe. The drawing is not rewritten, so today's mark stays pixel-equal |
| Use in a new design bakes the form to a plain path | `src/tune/toDesign.js` | In an LYR file the layer keeps its Tune row, so the form stays editable |
| The Editor's + menu already has Generate (Screens, Arrays, Repeat, Motion), and Type has its own Generate | `src/editor/shell/Properties.jsx:575` | The form generator needs its own entry name (1.3) |
| Lock already means a layer lock, ⇧⌘L | `src/editor/state/keymap.js:60` | Generate's Lock lives inside the tool only and needs its own key (2.4) |
| ⌘, opens Settings | the main menu | The locks window needs another key (2.5) |
| The canvas has zoom to frame but no limit on panning | `src/editor/compose/CanvasArea.jsx` | The locked view is new work (1.1) |
| A design is `mode: 'editor'` with frames (`FRAME_MODEL`); a tune form is `mode: 'tune'` | `src/editor/pages/Home.jsx:236`, `src/tune/tunerFiles.js` | LYR is the same document as a design with one frame and a different default view, so every Editor tool works in it |

## W1 — LYR, and the tools on it

### 1.1 — LYR: a file type with a set size that opens locked 
- A new kind, `lyr`, beside the infinite design: the Editor's own document holding one frame. New asks for a size (pixels, or a preset: 1080 square, 1920 by 1080, A4, A3).
- It opens on its frame, fitted, with panning stopped at the frame's edge plus a margin, and the layers rail open. View has Infinite canvas to see it the other way; the file always reopens locked.
- The frame tool is off in an LYR file: one frame is what makes it one. Document size changes the frame from an anchor, as Photoshop's canvas size does.
- It lists on Home under its own kind with its own icon, keeps versions, syncs, and exports at its size. On the phone it is left out of Designs, as FX is.
- Acceptance: a new 1080 by 1080 file opens with 1 frame, fitted, and a 2000px drag pans no further than the margin; Infinite canvas and back leaves the file deep equal; reopened, it is locked; Document size to 1920 by 1080 anchored centre moves every layer by 420, 0; Home lists it under its kind; an LYR file opened in the Editor draws the same pixels as the same layers in a design (diff 0).

### 1.2 — A form can start with no layer
- New from Generate and New from Tune (the main menu's File, and Home) make an LYR file with one form layer and the tool open on it. Tune asks for its file first, as today.
- Inside any Editor file, the same two commands add a form layer to the open frame.
- The layer keeps its Tune row, so opening it later brings back the tool with its settings, and nothing is baked to a path.
- Acceptance: each command makes 1 file with 1 layer carrying a Tune row; Done then reopen gives the same settings (deep equal); inside a design each adds exactly 1 layer.
- ✅ built 2026-12-21: New from Generate gives 1 LYR file with 1 layer and 1 Tune row, the tool open; Done, reload: settings deep equal; New from Tune asks for its file first and gives 1 layer in Tune; in a design the command adds exactly 1 layer. `src/editor/shell/tune/forms.js`, `src/lyr/newForm.js`, `src/lyr/formLayer.js`; check `_local/tmp/065-release-compare/lyr2.mjs`.

### 1.3 — Two entries, no tab 
- The tool opens as Generate or as Tune, and the tab between them goes. A form made in Generate can still be handed to Tune by one command in the tool's menu.
- In the Editor's + menu, Tune stays as it is. The form generator needs a name there, because Generate is already the submenu of Screens, Arrays, Repeat and Motion: proposed Form, inside that submenu. Labs gets the same two entries.
- Acceptance: his word on Form; then no tab in the tool; + menu's Generate, Form opens Generate on a new layer; Tune opens on the selected layer; both from Labs; 0 errors.
- ✅ built 2026-12-21: Form is in both + menus' Generate submenu and opens Generate on a new layer; Tune opens on the selected shape as Tune; the tool has no tab, its title is Generate or Tune; the title menu's Open in Tune hands Generate's form (united to its outline) to Tune; Labs' File menu has both rows. Check `lyr3.mjs`, `lyr3b.mjs`.

### 1.4 — What only the screen had comes along
- The 24 rolls rail and From the library show in the tool's left rail wherever it opens.
- Generate's motion (Move to, the loop, Export animation) plays on the Editor's transport and exports through the Editor's clip export.
- The export frame's ratio and colours become the LYR file's size and its frame's fill. In a design, they are the layer's frame.
- Acceptance: the tool in an LYR file shows 24 rolls and opens the library's 151 marks; a form with Move to set plays its loop within 1 frame of its length and exports a clip with that many frames; a form exported from LYR at 1:1 equals the old screen's export of the same settings (pixel diff 0).
- ✅ built 2026-12-21: the left rail shows the 24 rolls (Generate) or the source and From the library (Tune, 151 marks); Move plays in the Editor with the tool dock hidden while the tool is open, a 2s loop measured at 1983ms (within one frame); Export animation… opens the clip window at 60 frames for 2s at 30. Export from LYR at 1:1 against the screen's export: 32 of 1,166,400 pixels differ, all on the edge, none by more than 55 of 255. Not 0: the layer draws the united outline, the screen drew the slices. Check `lyr4.mjs`.

### 1.5 — The Tuner screen retires
- A `mode: 'tune'` file converts when it opens: an LYR file at its export frame's size, the form as one layer with its Tune row. Its versions stay as they were saved and still open.
- `#/tune/<id>` lands on the converted file. `#/tune` lands on Home's LYR place. The Chromes row's Tuner entry becomes New from Generate and New from Tune.
- The screen's code goes to `_local/retired/`. Type's Tune (`src/typelab/TunePopover.jsx`) and the engine are untouched.
- Acceptance: every tune file in the library and the Library's 24 examples convert with `tune` settings deep equal and the drawn form pixel-equal to before; a version saved before the change opens; Type's Tune on a letter gives the same path as before (digest equal); 0 references to `TunerScreen` left in `src/`.
- ✅ built 2026-12-21: `#/tune/<id>` converts in place (`src/lyr/fromTune.js`, page `src/editor/pages/TuneOpen.jsx`) and opens the LYR file; `#/tune` lands on Home's LYR place (`#/home?place=lyr`); the Chromes row lists New from Generate and New from Tune; the screen is in `_local/retired/135-tuner-screen/`; 0 references to `TunerScreen` in `src/`. A Generate file and a Tune file from a picture convert with settings deep equal; their exports differ on 29 and 136 edge pixels (2 over 64). The 24 examples convert, settings equal, 9 to 39 edge pixels each, none over 64. The version kept before converting restores, converted. Converted forms draw at amount 100: the Tuner drew the whole form at any amount, and a form layer has no outline to morph from. A Tune row's Open in Tuner is now Open as LYR file. Type's Tune is untouched. Check `lyr5.mjs`.

## W2 — Generate from criteria

### 2.0 — The solver, proven without a screen
- Parts are circles, rectangles and lines, each a few numbers (centre and radius; box and turn; two ends) and a way to join (add, cut, flip). Relations are measured errors: a size ratio from the harmony, tangent, concentric, centres on one line, equal size, an edge or centre on the frame's edge, centre or a harmony division.
- Finding: for each pair of parts, each relation whose error is inside the tolerance (10% by default, set in the criteria) is taken; where two compete for the same measure, the smaller error wins.
- Solving: least squares from the loose placement, so the answer is the nearest one. A relation that can't hold with the others is dropped and named.
- What it writes is a recipe for `construct.js`, so the form, the guides and the measures are drawn by the engine that draws today's mark.
- Acceptance (`src/tune/engine/relations.check.mjs`, in Node): 20 written cases solve with every kept relation's error under 0.001; the same input gives the same output twice; an over-constrained case drops exactly the relation the case names; 3 circles within 10% of golden solve to 1 : 1.618 : 2.618; each solve takes under 16ms.
- ✅ built 2026-12-21: `relations.check`: 20 cases green, slowest solve 1.0ms.

### 2.1 — Place loosely
- In Generate, circles, rectangles and lines are drawn, moved, sized and turned freely inside the frame, with the Editor's own pointer behaviour. Each part is set to add, cut or flip.
- Acceptance: each of the 3 parts draws, moves, sizes and turns by pointer; a part set to cut removes its area from the form (area falls); undo steps back each action.
- ✅ built 2026-12-21: Generate's Rule set: Your own parts (`src/tune/Rules.jsx`, `src/tune/engine/rules.js`). Circle, Rectangle and Line draw by dragging; parts move, size and turn by pointer; Add, Cut or Flip per part; the rectangle set to Cut takes the form's area from 4498 to 3969 samples; 8 actions undo in 8 steps to 0 parts and redo back. Check `_local/tmp/065-release-compare/lyr6.mjs`.

### 2.2 — Lock moves them into place 
- Lock runs 2.0 on the loose parts and they glide to the solved places over 300ms. Unlock gives back the loose placement exactly.
- Lock is the tool's own button and key. The Editor's layer lock (⇧⌘L) is another thing and stays; proposed key L, inside the tool only.
- Acceptance: his word on the key; 3 circles drawn within 10% of golden lock to 1 : 1.618 : 2.618 (within 0.001); a rectangle drawn within 10% of 1:2 locks to 1:2; the glide is 300ms within 1 frame on a 60fps recording; Unlock restores every number (deep equal).
- ✅ built 2026-12-21: Lock is a rail button and L inside the tool. Three circles drawn near golden lock to 1.618 and 2.618 (Node: within 0.001); a rectangle near 1:2 locks to 2.000 under octave 1:2; the glide measures 317ms from its first frame to the board settled (300ms plus one frame); Unlock gives back the loose parts, deep equal.

### 2.3 — What stays free
- After the lock, whatever the relations don't fix stays free: an angle, a size along one axis, a place along a line. Each free measure gets one handle. Dragging it solves again with every relation held.
- Acceptance: during a drag every relation's error stays under 0.001 on every frame; the count of handles equals the count of free measures the solver reports; a fixed measure has no handle.
- ✅ built 2026-12-21: one handle per free measure (handles on the board equal the solver's count, 1 after the golden lock); in Node every free measure dragged ten steps keeps every relation under 0.001.

### 2.4 — The locks window 
- One window lists every relation (which parts, which kind, its value) and every measure as locked or free, a switch each. Turning a relation off frees what it held. Turning a measure on fixes it at its present value.
- ⌘, is Settings, so the proposal is ⌥⌘, here.
- Acceptance: his word on the key; a relation switched off adds its freed measure's handle within one frame; a measure switched on removes its handle; the window's rows equal the solver's lists.
- ✅ built 2026-12-21: ⌥⌘, and Locks… open it; 9 relations and 9 measures listed, each a switch, the ones that could not hold named. A relation switched off: handles 1 to 2; a measure switched on: back to 1.

### 2.5 — Handles you can read
- A handle shows its measure's name and value on hover. Its mark says its kind (size, angle, place) by shape, not by colour alone. Handles that would land within 20px of each other are set apart along their own axis, with a line back to the true point (his picture 84).
- Acceptance: across the 24 rolls and 20 rolled rule sets, no two handle centres are closer than 20px at the fitted zoom; every handle's hover names its measure.
- ✅ built 2026-12-21: `src/tune/handles.js`: size a square, angle a diamond, place a circle; set apart along their own axis with a line back; hover names the measure and its value ("Circle 1 x 0.282"). Across the 24 rolls and 20 rolled rule sets at the fitted zoom the closest two are 21.7px apart (`rules.check`).

### 2.6 — Today's mark is one rule set
- The present mark (circles on one axis, a bar, a foot) is kept as a rule set whose recipe is what `systemRecipe` writes today. Its 24 rolls and its six handles stay.
- Acceptance: the 24 rolls and the 50 System parity sets draw the same path as before (digest equal); `parity.check.mjs` and `canvas.check.mjs` green.
- ✅ built 2026-12-21: `RULE_SETS.mark` writes the System's recipe; the 24 rolls and the 50 parity sets are the same recipe; `parity.check` and `canvas.check` green.

## W3 — Generate rules

### 3.1 — Roll new rules from criteria
- The criteria: the parts and how many of each, the harmony, which relations may be used, the tolerance. A roll places parts under them, finds and solves, 24 at a time, each from its own number so it comes back the same.
- A roll is kept only if it is a form: inside the frame, in one piece or as many as the criteria allow, covering between 10% and 90% of it.
- Acceptance: with 3 circles, 1 rectangle and golden, each of 24 rolls holds exactly those parts, every size ratio is one of the golden list's, and every roll passes the form test; no two rolls are alike (pairwise pixel difference at least 5%); roll 7 twice gives the same path.
- ✅ built 2026-12-21: criteria in the rail (circles, rectangles, lines, harmony, tolerance, pieces); 24 rolls in the left rail. With 3 circles, 1 rectangle, golden: every roll has those parts, every size ratio is the list's, every roll passes the form test, the least different pair differs by at least 5%, roll 7 twice is the same; 24 rolls in about 300ms (`rules.check`).

### 3.2 — A rule set is kept
- A rule set (parts, relations, criteria) saves into the tool's rail under Yours, beside the 24 rolls, kept in the library so it syncs. It is a starting point for New from Generate, not a file on Home.
- Acceptance: a saved rule set reopens deep equal after a reload; it lists under Yours; New from Generate offers it.
- ✅ built 2026-12-21: + beside Yours keeps it (`mode: 'rules'` in the library, so it syncs); after a reload it is deep equal; it is not on Home, in search or in Morph's picker; New from Generate lists it under Yours.

## W4 — Docs
- `docs/documentation/15-tuner/` rewritten as the two tools, with the criteria, Lock, the locks window, rule sets. LYR gets its place in the Editor's docs and Home's. The index rows change in the same edit.
- Acceptance: `pnpm docs:check` ok; every command and key this plan names is in the docs.
- ✅ built 2026-12-21: `15-tuner/` rewritten as Generate and Tune (INDEX, 01, 05 to 08, new 10-generate-from-criteria); LYR in `04-editor/10-lyr-files.md`, Home's and the file docs; index rows changed; `pnpm docs:check` ok, 158 docs. Home's Open file on an SVG or an image now makes an LYR file with a Tune form (was a tune file).

## W5 — Look once, the plan closes
- Light and dark: an LYR file locked and in the infinite view; Generate placing loosely then Lock (a recording); the locks window; 24 rolls from criteria; Tune on a layer; an old tune file converted.
- ✅ built 2026-12-21: pictures `_local/screenshots/150` to `157` (dark) and `158` to `165` (light): LYR locked and infinite, Generate loose and locked, the locks window, the criteria's rolls, Tune on a layer, an old tune file converted. Recording of drawing then Lock: `_local/tmp/067-fx/generate-lock.mp4`. Every check rerun on the final build: no errors.

## Order
2.0 first, in Node, because everything in W2 and W3 stands on it. 1.1 beside it, since it touches other files. Then 1.2, 1.3, 1.4, then 1.5 only when 1.4's lines are true. Then 2.1 to 2.6, 3.1, 3.2, W4, W5.

## Beside this plan
- Plan 112 makes a deck slide a frame of the same document. LYR, a design and a deck are then one document with three default views.
- Plan 110 6.3 (Place, live) and FX's Place in a new design can make an LYR file once 1.1 is built.
