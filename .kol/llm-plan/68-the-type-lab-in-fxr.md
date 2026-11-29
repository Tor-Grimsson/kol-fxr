# Plan — The type lab in fxr

**Raised:** 2026-11-28, the user, with the tool's path (`/Users/kolkrabbi/dev/projects/kol-foundry/tools/kol-typelab`). Points verbatim: *"I wanna grab this, we had it at some plan right?"*, then with the handoff: *"typelab gets a fresh new plan"*. From that morning (plan 62): *"I have also a glyphs app I want to import, should it be seperate?"*, *"its the typelab"*, *"if we were to import it it would need a total redesign, since its designed for float which has been made obsolete"*.
**Status:** BUILT — 2026-11-28, whole, under a goal loop by three build agents in sequence plus the lead; awaiting his review. Results at the foot. Replaces plan 62 (written that morning, parked, then overtaken by what Write taught the same day).
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2): the lab is copied into `src/`, no package, no link, developed here afterwards; the kol-foundry repo is not touched, fxr takes a copy and nothing is written back; KOL packages stay npm, pinned exact; the DS gives base parts only, the shape is fxr's (plan 64); the screen is built on the Editor's frame, part for part ("the more we follow the system the better", his, 2026-11-28); one ground colour, edges are lines; no fill at rest in a rail; a menu opens under its button; sizes are measured off the Editor and Figma, never judged by eye; one library, one account: a type project is a file like any other; user-facing text verbatim; retire to `_tmp/`, never delete; pictures for him in `_screenshots/`.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words; motion on a recording (the time axis playing).

## The source, read 2026-11-28

| | |
|---|---|
| Size | 28 files, 3,587 lines under `src/`: `lab/` 23 files (the engine, the canvas, the views), `pages/` 3 (`Workspace.jsx` 817 lines, `Home.jsx` 217, `TypeLab.jsx` 79), `main.jsx`, `index.css` |
| What it is | The foundry's parametric type lab: letters drawn from parameters, a time axis that scrubs or plays, Glyphs files read and written, SVG out |
| The engine's own imports | `react`, and one package fxr lacks: `spiro` 3.0.1 (`lab/engine/stroke.js`). One KOL import in all of `lab/`: `SceneBreadcrumb` and `ZoomReadout` from kol-shell, in `lab/views/GlyphWorld.jsx` |
| The chrome's imports (stays behind) | kol-shell's float frame: `FloatLayout`, `AppFloatNav`, `DocumentCapsule`, `ToolRail`, `ZoomReadout`, `SceneBreadcrumb`; kol-component `Button`, `Menu`, `SearchInput`; `react-router-dom` under `/lab/*` |
| A project | One JSON object (`lab/project.js`): id, name, text, params, locks, overrides, settings, focus, created, updated, trashed, pinned. All projects in one localStorage key, `kol-typelab-v2`; five seeded samples (Arc Sans, Soft Machine, No. 04 Mono, Ductus Study, Narrow Field) |
| Parameters | 13 in 3 groups (`lab/params.js`). Metrics: ascender, cap height, x-height, descender, overshoot. Shape: weight, contrast, width, roundness, arch, aperture, slant. Spacing: side-bearing |
| Views | 5: Write (1), Glyph (2), Code (3), Motion (4), Editor (5). Its siderail groups them as Design (Write and Glyph, two canvases of one view), Code, Motion, Editor |
| Tools | Design: Select V, Type T, Knot K, Node N. Editor: Select V, Pen P, Add point A, Rectangle R, Ellipse O |
| Layers (what the canvas shows) | 7 switches: grid, metrics, fill, outline, skeleton, sections, handles |

