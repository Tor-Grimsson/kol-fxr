# Plan — Type edits a letter in its word

**Raised:** 2026-12-02, the user, at `#/type` on the deploy. Points verbatim: *"this is the font editor?"*, *"and you doubel click to get to single letter ?"*, then, with Glyphs open on "abba": *"look how glyphs works"*, *"wrap to /p"*, then *"then in v selector gives [a selection] and right click context gives node controls … we dont have any of that we have 'v' select does nothing and 'a' gives node"*, *"alt also gives beziers"*, *"allt click i mean"*, *"if I press p and make two points then flip to 'v' the line disapears."*, *"I need to know also how LTTR variable width feature works?"* His pictures: `_local/tmp/001-plan83-glyphs-reference/` (9 and 10 ours, the word and a letter; 11 and 12 Glyphs, the word and a letter picked in it; 13 Glyphs' V selection; 14 its right-click menu on a node; 15 Alt-click turning a straight segment into a curve, Speed Punk's curvature band on it).
**Status:** BUILT in code — 2026-12-02, his word *"get it done entire thing in code not figma, GO"*: W1 (frames) and W2 (his ruling on them) skipped. Open: his look at the built screen.
**Shape:** W › phase › list.
**Laws carried:** plan 81's way of working: the look is drawn in `fxr--kol` first and he edits it; his edited frame is the spec, built as drawn, nothing added; Figma work on kol-figma-agents under plan 78's laws (measured from the code, never by eye; never publish). Type's engine (`src/typelab/engine/`, the parameters, the nib) is untouched; this is how a letter is reached and shown. The desk only; Type is desk-only on a phone (plan 80). User-facing text copied verbatim. Nothing deleted, retired to `_local/retired/`.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks` (`src/typelab/typelab.check.mjs` among them), `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900, the built screen and its approved frame side by side, saved to `_local/screenshots/`.

## What there is, read 2026-12-02

