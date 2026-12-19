# Plan — the tools audited: Type, the Tuner, the generators, and the screens beside them

**Raised:** 2026-12-17, the user. Points verbatim, numbered here:
- P1: *"next I think we should look at typelab, generators, tuner, other you think off"*
- P2: *"can we make it better features and ui?"*
- P3: *"can we audit for fixes and improvements"*
- P4: *"and send ticket back to ds about mobile work they should take and ship"*

**Status:** GO, 2026-12-17: *"if u have work then do it dont stop until done"*, said in answer to the two proposals (1.3, 3.6), which are taken as ruled yes. P4 is done (W8). **Built 2026-12-17:** every phase of fxr's own. Open with KOL: 2.7, 4.3 and W8's returns; W6 is parked.
**Shape:** W › phase › list. A phase marked **(mine)** is the agent's suggestion, not his ask; the fixes are findings of the audit he asked for.
**Laws carried:** KOL draws the controls, fxr owns its engines; a KOL control is never patched here. User-facing text is kept unless a phase says otherwise. Type stays a stroke model: Dylgjur gives numbers to aim at, never its outlines (plan 87). Plan 103's open phases stay in plan 103.
**How a phase closes:** its acceptance line is met and the docs it touches are corrected in the same change. One browser look when the plan closes, light and dark; motion closes on a recording.

## What was audited, 2026-12-17

Eleven screens opened at 1440 by 900, four at 1024 by 768, seven at 390 by 844; the 487 presets drawn on a 2D canvas out of 581 were timed and compared. The 94 others draw another way and were not tested. Working files: `_local/tmp/062-tools-audit/`. Pictures: `_local/screenshots/108-tools-audit-type-tuner-monitor.png` and `109-tools-audit-deck-randomiser-morph-write.png`.

| Held up | |
|---|---|
| Page errors | None on any screen |
| Presets that fail or draw nothing | None of 487 |
| Monitor's rack | 53 to 60 frames a second on four patches |
| Type at rest | 60 frames a second |

## W1 — The Tuner says what it draws (P1, P3)

### 1.1 — The sliders and the form disagree on a roll — ✅ built 2026-12-17

- Cause: a roll sets the measures itself (`systemMeasures`), while the rail shows the saved ones. On roll 3 the rail says angle -72 and the board draws -60.
- A slider moved on a roll does nothing: `y` and `angle` changed by hand gave the same measures. Only a dragged handle gets it right (`systemDragWrite`, `src/tune/TunePanel.jsx`).
- The rail shows the roll's measures, and a moved slider writes through the same path as a handle.

**Acceptance:** on each of the 24 rolls every Measures, Arcs, Parts and Layout row equals `systemMeasures`; moving any one changes the form and leaves the others' values as drawn.

### 1.2 — Redo — ✅ built 2026-12-17

- Cause: the Tuner's history keeps only the past (`src/tune/tune.js:120`), so one press too many loses the work.

**Acceptance:** ten changes, ten undos and ten redos with Cmd+Shift+Z end on the same settings.

### 1.3 — The labels are the engine's names — ✅ built 2026-12-17

- `axisAt`, `footAt`, `x`, `y` and a lowercase `random` are read off the engine's spec (`systemSpec`). The same rail also has "Show" and "Construction".
- Proposed: plain words in sentence case ("Foot position", "Axis position"), the engine's names untouched. He rules the list before it is built.

**Acceptance:** no row label holds a camel-cased word or starts in lowercase, and a form saved before opens the same.

### 1.4 — Use in a design (mine) — ✅ built 2026-12-17

- The Editor can send a shape to the Tuner, but a form made in the Tuner leaves only as a download.
- A row in the form's menu and in Export puts the form into a new design as an editable path.

**Acceptance:** the path in the design matches the exported SVG's path within 0.5 px.

### 1.5 — A form that moves (mine) — ✅ built 2026-12-17

- The measures are numbers, so two rolls can be blended: the form goes from one to the other and back.
- The stage gets Play and a length, and Export gets MP4 and GIF through the Editor's exporter.

**Acceptance:** a recording of a 4 second loop between two rolls, its last frame meeting its first.

Measured: 120 frames, 4.000 s, as MP4 and GIF; 60 frames a second on the stage. The circles and bars move, not the outline, so the 24 rolls' ends are the engine's own marks.

## W2 — Type makes a font (P1, P2)

### 2.1 — Export a font file (mine) — ✅ built 2026-12-17

- Cause: Type exports an SVG of the string and a Glyphs file, so nothing made here can be typed with.
- An OTF is written from the glyph outlines, metrics, side-bearings and Unicode values already in the file.

**Acceptance:** the exported file installs in Font Book without a warning, and `hello` set in it overlaps Type's own SVG within 1 unit in 1000.