**What its Workspace holds, so nothing is lost** (from `pages/Workspace.jsx`):
- Right rail sections, each a switch in its Settings: Letters (with "Not drawn yet"), Metrics, Shape, Spacing, Randomise and Reset, Lock ("Lock the edited letter").
- Glyph view: Glyphs (Add a glyph; "Estimated from the key letters"; Sans, Serif, Black), Advance, Contours, Points, Distance, History.
- Motion view: Tracks, Clip (Seconds, Loop), a Design and Animate switch, the Timeline window, a transport (To the start, Stop, Loop).
- A Layers window (the 7 switches), Undo, Redo, Fit.
- A Settings window with four tabs: Project (General: Name, Card shows, Default string), View (the rail's section switches; Canvas: Design canvas, One letter in a frame; Rails: Dock both rails), Metrics, Motion.
- A command list (All, Actions, Tools, Pages): Home, Canvas: the string, Canvas: one letter, Randomise parameters, Reset parameters, Export SVG, Settings, Shortcuts, and each view.

---

## W1 — The engine comes over

### 1.1 — Copy the engine and the canvas — ✅ built 2026-11-28
- Copy `src/lab/` into `src/typelab/`, paths kept. `pages/` stays behind entirely: its chrome is kol-shell's float frame, which KOL has retired and fxr does not draw.
- The one KOL import in the copy (`GlyphWorld.jsx`: `SceneBreadcrumb`, `ZoomReadout`) is cut: the zoom is the frame's own (2.1) and the crumb has no place in fxr's frame.
- Add `spiro` 3.0.1, pinned exact. Nothing else: the lab's other seven packages are not imported by the engine.
- A bare dev page under `#/dev` mounts the canvas with a project and the 13 parameters as plain number fields, to prove the engine runs here before any screen is built.
- **Acceptance:** on the dev page the string "hello" draws 5 letters (5 path groups); raising weight from 90 to 150 changes the path data; two frames of the time axis 500 ms apart differ while playing; a `.glyphs` file read by `glyphsFile.js` yields its glyphs; 0 imports from `@kolkrabbi/kol-shell` and 0 from `react-router-dom` in `src/typelab/`; 0 imports from outside `src/` and `node_modules`; `package.json` gains exactly 1 dependency; `pnpm build` green; kol-foundry's files are untouched (no file there newer than this phase's start).

## W2 — The lab's screen is built for a frame fxr does not have

The cause for all of W2: the lab's Workspace is laid out on the float frame (floating parameter groups, folding windows, a float siderail and transport). That frame is gone. The screen is built again on the Editor's frame, the way Write was (plans 65 and 66), with no drawing round: the frame is settled, he reviews the built screen.

### 2.1 — The frame — ✅ built 2026-11-28
- A screen at `#/type` (a new one) and `#/type/<id>` (an open project), on fxr's `EditorShell`, a tile for it in the app strip and a card on the landing.
- Left rail, the Editor's: the header (the project's name as a title with its own menu: New project…, Rename…, Duplicate, Export SVG, Export Glyphs file, Back to library; the saved line; the rail's toggle), then sections as Pages and Layers are: Letters (the string's letters, the one in work marked by the header, hover only) and Glyphs (with a plus: Add a glyph).
- Right rail, the Editor's: the top row (account, Preview, Export), the second row (the lab's own Design and Animate switch as the two-tab toggle, the zoom with the Editor's zoom menu), then the sections of 2.2.
- Over the stage: one tool row. At its left the five views as tabs (Write, Glyph, Code, Motion, Editor), as Markdown's Write, Split and Preview sit on Write's tool row; then the view's tools; More tools for what does not fit; Undo and Redo at the right.
- The stage is the Editor's canvas ground with the letters on it; the Editor's ruler where a view has measures (Glyph, Editor).
- The menus go under the wave mark; rails on `[` and `]`; the views on 1 to 5 and the tools on their letters, as the lab has them, where they do not clash with fxr's own keys (a clash is listed and re-keyed in the build, the lab's key losing).
- **Acceptance:** each rail's width, fill and edge line equal the Editor's, read in the browser on both screens (3 numbers, 2 rails, 0 apart); the right rail's top two rows mount the Editor's own parts (`RightRailTop`, `MenuZoom`); the tool row holds 5 view tabs and switching each shows that view's canvas (5 of 5, 0 console errors); 0 fills at rest in either rail; every picker opens under its button; `[` and `]` close and open the rails; the first load of `#/home` grows by under 20 KB.