| | Ours (`src/typelab/`) | Glyphs |
|---|---|---|
| A letter | double-click on it (`canvas/Canvas.jsx:177`) or its row: the canvas swaps to that letter alone, with rulers, its metric lines and its advance; the word is gone (plan 70's two depths) | picked in the word, edited there: only it gets the box and the metric lines (Ascender, Baseline, Descender), its neighbours stay drawn |
| What it says about the letter | the rail's head: `e U+0065`, Advance, Contours, Points, Tune, Expand stroke | a card under the letter: name, code point, left and right side bearings, width, kerning groups |
| The glyph list | Letters and Glyphs as plain text rows in the left rail | a grid of letter tiles by category (Letter, Latin; Separator), the current one lit |
| The word and the set | one canvas | two tabs over the canvas: Font (every glyph) and the word |
| V, select | does nothing on a letter | selects the path in place: its box with 8 handles, its points lit, and a second card beside the letter's: X, Y, width, height (a lock between them), the counts of points and paths |
| A, nodes | the points canvas | (Glyphs reaches points from V) |
| Alt-click on a segment | nothing | Alt-click on a straight segment turns it into a curve, its two handles drawn; the card beside the letter's reads the point's X and Y, ΔX and ΔY to the previous, and the segment's length L (the colour band along it is the Speed Punk plugin's curvature, not Glyphs') |
| An open path | P and two points draw a line; switching to V, the line disappears | an open path stays drawn as a stroke and stays selectable |
| Variable width (LTTR/INK, his reference) | a nib (width, height, angle) per letter and per knot; on a knot, handles to drag its width and height and turn its angle, Shift snapping 15°, double-click resets (`canvas/Canvas.jsx:125`); named nibs | a brush (width, height, angle; 30, 15, 45° by default) on every skeleton node, its handle dragged on the canvas or typed in a panel, arrows 1, Shift 10; several nodes set at once; stroke styles linked across glyphs; the outline drawn live, vectorised on demand ([lttrink.com docs](https://www.lttrink.com/documentation/start-drawing-lttrink-glyphs/)). Not in its docs: how width blends between nodes, a different width per side |
| Right-click on a node | nothing | the node's menu: Lock Path; Open Corner, Sharpen Corner, Reverse Selected Contours, Focus on Selected Paths, Create Component from Selection…; Make Node First, Reverse Contour; Add Component…, Add Anchor, Add Guide and the hints; Export, Locked; the glyph's colour; Show Glyph in Font View |

## W1 — The look, drawn first

### 1.1 — Type in Glyphs' way, as frames
- In `fxr--kol`, on `06　Type and Tuner`, a new section with frames at 1440 by 900: the word with nothing picked; a letter picked in the word (its box, its metric lines, the card under it); the left rail as a tile grid with the picked tile lit; the single-letter view kept as a zoom asked for, not where a double-click goes; V's selection on a picked letter (box, handles, points, the selection card); a knot's nib handles and its values on a picked letter, several knots set at once, as LTTR/INK's brush; Alt-click turning a straight segment into a curve, the point card with ΔX, ΔY and L; the right-click menu on a node, its rows the ones the engine can do (Glyphs' hints, components, anchors and Speed Punk are not in it unless the engine has them). Drawn from fxr's masters and the library's, measured from the live `#/type`.
- **Acceptance:** 8 frames at 1440 by 900 in their own section; the audit 0 errors on the section; each frame answers a row of the table above; PNGs in `_local/screenshots/`.

## W2 — His ruling — TALK

### 2.1 — He edits the frames
- What he leaves is the spec. Nothing in this W is decided for him, the place of the card and whether Font and the word are tabs included.
- **Acceptance:** his word on each frame.

## W3 — Type built to the frames

### 3.1 — A letter is picked and edited in its word — ✅ built 2026-12-02
- One cause: the letter is reached by leaving the word. Built as the approved frames draw it; each frame is an acceptance line.
- **Acceptance:** at 1440 by 900, clicking a letter in the word draws its box and metric lines on it alone, its neighbours still drawn, the canvas not swapped; the card shows the letter's name, code point, side bearings and width as the engine reports them; the left rail's tiles light the picked letter; every point tool works on the picked letter in place; V on a picked letter selects its path (box, 8 handles, points) and the selection card reads its X, Y, width, height and point count; several knots selected take one nib value at once; Alt-click on a straight segment turns it into a curve with two handles, and the point card reads X, Y, ΔX, ΔY and L; a path drawn with P (two points, open) stays drawn and selectable after switching to V, and after leaving and re-entering the letter; a right-click on a node opens its menu and every row in it acts; Escape unpicks; each screen within ±4 px of its frame; 0 console errors.

## Order
1.1 → 2.1 (his) → 3.1.

## Results — 2026-12-02

Built on `vite preview` at 1440 by 900, 0 console errors throughout; `pnpm build`, `pnpm checks` (the glyph self-check gains open paths, Alt-click curve, box scale, node menu edits), `pnpm docs:check` green.

- **Picked in the word:** a press on a letter with Select gives it its box, metric lines and the card (`e U+0065`, LSB 50, RSB 50, W 597); the other 4 letters stay drawn; its tile is lit (`_local/tmp/045-working-pictures/019`). Escape or a press on the ground lets it go.
- **In place:** a second press goes inside at the word's own zoom and place, the 4 other letters drawn round it, its 20 points selected, the box with 8 handles (drag to scale) and the selection card X 50, Y -12, W 497, H 523, 20 points, 2 paths (`020`). A double-click goes in with nothing selected; Zoom to fit shows the letter alone. The old 16:9 frame (`GlyphWorld`, `Frame`) is off the screen, its files kept.
- **V:** inside a letter V is the points canvas's Select: a press on a path picks the whole path, a node shows the point card.
- **Right-click a node:** Make Node First, Reverse Contour, Make Smooth or Make Corner, Open Contour Here or Close Contour, Delete Node; each acted on `o` (16 to 17 nodes on open, open path shown, closed again, 16 after delete).
- **Alt-click** on the straight side of `l`: a curve with handles at a third; the point card read X 50, Y 800, ΔX -90, ΔY 0, L 90.
- **P then V:** two points, then V: the path stays as a line (open), selectable (2 points picked), on the word after leaving (both l's), and still there on going back in (`021`).
- **Several knots, one nib:** Shift-pick two knots of h, drag one handle: both take 283 by 15 at -5° (`022`).
- **The left rail:** Glyphs is a grid of tiles, each letter drawn by the engine, the one in work lit.
- **Decided for review:** the first point edit on a letter the parameters still draw asks the Node tool's question ("Draw `<letter>` by its outline?") once; the knot tool picked inside a letter goes back to the word with the letter picked. Kerning groups, components, anchors, hints and Speed Punk are not built (the engine has none). The metric line names sit left of the picked letter and can fall on the neighbour's ink.
