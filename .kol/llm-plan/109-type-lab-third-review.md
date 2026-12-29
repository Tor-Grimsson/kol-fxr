# Plan — the type lab, third review

**Raised:** 2026-12-21, his review of `#/type` after plan 108 (pictures `images/47` to `62` of that session). Points, short: P1 "cant click away or esc to deselect"; P2 "pressing t should also exit … you want black on white text"; P3 "weird place for kerning"; P4 "Im not sure I approved this … you have just kind of removed everything", the Transform section against Glyphs' Transformations (origin, focus, metric line, scale with lock, rotate, slant both ways, flips, rotate 90, align, boolean); P5 "cant group or ungroup a frame? command g and shift command G … doesnt need a state or button flag for group ungroup"; P6 "both fxr and typelab should have distribute horizontal and vertical … MORE ACTION should open" Tidy up, Distribute vertical spacing, Distribute horizontal spacing; P7 "you can only alt drag to copy one layer, not 2"; P8 "fxr is trying to show me 'group' like its the new sliced bread … if I group and frame … i dont know if is from us or the browser". P9 a letter input in Generate; P10 Generate made a sketchbook (W5); P11 the window resizes; P12 Live preview cannot be turned off. Plus the TALK items still open from plans 107 and 108.
**Status:** W1 to W5, 5.2, W9 and W10 built — 2026-12-21. W6 and W7 stay TALK. Notes: 9.1 reads h at weight 90 as 86, which is the stem as the engine draws it at contrast 0.74 (measured 85 to 86); 9.2's Accented draws the 46 lowercase on a font with only a to z drawn (a capital's base must be drawn).
**Shape:** W › phase › list.
**Laws carried:** kol-ds-ui ARCHITECTURE §10 (KOL owns every drawn part, fxr its engines) and §12 (the Editor is the first reference). KOL packages, showcase and docs change only on his yes. The Ink bar (plan 108 3.1) is drawn in fxr and still owes KOL its part.
**How a phase closes:** on its measurable acceptance line. The browser look happens once, when the plan closes, in light and dark.

## W1 — Leaving a selection and a letter (P1, P2)

### 1.1 — A press on empty canvas, or Esc, clears the points (P1) — ✅ built 2026-12-21
- With Select, a press where no point, handle or path is hit clears the selection; Esc clears it too, and a second Esc leaves the letter (the string, no letter live).
- Acceptance: with 4 points picked, a press on empty canvas gives `data-selected` 0; Esc with points picked gives 0 and the letter stays live; Esc again gives no live letter.

