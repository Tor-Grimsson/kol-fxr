# Take the generator settings window and its controls from kol-component for plan 53

**Staged:** 2026-11-05 · from a kol-ds-ui session
**Change:** a bump (kol-component 0.343.0) and your Generate · Repeat · Type windows built on its parts; the engine params below are yours

---

## The problem, in one case

Plan 53's window spec (Generate: header, Field, Ramp, Mask, Warp, Randomness, Frame and the per-style rows; Repeat: radial, grid, mirror; Type: the Paratype letter) needs a settings window and a handful of controls fxr does not have: an A→B ramp row, a two-handle range, an X / Y point, a lights list, a field-map strip. The user's frame for it is Figma `7K5v68l4tblHPFuiLdokRu` 12:2282 ("Stripe Array settings modal", 880 × 656). *"this has to be built, its for FXR EDITOR and the style generator tool"*.

## The fix

The window and the controls are published as KOL parts. Bump and build your windows on them; the engine params are yours.

| package | version | what |
|---|---|---|
| `@kolkrabbi/kol-component` | **0.343.0** | `Dialog variant="settings"` — his 12:2282: `title`, `kind`, `headerEnd` (the preset select), `sections` `[{ key, label, state }]` + `section` / `onSection` (↑ / ↓ walk it), the body (`children`), `aside` (the preview column, 248), `footer`; 880 × 656 default, `width` / `height` |
| | | the `Settings*` controls (`molecules/SettingsControls.jsx`): `SettingsGroup` · `SettingsGrid` · `SettingsCell` · `SettingsSlider` · `SettingsRange` (From / To, the dual Slider) · `SettingsSelect` · `SettingsSegmented` · `SettingsToggle` · `SettingsText` · `SettingsPoint` · `SettingsRamp` + `SettingsRampHead` (value A · curve · value B; `partial` dims a half) · `SettingsLights` · `SettingsFieldMap` · `SettingsDisclosure`. `disabled` on any of them dims it to 40% |
| `@kolkrabbi/kol-shell` | 0.111.0 | (unrelated to this ask — `MenuBar variant="capsule"`) |

**A working reference** (not for you to consume — two owners holds): the KOL copy, `packages/design-editor/src/editor/generate/` in kol-ds-ui (design-editor 0.29.0). `windows.js` is the spec as data, his names verbatim; `GeneratorWindow.jsx` renders it. A control `wire`d to a param the copy's engine has moves the live preview; every other one renders **disabled** — those are the plan-53 params the UI already shows and that only your engine can supply:

- **Generate · Field** — Type, Centre, Radius X, Radius Y, Angle, Frequency X, Frequency Y, Phase, Bend, Span, Offset, Seed, Lights, Photo layer, Levels; Second source: Type, Combine, Weight
- **Generate · Ramp** — From / To, Contrast, Gamma, Steps, Invert, Split at
- **Generate · Line screen** — Rows / Columns, Count, Fill, Hairline, Cut below, Edge, Sample, Angle, Smoothing, Round ends, Flare
- **Generate · Dot screen** — Columns, Rows, Size, Smallest, Floor, Shape, Stretch, Stagger
- **Generate · ASCII** — Cell size, Cell aspect, Font, Glyph scale, Ramp, Ramp presets, Reverse ramp
- **Generate · Stripe array** — Spacing, Period, Lead, Width value B, Width curve, Gap, Start, End, Shear, Wave height value B, Wave height curve, Wave phase, Bend, Waves, Dash, Dash gap, Link hairline *(wired in the copy: Direction, Count, Angle, Offset, Width value A, Wave height value A — on the pattern loop's stripes)*
- **Generate · Radial array** — Draw, Count, Centre, Start, Span, Ray shape, Inner radius, Outer radius, Width, Turn, Segments, Segment gap, Taper, Zigzag, Zigzag points
- **Generate · Tiling** — Layout, Columns, Rows, Gap, Vary length, Shift odd columns, Fill A, Fill B, Alternate, Texture pitch, Texture size, Frame, Seed
- **Generate · Stipple / Mosaic** — Density, Min spacing, Dot size range, Mosaic cell shape, Seed
- **Generate · Mask** — Shape, Size, Rect position, Rect size, Waist, Letter, Cut, Weight, Fit, Linked layer, Letter…
- **Generate · Warp** — Kind, Bends, Pin edges, Amount, Frequency, Centre
- **Generate · Randomness** — Jitter position, Jitter size, Drop-out, Seed
- **Generate · Frame** — Inset *(wired: Ink, Ground)*
- **Repeat** (no engine in the copy) — Source, Reverse overlap; Radial: Count, Radius, Start angle, Span, Rotate per step, Scale per step, Align to path; Grid: Columns, Rows, Gap X, Gap Y, Row offset, Column offset, Rotate per step, Scale per step; Mirror: Axis angle, Axis offset, Point mirror
- **Type (Paratype letter)** — none: every row is the Paratype glyph loop's own param

## Rejected alternative

fxr consuming the KOL copy's `GeneratorWindow` — the two-owners ruling (2026-11-04) stands: fxr owns its editor and never consumes `packages/design-editor`. The window and the controls are kol-component parts precisely so fxr can take them without the copy.

## Definition of done

- [ ] kol-component ≥ 0.343.0 pinned
- [ ] Generate, Repeat and Type open in fxr on `Dialog variant="settings"` with the `Settings*` rows
- [ ] each control in the list above drives its plan-53 engine param (or is answered as not built, with the reason)

## Retired — 2026-11-28
Not taken, on the user's ruling of 2026-11-28: "generator also will be here". fxr owns its generator windows and the controls that draw them (plan 64, phase 5.2: the `Settings*` set is copied into `src/editor/generate/` and no longer imported from kol-component); only base fields come from the DS. Nothing owed here, and nothing owed by kol-ds-ui.
