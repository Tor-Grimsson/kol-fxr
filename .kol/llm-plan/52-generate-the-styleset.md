# Plan — Generate: the styleset as live vector layers

**Raised:** 2026-11-05, the user: *"I have a set of effects, I would like to see how I can use fxr (any chrome) to generate these style artwork"* — `~/dev/bucket-proxy/kol-media-print-active/web/styleset` (10 groups, 89 references). *"start in editor on blank layer, go to > menu > tool > generate > [halftone, bitmap, etc.] … would either apply to layer, or create a layer for it. > settings would live in overlay modal > and would be live on layer until you expand it."* · *"it would need to insert shapes and gradients (and render algorithm to make these pattern forms)"* · *"this is also 2d oriented, not video"* · *"'clero' … 3d and photo treatment, i would like to talk about those separately"* · *"your job is to 1. identify the style and name them 2. figure out how to recreate it 3. create the 'generate form/style' in the editor"*.
**Also raised (2026-11-05, on the draft):** *"except 1 from dot is actually lines, and yeah shapes is more layout. good we can just skip them"* · *"I would love to have like a template that picks a letter to use as a shape? and I'd also love to connect the type generator live to the generate style tool … two modals open, both live effects, one morphs a letter shape, the other controls the style?"* · *"yes clero is parked"*.
**Status:** W1 ✅ · W4 ✅ — 2026-11-05. W2 + W3: all 8 styles built, 55 presets; 36 match at ≥ 90 %, 19 near (78–89 %) on the review page https://claude.ai/artifact/RtyQLSAmzJxYe3yRDf7yZH for his ruling. W5 parked.
**Open (TALK):** the 19 near misses — accept as near, or name the ones worth new style structure (two-centre crescents · dashes on separate waves · row-specific starts · seeded plot curves · his exact brick lengths).
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §5 (vector shape work, additive, never baked into core) · re-skin, never swap (§4) · every generator has an `about` line (49 6.1) · a control that does nothing is not shown (49 10.2) · the user's file names are the preset names · 2D and still: nothing animates unless he asks.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his references (a rendered preset beside its reference PNG); nothing here moves, so a still closes it.

---

## What the references are

Every SVG is a Figma export: one white path on black, no parameters left inside. So every style is rebuilt from how it looks. Nine groups come down to **one machine**: a scalar **field** (gradient, sine, blob, noise), clipped by a **mask** shape, sampled on a **lattice**, drawn as a **mark** whose size follows the field.

