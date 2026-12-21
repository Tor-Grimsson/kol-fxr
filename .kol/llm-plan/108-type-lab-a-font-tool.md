# Plan — Type opens as a font tool: shapes first, Generate and Ink as tools

**Raised:** 2026-12-21, his ruling on plan 107's 7.4, 8.2 and 3.4 (pictures `images/31` to `46` of that session; LTTR/INK's interface overview and roundhand script pages as the reference). Points verbatim, short: 1 "generated letter should be a modal tool, like in fxr generate … you open typelabs and create a empty typeface and you start drawing, shapes not strokes"; 2 "I need inspiration … menu/tool/generate … this kind of modal [fxr's Generate window] but with whatever letter i select … if i find a nice form i can then place it. i can also choose if its path or forms"; 3 "i make a path for A … press menu/tool/WidthNib or whatever we call the Variable Stroke tool … also through Effects + … but it wouldnt have much settings there, main settings would be its own toolbar"; 4 "default stroke 30 wide, 15 height, 45° angle"; 5 "drag these ovals to change direction and cap"; 6 "always just stroke and variable thickness through node manipulation"; 7 "work the font with strokes (you can save stroke types) or expand and work from a shape"; 8 "in glyphs you cant do both … it would be cool to have both on together".
**Status:** BUILT — 2026-12-21, W1 to W5. Ink's key is I. Supersedes plan 107's 3.4, 7.4 and 8.2.
**Shape:** W › phase › list.
**Laws carried:** KOL owns every drawn part, fxr owns the engines (kol-ds-ui ARCHITECTURE §10); the Editor is the reference for rails, effects and windows; Rail, never panel.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording.

## W1 — A new file is empty

### 1.1 — The glyph set without drawings (P1) — ✅ built 2026-12-21
- A new file holds the glyph set's names and metrics, every glyph empty; nothing is generated until Generate places it. Files saved before keep their letters as they are.
- Acceptance: a new file's Font tab shows 0 drawn cells; an old file opens with the same drawn count as before.

### 1.2 — Shapes are the default drawing (P1) — ✅ built 2026-12-21
- Pen, Rectangle and Circle draw closed outlines that fill; a path drawn open stays a plain line until Ink is put on it.
- Acceptance: in a new file a pen square closed on its first point and a Rectangle each add one closed filled contour; an open pen path adds one open contour with no ink.

## W2 — Generate is a window you open (P2)

### 2.1 — Tools › Generate… opens the Editor's Generate window on the letter in work — ✅ built 2026-12-21
- The fxr Generate window (`shell/generate/GeneratorWindow.jsx`: steps at the left, settings, live preview, Reset, Randomise, Cancel, Apply), its settings the generator's (Weight, Contrast, Width, the nib, the construction), its preview the picked letter.
- Acceptance: Tools › Generate… opens one window titled by the letter; a change to any setting changes the preview (path diff); Cancel writes nothing.

### 2.2 — Apply places it as paths or as forms — ✅ built 2026-12-21
- A choice in the window's head: Paths (the centre lines, with Ink on, editable as strokes) or Forms (closed outlines, expanded). Apply adds it to the letter beside what is there, one undo step.
- Acceptance: Apply with Forms adds only closed contours; with Paths adds only open or closed centre lines that carry Ink; ⌘Z takes either back in one step.

## W3 — Ink, the variable stroke tool (P3 to P7)

### 3.1 — The Ink tool and its bar — ✅ built 2026-12-21
- A tool in the dock and Tools › Ink (key to be given). With it, a selected path gets Ink on with the default nib, 30 wide, 15 high, 45°; its bar at the canvas foot shows the selected node's width, height and angle (typed), the stroke style and Create, Reset, Detach.
- Acceptance: Ink on a path with no nib gives every node 30, 15, 45; typing 60 in the bar's width changes only the selected nodes' width and the drawing (path diff).

### 3.2 — The nib drawn on the canvas, dragged — ✅ built 2026-12-21
- At each node of an inked path, the nib's ellipse with its direction arrow; dragging the ellipse's edge sets width and height, the arrow sets the angle; at an open end the cap's triangle sets the end. The Knot tool's nib editing becomes this and the Knot tool goes.
- Acceptance: a drag on a node's arrow by 30° changes that node's angle by 30 (±1) and no other node's; a drag on an end's triangle cycles its cap.

### 3.3 — Stroke styles, saved in the file — ✅ built 2026-12-21
- Named nibs (thick, thin, middle) as LTTR's styles: Create from the selected node, apply to nodes from the bar's list, Reset to it, Detach. The lab's named nibs today become these.
- Acceptance: a style created and applied to three nodes, then edited, changes all three; Detach leaves a node's numbers and drops the name; the styles are in the saved file.

### 3.4 — Ink in Effects, small — ✅ built 2026-12-21
- Effects › plus lists Ink beside Tune; its row has the eye (Ink off shows the bare path) and minus (takes Ink off the letter's paths); its popover holds only Ink on all glyphs, Ink on this glyph and Expand. The settings stay the bar's.
- Acceptance: the plus lists Ink; its eye off draws no ink and back; its popover has 3 rows.

### 3.5 — Expand: stroke to shape — ✅ built 2026-12-21
- Expand turns the selected inked paths (else all) into closed outlines, one undo step; on this glyph or all glyphs.
- Acceptance: Expand on one inked path leaves 0 inked paths and at least one closed contour, the filled area within 1% of the ink's.

## W4 — Strokes and shapes in one letter (P8)

### 4.1 — Both live together — ✅ built 2026-12-21
- A letter holds inked paths and closed shapes at once, both editable, drawn and exported as their union. No per-letter choice of kind.
- Acceptance: a letter with one inked path and one rectangle shows both editable; its export is one outline whose area is the union's (within 1%); expanding the path keeps the rectangle untouched.

## W5 — Look once, the plan closes — ✅ looked 2026-12-21
- One look in light and dark at a new file, Generate, Ink and Expand, against these points.
