# Plan — Generate in Labs and the Randomiser

**Raised:** 2026-11-05, the user, after plan 53. Points verbatim: *"did the tool also get worked into Labs in a simplified format and with random button values in randomiser?"* (it had not — Generate lived only in the Editor, Tools › Generate) · *"ok okj fold it into /plan-shape"*.
**Status:** W1 ✅ · W2 ✅ — 2026-11-05. Open: 3.1 waits on the KOL modal shipping.
**Results (2026-11-05):** Labs — all 9 styles open from Generative › Generate (Style · Preset dropdowns, Labs' ladder — the nav lands on a group's first item, the rail picks within it, as Loops does), 1 layer each, 0 Warp · Randomness · Repeat · Frame rows, Randomize / Reset / R · Shift+R work; a control change re-renders in 10–28 ms (prod) for 8 styles, ASCII 47–99 ms (10 in-page changes, its 2 MB path). Labs file (⌘S → preset) opened in the Editor: identical path (SHA-256), the full Generate window on it. Rolls — 450 (50 per style) + 100 dice: 0 blank (≥ 0.5 % ink at 1080 × 1350), 0 `hold` keys moved, 0 out of range, 0 hidden rows rolled, 3 seeds per style reproduce byte for byte; a roll ≤ 104 ms. Randomiser — Generate card, Preset · Style · Randomize all · Reset, 0 console errors.
**What it took:** a roll that draws nothing re-rolls from a seed derived from the first (proofed at the layer's own size — preset frame insets are px); roll spans (`rMin`/`rMax`) on stripe gaps (0–0.6, packed is width : gap) and radial centre / radii — the sliders keep their reach; a style swap clears the old style's keys (`generatePatch`).
**Shape:** W › phase › list.
**Laws carried:** one pure renderer (`src/generate/`) feeds every chrome — no second engine · Labs' one-layer rule (every pick goes through `setOnly`, swap not stack) · the hierarchy law: catalog leaves are categories, presets are the params rail's chips · rolls go through the shared seeded roller (`editor/lib/rng` — `randomizeSchema`, `mergeRoll`, `_rollSeed`) · a style's `hold` keys are its look and are never rolled · editor work stays local (no KOL tickets).
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his own words.

---

## W1 — Generate in Labs (the simplified format)

### 1.1 — A Generate group in Labs' catalog — ✅ built 2026-11-05
- Under **Generative** (`editor/labs/catalog.js`), a **Generate** group: one category per style (Line screen · Dot screen · ASCII · Stripe array · Radial array · Symbol grid · Tiling · Stipple · Mosaic), each with a `GROUP_ICONS` glyph from kol-icons.
- Picking a category swaps in one generate layer at that style's first preset; the params rail's chips are its presets.
- **Acceptance:** each of the 9 styles opens from the Labs rail and draws (path `d` non-empty, 0 console errors); one layer on the canvas after 9 picks in a row.

### 1.2 — The simplified params rail — ✅ built 2026-11-05
- The rail shows the style's own controls (`schemaFor(style)`) through AutoControls, but only its main sections: Field, the style's own section. Warp, Randomness, Repeat and Frame stay in the Editor.
- **Acceptance:** for every style, the Labs rail carries 0 rows from Warp · Randomness · Repeat · Frame and ≥ 1 row from the style's own section; changing a row re-renders the canvas in ≤ 100 ms.

### 1.3 — Labs file → Editor — ✅ built 2026-11-05
- A Labs generate file opened in the Editor is the same layer — every setting kept, the full window available.
- **Acceptance:** save in Labs, open in the Editor: the layer's params are deep-equal to what was saved, and the rendered path `d` is identical.

## W2 — Generate in the Randomiser (random button values)

### 2.1 — A Generate category — ✅ built 2026-11-05
- The Randomiser's category list (`?start=category`) gets **Generate**. The dice picks a style and a preset, then rolls that style's controls through the shared seeded roller.
- The style's `hold` keys map to `noRandom`, so a roll varies the style without breaking it (grid, glyph set, plot stay).
- **Acceptance:** 20 rolls per style (180 total): every one draws (path `d` non-empty, marks ≥ 1), and 0 change a `hold` key.

### 2.2 — Seeds reproduce — ✅ built 2026-11-05
- The roll's seed persists on the layer (`_rollSeed`); typing it back reproduces the picture.
- **Acceptance:** for 3 seeds per style, roll → note `d` → re-enter the seed → roll: the same `d`, byte for byte.

### 2.3 — Rolls stay in range — ✅ built 2026-11-05
- A roll stays inside each control's schema min/max and its `when` (hidden rows are not rolled).
- **Acceptance:** over the 180 rolls, 0 params outside their schema range, 0 rolled params whose `when` is false.

## W3 — The Editor's tool windows on his modal

### 3.1 — Generate · Type · Repeat move onto his modal — waits on the KOL modal shipping (he is building it in the design system; design: Figma `7K5v68l4tblHPFuiLdokRu` node `10-2144`, frame *float — /views/visual-editor*)
- Raised verbatim: *"editor should use modal, I built a modal. what modal are you usiung?"* — today all three render in a local `ToolWindow` (`src/editor/generate/ToolWindow.jsx`), which retires to `_tmp/` when this lands.
- His frame, mapped: header = style name + "Generate" + preset dropdown (Custom when edited) + close · left SETTINGS nav = the schema's sections (Field · Ramp · the style · Mask · Warp · Randomness · Frame), each with its current value as the subline · middle = the active section's rows (AutoControls), "More geometry" folding the rest · right = Preview (Live dot, rows · frame px) and FIELD MAP (the field's gradient, source + centre) · footer = Live preview toggle · Reset · Cancel · Apply.
- Cancel puts the layer back as it was when the modal opened; Apply commits one history step; Live preview off draws changes in the preview pane only, not the canvas.
- Two open at once (Type beside Generate over a linked letter, plan 52) must still work — the modal is draggable and has no scrim, as the frame shows the canvas around it.
- **Acceptance:** 0 imports of `ToolWindow` left in `src/`; each SETTINGS row opens its section and its subline equals the live value; Cancel after 10 edits leaves the layer deep-equal to before; Apply = exactly 1 undo step; Generate and Type open together over a linked letter and a Stem width change re-renders the generate path in the same commit (0 stale frames in 30 drags, on a recording).