### 2.2 — The parameters and the view's own sections — ✅ built 2026-11-28
- Right rail sections, in the lab's order, each a `LabeledControlSection` of the Editor's rows: Metrics (5 rows), Shape (7 rows), Spacing (1 row). A row is the label, a slider and its number, on the parameter's own range and step, with the lab's lock on the row.
- Under them: Randomise and Reset as the section's actions; Lock ("Lock the edited letter") as a switch row.
- Per view, over the parameters: in Glyph, the letter's own section (Advance, Contours, Points, Distance) and History; in Motion, Tracks and Clip (Seconds, Loop).
- A Project section at the foot: Name, Default string, Card shows. The lab's separate Settings window is not rebuilt: what it held is these rows, the zoom menu's switches (2.3) and fxr's own Settings.
- **Acceptance:** the rail holds 13 parameter rows in 3 sections with the lab's 13 labels, each on its `min`, `max` and `step` from `params.js` (13 of 13 read back); moving each changes the drawing (13 of 13, the path data differs); a locked row's value does not change on Randomise; Reset returns all 13 to their defaults; Glyph shows its 5 rows and Motion its 2 sections, and neither shows in the other views; every control on the list above is present or struck by him (0 missing).

### 2.3 — Layers, the timeline and the tools — ✅ built 2026-11-28
- The 7 canvas switches (grid, metrics, fill, outline, skeleton, sections, handles) are the show and hide rows of the zoom's menu, with ticks, as Write's ruler and rails are; the lab's Layers window is not rebuilt.
- The time axis is fxr's timeline dock under the stage in Motion, with the lab's transport (To the start, Stop, Loop) on fxr's transport.
- The tools are the tool row's buttons per view (Design: Select, Type, Knot, Node; Editor: Select, Pen, Add point, Rectangle, Ellipse), each an icon button with its tooltip and key.
- **Acceptance:** the zoom's menu lists the 7 switches and each one changes what the canvas draws (7 of 7, a named element appears or goes); in Motion, play moves the playhead and the letters (a 2 s recording at 30 fps, 2 frames 500 ms apart differ) and Stop holds them; each of the 9 tools is picked by its button and by its key (9 of 9, the pressed state read).

### 2.4 — Commands — ✅ built 2026-11-28
- The lab's commands join fxr's Cmd+K rows while the screen is on: Canvas: the string, Canvas: one letter, Randomise parameters, Reset parameters, Export SVG, and each view. Home, Settings and Shortcuts are fxr's own already.
- The screen's keys are in fxr's shortcuts sheet (S), under their own heading.
- **Acceptance:** with `#/type` open, Cmd+K finds each of the 5 commands and the 5 views by 3 typed letters (10 of 10) and running one does it; the shortcuts sheet lists the screen's keys (the tools' 9, the views' 5, the rails' 2); away from `#/type` Cmd+K lists 0 of them.

## W3 — A type project is a file kind

### 3.1 — Save, open and list — ✅ built 2026-11-28
- The cause: the lab keeps every project in one browser key of its own, which fxr's Home, folders, account and versions know nothing of.
- A project saves into fxr's library as a file of kind `type` (the project's JSON as its body), with autosave and versions as any file. Its cover is the project's text drawn with its own letters.
- Home has a Type place; Create offers New type project; a card opens `#/type/<id>`.
- The lab's five samples show in the Library under a Type tab, as Monitor's patches do, and never sync (examples).
- **Acceptance:** change two parameters, wait for autosave, reload, open from Home: the project is deep-equal to what was left; two projects have two different covers showing their own letters; the Type place lists only kind `type`; the Library's Type tab lists 5; signed in, the file is in the account after a reload in a fresh browser.

### 3.2 — Glyphs files in and out — ✅ built 2026-11-28
- Open file takes a Glyphs file (`.glyphs`, and a `.glyphspackage` folder) through the lab's own `glyphsFile.js`, making a type project; the file's menu writes one back the same way, and SVG through `exportSvg.js`.
- **Acceptance:** a `.glyphs` file opened here yields a project whose glyph count equals the file's glyphs that have a character; exporting it and opening the export again gives the same glyph count and the same outline for 5 sampled glyphs (path data equal after rounding to 1 unit); the SVG export of "hello" holds 5 paths.

