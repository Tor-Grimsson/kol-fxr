# Plan — The tuner has its own space

**Raised:** 2026-11-29, the user, while plan 71 was being written. Points verbatim: *"in the plan also make a space for the tuner?"*, *"its a package that was tied to the editor"*, *"its not strickty for type, its for vector forms"*, *"no I think it should belong to its own space, if you jsut wanna have all the space for that, but you can also load it as an effect, sound good?"*. Pulled out of plan 71's W4, which is struck there.
**Status:** BUILT — 2026-11-29, whole, under a goal loop by three build agents plus the lead, beside plan 71; awaiting his review. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the tuner is `@kolkrabbi/kol-tuner`, consumed from npm, pinned exact, never copied in or changed here; its boards are kol-component's (`LogoSystem`, `LogoTuner`), base parts, never restyled from outside; the screen is built on the Editor's frame, part for part, numbers read off `#/editor` (as Write and Type were); fxr's colour and type roles only; one ground colour, edges are 1 px lines; no fill at rest in a rail; a menu opens under its button; sizes measured; the tuner's own user-facing words verbatim (its panels' labels, Generate, Modify, Done, Cancel); one library, one account: a tuned form is a file like any other; the Editor's Tune effect keeps working the whole way through; retire to `_tmp/`, never delete.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words; a drag closes on sampled frames.

## What there is, read 2026-11-29

| | |
|---|---|
| The package | `@kolkrabbi/kol-tuner` 0.1.0. Plain ESM, no React. Two tools: **System** (a mark built from a few measures on a 1200 by 800 board, 24 seeded rolls, handles to drag) and the **Tuner** (a form read from an SVG or an image, rebuilt from circles and lines with every radius on one ladder; presets, an advanced set). Output is geometry only: path strings, guides, labels, numbers |
| Its boards | kol-component's `LogoSystem` and `LogoTuner`: the construction, keylines, grid, curvature comb, the handles |
| Where fxr has it | The Editor's Tune mode, `src/editor/shell/tune/` (264 lines): `TuneMode.jsx` (stage, rail, enter and leave), `TunePanel.jsx` (the System and Tuner panels, one to one with his canvas's), `store.js`. Entered on one shape from Effects › Tune or a Tune row's settings; two tabs, Generate (System) and Modify (Tuner); H shows the shape alone; Done writes a Tune row to the layer (the form as geometry, the amount, the settings), one undo step; Cancel or Escape writes nothing |
| The tie | `TuneMode.jsx` takes a layer: it reads the layer's outline, keeps `layerId` and `rowKey` in the store, fits the result to the layer's box and writes through the Editor's compose state. Nothing else in fxr can open it, and inside the Editor it lives in the room an effect gets: one shape, in and out |

## W1 — The tune mode was written to take a layer

### 1.1 — It takes a vector form — ✅ built 2026-11-29
- The mode is split where the tie is. The stage, the tabs, the panels, the keys and the store take a form in (an outline as SVG text and its box, or nothing for a fresh mark) and hand a result out (`onDone({ mode, settings, amount, d, source })`, `onCancel`). Nothing in them names a layer.
- The split parts live in `src/tune/`, owned by no screen.
- The Editor's side becomes a thin feed in `src/editor/shell/tune/`: the layer's outline in, the Tune row written on `onDone`, the several-layers case (W8) as it is.
- **Acceptance:** 0 imports of the Editor's compose state or `engine.js` in `src/tune/`; on `#/editor`, Tune on a rectangle with one fixed set of settings writes a Tune row deep-equal to the one written before the split (the fixture taken first, from today's build); Cancel writes nothing; H and Escape work; the ownership check and every other check green.

## W2 — The tuner has only the room an effect gets

The cause for all of W2: the tuner is reached only from inside another screen's shape, so it has no file, no start from nothing, no place to keep and return to a form, and no frame of its own. It is a tool with two modes and a board each; that is a screen.