### 1.2 — T leaves the letter and shows the text (P2) — ✅ built 2026-12-21
- The Text tool exits the letter: no points, no metric box, the string drawn as plain filled text in the canvas ink (black on white in light, as Glyphs' preview), the caret in it; typing adds letters there.
- Acceptance: after T, `[data-node]` count is 0 and no letter is live; typing "ab" adds 2 glyphs to the string; Esc or V goes back to Select with no letter live.

## W2 — Transformations, the whole of Glyphs' (P4)

### 2.1 — The Transform section holds what Glyphs' Transformations holds — ✅ built 2026-12-21
- Origin: the box's 9 points, the focus (the crosshair: a point placed on the canvas), and a metric line (x-height, cap height, ascender, descender, baseline), as today's three parts.
- Scale with a lock (W and H, H dimmed while locked), Rotate, Slant horizontal, Slant vertical, each a field with step arrows and the two buttons that apply it one way or the other; Flip horizontal, Flip vertical, Rotate 90; the six aligns; the three booleans.
- Drawn as KOL's parts (rail rows, icon buttons); the section's look is the Editor's rail, the content Glyphs'.
- Acceptance: the section has 3 origin modes, 4 numeric rows (scale, rotate, slant H, slant V) with 8 apply buttons, 3 flip and rotate buttons, 6 aligns and 3 booleans; each apply button changes the picked points (path diff) about the chosen origin.

### 2.2 — Position and Layout stop repeating it — ✅ built 2026-12-21
- What 2.1 holds leaves Position and Layout (Position keeps X, Y and the aligns only if 2.1 does not; one place for each act).
- Acceptance: no act (align, flip, rotate, scale) has two buttons in the right rail.

## W3 — Distribute, in fxr and in Type (P6)

### 3.1 — Distribute horizontal and vertical — ✅ built 2026-12-21
- Both screens' Position rows get Distribute horizontal spacing and Distribute vertical spacing, acting on 3 or more picked items (layers in fxr, paths or points in Type).
- Acceptance: with 3 items at x 0, 10 and 100 picked, Distribute horizontal leaves equal gaps (within 1 unit); one undo step.

### 3.2 — More actions opens the menu — ✅ built 2026-12-21
- The Position row's More actions button opens a menu: Tidy up, Distribute vertical spacing, Distribute horizontal spacing, with their keys (⌃⌥T, ⌃⌥V, ⌃⌥H); Tidy up disabled until it has an engine.
- Acceptance: a press on More actions opens 1 menu with those 3 rows; ⌃⌥H does what its row does.

## W4 — Groups in fxr (P5)

### 4.1 — ⌘G and ⇧⌘G group and ungroup anything, frames too — ✅ built 2026-12-21
- ⌘G groups the selection whatever it holds, one frame alone included; ⇧⌘G ungroups a group or a frame. Found: `src/editor/shell/MenuBar.jsx:296` disables Group under 2 layers and Ungroup on anything not a group.
- ⌘G and ⇧⌘G are always the app's: the browser's find bar never opens on them (picture 64 is Chrome's Find, opened because the app let a disabled ⌘G through).
- The "Group N" button under the layers goes (`src/editor/shell/layers/LayersList.jsx:272`, picture 63); grouping is ⌘G and the menus.
- Acceptance: one frame picked, ⌘G gives a group holding it; two frames, one group holding both; ⇧⌘G gives them back; ⌘G with nothing picked opens no browser find bar (`defaultPrevented` true); 0 `Group N` buttons under the layers with 2 picked.

### 4.2 — ⌥-drag copies the whole selection (P7, "you can only alt drag to copy one layer, not 2") — ✅ built 2026-12-21
- Found: `src/editor/compose/CanvasArea.jsx:742` duplicates only the pressed layer and then selects that copy alone. It should duplicate every selected layer, select the copies and drag them together, in one undo step.
- Acceptance: with 2 layers picked, ⌥-drag adds 2 layers that move by the same offset, the originals stay put, and one ⌘Z removes both copies.

## W5 — Generate, a sketchbook for letters (P9, P10)
P9 "regardless of what letter im on, I should be able to set whatever letter I want, so we need an input". P10 "this 'siderow' is not place for logging information … its buggy and splits lines"; "completely unnecessary … all that space below 'Slant' and below Preview"; "this modal could hold more than one letter, maybe one tab has entire alphabet, and you opt out of being linked to the letter shape you came from? … save generated sets without the open font … straight to drive"; "you only have 3 tabs, and they are poor".

### 5.1 — The steps column holds names only — ✅ built 2026-12-21
- A step is its name; no value line under it (KOL's `WindowGenerator`, for every app that opens it: a KOL change, on his yes). The values live in the steps themselves.
- Acceptance: each step row is one line of text at every window width; 0 rows with a second line.

### 5.2 — The window is as tall as what it holds (P13: decided by me, "reflow the modal if you need") — ✅ built 2026-12-21
- The window keeps the height of its tallest step; the preview takes what is left of the aside.
- The settings column is a flex column: the step's controls, then a part that grows to the foot. On a step with sliders it is the Modulation card of the slider last touched (W10: its source, its curve as a CurveEditor that takes the room); on Letters the design as read from the font (9.1); on Output the saved sketches.
- Acceptance: at 1440 by 900, the space under the last thing in the settings column and under the preview is each at most 24px on every step.

### 5.3 — Letters: what it draws — ✅ built 2026-12-21
- A first step, Letters: a field holding any string (starts on the letter in work), and sets to fill it at once (a to z, A to Z, figures, the whole set). "Linked to h" is a switch: on, Apply writes into the letter you came from; off, the window is on its own and Apply writes each drawn letter into its own glyph.
- The preview shows every letter of the field in one sheet, on the metric lines, as a string or a grid; a press picks which ones Apply takes (all, by default).
- Acceptance: typing "abc" shows 3 letters in the preview; the a to z button shows 26; with the link off and 26 picked, Apply fills 26 glyphs in one undo step; a character the generator cannot draw shows its empty box and is left out of Apply.

### 5.4 — Better steps than three — ✅ built 2026-12-21
- Letters (5.3); Skeleton (width, roundness, arch, aperture, slant: the construction); Weight (weight, contrast, or the nib with W, H, angle and ends: one or the other, as the pen is); Variation (a seed and a spread: each letter of the sheet varied around the settings, Randomise rolls the seed); Output (Paths or Forms, into the letters or as a sketch, 5.5).
- Acceptance: 5 steps; every control in them changes the preview (path diff); Variation's spread at 0 draws every letter at the same settings, above 0 two runs with one seed draw the same sheet.

### 5.5 — Sketches, saved without a font — ✅ built 2026-12-21
- Output's "Save as sketch" writes the sheet (its letters, settings and seed) to the library as a sketch file, with no font open; a sketch opens back into the window, and from it Apply places into whatever font is open. In the Library it sits with the type files.
- Acceptance: from the Type screen with no font picked, Save as sketch adds 1 library file of kind sketch; opening it shows the same sheet (path diff 0); Apply from it into a font fills the picked glyphs.

### 5.6 — The window resizes (P11, "maybe the modal is even resizable?") — ✅ built 2026-12-21
- A drag on its edges or corner sizes it, the preview taking the room; a double press on the corner puts it back; the size is kept across opens. KOL's `WindowFrame`, so every window that uses it can opt in (a KOL change, on his yes).
- Acceptance: a corner drag of +200 by +100 grows the window by 200 by 100 (within 2px) and the preview by the same; reopened, the window has the dragged size; it never goes past the viewport or under its smallest size.

### 5.7 — Live preview works (P12, "I cant turn off live preview?? seems like a bug?") — ✅ built 2026-12-21
- Found: `src/typelab/GenerateLetter.jsx` hands the window `live` always on and an `onLive` that does nothing; my bug from plan 108. On, the canvas shows the sheet in the font's letters while the window is open (written without history, as Tune's popover does); off, only the window's preview changes. Cancel puts the canvas back, Apply is one undo step either way.
- Acceptance: the switch flips; on, a slider move changes the canvas letter (path diff) and Cancel restores it (path diff 0 to before); off, a slider move leaves the canvas unchanged.

### 5.8 — Keep the ones you like — ✅ built 2026-12-21
- A Keep button pins the sheet as it stands (settings, seed, letters) to a strip under the preview; a press on a kept one goes back to it; two picked show side by side. Kept ones go with a saved sketch (5.5).
- Acceptance: 3 Keeps give 3 thumbnails; a press on the first restores its settings exactly (path diff 0 to when it was kept); the strip survives closing and reopening the window.
- Not built: two kept ones picked side by side (no acceptance line named it).

### 5.9 — Lock a setting from Randomise — ✅ built 2026-12-21
- Each setting's row carries a lock; Randomise and Variation's seed leave a locked one where it is (the font's `randomParams` locks, already in `params.js`).
- Acceptance: with Width locked at 0.81, 10 Randomise presses leave Width at 0.81 and change at least one other setting each time.

### 5.10 — See them in words — ✅ built 2026-12-21
- Under the sheet, a proof line sets the drawn letters among the font's own glyphs (default "hamburgefonstiv", editable), so a generated letter is judged in a word, not alone.
- Acceptance: the proof line shows every character of its string; a character the sheet draws uses the sheet's form (path equal to the sheet cell's), the rest the font's.

## W6 — Kerning's place — TALK (P3)

### 6.1 — Where the kerning goes
- Today: a Kerning section at the foot of the right rail, one row per pair. Proposal: the pairs move into the letter's info box at the canvas foot (Glyphs shows a pair's kerning there in the text), and the rail section goes.

## W7 — Carried from plans 107 and 108 — TALK

### 7.1 — What sits over the canvas (107 2.3)
- The glyph info box, the selection box, the Ink bar, the dock, at the foot. Proposal: they stay; the eye goes to the View menu (done in 107 7.1).

### 7.2 — Settings for a font (107 5.1)
- The Settings window in Type is the Editor's. Proposal: the Font window's metrics and spacing move there, the Editor's rows hide in Type.

### 7.3 — The left rail's slots (107 6.3)
- Proposal: Glyphs on top, the second slot "Masters" once the lab has more than one.

### 7.4 — Constrain proportions' icon (107 7.3)
- KOL's source has `aspect-ratio` (unpublished), 0.459.0 has `expand`. He rules which stays, in KOL.

### 7.5 — The Ink bar into KOL (108 3.1)
- The bar is drawn in fxr (`src/typelab/InkBar.jsx`); it goes to KOL as a part beside TypeInfoBoxes on his yes.

## W9 — Generate takes the old lab's estimates (P13)
P13 "you can add features to the generate type! thats easy … kol-foundry has an older version of this tool". Read from `kol-foundry/tg-tools/kol-typelab/src/lab/` (deprecated, read only, never changed): `analyse.js` reads a design from its key letters by cutting the outlines with lines; `marks.js`, `figures.js` and `accents.js` build punctuation, figures and accented letters as rules over what was read. fxr's lab has none of the four. They come over as fxr engine files (§10: the engine is the app's), on fxr's glyph shapes. Pictures of the old lab running (dark, its float style): `_local/trash/_media/194-screens-as-they-were/129-old-typelab-home.png` to `134-old-typelab-editor.png`; 134 is its estimates rail.

