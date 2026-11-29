# Plan — Type is one canvas

**Raised:** 2026-11-28, the user, looking at the built type lab. Points verbatim: *"lets think about this critically, how many views are there REALLY? when code is not a view its a panel. Glyph and write might be the same?? motion and editor is what"*, *"this cant be real? 5 views?"*; on the top row, with a shot (`_tmp/2026-11-28-plan68/pics/his-top-row-out.png`): *"absolute get it out. and implement a more standard approch to toolbars"*, with the Editor's dock as the model (`_tmp/2026-11-28-plan68/pics/his-dock-reference.png`).
**Status:** BUILT — 2026-11-28, whole. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** follow the Editor part for part, numbers read off `#/editor`; no float anywhere (plan 69's grep stays at 0 lines); fxr's colour and type roles only; one ground colour, edges are 1 px lines; no fill at rest in a rail; a menu opens under its button; sizes measured; the lab's user-facing words and keys verbatim; nothing the lab can do is lost silently; retire to `_tmp/`, never delete.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words; motion on sampled frames.

## W1 — The lab's five views were carried over as five places

The cause: plan 68 2.1 kept the lab's five views (Write, Glyph, Code, Motion, Editor) as tabs, on a tool row of its own over the stage. They are not five places. Write and Glyph are one canvas at two depths; Editor is a tool state of a letter; Motion is the Animate tab with the timeline; Code is a panel. And the Editor has no tool row over its stage: its tools are a dock at the canvas's foot.

### 1.1 — The top row goes; the tools are the Editor's dock — ✅ built 2026-11-28
- The row over the stage is removed whole: no view tabs, no tool buttons, no Undo and Redo buttons. The stage starts where the Editor's does.
- The tools sit in the Editor's dock at the foot of the canvas, the same part fed the same way (`ToolRail`, as `ToolDockEditor.jsx` feeds it, through `EditorShell`'s `toolbar`).
- One tool set for the screen, the lab's words and keys: Select V; Type T; a fold of Knot K, Node N, Pen P, Add point A; a fold of Rectangle R, Ellipse O. No tool the lab does not have.
- Undo and Redo stay on their keys and in the Edit menu, as the Editor has them.
- **Acceptance:** 0 elements between the frame's top and the canvas (the stage's top equals the Editor's stage top, both read); the dock's box, tile size, gap, radius and its distance from the canvas's foot equal the Editor's dock (0 apart); 8 tools reachable by button (through the fold) and by key, pressed state read (8 of 8).

### 1.2 — One canvas, two depths; points are a tool state — ✅ built 2026-11-28
- The canvas shows the string. Double-click a letter, or pick it in the left rail, to go into that letter (the one letter with its metrics); Escape, or a click on the empty ground, goes back out. The gesture and any sign of depth follow how the Editor enters and leaves a frame or a path edit.
- Inside a letter, Pen, Add point, Rectangle, Ellipse and Node's point editing turn on the points canvas for that letter. Picking a point tool on the string goes into the letter in work first.
- The right rail's sections follow the depth: on the string, the parameters; inside a letter, the letter's section and History over them. The zoom works at both depths.
- **Acceptance:** double-click on a letter of "hello" draws metric lines for 1 letter, Escape returns to 5 letters; a left-rail letter row does the same; Pen picked on the string shows the letter in work with its points (count > 0), Select then Escape returns to the string; 0 `role=tab` over the stage; `VIEWS` and the keys 1 to 5 gone from the code.

### 1.3 — Motion is the Animate tab — ✅ built 2026-11-28
- The right rail's Design and Animate toggle shows always. Animate opens the timeline dock under the canvas and shows Tracks and Clip; Design closes it.
- The transport sits where the Editor's does while the tool dock holds the toolbar slot.
- **Acceptance:** Animate: the timeline is under the canvas and play moves the playhead and the letters (two sampled frames 500 ms apart differ), Stop holds them; Design: no timeline in the page; the dock stays in view in both.

### 1.4 — Code is a panel — ✅ built 2026-11-28
- The recipe panel opens beside the canvas at its right edge, the right rail's width; the canvas stays in view at whatever depth it is.
- It opens and closes from a Code row with a tick among the zoom menu's show and hide rows, the View menu, Cmd+K and one key.
- **Acceptance:** Code on: the panel and the canvas are both visible (both boxes over 200 wide), on the string and inside a letter; Code off: 0 panel in the page; the four ways in each toggle it (4 of 4).

### 1.5 — The menus say what exists — ✅ built 2026-11-28
- The View menu, Cmd+K rows and the shortcuts sheet list the tools, Code, Animate, the rails and the layers; the five "view" rows go.
- **Acceptance:** Cmd+K finds each tool (8), Code and Animate by 3 typed letters (10 of 10) and 0 rows named "view"; the shortcuts sheet lists the 8 tools' keys, Code's key and the rails' 2; plan 69's grep returns 0 lines; 0 console errors in Dark and Light; every function listed in plan 68's "What its Workspace holds" still has a home, or is named in the results as lost.

---

## Results — 2026-11-28

Gates: `pnpm build` green; 28 of 28 checks green; the built app walked on a preview (every screen, then Type: point tool in and out, Code on and off, Animate play and back): 0 console errors. Notes: `_tmp/2026-11-28-plan68/five-notes.md`. Pictures `_screenshots/101` to `105`; 94 to 100 moved to `_screenshots/_tmp/`.

- **1.1** The stage's top is 0 on Type and on the Editor; 0 elements over it. The dock equals the Editor's (48 high, 12 above the canvas's foot, radius 13, padding 8, gap 8, tiles 32) and is 202 wide for its 4 slots. 8 of 8 tools by button and key.
- **1.2** Double-click on "e" goes in (1 frame, 6 metric lines), Escape returns to 5 letters; the left rail's row does the same; Pen on the string shows the letter in work with 12 points. `VIEWS` and keys 1 to 5 gone.
- **1.3** Animate: timeline under the canvas, playhead 7.8% to 21.1% over 500 ms, paths change; Stop holds. Design: 0 timelines.
- **1.4** Code on: panel 240, canvas 671, at both depths; off: gone; 4 of 4 ways in (key 3, zoom menu, View menu, Cmd+K).
- **1.5** Cmd+K 10 of 10, 0 rows named "view"; the sheet lists the tools, Code and the rails; plan 69's grep 0 lines.

**Not met as written:** in Animate the dock does not sit where the Editor's does. The Editor's open timeline covers its own dock; here the dock stands 12 above the transport so it stays in view (the plan's line), which puts it mid-canvas (picture 104).

**Lost:** Code's letter-in-a-frame beside the recipe; the canvas at its depth stands there instead (`FitFrame` in `views/Frame.jsx` is unused). The string's own node-drag mode; the same work is on the points canvas.

**Found and fixed:** Escape never reached the screen while the points canvas was on (the key listener was re-added every render); now one listener for the screen's life.

**Calls made without him:** Node takes `pointer-node` and Pen `pen-nib` (the lab had `pen-tool` on both); Type picked inside a letter goes back to the string; Escape steps out one level at a time; Animate keeps the parameter sliders under Tracks and Clip; the timeline's close button switches to Design; a new Tools menu under the wave mark holds the 8 tools; the Code panel is 240 wide and scrolls sideways (the recipe's lines are cut at that width, picture 105); "Play and pause (Motion)" reads "(Animate)".
