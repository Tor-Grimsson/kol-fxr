# Plan — Generate, round two: the controls, ASCII, Repeat, image as field

**Raised:** 2026-11-05, the user, on plan 52's review page (https://claude.ai/artifact/RtyQLSAmzJxYe3yRDf7yZH). Points verbatim:
*"you couldnt get this? isnt this just a gradient streak? same ramp as here … it looks amazing.. what are the prameteres? do we control gradients? "artifical lights"?"* · *"alot of this has to have to do with gradient type right"* (linear · radial · conic · diamond) · *"Iwould love us to get this one tho"* (spooky) · *"you forgot to use a number 1?"* (steps) · *"this doesnt really catch the pinch in the pattern. you see its almost like fabric"* · *"this is almost missing - they are all just kind of particle sheets"* · *"fun fact, this started as ascii … this all started as ascii in figma"* · *"missing shape, in the comp"* (text) · *"reference has much more delecate and organic line contours, control"* (bars) · *"Again the entire magic is in the parametric controls, what are they??"* · *"another tool, MIRROR/REPAT tool … makes a literal linked component copy and arranes that insance multiple time around an axis or a circle … modes, grid, radial and mirror"* · references: Half Line (halftone · hatching · stippling · mosaic), Illustrator scripts (lines, angle, smoothing), engraved lines · *"here you are missing the composition, its 3 circles, not one"* (ring) · *"there is some random factor here that maybe we could introduce on parametric control?"* (data) · *"for paths, I think its important to be able to treat the fill area with f.e. a gradient?"* (maze) · *"Moira is pretty dope from figma"* (Moire: line count · scale · RGB split · line offset · warp origin).
**Status:** built 2026-11-05 — W1 ✅ · W3 ✅ · W4 ✅ · 2.1 ✅. 43/55 presets match (was 36). Open: 2.2 / 2.3's ≥ 90 lines — spires 88.9, swirl 89.4, lattice 80.4, text 78.9, type 81.7 (each above its plan-52 score; see Results). 1.6 Moiré TALK; W5 parked.
**Results (2026-11-05):** confluence 96.7 · spooky 93.6 · steps 97.2 · bars 98.1 · interference 93.7 · slipstream 97.8 · counterturn 95.3 · method 91.3 · ring 94.9 · maze 94.3. Checks: `node src/generate/{field,controls,ascii,stipple,letter}.check.mjs`. Repeat: 0 stale of 30 nudges (`_tmp/generate-match/rec-repeat.mp4`), export = 7 matrix groups, Expand 8 shapes, undo restores. Image as field: export 1 path, 0 images; re-render 13–29 ms on a photo move.
**What it took (beyond the plan):** reading his SVGs before tuning — exact pitch/levels (confluence, steps), a fitted mesh warp + mesh gradient (slipstream), edge-to-edge spacing, dash edges per curve (bars), a distance-difference field (interference), taper keep-outer + curve (counterturn), Repeat inside a generate layer (method, counterturn), Squareness, per-source Invert, polygon field, surface field.
**Why five stay near:** swirl, lattice, spires are ASCII renders of pictures (an S logo, a torn checker, pixel totems) — rebuilt from fields, the tuner only beats them by erasing the composition, so the composed versions stand; text's words are a random letter sequence (no generator lands on his pixel for pixel); type's rounded single-storey a is not in Right Grotesk. Symbol grid stays (its tracks, accents and plot have no ASCII form); Cell dither and Glyph screen retired to `_tmp/2026-11-05-generate-retired/`. Streaks went 91.7 → 91.3 on ASCII (still a match).
**Shape:** W › phase › list.
**Laws carried:** plan 52's — one pure renderer feeds canvas, export and Expand · real vector export, never a snapshot · a preset's numbers are read from his file before they are tuned · the tuner never touches a style's look (`hold`) · editor work stays local (no DS tickets) · 2D and still.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his references (`scripts/generate-match.mjs`: ≥ 90 % agreement, coverage 0.75–1.33×) and the review page republished in vector; motion on a recording.

---

## W1 — The controls (the gradient is the instrument)

### 1.1 — Conic gradient and lights — ✅ built 2026-11-05
- Field source **Conic** (angle around a centre, his third gradient). Field source **Lights**: N point lights (position, radius, intensity), summed — the "artificial lights".
- **Acceptance:** `field.check` samples conic and lights at 5 points to 1e-6; 3 lights render in ≤ 16 ms at 1456 × 1056.

### 1.2 — Stepped ramps and flared streaks (confluence, spooky) — ✅ built 2026-11-05
- **Spooky — PARKED 2026-11-05** (his ruling after three rounds): it is per-column stepped needles mirrored at a horizon — white needles up, black needles cut into a white field below — a style of its own, not a bar preset. The pixel score passed it on the white mass; it is not a match.
- Ribbon width ramps along its length (Flare), and a stepped edge draws his notched widths on any line style.
- **Acceptance:** confluence and spooky ≥ 90 % with coverage in range.