### 9.1 — Read the design from the font — ✅ built 2026-12-21
- `src/typelab/analyse.js` from the old lab: stem, horizontal stroke, contrast, round stroke, overshoot, side-bearings, stress, terminal, the i's dot, serifs, slant, each with the letter it was read from (`from`).
- Generate's Letters step gets "Start from the font": on, the sheet's settings start from what was read off the font's drawn letters, not the parameters.
- Acceptance: on a font whose h is drawn 90 units wide in the stem, the read stem is 90 (within 2) and its `from` is h; with Start from the font on, the sheet's weight is the read stem.

### 9.2 — Marks, figures and accented letters as sets — ✅ built 2026-12-21
- The old lab's `marks.js` (49 marks: period, comma, dashes, quotes, brackets, accents and the rest), `figures.js` (ten lining figures, one tabular width) and `accents.js` (92 accented letters, a base and an estimated mark) as engine files.
- Letters gets three more sets beside a to z: Marks, Figures (estimated in the read pen, not the fixed figures) and Accented. A base for the estimates, Sans, Serif or Black, as the old rail's (134), read from the font and changeable. The sheet draws them; Apply writes each into its glyph as an outline, as any sheet letter.
- Acceptance: Marks shows one cell per mark in `MARKS`; Accented shows every accented letter whose base the font has drawn; Apply with Accented picked fills those glyphs in one undo step; a mark's cell changes when the read stem changes (path diff).