| Folder | Style name | How it is made |
|---|---|---|
| `lines/` (9) + `dot/steps` | **Line screen** | Parallel lines; each line's width follows the field, in steps (eclipse shows stepped notches). Masked by ellipse, circle, rect, hourglass. |
| `dots/` (7) | **Dot screen** | Dot grid; radius follows the field, past half-pitch the dots merge and leave diamond holes (warp). The grid itself is displaced by a second field (compression, warp). |
| `bands/` (9) | **Stripe array** | N strips where spacing, width, length, skew or wave phase ramp with the strip's index — a 1D ramp, not a 2D field (bars, rake, drift, undulation). |
| `circles/` (9) | **Radial array** | The stripe array on polar axes: spokes, segments, rings; ray width and length ramp with angle (sunburst, ring, fan). |
| `fields/` (7) | **Cell dither** | Coarse grid; the field is quantised to 3–4 levels, each level drawn as its own cell (solid, dot, dash, empty). |
| `data/` (7) | **Symbol grid** | Grid of small glyphs (bar, dot, box, slash) chosen and sized by the field, plus a highlighted track along a curve (carrier's boxes on a sine). `test` is a plot: grid + sampled curves. |
| `patterns/` (6) | **Tiling** | Brick, checker, column, maze tilings whose cells are filled with another style; `text`/`type` are a glyph screen (letters sized by the field). |
| `dot/` (other 5) · `shapes/` (10) | **Layout** | Composed by hand, not generated. Skipped (user ruling). |
| `clero/` (6) | **Clero** | 3D form and photo, dithered to 3 tones. → W5, separate talk. |

---

## W1 — The Generate layer

### 1.1 — A `generate` layer that renders params → SVG — ✅ built 2026-11-05
- A new layer type whose params are flat fields on the layer, like `pattern`. One pure function `renderGenerate(params, w, h) → path data` draws it live as SVG in `LayerRenderer`, and `build.js` exports it as a real vector, not a raster snapshot.
- Fill and ground follow the existing fill model (`null` / themed `var(--kol-*)` / hex); white on black is the default, his references' look.
- **Acceptance:** a `generate` layer's SVG export contains `<path>` and no `<image>`; 3 layers on one canvas render in ≤ 100 ms each at 1456 × 1056; undo/redo restores every param edit.
- **Closed:** export = 1 `<path>`, 0 `<image>`; slowest of 58 presets 19.6 ms at 1456 × 1056 (type); undo restores the same layer id. Core is `src/generate/` (pure, Node-runnable); editor side is `src/editor/generate/`.

### 1.2 — Field and mask kit — ✅ built 2026-11-05
- Field sources: linear, radial, elliptical gradient · sine (x, y, both) · blobs (1–3 Gaussians) · value noise; combined by add, multiply, min, max, with invert, contrast and steps (quantise to n levels).
- Mask: none, rect, ellipse, circle, hourglass, a letter (W4), or the selected shape's outline. **Apply to layer = the selected shape becomes the mask**; with nothing selected the layer fills the canvas. Lattice warp: a second field displaces sample points.
- **Acceptance:** a unit check samples each source at 5 known points and matches its formula to 1e-6; steps = 4 yields exactly 4 distinct values over a 100 × 100 sample.
- **Closed:** `node src/generate/field.check.mjs` → ok. Grew past the list: diamond · ribbon sources, Bend/Span/Offset on linear, From/To input window, Split, octagon + positioned rect masks, a warp that bends the Grid or only the Field, Pin edges.

### 1.3 — Tools › Generate and the settings overlay — ✅ built 2026-11-05
- Menu: Tools › Generate › Line screen · Dot screen · Stripe array · Radial array · Cell dither · Symbol grid · Tiling, each a nest of its presets (his file names). Placed next to Pattern in `MenuTop.jsx`.
- Settings live in a window built like `LayerEffectsWindow`: live, undoable, no OK/Cancel, `AutoControls` from a per-style schema. Reopens from the layer (inspector button and double-click). **No scrim and not modal** — the canvas stays visible and a second window (4.3) can sit beside it.
- **Acceptance:** picking Tools › Generate › Line screen › Eclipse with nothing selected adds one `generate` layer and opens the overlay; moving a slider re-renders within one frame (≤ 16 ms at Eclipse's size); Escape closes it and the layer stays.
- **Closed:** one layer + the window; 15 slider steps 8.9–15.2 ms (keydown → path change, page clock); Escape closes the window, the layer stays. The window is a floating `ToolWindow` (no scrim, no focus trap) — FullscreenOverlay traps focus, so two could never be open.

### 1.4 — Expand — ✅ built 2026-11-05
- Layer › Expand (and a button in the overlay) replaces the live layer with a group of editable `path` layers — one per connected shape, or one compound path when the count would pass 2,000. Undo restores the live layer.
- **Acceptance:** Expand on Eclipse yields a group whose union matches the live render (≥ 99.5 % pixel agreement); the paths are node-editable; one undo brings back the `generate` layer with its params.
- **Closed:** 100 % agreement, measured on the SVG export before and after (the view scrolls on Expand, so canvas screenshots never line up); 33 `path` layers; undo returns the same layer id. Path origins are whole pixels (a fractional box snaps up to a pixel off the live render); a glyph's counters ride as the path's `holes`.

---

## W2 — The field styles (sampled)

Each phase ships the style and his presets. **Shared acceptance:** every preset rendered at its reference's size agrees with the reference PNG on ≥ 90 % of pixels (1-bit, after thresholding both), checked by a script over the folder.
- **How it is measured (2026-11-05):** `node scripts/generate-match.mjs` rasterises each preset with the same scanline rasteriser the tuner uses (2×2 supersampled, like his @2x PNG averaged down), and ALSO requires white coverage within 0.75–1.33× of the reference — plain agreement alone was won by drawing nothing on a mostly-black sheet. `scripts/generate-tune.mjs <id> --write` fits a preset's numbers (coordinate search) without touching the style's look (`hold`).

### 2.1 — Line screen (`lines/` 9 + `dot/steps`, 10 presets) — built 2026-11-05 · 7/10 match
- Lines at a pitch and angle; width along each line = field × max width, optionally stepped. Tapered ends or square ends.
- **Result:** 7/10 at ≥ 90 % with coverage in range. Near: confluence 89.0%, inflection 87.9%, steps 85.1% — on the review page for his ruling.

### 2.2 — Dot screen (`dots/`, 7 presets) — built 2026-11-05 · 3/7 match
- Dots (or squares, rings) on a grid; radius = field. Radius past half-pitch overlaps, which is how warp's diamond holes form — no special case. Grid warp from 1.2.
- **Result:** 3/7 at ≥ 90 % with coverage in range. Near: compression 83.8%, counterweight 85.9%, slipstream 89.0%, warp 83.3% — on the review page for his ruling.

### 2.3 — Cell dither (`fields/`, 7 presets) — built 2026-11-05 · 4/7 match
- Coarse grid; field quantised to levels; a cell glyph per level (solid, dot, dash, empty). Presets set the glyph ladder.
- **Result:** 4/7 at ≥ 90 % with coverage in range. Near: spires 88.5%, swirl 88.7%, lattice 79.8% — on the review page for his ruling.

### 2.4 — Glyph screen (`patterns/text`, `patterns/type`) — built 2026-11-05 · 0/2 match
- Letters on a grid, size or glyph picked by the field, in a KOL font. Text can be a string or random letters from a set.
- **Acceptance (extra):** the glyphs export as outlines (no `<text>` in the SVG), via the paratype flatten route.
- **Result:** 0/2 at ≥ 90 % with coverage in range. Near: text 78.1%, type 77.8% — on the review page for his ruling.

## W3 — The index styles (ramped)

### 3.1 — Stripe array (`bands/`, 9 presets) — built 2026-11-05 · 6/8 match
- N strips; per strip, spacing, width, length, offset, skew and wave phase each follow a ramp of the strip index (linear, ease, sine). Dashes split a strip into segments (bars).
- **Result:** 6/8 at ≥ 90 % with coverage in range. Near: bars 89.2%, undulation 87.7% — on the review page for his ruling.

### 3.2 — Radial array (`circles/` 9 + `bands/beam`, 10 presets) — built 2026-11-05 · 8/10 match
- The same strips on polar axes: rays or ring segments around a centre, with inner and outer radius, gap, and taper. Counterturn and method are 2–6 thick segments; sunburst and ring are 60+ thin rays.
- **Result:** 8/10 at ≥ 90 % with coverage in range. Near: counterturn 87.6%, method 87.0% — on the review page for his ruling.

### 3.3 — Symbol grid (`data/`, 7 presets) — built 2026-11-05 · 6/7 match
- Grid of small symbols from an alphabet (bar, dot, box, slash, cross); the field picks the symbol and its size. A track (curve) marks the cells it crosses with a highlight symbol. `test` is a plot: grid lines plus 1–3 sampled sine curves with dots at the samples.
- **Result:** 6/7 at ≥ 90 % with coverage in range. Near: test 87.3% — on the review page for his ruling.

### 3.4 — Tiling (`patterns/` bricks, chessboard, columns, maze) — built 2026-11-05 · 2/4 match
- Brick, checker, column and maze layouts; each cell is solid, empty, or filled with another generate style at a small scale (the dotted bricks).
- **Result:** 2/4 at ≥ 90 % with coverage in range. Near: bricks 77.4%, columns 81.9% — on the review page for his ruling.

## W4 — A letter as the shape

### 4.1 — Letter template — ✅ built 2026-11-05
- Mask source **Letter**: pick a character and a KOL font; its outline (`editor/modes/type/textOutline.js`) becomes the mask, fitted to the layer with a margin. Presets: a few of his styles pre-set on a letter (Eclipse on an "O", Warp on an "S").
- **Acceptance:** Line screen masked by "A" draws no mark outside the glyph outline (0 marks whose centre falls outside it, checked by point-in-path); changing the letter re-renders in ≤ 16 ms.
- **Closed:** `node src/generate/letter.check.mjs` — Eclipse on A, Umbra on S, Confluence on O: 0 marks outside; letter change 0.7–5.6 ms. Presets Eclipse on O, Warp on S, Confluence on A. The mask is scanned once into a 512² lookup (active-edge sweep).

### 4.2 — Live link to a Paratype letter — ✅ built 2026-11-05
- Mask source **Type layer**: points at a Paratype (`misc`) layer and uses its glyph paths — the same paths `loops/paratype/flatten.js` already emits. The type layer stays the source (hidden by default); any change to its params re-renders the generate layer. Expanding the generate layer leaves the type layer alone.
- **Acceptance:** changing the Paratype layer's stem width re-renders the linked generate layer in the same frame (no stale frame in a 30-frame capture of a slider drag); deleting the type layer drops the mask back to none, no error.
- **Closed:** 0 stale of 30 frames; deleting the letter leaves the layer drawing unmasked, the Type window closes with it, no error. Applying Tools › Generate to a selected shape / path / Paratype letter links it the same way (the source hides).

### 4.3 — Two windows, both live — ✅ built 2026-11-05
- A **Type window** for the Paratype layer (its glyph params: stem, serif, contrast and the rest), built the same way as the Generate window. Both can be open at once, side by side: one morphs the letter, the other sets the style.
- **Acceptance:** with both windows open, a drag in the Type window and then in the Generate window each re-render the canvas in ≤ 16 ms; neither window closes the other; Escape closes the focused one only. Closes on a 30 fps recording of a slider drag in each window (the letter morphing under the style).
- **Closed:** 30 steps each after warm-up — Type window max 15.3 ms, Generate window max 13.4 ms; Escape closed only the Type window. Recording: `_tmp/generate-match/w4-letter-morph.mp4` (30 frames, watched).

## W5 — Clero — PARKED: the user wants to talk about 3D and photo separately
- Three-tone ordered dither over a lit 3D form or a photo. The editor already has a photo layer and dithering in the effects tier; that talk decides whether it is a filter or a generate source.

## Also parked
- Labs listing of the generate styles — PARKED: editor first, he said "any chrome".
- Animation of any param — PARKED: *"2d oriented, not video"*.
