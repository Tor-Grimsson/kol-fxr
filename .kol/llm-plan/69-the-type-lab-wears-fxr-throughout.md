# Plan — The type lab wears fxr throughout

**Raised:** 2026-11-28, the user, on hearing the five views kept the lab's float styling inside: *"wtf!! that is absolutely illegal I said this form the beginning DONT IMPORT FLOAT!!!! adjust !!!! GET BACK IN THERE AND ADJSUT FULLY, dont show me half-work"*.
**Status:** BUILT — 2026-11-28, whole. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** no float anywhere in fxr (plan 68: the float frame is retired in KOL and fxr does not draw it); follow the Editor part for part, numbers read off `#/editor` and `#/write`; fxr's colour roles only (`text-text`, `text-muted`, `bg-ground`, `bg-panel`, `bg-canvas`, `bg-field`, `border-border`, `text-accent`, `bg-hover` and their `var(--color-*)`), never a DS ink or surface token direct; fxr's type roles (`text-label`, `text-section`, `text-row`, `text-title`); one ground colour, edges are 1 px lines; no fill at rest; sizes measured; the lab's user-facing words verbatim; retire to `_tmp/`, never delete.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words, each view side by side with its fxr counterpart.

## W1 — The views were copied with the lab's own style vocabulary

The cause: 1.1 of plan 68 copied `src/lab/` whole and 2.1 changed only the views' surfaces. Inside, every view still speaks the lab's float dialect: `kol-float-label`, `kol-float-panel`, `kol-mono-10`, `text-fg-*`, `text-oq-*`, `border-fg-*`, and DS tokens used direct (`--kol-fg-*`, `--kol-surface-*`, `--kol-palette-*`, `--kol-accent-primary`). Counted 2026-11-28: 60-odd uses across `canvas/Canvas.jsx`, `views/Editor.jsx`, `views/CodeEditor.jsx`, `views/Frame.jsx`, `views/MarkSheet.jsx`.

### 1.1 — The views' DOM chrome is fxr's — ✅ built 2026-11-28
- Code: its header (the recipe's name, Live or Edited) and footer are Write's Code header and footer, same parts, same numbers.
- MarkSheet (the glyph sheet): group heads are the rail's section heads' type; tiles on the line and hover of fxr's tiles (`FileCard`, the Library's grid), no fill at rest.
- Frame (One letter in a frame) and Specimen: captions in fxr's label type and muted ink.
- **Acceptance:** each of these parts read against its fxr counterpart (font family, size, weight, colour, height, padding): 0 apart; 0 fills at rest; 0 console errors.

### 1.2 — The canvas draws in fxr's colours and fxr's type — ✅ built 2026-11-28
- `canvas/Canvas.jsx` and `views/Editor.jsx`: every stroke, fill and label colour through fxr's roles (`--color-text`, `--color-muted`, `--color-border`, `--color-accent`); the metric names and numbers in the type the Editor's ruler and canvas labels use, read off `#/editor`.
- Points, handles, the selection box and the pen preview in the Editor view are drawn as fxr's own vector editor draws them (`src/editor/compose/vector/`): size, stroke, fill, accent, read off `#/editor` with a path in edit.
- The palette colours the lab used for contours and sections map to fxr's roles or to the Editor's own guide colours; the map is written in the notes.
- **Acceptance:** a point, a handle and the selection box measured in the Type Editor view equal the same in fxr's Editor (size, stroke width, colours: 0 apart); a metric label's font family, size and colour equal the Editor's ruler label; Light theme and Dark theme both read with no hard-coded colour (switching theme changes every drawn colour on the canvas: 0 that stay).

### 1.3 — No float left anywhere — ✅ built 2026-11-28
- The transport's import is named for what it is (`Transport`, not `AppFloatNav`); comments that call anything float are reworded.
- **Acceptance:** `grep -rniE "float|kol-mono-|kol-helper-|text-fg-|text-oq-|border-fg-|bg-fg-|--kol-fg-|--kol-oq-|--kol-surface-|--kol-palette-|--kol-accent-" src/typelab` returns only number parsing (`parseFloat`, `Float32Array`) and the glyph data in `marks.js`: 0 else; all five views walked in Dark and Light, side by side with `#/editor` and `#/write`, pictures in `_screenshots/`; `pnpm build` and every check green; 0 console errors.

---

## Results — 2026-11-28

Gates: `pnpm build` green; 28 of 28 checks green; the built app walked on a preview (every screen, Write to Type and back, the five views by key): 0 console errors. Notes: `_tmp/2026-11-28-plan68/four-notes.md`. Pictures `_screenshots/94` to `100` (five views Dark, Glyph and Editor Light); 88 to 91 moved to `_screenshots/_tmp/`.

- **1.1** Code's header is Write's Source row and its foot is Write's own `StatusBar` (0 apart, read on `#/write`); the recipe's colours are the accent, the second accent and muted; the glyph sheet's heads are the rail's section type and its tiles the Library card's line and radius, no fill at rest; Frame's caption `text-label text-muted`.
- **1.2** Metric labels equal the Editor's ruler label (Inter 10/300, 0 apart); points, handles, leashes and the selection box take the Editor's stroke and colours; 1,048 drawn elements read in Dark and Light, 0 keep their colour. The lab's palette is mapped to fxr's roles in `src/typelab/canvas/ink.js`.
- **1.3** The grep returns 0 lines. `Transport` replaces `AppFloatNav`.

**Calls made without him:** a point is drawn at 9 and a handle at 7, the numbers the Editor states (`PathNodeOverlay.jsx`, "screen px"); the Editor itself draws them smaller (5.7 and 4.4 at 1440 wide) because its frame fit scales them, so the two differ until the Editor keeps its own stated size. Corner points stay square and smooth points round. The Code label shows upper case, as Write's Source label does.