### 2.1 — The screen — ✅ built 2026-11-29
- A screen at `#/tune` (a new form) and `#/tune/<id>` (an open one), on `EditorShell`; a tile in the app strip and a card on the landing, both named **Tuner** (his, 2026-11-29: "Tuner for me makes more sense"; Shaper weighed and dropped, it blurs with the Editor's shapes). The effect keeps its word, Tune.
- The stage is the tuner's board, whole: `LogoSystem` in Generate, `LogoTuner` in Modify, mounted from `src/tune/`.
- Right rail, the Editor's: the top row (account, Preview, Export); the second row holds Generate and Modify as the two-tab toggle; under it the panels (`SystemPanel`, `TunerPanel` with its advanced switch), as they are.
- Left rail, the Editor's: the header (the form's name with its menu: New form, Rename…, Duplicate, Open file…, Export SVG, Back to library; the saved line; the rail's toggle). In Generate a Seeds section, the 24 rolls as tiles to pick from; in Modify a Source section, the file the form is read from with Replace… and, with none, the board's own drop target.
- No Done and Cancel here: the screen is the form's own place and saves as it goes (2.2). H shows the shape alone, as in the mode.
- The menus go under the wave mark; rails on `[` and `]`; the tuner's commands join Cmd+K and its keys the shortcuts sheet while the screen is on.
- **Acceptance:** each rail's width, fill and edge line equal the Editor's (3 numbers, 2 rails, 0 apart); the right rail's top is `RightRailTop`; the panels' section labels equal those of `#/editor`'s Tune mode (0 different); Generate draws a mark (the board's form path has data) and dragging a handle changes it on every sampled frame; picking each of 3 seeds changes the form (3 of 3); Modify with a dropped SVG draws the tuned form and its circles (count > 0); 0 fills at rest in either rail; the first load of `#/home` grows by under 20 KB; 0 console errors in Dark and Light.

### 2.2 — A tuned form is a file — ✅ built 2026-11-29
- A form saves into the library as a file of kind `tune` (its mode, settings, amount, and the source file for Modify), with autosave and versions as any file. Its cover is the form itself.
- Home has a Tuner place; Create offers New tuned form; a card opens `#/tune/<id>`.
- Open file takes an SVG or an image and opens it in Modify; Export writes the form as SVG.
- **Acceptance:** change two settings, wait for autosave, reload, open from Home: the settings are deep-equal and the form's path data equal; two forms have two different covers; the Tuner place lists only kind `tune`; an SVG opened through Open file lands in Modify with its own outline as the source; the exported SVG holds the form's path (equal to the drawn one after rounding to 1 unit).

## W3 — It also loads as an effect

### 3.1 — The Editor's effect, and the way between the two — ✅ built 2026-11-29
- Effects › Tune on a shape stays as it is, now through the thin feed of 1.1: in place, Done and Cancel, a Tune row on the layer.
- A Tune row gains Open in Tuner: the row's settings open as a form on the screen, with the layer's outline as its source; saving there is a file of its own and does not change the layer.
- A saved form can be given to a shape: in the Tune mode's rail, From a saved form… lists the library's `tune` files and loads one's settings.
- **Acceptance:** Tune on a rectangle, Done: the row is written and the shape drawn tuned (as before); Open in Tuner lands on `#/tune` with the same settings (deep-equal) and the rectangle's outline as source, and the layer's row is unchanged after edits there; From a saved form… loads a saved file's settings into the mode (deep-equal) and Done writes them to the row.