### 1.3 — Jitter, smoothing, round ends — ✅ built 2026-11-05
- A seeded **Jitter** on position, size and presence for every grid style (data's random factor). **Smoothing** joins width samples into curves and **Round ends** caps them — the Illustrator-scripts line.
- **Acceptance:** Jitter 0 renders byte-identical to today; the same seed renders identical twice; Smoothing 0 is identical to today.

### 1.4 — Per-line variation (steps, bars) — ✅ built 2026-11-05
- A second, 1D field along the lines sets each line's start, end and dash phase; each dash edge rides its own smooth curve.
- **Acceptance:** steps and bars ≥ 90 %; steps keeps 3 width steps per row (thick · mid · thin), checked by the probe.

### 1.5 — Flow warp and two-source interference (slipstream, interference) — ✅ built 2026-11-05
- **Flow** warp: a smooth noise vector field displaces the grid like fabric. **Interference**: two radial sine sources summed (moiré), plus a floor so the faint dots stay.
- **Acceptance:** slipstream and interference ≥ 90 %; interference draws ≥ 1 dot in ≥ 95 % of grid cells (the floor).

### 1.6 — Moiré controls — TALK — STALE 2026-11-29 (plan 77): Moiré is a Line Swell form (plan 76)
- Figma's Moire as a reference: line count, scale, RGB split, line offset, warp origin. Rule: its own style, or presets on the line screen.

## W2 — One ASCII style (fields, data, text started as ASCII)

### 2.1 — Character grid with a density ramp — ✅ built 2026-11-05
- Each cell picks a glyph from an ordered ramp (`" .:-=+*#%@"` or his) by the field's brightness; glyphs are vector outlines from a KOL font (opentype) or the pixel font. Cell size, font, ramp, per-glyph scale.
- **Acceptance:** export has no `<text>`; a 120 × 160 grid renders in ≤ 100 ms; ramp order is respected (brighter cell → later glyph, checked over a linear field).

### 2.2 — Replaces Cell dither, Symbol grid, Glyph screen — built 2026-11-05 · near: spires 88.9, swirl 89.4, lattice 80.4, text 78.9, type 81.7
- Their presets move onto ASCII; the old styles retire to `_tmp/` once every preset that used them scores at least what it does today.
- **Acceptance:** helix, spires, streaks, clouds, swirl, lattice, beacons, afterimage, carrier, dropout, handshake, switchboard, syncopation, test, text, type each ≥ their plan-52 score, and ≥ 90 % for spires, swirl, lattice, text, type.

### 2.3 — Text's composition — built 2026-11-05 · near: text 78.9
- The asterisk region in text is a shape: a linked path mask swaps the ramp inside it.
- **Acceptance:** text ≥ 90 %.

## W3 — The Repeat layer

### 3.1 — Radial · Grid · Mirror, live linked — ✅ built 2026-11-05
- A `repeat` layer holds live copies of one source layer (the plan-52 live link). Radial: count, radius, start, rotation and scale per step, reverse overlap. Grid: cols, rows, gaps, row/col offset, rotation per step. Mirror: axis angle and offset, point mirror.
- Effects and Expand work on it like any layer; Expand gives plain grouped copies.
- **Acceptance:** moving or rotating the source re-renders every copy in the same frame (0 stale in a 30-frame drag, on a recording); export is vector; Expand yields count copies, undo restores.

### 3.2 — His compositions as repeats — ✅ built 2026-11-05
- counterturn = point-mirrored crescent, method = radial ×3 chevron + bar, emblem = radial ×8 V, ring = three ring layers.
- **Acceptance:** counterturn, method, ring ≥ 90 %.

### 3.3 — Maze — ✅ built 2026-11-05
- Nested jogging outlines as a repeat of one path with a step offset; the dithered block fill as a generate layer masked by a path.
- **Acceptance:** maze ≥ 90 % with coverage in range.

## W4 — Image as field

### 4.1 — A photo layer's brightness as the gradient — ✅ built 2026-11-05
- Field source **Image**: a photo layer's luminance (linked, live), with levels. Every style can then halftone, hatch or screen a photo in vector.
- **Acceptance:** a photo-driven line screen exports as vector; changing the photo's crop re-renders in ≤ 100 ms.

### 4.2 — Stippling and mosaic — ✅ built 2026-11-05
- **Stipple**: seeded blue-noise dots, density by the field. **Mosaic**: hex/square cells (Half Line's four modes: halftone · hatching · stippling · mosaic).
- **Acceptance:** stipple dots never sit closer than 0.7 × their spacing (checked); mosaic exports as vector.

## W5 — Clero — PARKED: 3D and photo, its own talk (plan 52 W5); W4 is the photo half of it.