## PARKED
- Projects already in the stand-alone lab's browser storage: another origin, fxr cannot read them. The way across is the lab's own export and fxr's Open file. Nothing is built for it.
- The lab's reference folder (`_ref/`, ten other type tools) and its docs stay in kol-foundry.

---

## Order
1.1 → 2.1 → 2.2 → 2.3 → 2.4 → 3.1 → 3.2.

---

## Results — 2026-11-28

Gates: `pnpm build` green; 28 of 28 `*.check.mjs` green; the BUILT app walked on a preview (landing, Home, Editor, Labs, Morph, Library, Monitor, Write, Type, Write to Type and back, the five views by key): 0 console errors. Builders' notes in `_tmp/2026-11-28-plan68/` (`one-notes.md`, `two-notes.md`, `three-notes.md`). Pictures `_screenshots/87` to `93`.

- **1.1** "hello" 5 path groups; weight 90 to 150 changes the paths; two frames 500 ms apart differ; `Tears.glyphs` read (54 glyphs); 0 kol-shell, 0 react-router-dom, 0 outside imports in `src/typelab/`; 1 dependency added (`spiro` 3.0.1); kol-foundry untouched. Dev page `#/dev/type`.
- **2.1** Both rails equal the Editor's (240, rgb(40,40,40), 1 px rgb(68,68,68)); `RightRailTop` and `MenuZoom` mounted; 5 of 5 views; 0 fills at rest; menus open under their buttons; `[` and `]` work; `#/home` loads 0 type lab or spiro modules.
- **2.2** 13 of 13 rows on their ranges; 13 of 13 change the drawing (cap height and descender need a capital or a descender in the string; aperture and side-bearing show in Write, not Glyph); a locked row holds through Randomise; Reset returns all 13.
- **2.3** 7 of 7 layer rows in the zoom menu change the canvas; Motion's timeline plays (frames 510 ms apart differ) and Stop holds; 9 of 9 tools by button and key. No video file: Playwright's recorder needs ffmpeg, not installed; frames sampled instead.
- **2.4** 10 of 10 found in Cmd+K by 3 letters on `#/type`, 0 away from it; the shortcuts sheet has a Type heading.
- **3.1** Reload and reopen deep-equal; two covers in their own letters; the Type place lists only `type`; the Library's Type tab lists 5; versions kept. Signed in: proven only against a stand-in Worker in the test script (no API in the dev build); the real account is not proven.
- **3.2** `.glyphs` in and out round-trips (5 sampled glyphs equal after rounding); a `.glyphspackage` folder gives 205 glyphs; the SVG of "hello" holds 5 paths. **Not met as written:** `Tears.glyphs` gives 26 glyphs, not the 54 with a character: the lab's own rule takes only glyphs with an outline, since an empty imported glyph would hide the generated letter. One line in `projectFromFont` if he wants 54.

**Calls made without him** (for his review): per-row locks are new (saved as `paramLocks`; the lab only locked a whole letter); Design and Animate show in Motion only; the letter section and History show in Glyph and Editor; Randomise and Reset are worded buttons; Project rows in the plan's order; autosave after 1 s (Write's timing); the 7 layers are the viewer's, kept in `kol-typelab-layers`; covers on the document covers' white page; the Type tool's icon is `tool-text` (the lab's `text-tool` is not in kol-icons 0.74.1); the lab's `\`, Cmd+K, Cmd+P, Cmd+, and `?` keys dropped as fxr's own; "From a Glyphs package folder" is a Create row on the desk; the Library's six tabs are now 89 wide each (were 108).

**Found and fixed on the way:** leaving Write for Type threw (the page's blur read the page after it was gone); one guard in `changed` (`src/writer/Rich.jsx`).

**Not carried:** the lab's empty-timeline hint, its point-selection section, "Estimated from the key letters". Light theme not looked at.
