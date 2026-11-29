# Plan — The stroke is drawn by hand

**Raised:** 2026-11-29, the user, after plan 70. Points verbatim: *"so what I want to aim for is a version of variable stroke tool like lttrink"*; on the two things plan 70 left off (the dock mid-canvas in Animate, the Code panel too narrow): *"so whats the solution? do you have a clear vision to success?"*.
**Status:** BUILT — 2026-11-29, whole, under a goal loop by three build agents in sequence plus the lead; awaiting his review. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** follow the Editor part for part, numbers read off `#/editor`; no float anywhere (plan 69's grep stays at 0 lines); fxr's colour and type roles only; one ground colour, edges are 1 px lines; no fill at rest in a rail; a menu opens under its button; sizes measured; the lab's user-facing words and keys verbatim, a new word only where a phase names it (the nib's words are LTTR/INK's: Width, Height, Angle); marks on the canvas are drawn as fxr's vector editor draws its own (`src/typelab/canvas/ink.js`); a project saved before this plan opens unchanged; retire to `_tmp/`, never delete.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words; a drag closes on sampled frames, not a still.

## The reference, read 2026-11-29

LTTR/INK (a plugin for Glyphs and Illustrator), from its own documentation (lttrink.com/documentation: "Start drawing", the lettering tutorials) and Glyphs' release note:
- A letter is a skeleton. On each of its points sits a **nib**: an ellipse with a **width**, a **height** (its tutorials call it thickness) and an **angle**. The default nib is 30 wide, 15 high, at 45°. The stroke is what that nib leaves as it travels the skeleton, changing from one point's nib to the next.
- With its tool on, the nibs are drawn on the canvas and their axes are dragged there; the same three numbers sit in a panel. Several points picked take one common value for the number that was set, the other two untouched.
- A height of 0 is a flat pen (blackletter, Ruqaa: 40° to 55°, 60 to 100 wide). A point's nib turned on its own thins or joins a stroke; a thin point added mid-stroke gives thick ends and a thin middle.
- Its tutorials work in a few named nibs ("no more than three stroke styles: thin, thick, middle") given to points.
- It has options for stroke endings and for corners. Their exact shapes were not found in what was read; W3 is built on the three every stroke tool has and checked against the plugin before it closes.

## What the engine has

The lab's engine (`src/typelab/engine/stroke.js`) draws a stroke as spiro knots on a centre line, each side offset **along the normal** by half a width. The width at a knot is `k.w` if set, else the pen's, worked out from the weight and contrast parameters and the line's direction (upright is a stem, level is a hair). So it is a stroke of changing width, always square to the line: it has no nib. It cannot hold a pen at an angle, cannot draw a flat pen's thick and thin from the angle alone, and its cross-sections are drawn with pointer events off.

## W1 — Two things plan 70 left off

### 1.1 — No dock in Animate — ✅ built 2026-11-29
- The cause: plan 70 asked for the dock to stay in view in Animate; the Editor does not do that. Its tools are for designing, and with the timeline open only the transport shows. Type's 8 tools are all design tools too.
- Animate shows the transport and the timeline, the transport where the Editor's stands; Design shows the dock.
- **Acceptance:** in Animate, 0 docks in the page and the transport's box equals the Editor's with its timeline open (x, y from the timeline's top, height: 0 apart); in Design, the dock is back at 12 above the canvas's foot; a tool's key pressed in Animate switches to Design and picks the tool (8 of 8).

### 1.2 — Code is a rail — ✅ built 2026-11-29
- The cause: the panel was given a fixed 240, the rails' width, and the recipe's lines are longer than that.
- The Code panel is a rail with the same drag edge the left and right rails have (`RailResize`, a token of its own beside `rail-left` and `rail-right`). It opens wide enough for the recipe's longest line and keeps the width it was dragged to.
- **Acceptance:** with "h" open, 0 of the recipe's lines are cut at the default width (each line's text box ends inside the panel: 29 of 29); dragging the edge 100 px changes the panel's width by 100 and the canvas's by the same; the width holds after a reload; the canvas never goes under 200 wide.

## W2 — The stroke has a width where LTTR/INK has a nib

The cause for all of W2: the engine offsets each side along the normal by a number. A nib is a shape with a direction of its own, and the stroke's edge at a knot is where that shape's side runs along the line, which is off the normal whenever the nib is turned or flat. Nothing on the canvas shows or holds it.

### 2.1 — The engine sweeps a nib — ✅ built 2026-11-29
- A knot may hold a nib: `nib: { w, h, a }` (width, height, angle in degrees). The stroke's two edge points at a knot are the nib's two points whose tangent runs along the line there (the ellipse's support points on the line's normal), not the normal's own ends.
- A knot without a nib draws exactly as today, from the pen. So do every saved project and the five samples.
- A letter has a default nib in the Shape section (Nib width, Nib height, Nib angle), off until it is switched on; switched on, every knot without a nib of its own takes it, in place of weight and contrast.
- A check file beside the engine (`stroke.check.mjs`) holds the numbers below.
- **Acceptance:** a round nib (w = h = 40) on every knot gives the same outline as a fixed width of 40 (path data equal after rounding to 1 unit); a flat nib (h = 0, w = 100, a = 45°) on a level line gives a stroke 70.7 thick and on a line at 45° a stroke 0 thick (to 0.5); a nib 30 by 15 at 45° on an upright line gives the thickness the ellipse's formula gives (23.7, to 0.5); with no nib anywhere the path data of the five samples equals today's; `stroke.check.mjs` green.

### 2.2 — The nib is on the canvas — ✅ built 2026-11-29
- With the Knot tool on a letter, each knot shows its nib as LTTR/INK does: the ellipse in outline, its two axes with a handle at each end, drawn in the Editor's handle marks.
- Dragging a width handle sets the nib's width, a height handle its height (the opposite handle mirrors); dragging a handle round the knot turns the nib, Shift snapping to 15°. The outline follows on every frame. One drag is one undo step.
- A knot with a nib of its own is marked (its handles filled, as a picked point is); double-click a handle, or Reset nib in the right rail, gives it back to the letter's nib.
- **Acceptance:** on "h" with the Knot tool, every knot shows 1 ellipse and 4 handles; dragging a width handle 20 px outward at 100% zoom raises that knot's `nib.w` by 40 and leaves `h` and `a` as they were; the same for height; turning a handle 30° round the knot changes `a` by 30 (to 0.5) and neither size; the outline's path data differs on every sampled frame of each drag; the other knots stay without a nib; undo once restores the state before the drag; Reset nib returns the path data to what it was.

### 2.3 — The three numbers, and several knots at once — ✅ built 2026-11-29
- The right rail, with a knot picked, shows Width, Height and Angle as number fields beside its position and type.
- With several knots picked, a field shows the common value or is empty where they differ; typing sets that one number on all of them and leaves the other two as they were on each.
- **Acceptance:** with 3 knots picked whose nibs differ in all three numbers, typing Angle 40 gives 3 knots at 40 with their 3 widths and 3 heights unchanged; a field whose values differ reads empty; the fields and the canvas agree after a drag (the number read equals `nib` to 1).

### 2.4 — Named nibs — ✅ built 2026-11-29
- The cause: every nib is set knot by knot, where the plugin's own tutorials work in a few (thin, thick, middle) reused across a letter and an alphabet.
- A project holds a short list of named nibs (Nibs section in the right rail: name, the three numbers, a plus). A knot takes one from a picker; changing a named nib changes every knot that has it, in every letter.
- **Acceptance:** two nibs made ("thin", "thick") and given to 4 knots across 2 letters; changing "thick" from 60 to 80 wide changes the path data of both letters at those knots and nowhere else; a knot given a named nib and then dragged becomes a nib of its own (the name's other knots unchanged); the list survives save and reload.

## W3 — A stroke ends and turns one way only

### 3.1 — Ends — ✅ built 2026-11-29
- The cause: an open stroke's two sides are joined by a straight line (`expandStroke`), the only end there is. With a nib, the true end is the nib's own shape.
- An end knot with a nib ends in the nib's outline (a round nib a round end, a flat nib a slanted cut), as the plugin's strokes do.
- An end knot takes an end shape: Flat (today's), Round, Square. It is a row in the right rail when an end knot is picked, and a letter-wide default in the Shape section.
- **Acceptance:** on "l" (one open stroke), Round adds a half-circle at the end whose radius is half the width there (the end's furthest point sits width ÷ 2 beyond the knot, to 1 unit); Square extends the end by width ÷ 2 with 2 right-angle corners; Flat draws exactly as today (path data equal); the two ends of one stroke can differ.

### 3.2 — Corners — ✅ built 2026-11-29
- The cause: a corner knot is a miter with no limit of its own and no other shape.
- A corner knot takes a join: Miter (today's), Round, Bevel, as a row in the right rail when a corner knot is picked.
- **Acceptance:** on a corner of "h", Bevel replaces the outer corner point with 2 points width apart; Round replaces it with an arc of radius width ÷ 2 centred on the knot (3 sampled arc points at that distance, to 1 unit); Miter draws exactly as today; the inner side of the corner is unchanged in all three.

## W4 — The tuner — MOVED to plan 72 (`72-the-tuner-has-its-own-space.md`), his ruling 2026-11-29: "it should belong to its own space ... but you can also load it as an effect". Nothing of it is built here.

## Settled — 2026-11-29 (his: "I dont know, you figure it out?"; the calls are the lead's, each open to his word after he sees it built)
- **The tool.** The nib's handles belong to the Knot tool. No new tool in the dock.
- **Pen and nib.** Two ways to draw a letter: the lab's pen (weight, contrast) until the letter's nib is switched on. The five samples and every saved project draw as they do.
- **Ends and corners.** W3 as written: an end takes the nib's own shape, with Flat, Round and Square to pick from; corners Miter, Round, Bevel. Matched to the plugin's own option sets if he shows them.

## Order
1.1 → 1.2 → 2.1 → 2.2 → 2.3 → 2.4 → 3.1 → 3.2.

---

## Results — 2026-11-29

Gates: `pnpm build` green; 29 of 29 `*.check.mjs` green (the new one is `src/typelab/engine/stroke.check.mjs`); the built app walked on a preview (every screen, Type with the nib on, the Knot tool in and out of a letter, Code on and off, Animate and back): 0 console errors. Plan 69's grep 0 lines. Notes: `_tmp/2026-11-29-plan71-72/a1-notes.md`, `a2-notes.md`, `a3-notes.md`. Pictures `_screenshots/106` to `114`.

- **1.1** Animate: 0 tool docks; the transport's box equals the Editor's (x 8, 56 above the timeline's top, 48 high). A tool's key in Animate switches to Design and picks it: 8 of 8.
- **1.2** The Code rail opens at 448; "h"'s 29 lines fit (the longest needs 398); a 100 px drag moves rail and canvas by 100; the width holds after reload; the canvas stops at 200.
- **2.1** Round nib 40 by 40 equals width 40 in all 13 letters; flat nib 100 at 45°: 70.71 on a level line, 0 on a 45° line; 30 by 15 at 45° on an upright line: 23.72; with no nib the five samples and the 13 letters are byte-identical to before.
- **2.2** On "h": 6 of 6 knots show 1 ellipse and 4 handles; a width handle dragged 20 px at 100% gives w +40, h and a unchanged, the path differs on 5 of 5 frames; height the same; a 30° turn gives a +30.00; Shift snaps to 15°; undo, Reset nib and double-click each restore the path data.
- **2.3** 3 knots picked, Angle 40 typed: 3 of 3 at 40, widths and heights unchanged; differing fields read "Mixed"; fields and canvas agree to 1.
- **2.4** "thin" and "thick" on 4 knots across "h" and "l": changing thick from 60 to 80 changes those knots only; a dragged knot becomes its own nib; the list survives reload.
- **3.1** On "l": Round's furthest point is 845 (800 + 90 ÷ 2), every arc point 45 from the knot; Square: 2 right-angle corners; Flat equal to before; the two ends can differ.
- **3.2** On a raised corner of "h" (85° turn): Bevel replaces the miter point with 2 points each width ÷ 2 from the knot; Round's arc points sit at width ÷ 2; Miter equal to before; the inner side identical in all three.

**Closed beyond the plan's lines:** a typed number, a named nib picked, Reset nib, End and Join are each one undo step; on a slanted letter the ellipse is drawn where the engine puts it (handles within 0.003 units); a nib of height 0 has reachable height handles; the outline a nib draws is united with paper (the Editor's own boolean helper), so "o" goes from 4 self-crossings to 0 and "e" from 9 to 0 at a 100-wide flat nib; figures and marks take the letter's nib.

**Not met, or short:**
- A very wide flat nib (200 at 45°) leaves outward lobes on tight curves, and "e" keeps 2 crossings at that width. The cause: the engine places the two edges at the nib's support points knot by knot (the plan's method), which is not the true sweep of the nib between knots. A true sweep is the upgrade, noted in `src/typelab/unite.js`.
- 3.2's Bevel line reads "2 points width apart"; built as each width ÷ 2 from the knot (47.6 apart at 85°), the geometry a bevel has.
- The rail has no knot position or type rows, so Width, Height and Angle stand alone in a Knot section.
- No delete for a named nib.

**Calls made without him:** the switch is "Nib" and the rows "Nib width", "Nib height", "Nib angle" (ranges 0 to 300, -90 to 90; default 30, 15, 45, the plugin's own); with the nib on it replaces every width, weight and contrast still placing the skeleton; unset ends are Round while a nib draws and Flat while the pen does; a knot with no nib on a pen-drawn letter shows the pen's width as a round nib, its first drag making it its own; Shift and a press picks several knots; a new named nib is "Nib N"; Randomise rolls the nib's numbers too and Animate's Tracks lists them; the recipe's `pen:` line reads `nib:` while the nib is on; the Code rail's floor is the rails' 240.
