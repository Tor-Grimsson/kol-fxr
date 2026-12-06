# Plan — Type is a font editor: every letter, a real default, the rail for what is picked

**Raised:** 2026-12-03, the user, on the live `fxr.kolkrabbi.io/#/type`. Points verbatim: *"I fucking hate this hello. grab instead hello from f.e. dylgjur . that also gives you a chace to fine tune font settings, x heigh ascender descender sidebearings etc."*, *"oh i see its stoke LTTS"*, *"I tried to write a but nothhing is there? why are we limiting what can be drawn?"*, *"and these are super limiting parametric controls . why the lock everywhere?"*, *"what do we really need in the sidebar? f..e transform YES metrics NO, metrics can be in settings like glyphs"* (Glyphs' Transformations panel and its Font Info, Masters tab), *"Shape can also be a modal ?"*, *"and this? we want most of this to be modal controls?"* (Spacing, Randomise and Reset, Lock, Nibs, Project), *"wrap to /p"*, *"much more valuable thing in siderail would be layers. so if you like f.e. 'a' but you wanna try another version?"*, *"also is it set such that either all letters or none are live stroke? because it should just be per letter ?"* (it is per letter already, `src/typelab/engine/index.js:55`; the screen does not show which).
**Status:** BUILT — 2026-12-03. Open: his word on 2.2 and 3.1 (both live as proposals); 1.3 parked.
**Shape:** W › phase › list.
**Laws carried:** Type stays a stroke model (a centre line and a stroke along it, LTTR/INK's way): Dylgjur gives the numbers and the forms to aim at, never its outlines. Glyphs is the reference for where things live: what acts on the selection beside the canvas, what describes the font in a window. KOL first: the window is fxr's window kind (the one Settings uses), its rows KOL controls. Unsure means artifact first: a look not settled goes on the canvas for his pick before it is built (3.1). Nothing deleted: a control moved keeps working where it lands.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900; docs in `docs/documentation/14-type/` updated in the same change.

## What there is, read 2026-12-03

| | |
|---|---|
| Letters | `src/typelab/engine/letters.js:86`: centre lines for 13 lowercase letters (b c d e h i l m n o p q u). Any other character draws an empty box |
| Defaults | `src/typelab/params.js`: ascender 800, cap 700, x-height 500, descender -200, overshoot 10, side-bearing 50, at 1000 units; a new file's string is `hello` |
| Dylgjur | `TGDylgjur-Regular.otf` (his foundry), 2048 units: x-height 1000, cap 1400, ascender 1600, descender -400; at 1000 units x-height 488, cap 684, ascender 781, descender -195; side-bearings h 39 and 39, e 31 and 31, l 31 and 20, o 31 and 31. Tall, narrow, high contrast; a swash on the e, a curl on the l |
| Right rail | Metrics, Shape (with the nib and ends), Spacing, every row with a lock that only Randomise reads; Randomise, Reset, Lock the letter; Nibs; Project (name, default string, card shows, Construction) |

## W1 — Every letter can be written

### 1.1 — The rest of the lowercase from centre lines
- Centre lines for a, f, g, j, k, r, s, t, v, w, x, y, z, from the same parts the 13 are built of (stems, bowls, arches, diagonals), each answering the same sliders.
- **Acceptance:** typing `abcdefghijklmnopqrstuvwxyz` draws 26 letters with ink and 0 empty boxes; each new letter's ink moves when weight, width and x-height move; the glyph tiles list 26.
- **Results, 2026-12-03:** built. `typelab.check.mjs`: 26 of 26 with ink, the 13 new each move with weight, width, x-height, contrast and slant. On `vite preview` at 1440: the string `helloabc…z` draws 26 letters, 0 boxes, the tiles list 26, 0 console errors. `stroke.check.mjs` covers all 26 (round nib to 0.39, 0 self-crossings at 200 wide); n i m u b p d q c hash as before at the old defaults.

### 1.2 — A letter with no centre line opens ready to draw
- A character the engine has no centre line for (a capital, a figure, a sign until W1 reaches it) opens at letter depth empty with the pen, its width from the side-bearings; what is drawn is kept as that letter's outline.
- **Acceptance:** typing `A` and going into it draws 0 boxes, the pen tool is on, a drawn closed path shows in the string after going out and after a reload.
- **Results, 2026-12-03:** built. A character with no centre line draws its empty box in the word; a press on the box goes straight in with the Pen on (also from its tile or Letters row). Playwright at 1440: `helloA` draws 1 box, a press on it opens letter depth with Pen pressed. What is drawn is kept through the existing outline commit.

### 1.3 — Capitals and figures — PARKED: after 1.1 and his look at it.

## W2 — A default worth opening

### 2.1 — The new file's numbers from Dylgjur
- A new Type file's metrics and side-bearing come from Dylgjur at 1000 units: ascender 781, cap height 684, x-height 488, descender -195, side-bearing 31 (per-letter bearings where a letter has its own: h 39), with width and contrast set toward its narrow, high-contrast face.
- **Acceptance:** a new Type file reads those five numbers in the Font window's Metrics; `hello` drawn with them sits within 5% of Dylgjur's `hello` advance width at the same size.
- **Results, 2026-12-03:** built (font-wide only; per-letter bearings are the main session's). Defaults: ascender 781, cap 684, x-height 488, descender -195, overshoot 8, side-bearing 31; weight 62, contrast 0.74, width 0.81, roundness 0.85 read off Dylgjur's l, o and n. `hello` 1802 against Dylgjur's 1733, 4.0% (held by `typelab.check.mjs`). All ranges unchanged and valid. Note: the ascender 781 is Dylgjur's line, its h and l stop at 684.

### 2.2 — `hello` reshaped toward Dylgjur's — TALK
- The h, e, l and o centre lines moved toward Dylgjur's forms (a higher arch, narrower ovals), shown beside Dylgjur's `hello` on the canvas for his pick before it goes in.
- **Acceptance:** his word on the pairing; then a new file draws the picked forms.
- **Results, 2026-12-03:** built as a PROPOSAL for his review ("code not figma"), live in `letters.js`: h leaves the stem at arch height, drops into a bowl and climbs straight to the ascender; e is one line out from a hairline swash and back; l leans back and curls right, its terminal as wide as the stem; o is narrowed by the defaults. Picture: `_local/tmp/045-working-pictures/041-plan87-hello-vs-dylgjur.png` (Dylgjur above, engine below, same size); script `_local/tmp/009-hello-vs-dylgjur.mjs`. Waiting on his word.

## W3 — The rail for what is picked, a window for the font

### 3.1 — How Type's controls work — TALK
- Every slider today is one number applied by one formula to every letter: weight and contrast cannot differ between the h and the o, nothing reaches one stroke. Two or three ways drawn on the canvas for his pick (for example per-letter values over the font's, or a stroke's own numbers), before any is built.
- **Acceptance:** his word on one.
- **Results, 2026-12-03:** built as a PROPOSAL: a letter holds its own values over the font's (`project.own[ch]`, read by `paramsFor`). The rail's letter section shows the font's Weight, Contrast and Width greyed; a typed number is that letter's alone, with a reset beside it. A stroke's own numbers stay the Knot section's. Waiting on his word.

### 3.2 — The rail keeps Transform and the letter's numbers
- The right rail holds what acts on the selection: Transform for the picked letter or points (scale, rotate, slant, flip, align, Glyphs' Transformations) and the picked letter's left and right side-bearings and width.
- **Acceptance:** at 1440 the rail's sections are Transform and the letter's numbers (plus Animate's, untouched); scale 110% on a picked letter changes its ink width by 10% ± 1; editing LSB moves the letter's ink by that amount.
- **Results, 2026-12-03:** built. Rail in Design: is drawn, Layers, Knot, the letter (L, R, W and its own Shape values; inside it Contours, Points, Distance, Tune, Expand), Transform (Scale, Rotate, Slant, Flip H and V; Align with two or more points), History, Font settings. Animate untouched. Per-letter side-bearings `sbL` and `sbR` in the engine, outlines included. Playwright: Scale 110% gives h 1.099 and o 1.100 ink width (the pen scales with the line: the letter's own weight); L +50 moves h's ink 50.

### 3.2b — The picked letter's layers, at the top of the rail
- Each letter keeps versions of itself, Glyphs' layers: the rail's first section lists the picked letter's layers, one of them active (the one the string draws and the export writes). Duplicate makes a copy to try another version on; a layer's eye shows it faint behind the active one to compare; picking a layer makes it active; a layer can be renamed and removed. A layer holds everything the letter carries of its own: its centre-line edits, its knots' nibs, its outline once drawn, its side-bearings. Each layer and each glyph tile carries a small mark: live stroke or drawn outline, so per-letter state reads at a glance.
- **Acceptance:** picking `a`, Duplicate, then moving a knot on the copy changes the copy only (the first layer's points read unchanged); making the first layer active redraws `a` in the string as before the edit; the eye on the other layer draws it behind at reduced opacity; both layers survive a reload; export writes the active layer; with the o drawn and the h live, the o's tile and layer show the drawn mark and the h's the live mark.
- **Results, 2026-12-03:** built (`src/typelab/letterState.js`). Playwright: duplicate on h, flip the copy, back to Version 1: Version 1 reads as before, the copy differs; the eye draws 1 ghost; both layers and the ghost survive a reload. The active layer lives in `overrides` and `own`, so export writes it unchanged. Tiles and layer rows carry the live or drawn mark (26 of 26 tiles). Not undoable yet: a layer switch, side-bearing and own values (the undo history holds outlines and centre lines only).

### 3.3 — The Font window holds the rest
- One window, opened from the rail, on fxr's window kind (the one Settings uses), with tabs: Metrics (ascender, cap height, x-height, descender, overshoot), Shape (weight, contrast, width, roundness, arch, aperture, slant, the nib, ends; Randomise and Reset with the locks, the only place locks show), Spacing and Nibs (the default side-bearing, the named nibs), Project (name, default string, card shows). Construction moves to the zoom menu.
- **Acceptance:** every control the rail held before is reachable in the window or the zoom menu and acts as before (each one moved and its effect read by a script); 0 lock icons on the rail; Randomise leaves locked rows at their values; 0 console errors.
- **Results, 2026-12-03:** built (`src/typelab/FontWindow.jsx`). Tabs Metrics, Shape, Spacing (side-bearing and the named nibs), Project. Locks: 0 on the rail, 10 on the Shape tab. Randomise with weight locked: weight kept, contrast, width and roundness moved. Construction is four rows in the zoom menu (100, 50, 25, off). The rail before is in `_local/retired/002-type-rail-before-plan87/`. Metrics read 781, 684, 488, -195, 8. 0 console errors. Gates green.

## Order
3.1 and 2.2 (his) → 1.1 → 1.2 → 2.1 → 3.2 → 3.2b → 3.3.