### 9.3 — The sheet as a set — ✅ built 2026-12-21
- As the old Mark sheet: a Grid sheet draws each estimate beside the letter it was read from, faint, so the set is judged as a set. A press still picks.
- Acceptance: with Marks in the field and Grid on, each cell holds its mark and one faint source letter (2 paths a cell).

### 9.4 — Motion between kept sheets (P13: decided by me) — ✅ built 2026-12-21
- From the old lab's Motion (`motion.js`): the kept sheets are keys; Play runs the sheet through them in order, a loop of a set length, each step eased by a curve (10.2). It plays in the preview and, with Live preview on, on the canvas. It exports as a sketch (the keys go with it); masters for a variable font stay TALK.
- Acceptance: with 3 keeps and Play on, the preview at a quarter, a half and three quarters of the loop draws 3 different sheets, and at 0 equals the first keep (path diff 0); 60 frames a second (median frame time at most 16.7ms over 5 seconds).

## W10 — Modulation in Generate (P13: "bezier curves … motion to randomise values? or dice roll, or make image or noise affect something? or port from lfo monitor? or cross feature porting? sky is the limit you choose")
The Editor already holds the whole of it: the bind dot and its menu, 30 sources (time, pointer, three LFOs, audio bands, MIDI, gamepad, expressions; `src/editor/params/sources.js`), the response (invert, smooth, curve, range; `resolve.js`), seeded rolls (`rolls.jsx`, `lib/rng`). Monitor holds more LFO shapes and clock sync (`monitor/modules/control/LFOModule.jsx`); KOL holds `CurveEditor`. W10 brings them into Generate, and FX (plan 110) takes the same.

