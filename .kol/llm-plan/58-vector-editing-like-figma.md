# Plan — Vector editing like Figma

**Raised:** 2026-11-28, the user, with Figma screenshots beside fxr's. Points verbatim: *"its also missing vector node features, enter should expose nodes, and there are other things missing"*, *"heres how vector hsould work … you can grab one handle and delete it and command should bring bend"*, *"note also vector settings here in figma"* (the right rail's Vector section), *"and these"* (the node tool strip), *"are you gonna wrap this into /p"*. His shots are images 25–28, 31 and 32 of that session.
**Status:** built — 2026-11-28, W1, W2, W3, W4's first part and W5, on the user's "get it done" (he ruled nothing; W4's split was decided as proposed). Open: W4's second part (per-node corner radius, stroke position, end caps).
**Results (2026-11-28, Playwright on dev and `vite preview`, 0 console errors):** W1.1: `PathNodeOverlay` and the path geometry are fxr's (`src/editor/compose/vector/`), 0 imports of them from kol-component; untouched paths keep their nodes (nothing re-normalises until an edit). W1.2: `pathBounds` takes each segment's extremes; `pathMath.check.mjs` holds 20 random curved paths within 0.05 of a 4000-sample trace; in the browser a segment bent 120 px out gives a layer box of 366.1 by 175.7 against the drawn curve's 366.1 by 175.7. W2.1: Enter on a selected path (also straight after the pen ends one, and with a toolbar button focused) shows the anchors and the strip (Move, Lasso, Paint, Bend, Cut, Erase, More, X; 8 buttons, each does something); Escape and X leave with the path selected; a press on empty canvas stays in node editing. W3.1: a handle end selects (filled) and Delete removes that handle only, the anchor still, the other node's handle kept, 1 undo. W3.2: Cmd-drag of a straight segment's middle by 40 px leaves the curve 0.4 px from the pointer, both nodes with handles, Bend lit while held and Move after, 1 undo. W3.3: a lasso round 3 of 6 nodes selects those 3; dragging one by (30, 10) moves the 3 by (30, 10) and the rest by 0; Shift-click adds a fourth. W3.4: Cut on a closed 4-node path leaves 1 open path of 6 nodes whose two ends are the cut point (the plan said 5; the cut point is at both ends, so 4 + 2), Cut on an open path's middle leaves 2 path layers and 1 undo puts the one path back; Erase on a node of 4 leaves 3, on a segment leaves the rest. W4 (first part): with a node selected the rail shows Vector in place of Position and Layout: node X and Y in page units (typing 701 put it at 701), the align row for two or more nodes, the three handle modes (dragging one handle: mirror gave the other the opposite angle and equal length, angle kept its length and turned it opposite, none left it), gone when node editing ends. W5.1 Paint: a bow tie has 2 areas; a press fills one (its centre pixel 217, the other's 57), stored as a seed `regions: [{ x, y, color }]` that follows node edits, resize and flip, in the export, 1 undo, kept across a reload. W5.2 Shape builder (M, or More): two overlapping circles give 3 areas; a drag across all 3 leaves 1 path of area 115610 against a computed union of 115397 (0.18%); Alt-click on the lens leaves the 2 crescents; each gesture 1 undo; with one shape it says it needs two. W5.3 Variable width (shift W, or More): a drag out from the middle of a line set a width point of 41 there, the outline 41 wide at the middle; the taper runs by distance (check: 2, 21, 40, 21, 2 along a 400 line); drawn and exported as the outlined shape; 1 undo; kept across a reload.
**Decided here:** anchors are round and handle ends diamonds, as in his Figma shots. A node's handle mode is a field on the node (`mode`), default mirror, which is what fxr's handles always did. Paint's colour is the path's fill, or a light grey when it has none. Found on the way: `regions.js` first imported a second copy of paper (`paper`, where the editor uses `paper/dist/paper-core`), an unset-up scope; it imports the editor's.
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2), no KOL tickets for editor work, and the editor owns its parts: node editing moves out of kol-component into `src/` (as the cards did); his Figma shots are the spec: built as shown, nothing added; the kolbox look and KOL parts for the chrome (Rail sections, LabeledControl rows, the float toolbar's parts); a drag is one undo entry (the overlay's `beginTransaction` / `commitTransaction` bracket stays); path coordinates stay layer-local on the 1080-wide stage, and one ratio for the box and what is drawn on it (the 2026-11-28 pen fix); retire to `_tmp/`, never delete; motion closes on a recording.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his own words and shots; drags on a recording.

**Source facts (2026-11-28):** node editing today is kol-component's `PathNodeOverlay` (294 lines) and `pathMath.js`, re-exported by `src/editor/compose/path-math.js`. It opens on a double click or the direct-select tool (`enterNodeEdit` in `compose/CanvasArea.jsx`), never on Enter. It can: drag an anchor, drag a handle (the other mirrors, Alt breaks), delete a selected anchor, close a path, double click an anchor for corner or smooth, double click a segment to add a point, Escape to leave. It cannot: select a handle, delete one handle, bend a segment, select several nodes, cut or erase, and it has no tool strip and no node section in the right rail. `pathBounds` measures the anchors only, so a curve that bulges past its anchors sticks out of the selection box (his incognito shot: a 260 × 189 box under a wider curve). A node is `{ x, y, in?, out? }`.

---

## W1 — The overlay is fxr's

### 1.1 — Take node editing into `src/` — ✅ built 2026-11-28
- Copy `PathNodeOverlay.jsx` and `pathMath.js` from kol-component into `src/editor/compose/vector/`; `path-math.js` and `CanvasArea.jsx` import the local ones. Behaviour unchanged in this phase.
- **Acceptance:** 0 imports of `PathNodeOverlay` or the path functions from `@kolkrabbi/kol-component` in `src/`; a path drawn, node-edited and saved before the move opens with a deep-equal `nodes` array after it; `pnpm build` green.

### 1.2 — The selection box fits the curve — ✅ built 2026-11-28
- Bounds come from the drawn curve (each segment's extremes), not the anchors: the box, the layer's x, y, w, h and the W and H fields all read the same.
- **Acceptance:** for his incognito curve (and 20 random curved paths) the selection box's four edges are within 1 px of the path's rendered bounding box (`getBBox`), where today the curve reaches past it.

## W2 — Enter the path

### 2.1 — Enter shows the nodes, with the tool strip — ✅ built 2026-11-28
- With a path selected, Enter opens node editing (double click still does); Escape or the strip's X leaves it; a shape asks to become a path first, as double click does today.
- The strip floats just above the main toolbar while editing, as in his shot: Move, Lasso, then Paint, Bend, Cut, Erase, then More, then X; the active tool is filled. Paint and More are drawn when their phases (W5) land, so the strip never has a button that does nothing.
- **Acceptance:** Enter on a selected path shows one anchor per node and the strip; Escape and X both leave with the path still selected; 0 strip buttons that do nothing.

## W3 — Nodes and handles

### 3.1 — A handle can be selected and deleted — ✅ built 2026-11-28
- Click a handle end to select it (it reads as selected); Delete removes that one handle and leaves the other side and the anchor; clicking an anchor selects the node as today.
- **Acceptance:** on a smooth node, select the out handle and press Delete: the node keeps its `in`, has no `out`, the anchor has not moved, and the segment after it is drawn straight from the anchor's side; one undo restores it.

### 3.2 — Bend — ✅ built 2026-11-28
- Bend (the strip's tool, and held ⌘ from Move): drag a segment to curve it, the two neighbouring handles following the pointer; click an anchor to switch it between corner and smooth, drag from an anchor to pull new handles out.
- **Acceptance:** ⌘-dragging the middle of a straight segment 40 px gives both its nodes handles and puts the curve's midpoint within 2 px of the pointer; releasing ⌘ returns to Move; the drag is 1 undo entry; on a recording the curve follows the pointer with no jump.

### 3.3 — Several nodes: Move and Lasso — ✅ built 2026-11-28
- Shift-click adds a node to the selection; Lasso draws a freehand loop and selects the nodes inside; dragging one selected node moves them all; Delete removes them all (2 kept at least).
- **Acceptance:** lasso around 3 of 6 nodes selects exactly those 3; dragging one by (30, 10) moves all 3 by (30, 10) and the other 3 by 0.

### 3.4 — Cut and Erase — ✅ built 2026-11-28
- Cut: click a segment to split the path there into two ends (an open path becomes two paths, a closed one opens). Erase: click a node or segment to remove it, the path joining across a removed node.
- **Acceptance:** Cut on a closed 4-node path leaves 1 open path with 5 nodes whose ends share the cut point; Cut on an open path's middle segment leaves 2 path layers; Erase on a node of a 4-node path leaves 3 nodes and 1 path.

## W4 — The right rail while editing — first part ✅ built 2026-11-28; corner radius, stroke position and end caps open
- His shot: with a node selected the rail shows a **Vector** section in place of Position and Layout: the align row (aligning the selected nodes), the node's X and Y, the three handle modes (no mirroring, mirror angle, mirror angle and length), corner radius. Then Stroke gains position (Center, Inside, Outside), and the two end-cap dropdowns beside the weight.
- Open for him: per-node corner radius and stroke position are new to fxr's path model and its export; the proposal is to build the Vector section with X, Y, the align row and the three handle modes first (they map onto what a node already is), and corner radius, stroke position and end caps as a second phase.
- **Acceptance (first part):** selecting a node shows its X and Y in page units and typing a value moves it there; each handle mode button sets the node so that dragging one handle leaves the other (none), turns it (angle) or mirrors it (angle and length); the section is gone when node editing ends.

## W5 — Paint, Shape builder and Variable width

His ruling, 2026-11-28: *"should we not account for paint? and more has variable width and shape builder"* (his shot of More: Shape builder, M; Variable width, ⇧W). All three are in the plan; they come after W3 because each stands on it. With 5.1 landed the strip draws Paint; with 5.2 or 5.3 it draws More.

### 5.1 — Paint — ✅ built 2026-11-28
- Paint fills an enclosed region of the path being edited: click inside a closed area (a closed path, or the area crossing segments close off) and it takes the current fill; click a filled region again to clear it. A path gains a list of filled regions beside its nodes, drawn and exported with it.
- The regions are found with the boolean geometry the editor already ships (`paper`, behind the bool layer), not a second engine.
- **Acceptance:** on a figure-of-eight path, Paint in one loop fills that loop only (the other loop's centre pixel stays the page's); the fill survives save and reopen (the region list deep-equal) and is in the exported SVG as a filled path; one undo clears it.

### 5.2 — Shape builder (M) — ✅ built 2026-11-28
- With two or more overlapping shapes or paths selected, Shape builder shows the regions they cut each other into: drag across regions to merge them into one shape, Alt-click a region to remove it. The result is plain paths.
- **Acceptance:** two overlapping circles give 3 regions; dragging across all 3 leaves 1 path whose area is the union (within 1%); Alt-click on the middle region leaves 2 paths with the lens gone; M opens it and Escape leaves it; each gesture is 1 undo entry.

### 5.3 — Variable width (⇧W) — ✅ built 2026-11-28
- A stroke can change width along the path: with the tool, drag out from a point on the stroke to set the width there; points can be moved along the path and deleted. A path with width points draws and exports as the outlined shape of that stroke.
- **Acceptance:** on a straight 400-long path with weight 2, a width point of 40 at the middle makes the stroke 40 ± 1 wide there and 2 ± 1 at both ends, measured on the rendered outline; the points survive save and reopen; the exported SVG shows the same outline; ⇧W picks the tool.

## Also noted from the same session (not in this plan)
**Folded into plan 59 (`59-the-parked-list-against-figma.md`), 2026-11-28, with W4's open part.**
- Monitor's preset dropdown text is too big (plan 57's notes).
- Stroke settings against Figma's (his three shots, 2026-11-28, "stroke settings are weird vs. figma … park for later"): Figma's Stroke rows are colour and opacity, then position (Center) with the weight, then the two end-point dropdowns; its Stroke settings window has Basic, Dynamic, Brush, a Style dropdown with a line sample, a Width profile dropdown with a drawn profile and a flip button, an End points row (two dropdowns), Join as three icon buttons and Miter angle. fxr's has the weight alone under the colour, Join as three words, no End points row, and Width profile greyed.
- The right rail's top, against Figma's (his two shots, 2026-11-28, "park for later"): the account avatar is small beside Figma's, and Figma has a Design and Prototype tab row left of the zoom; his point: "even though we dont have prototype now it could be greyd out, indicating location".
- The Layers row of a path (his two shots, 2026-11-28, "shape as layer thumb, not pen tool icon … park for later"): Figma draws the path's own shape, small, as the row's glyph; fxr shows the pen icon on every Path row.
- Folder nesting (2026-11-28, "'kol-fxr/src/editor/kolbox/editor' isnt this an uneccessary nesting in folder? park for later"): the kolbox screens sit in `src/editor/kolbox/` beside the older chrome in `src/editor/`, so the kolbox Editor's own parts are `src/editor/shell/`.
- Nudging and auto layout (2026-11-28, "park for later increment nudge with arrows, and shift nudge. also auto layout"): arrow keys move the selection by a step, Shift by a bigger one; auto layout as Figma's.
- Drawing shapes, against Figma's (his four shots, 2026-11-28, "park for later"): (1) the oval has an **Arc** handle on its edge (a dot, with an "Arc" tag) and three fields under Appearance (start angle, sweep, ratio); (2) **Shift does not lock the aspect** while a shape is drawn in fxr; (3) while drawing, fxr previews only a dashed rectangle whatever the shape, where Figma **draws the shape itself** (filled, with its selection box and the size tag) as you drag; (4) with Shift held Figma shows a **dashed diagonal** across the box, the sign that the aspect is locked; (5) the star has on-canvas handles (corner radius, point count, **Ratio** with a "Ratio 38.2%" tag) and Appearance fields for count (5) and ratio (38.2%). (6) the **polygon** has the same on-canvas handles (his shot, "polygon also has count and radius"): a corner-radius dot inside the top corner and a count dot on the edge, with a "Count 3" tag.
- Fill types (his shot of the fill picker, 2026-11-28, "no fill is built except solid. no gradient or types of gradient, add to parked"): the picker's row offers five kinds (solid, gradient, pattern, image, video) but only solid works; gradient and its types (linear, radial, angular, diamond in Figma) and the others are to build.
- The canvas's right-click menu, against Figma's (his shot, 2026-11-28, "park it for later, im just noting it"): Copy, Paste here, Copy/Paste as (Copy link to selection, Copy as code, Copy properties, Paste properties, Paste animation), Build this with code, Find similar designs, Add motion. fxr has a right-click menu on the canvas already (`ctxMenu` in `compose/CanvasArea.jsx`), with its own rows.