### 2.2 — Kerning (mine) — ✅ built 2026-12-17

- Cause: the project has side-bearings and no pairs; nothing in `src/typelab/` reads or writes kerning.
- A pair value sits between the two letters in the edit view, is kept in the file and goes out in the OTF and Glyphs files.

**Acceptance:** a pair set to -40 moves the second letter 40 units in the view, the SVG, the Glyphs file and the OTF.

### 2.3 — Easing in Animate — ✅ built 2026-12-17

- Cause: the curves are written (`src/typelab/motion.js`, six of them) and no control picks one, so every key is linear.
- A key on the timeline gets the six in its menu.

**Acceptance:** each of the six gives its own value halfway between two keys, and the choice is there after a reload. (Checked a quarter in: halfway, three of the six curves meet.)

### 2.4 — Export the animation (mine) — ✅ built 2026-12-17

- Cause: in Animate, Export still writes one SVG at the playhead.
- MP4 and GIF through the Editor's exporter, at the clip's length.

**Acceptance:** a 4 second clip exports with 120 frames at 30 a second, the first frame equal to the canvas at 0.

### 2.5 — Delete a knot — ✅ built 2026-12-17

- Cause: the Knot tool adds and has no way to take away (a known limit in `docs/documentation/14-type/05-knots-ends-and-corners.md`).

**Acceptance:** Delete removes the picked knots in one undo step, and a line never goes under two knots.

### 2.6 — A text to judge by (mine) — ✅ built 2026-12-17

- One word on a canvas does not show how a font reads. A Proof view sets a paragraph at 12, 16, 24 and 72 in the live letters.

**Acceptance:** a change of weight shows in the Proof view within 100 ms.

Measured in the built app: 64 to 79 ms. The dev server builds each letter twice and takes 109 to 117.

### 2.7 — Two things overlap at 1024 — with KOL, ticket `TypeZoomStepperUnderDock`

- The dock covers the minus of the zoom stepper at 1024 by 768.

**Acceptance:** at 1024 wide no two controls' boxes cross, with both rails open.

## W3 — The generators do what their names say (P1, P3)

### 3.1 — Still pieces look like loops in the catalog — ✅ built 2026-12-17

- Cause: a preset that does not move carries no mark, so the catalog offers it as a loop. Fifty-four of Line Swell's stand still, "Wave loop" and "Keys loop" among them, and four of the shapes.
- "Wave loop" and "Keys loop" get motion through plan 104's motion settings. The others are marked still.

**Acceptance:** every preset either changes over its loop or is marked still, and a check in the repo draws each one and fails on a new one that is neither.

### 3.2 — Loops that jump at the end — DROPPED: no fault found

- Ten pieces measured as jumping, and all ten do it by design. Nine are an oscilloscope whose trace sweeps and starts over, and "Hand-drawn" redraws itself four times a loop (`src/loops/distress/engine.js:158`).
- The Penrose and Abstract pieces were not judged: they are simulations, and a test that draws single frames says nothing about them.

### 3.3 — Five pieces too slow to play — ✅ built 2026-12-17

- Measured at 540 by 675, half the export size: Glyph vortex n 539 ms a frame, Glyph vortex 147, Obstacle flow dense 30, Dense 25, Voronoi pulse fine 24.
- Each is profiled before anything is changed.

**Acceptance:** each under 16 ms a frame at 540 by 675, its picture matching today's.

### 3.4 — Simulations run at the screen's speed — ✅ built 2026-12-17

- Cause: the Abstract pieces step once per draw (`src/loops/abstract/presets.js`), so a 120 Hz screen plays them twice as fast as a 60 Hz one.

**Acceptance:** after 4 seconds at 60 and at 120 draws a second the piece has taken the same number of steps.

### 3.5 — Effects' Dither row opens a moire — ✅ built 2026-12-17

- Cause: the row's preset is a Pattern, not a dither.

**Acceptance:** the row opens a dither, and every row in Effects opens the effect it names.

### 3.6 — The Randomiser's window covers the picture — ✅ built 2026-12-17

- On a desk its window sits on the middle of the piece being rolled.
- Proposed: the Randomiser is a tab in Labs' right rail on a desk too, as he ruled for the phone (plan 103 4.1). One place, and the picture is whole.

**Acceptance:** with the rolls open no control covers the picture at 1440 by 900, and `#/randomiser` still opens the rolls.

### 3.7 — Four at once (mine) — ✅ built 2026-12-17

- Roll gives one picture at a time, so a better one is lost to the next press. A grid shows the piece and eight variations of it; a press on one makes it the piece and draws eight more round it.

**Acceptance:** nine live tiles hold 30 frames a second on this machine, and a press keeps the picked tile's exact settings.