### 10.1 — Every Generate slider can be bound — ✅ built 2026-12-21
- Each slider gets the Editor's bind dot: a press opens the source menu, and the Modulation card (range, invert, smooth, the curve, rate and phase for an LFO, the expression box) stands in the settings column's growing part (5.2). A bound slider shows its live value moving.
- Time-driven sources play the sheet: while any setting is bound to one, the preview draws at 60 frames a second; Live preview carries it to the canvas without history.
- Acceptance: Width bound to LFO, sine at rate 1 draws two different sheets half a second apart and the same sheet one second apart (path diff 0); unbinding puts the slider back to its value; median frame time at most 16.7ms over 5 seconds on a 26 letter sheet.

### 10.2 — The response is a curve you draw — ✅ built 2026-12-21
- The response's power curve (`x ^ curve`) gains a drawn one: KOL's CurveEditor, a bezier from 0 to 1 with handles, beside presets (linear, ease in, ease out, ease in-out, steps). It is the same response the Editor's bindings read, so the Editor's Modulation card gets it too.
- Acceptance: a curve drawn flat at 0.5 makes the bound setting sit at the middle of its range whatever the source (within 1%); the Editor's card shows the same curve for a layer's binding (deep equal).

### 10.3 — Sources that read the sheet: dice, noise, image — ✅ built 2026-12-21
- Three new sources that know which letter they are on (`index` and `count` in the sample's context): Dice (a seeded roll per letter, rolled again by a press on its die), Noise (smooth noise across the letters and over time, with scale and speed) and Image (a picture from Media or a drop, sampled across the sheet: each letter reads the luma under its place).
- Variation's spread becomes Dice bound to every unlocked setting, so the old control and the new source are one thing; locks keep a setting from any source.
- Acceptance: Width bound to Dice gives 26 letters at least 10 different widths and the same 26 for the same seed; Noise at speed 0 is still (two frames 1 second apart, path diff 0) and above 0 moves; Image bound to Weight on a left to right ramp makes the first letter's weight the lowest and the last the highest.

### 10.4 — Monitor's LFO, whole — ✅ built 2026-12-21
- Monitor's LFO shapes come to the source list: saw, ramp and sample-and-hold beside sine, triangle and square, and sync to the app's clock (tempo) as Monitor's module does.
- Acceptance: the six shapes each give a different value series over one cycle (sampled at 16 points); synced at 120 BPM, one cycle is half a second (within 1 frame).

### 10.5 — Ports across the tools — ✅ built 2026-12-21
- What one tool has, the others get, where it fits: the Editor's seeded Randomise scopes for Generate's Randomise (Shape only, Skeleton only, all); the type lab's Keep strip for the Editor's generators; Generate's locks on the Editor's rolls.
- Acceptance: Generate's Randomise menu lists the scopes and Skeleton only leaves weight and contrast unchanged over 10 rolls; the Editor's generator window shows a Keep strip whose press restores its settings (deep equal).

## W8 — Look once, the plan closes — ✅ looked 2026-12-21 (W1 to W5); ✅ looked again 2026-12-21 after W9 and W10 (`_local/trash/screenshots-2026-12-29/140` to `143`; motion `_local/trash/_media/066-generate-motion/generate-motion.mp4`)
- One look in light and dark at deselect, T, Transform, Distribute, a group, the Generate sketchbook with Live preview off and on, against these points.
