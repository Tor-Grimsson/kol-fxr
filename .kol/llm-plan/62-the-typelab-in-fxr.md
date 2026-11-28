# Plan — The type lab in fxr

**Raised:** 2026-11-28, the user. Points verbatim: *"I have also a glyphs app I want to import, should it be seperate?"*, *"its the typelab"*. Raised again the same day, with the tool's path (`/Users/kolkrabbi/dev/projects/kol-foundry/tools/kol-typelab`): *"I wanna grab this, we had it at some plan right?"*.
**Status:** SUPERSEDED — 2026-11-28 by plan 68 (`68-the-type-lab-in-fxr.md`), written fresh that evening on his word ("typelab gets a fresh new plan"). Nothing here was built. Kept for its record of the morning's rulings.
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2): the lab is copied into `src/`, no package, no link, developed here afterwards; the kol-foundry repo is not touched: fxr takes a copy, nothing is written back; KOL packages stay npm, pinned exact, and the copy runs on fxr's versions; one library, one account: a type project is a file like any other (cover, folders, star, autosave, versions, sync); fxr's Home and frame replace the lab's own; retire to `_tmp/`, never delete; user-facing text verbatim.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against the line and his words; motion on a recording.

**Source facts (2026-11-28, read from `kol-foundry/tools/kol-typelab`):**
- It is the foundry's parametric type lab: letters drawn from parameters (stem, bowl, x-height, contrast), relationships between letters, and a time axis that scrubs or plays. Output is SVG.
- Small: 29 files, 3,603 lines. `src/lab/` (23 files) is the engine and canvas: `engine/` (letters, stroke), `glyph.js`, `marks.js`, `accents.js`, `figures.js`, `analyse.js`, `motion.js`, `layout.js`, `params.js`, `recipe.js`, `edit.js`, `exportSvg.js`, `glyphsFile.js` (reads and writes Glyphs app files), `canvas/Canvas.jsx`, and the views Editor, GlyphWorld, CodeEditor, MarkSheet, Frame. `src/pages/` is `Workspace.jsx` (817 lines, an open project), `Home.jsx` (its own file browser) and `TypeLab.jsx` (routes).
- A project is one JSON object (`project.js` `newProject`): name, text, params, locks, overrides, settings, focus, pinned. All projects sit in one localStorage key, `kol-typelab-v2`, with five seeded samples.
- An open project stands on kol-shell's float frame with a siderail of four views: Write, Glyph, Code, Motion. The float frame is obsolete in KOL (fxr's versions are past its removal), so that chrome cannot run here as it is. Its ARCHITECTURE §1: every control is a KOL part, the lab's own code is only the engine and the canvas.
- KOL versions: kol-component 0.378.0, kol-shell 0.131.0, kol-theme 0.225.0, kol-icons 0.71.0 (fxr is on 0.381.0, 0.132.0, 0.227.0, and kol-icons 0.74.0 since that evening). It imports KOL in 5 places.
- Packages fxr lacks: `bezier-js`, `flubber`, `mathjs`, `simplify-js`, `spiro`, `svg-path-commander`, `warpjs`, `@floating-ui/react`. fxr has `opentype.js` and `d3-delaunay`. Which of the eight the lab really imports is checked in 1.1.
- Routes use `react-router-dom` under `/lab/*`.

---

## W1 — The engine comes over, the screen is designed new

His ruling, 2026-11-28: *"if we were to import it it would need a total redesign, since its designed for float which has been made obsolete"*. The lab's chrome (`pages/Workspace.jsx`, 817 lines on kol-shell's float frame: floating parameter groups, folding windows, the float siderail and transport) is not copied. What comes over is the part that is not chrome.

### 1.1 — Copy the engine and the canvas
- Copy `src/lab/` into `src/typelab/`, paths kept: the engine, the glyph and mark code, motion, layout, params, the canvas, the Glyphs file reader and writer, SVG export, and the four views' drawing parts (Editor, GlyphWorld, CodeEditor, MarkSheet) with any float part inside them cut out. `pages/` stays behind entirely.
- Add only the packages the copied files import, at the lab's versions, pinned exact.
- A bare test page (dev only, under `#/dev`) mounts the canvas with a project and the engine's parameters as plain inputs, to prove the engine runs here before any screen is designed.
- **Acceptance:** on the test page the default string draws one path per letter of "hello"; changing weight changes the path data; play moves the time axis (two frames 500 ms apart differ); a `.glyphs` file read by `glyphsFile.js` yields its glyphs; 0 imports of float parts (`FloatLayout`, `NavRail` float, float windows) anywhere in `src/typelab/`; 0 imports from outside `src/` and `node_modules`; `pnpm build` green; kol-foundry's working tree is unchanged.

### 1.2 — The screen, drawn first
- The lab's screen is built on the Editor's frame, part for part, the way Write was that day (plans 65 and 66; his: "the more we follow the system the better"). The frame is settled, so there is no drawing round first; he reviews the built screen.
- Left rail: the Editor's header (the project's name as a title with its own menu, the saved line, the rail's toggle), then sections for what the project holds (its glyphs; its marks).
- Right rail: the Editor's top row (account, Preview, Export), its second row (the four views Write, Glyph, Code, Motion as the toggle at the left, the zoom with the Editor's zoom menu at the right), then the lab's parameters as sections of rows, in the Workspace's own order.
- The menus go under the wave mark; one tool row over the stage, with More tools for what does not fit; the letters on the stage in the middle; the time axis on fxr's timeline dock.
- Before it is built, every parameter group, window and control the lab's Workspace holds today is listed from its source into the plan, so nothing is lost in the move.
- The rulings Write taught hold here from the start: one ground colour and lines for edges, no fill at rest in a rail, a menu opens under its button, rails on `[` and `]`, sizes read off the Editor and Figma, never judged by eye.
- **Acceptance:** at `#/type` each rail's width, fill and edge line equal the Editor's, read in the browser on both screens; the right rail's top two rows are the Editor's parts (the same components mount); every control on the list from the source is present (0 missing unless he struck it) and each changes the drawing; 0 fills at rest in the rails; 0 console errors on dev and `vite preview`; the first load of `#/home` grows by under 20 KB.

## W2 — A type project is a file kind

### 2.1 — Save, open and list
- A project saves into fxr's library as a file of kind `type` (the project JSON as its body), with autosave and versions as for any file. Its cover is the project's text drawn with its letters.
- Home has a **Type** place; Create offers **New type project** (and the kind joins plan 61 W3's row); a card opens `#/type/<id>`.
- The lab's five samples show in the Library under a **Type** tab, as Monitor's patches do.
- **Acceptance:** change two parameters, wait for autosave, reload, open from Home: the project is deep-equal to what was left; the card's cover shows the project's own letters (two projects, two different covers); Type lists only kind `type`; the Library's Type tab lists 5; signed in, the file is in the account after a reload in a fresh browser.

### 2.2 — Bring projects over, and Glyphs files
- Open file takes a Glyphs file (`.glyphs`, and a `.glyphspackage` folder) through the lab's own `glyphsFile.js`, making a type project; export writes a Glyphs file back the same way, and SVG through `exportSvg.js`.
- Projects already in the stand-alone lab's browser storage are on another origin and cannot be read from fxr: the way across is the lab's export and fxr's Open file. Nothing is sent back.
- **Acceptance:** a `.glyphs` file opened here yields a project whose glyph count equals the file's glyphs that have a character; exporting it and opening the export again gives the same glyph count and the same outline for 5 sampled glyphs (path data equal after rounding to 1 unit); SVG export of "hello" contains 5 paths.
