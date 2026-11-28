# Build a seamless cube-pattern generator from the Atlas Pattern 06 engine

**Staged:** 2026-11-08 · from a kol-atlas session
**Change:** a new generator in fxr. The engine is written and attached (one framework-free module); fxr owns where it lives, the window and the export.

---

## The problem, in one case

On the Atlas Cube Motion canvas (https://claude.ai/artifact/G64pR5zu9ktkbtNQFSoD9x, board **Pattern 06**) the user tuned an isometric cube pattern live with 13 controls and wants it in fxr: *"ship the code with this math, parametric control setup, time controls, then they can create a seamless pattern generator in my app"*. It exists only as a canvas board today, so it cannot be saved, exported or reused.

What it does:
- **Grid:** pointy-top cube lattice, `cubes` whole cubes across the band between two `margin`s, 4 px ink on white.
- **Scroll:** the grid moves up or down and repeats every 2 rows, so top and bottom join with no seam.
- **Wave train:** a seed dot opens into a cube that grows (cubic ease-out over 6 rows) until it lands exactly on its cell and merges into the grid, with no fade. The front bends across each row on a smoothstep (`sweep`), so left leads and right trails. A new wave follows every `6 + spacing` rows.
- **Spin / breath:** the growing cube unwinds `spin`° to square as it lands, and the whole frame swells by `breath` every 6 s.
- **Nodes:** a circle on every intersection that swells on a diagonal sine wave (`pulse`) with a dot at the crest. This is the Geo / BW 4 board's look, inverted for white.

## The fix

The engine, ready to port: `_assets/AtlasCubePatternGenerator/cube-pattern.js`.

| export | what |
|---|---|
| `PARAMS` | the control set as data: key, section, type, min, max, step, default, unit, at the user's own tuned defaults |
| `createState()` | `{ t, front, shift }`, the three clocks |
| `step(state, dt, params)` | the time model. Every clock advances by `dt × speed`, so any control can change mid-run without a jump; `playing: false` holds |
| `draw(ctx, state, params, { width, height })` | pure function of state, params and size; Canvas 2D |

| section | controls |
|---|---|
| (top) | playing |
| Motion | speed 0–2 · direction down/up · scroll −1.5–1.5 rows/s |
| Shape | cubes 3–24 · margin 0–400 px · spin 0–360° · breath 0–0.1 |
| Wave | sweep 0–4 rows · spacing 0–8 rows |
| Nodes | nodes on/off · nodeSize 4–40 px · pulse 0–1 |

The controls map one to one onto the `Settings*` set from `GeneratorWindowsFromDS` (`SettingsSlider`, `SettingsSegmented`, `SettingsToggle`); which window it sits in is fxr's call.

**Reference:** `_assets/AtlasCubePatternGenerator/Pattern06.dc.html`, the canvas board itself. It's the same math inside a Design-canvas component, there to compare against, not to consume.

### For "seamless"
- **Tile in space:** at `margin: 0` with a whole-number `cubes`, the frame tiles side to side, and it always tiles top to bottom (2-row period).
- **Loop in time:** the three clocks have their own periods. The wave repeats every `(6 + spacing) / 1.6` s, the scroll every `2 / |scroll|` s, the breath every 6 s and the node wave every `2π / 1.6` s. A perfect video loop needs those set to whole-number ratios. The canvas defaults are deliberately off beat (the user chose it), so a loop-export mode has to snap them.

## Rejected alternative

Shipping the canvas board's `.dc.html` as is. It's tied to the Design canvas runtime (`DCLogic`, `data-props`), so fxr would carry a wrapper it can't edit. The module holds the same math, with no runtime around it.

## Definition of done
- [ ] the generator renders in fxr from `cube-pattern.js` (or fxr's port of it) and matches Pattern 06 at the defaults, side by side
- [ ] all 13 controls in an fxr window, live, with the ranges above
- [ ] it scrolls seamlessly top to bottom, and side to side at margin 0 with whole cubes
- [ ] pause and resume, and changing any control mid-run, cause no jump