### 3.2 — A letter takes it too — ✅ built 2026-11-29
- Inside a letter in Type, a Tune row in the right rail's letter section opens the same mode in place on that letter's outline, fed by Type as the Editor feeds a layer's.
- Done writes the tuned outline as the letter's drawn outline, one undo step, the settings kept on the letter so Tune reopens where it was left; Reset to generated brings the generated outline back. Cancel or Escape writes nothing.
- **Acceptance:** inside "h", Tune shows the stage with 1 shape and the panels (labels equal to the Editor's mode: 0 different); changing the amount and pressing Done changes the letter's path data and the string shows the tuned "h"; reopening shows the amount that was set; undo once restores the letter; Cancel after a change leaves the path data equal; Reset to generated returns the earlier outline (path data equal); 0 imports of `src/typelab/` in `src/tune/`.

## Settled — 2026-11-29 (his: "I dont know, you figure it out?"; the call is the lead's, open to his word after he sees it built)
- **On a letter the effect bakes.** 3.2 as written: Done turns the letter into a drawn outline; Reset to generated brings the generated one back.

## PARKED
- **Tuning that stays live over a generated letter** (settings kept on the letter and applied after the stroke is expanded): a bigger piece, after he has used the baked one.
- **Morph's shapes as the next place the effect opens:** not until he says.
- **The curvature comb and keylines as plain canvas layers** of the Editor and Type, apart from the mode: not until he says.

## Order
1.1 → 2.1 → 2.2 → 3.1 → 3.2. Plan 71 does not wait on this plan, nor this one on it; 3.2 needs Type's letter depth (plan 70, built).

---

## Results — 2026-11-29

Gates: `pnpm build` green; 29 of 29 checks green; the built app walked on a preview (every screen, `#/tune` in Generate and Modify, in and out of the other screens): 0 console errors. Notes: `_tmp/2026-11-29-plan71-72/b1-notes.md`, `b2-notes.md`, `b3-notes.md`. Pictures `_screenshots/120` to `126`.

- **1.1** The mode lives in `src/tune/` (`tune.js`, `TuneMode.jsx`, `TunePanel.jsx`, later `TunerScreen.jsx`, `tunerFiles.js`); `src/editor/shell/tune/` is the feed. 0 imports of compose state or `engine.js` in `src/tune/`. The Tune row written on a rectangle is deep-equal before and after the split, Generate and Modify (`tune-row-before.json`, `tune-row-after.json`). Cancel, Escape and H as before.
- **2.1** `#/tune`: both rails 0 apart from the Editor's in Dark and Light; `RightRailTop` mounted; section labels 0 different from the Editor's mode; a handle drag changes the form on 5 of 5 frames; 3 of 3 seeds change it; Modify with an SVG draws the form and 16 arcs; `#/home`'s first load grows by about 3.8 KB of source.
- **2.2** Kind `tune`: settings deep-equal after reload and reopen from Home; two covers differ; the Tuner place lists only `tune`; an SVG through Open file lands in Modify as the source; the exported path equals the drawn one to 1 unit.
- **3.1** The effect as before; Open in Tuner (a right click on a Tune row) lands on `#/tune/<id>` with deep-equal settings and the layer's outline as source, the layer's row unchanged after edits there; From a saved form… (the Tune title's menu) loads a file's settings and Done writes them.
- **3.2** Inside "h": the mode in place, labels 0 different; Done changes the letter's path data and the string's "h", advance 580 before and after; reopening shows what was set; undo restores; Cancel and Escape write nothing; Reset to generated returns the generated outline; 0 imports of `src/typelab/` in `src/tune/`.

**Beyond the plan:** a Tuner tab in the Library with the package's 24 seeds as examples (they open as unsaved forms and never sync).

**Not met, or short:**
- 2.1's left rail section is the tuner's own label, "Systems, 24 rolls", not "Seeds": the tuner's words are kept verbatim.
- The mode has no Amount control, in the Editor or here; 3.2's "changing the amount" was measured on the tuner's own effect slider.
- A form file keeps only the open tab's settings, as a Tune row does; the other tab starts from defaults on reopen.
- Leaving the Editor through Open in Tuner loses edits newer than its last autosave, as any screen switch does.

**Calls made without him:** the tile, card and mark use the `bezier` glyph (the Tune effect's); the board stays dark in Light, as in the Editor's mode; Modify's source is kept in the file as a data address, so the file grows with the picture; every Open in Tuner makes a library file; a letter never tuned opens in Modify on its own outline; the tuner is given a letter's merged outline (strokes that overlap cut holes otherwise); reopening Tune on a letter works from the outline before its last tuning, so tunings never stack; `EffectRow` in `src/editor/shell/Properties.jsx` is exported and takes a menu; a dev-only `window.__kolboxTune` reads the screen's state for the walks.