Measured: the screen holds 37 to 60 with nine playing; most pieces' tiles run at 34 to 60. The heavy ones (reaction diffusion, growing line, dense scanlines, dense obstacle flow) take turns, so their tiles move 4 to 16 times a second and the screen never waits for them.

## W4 — Morph, Monitor and Decks (P1)

### 4.1 — Morph opens on a white page (mine) — ✅ built 2026-12-17

- A new Morph is an empty frame and a sentence. It opens on two steps with their picture on the stage.
- Not playing: his rule is "NEVER AUTO START, just start on play" (plan 49 10.1). The line here said "already playing" and missed it.

**Acceptance:** Morph opened fresh shows a picture and moves within a second of Play, and the first change replaces nothing the user made.

### 4.2 — Monitor hides its picture (mine) — ✅ built 2026-12-17

- Cause: the rack opens on clocks and sequencers, and the output is further down the rack.
- A small live output stays in a corner of the stage; a press goes to the module.

**Acceptance:** the output is in sight at any scroll of the rack, and the rack keeps 50 frames a second or more.

### 4.3 — The Patch module's Save is cut — with KOL, ticket `ModulePatchButtonsCut`

- The button reads "Sav" at the module's edge at 1440 and at 1024.

**Acceptance:** Load, Save and Clear are whole inside the module.

### 4.4 — Three unnamed buttons in Decks — DROPPED: each has its name and tip

- The walk read Background's three icon tabs as unnamed. It was wrong: the name sits on the icon inside the button, and the tip shows.

### 4.5 — Media asks with the browser's own dialogs — ✅ built 2026-12-17

- Cause: the Media screen logs that no `ModalProvider` is mounted above it, so rename and delete fall back to the browser's prompt and confirm.

**Acceptance:** Media opens with no such warning, and rename opens KOL's dialog.

## W5 — The checks tell the truth again (P3)

### 5.1 — Five checks fail — ✅ built 2026-12-17

- `pnpm checks` stops at the first failure, so the other four were never seen.
- Out of date: `names.check` reads a file that moved (`src/docs/Blocks.jsx`), and `spaces.check` says Write is desk only, against his ruling of 2026-12-09.
- A finding to fix: `tooltips.check`, the title on the Library (`src/editor/pages/Library.jsx:158`).
- Waiting on W8: `controls.check` counts the phone's ten plain buttons.
- `ownership.check` lists 173 names over its line: each is ruled in or moved.

**Acceptance:** `pnpm checks` runs every check, lists all failures at the end, and is green with nothing newly allowed except the phone parts named in W8.

## W6 — More tools on a phone (P1) — PARKED: waits for KOL's phone parts (W8)

### 6.1 — The Tuner on a phone (mine)

- Its 24 rolls, one board and six handles suit a finger, and today a phone is told it needs 768. It is built on the returned parts, never on a second copy of ours.

**Acceptance:** at 390 a roll, a dragged handle and an export work with the rail at each of its three rests.

## W7 — Not taken

- Type, Monitor and Decks on a phone: each needs a rail, a canvas and fine pointing at once.
- Glyphs' extra ends, Fit Curve and Dimensions stay parked in plan 95.

## W8 — The mobile work to KOL (P4) — ✅ filed 2026-12-17

Seven specs in `kol-ds-ui/lobby/inbox/`, each with a receipt in `lobby/outbox/`.

| Ticket | What KOL takes |
|---|---|
| `PhoneRail` | The one rail with three rests, swipe down anywhere, one slider in focus |
| `PhoneTopBar` | The bar with no band, each control on its own ground |
| `PhoneCatalog` | The list with a title that stays and a page in a row's place |
| `PhoneHoldButton` | A tap for the first choice, a hold for the list |
| `SliderTouchDrag` | The finger's slider, slower the further off the track |
| `PhoneControlSizes` | The one size table, the dropdown's arrows, windows at the foot |
| `MobileScreenSafeArea` | The fixed 47 at the top becomes the phone's own inset |

**When they return:** bump, swap ours for KOL's one part at a time, and move `src/editor/phone/`'s copies to `_local/retired/`.

**Acceptance:** `src/editor/phone/` holds only what is fxr's (the roll, the touch pair, the places), and `controls.check` counts no plain button there.

## Order

1. **The wrong things first:** 1.1, 3.5, 4.3, 4.4, 4.5, 2.7, 5.1.
2. **What the tools lack:** 1.2, 2.3, 2.5, 3.1, 3.4, 3.3.
3. **The big ones, one at a time:** 2.1, 2.2, 3.7, 1.4, 4.1, 4.2, 2.4, 1.5, 2.6.
4. **On his ruling:** 1.3 and 3.6.
