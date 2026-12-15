# KolRelease0437Breaking — kol-theme 0.277.0 and kol-component 0.437.0 change what fxr draws

**From:** kol-ds-ui, 2026-12-13 (published the same day)
**Law:** tones are named by emphasis and the colour is `tone="accent"`; one control ladder per Style (KOL `docs/documentation/00-overview/06-one-system.md` rules 13 to 15).

Bump `@kolkrabbi/kol-theme` to 0.277.0 and `@kolkrabbi/kol-component` to 0.437.0, then check these in both Styles.

## What changes
- Button `tone="primary"` is now the grey field fill, not the accent: fxr's 7 primary buttons turn grey. The one action of a surface takes `tone="accent"`.
- Button `tone="secondary"` is the page surface: fxr's 16 secondary buttons. A tool button that wanted the old tint takes `tone="primary"` (or no tone).
- `tone="grey"` and `tone="faint"` are aliases of `primary`: fxr's 9 grey buttons draw the same; rename when convenient.
- Every sized control is 24 at xs, sm and md and 32 at lg in both Styles: medium Inputs and Steppers shrink.
- Every mono class follows the Style: Inter in Kolbox, JetBrains Mono in Default.
- The plain Dropdown is filled in both Styles: fxr's 4 plain Dropdowns gain the field fill.

## Added 2026-12-13: kol-component 0.439.0
- `LabeledControlSection` is renamed `ControlSection` (same props, same fold); the old name stays an alias, so fxr's 21 files keep working. Rename them when you bump. `InspectorSection` and `Section` are `ControlSection variant="inspector"`; fxr's `editor/modes/pattern/RuleRow.jsx` uses `Section`.
- 0.438.0 removed 41 components nothing in fxr imported (checked by source search); no change needed.

## Not in this ticket
`variant="kolbox"` (306 uses, 40 DropdownFields, the File menu's `<ButtonSplit variant="kolbox">`) comes in its own ticket from KOL's plan-2026-12-13-no-variant-names-a-style.

## 🟢 Closed — 2026-12-13, kol-fxr

fxr on kol-component 0.441.1 and kol-theme 0.280.0. The 7 `tone="primary"` buttons, each the main action on its surface (Add a reference image, Done, Randomize, the narrow gate's button, Save, the new Folder and New), are `tone="accent"`; the 16 `tone="secondary"` rail tool buttons and the 9 `tone="grey"` are `tone="primary"`. `LabeledControlSection` is `ControlSection` in 23 files and RuleRow's `Section` is `ControlSection variant="inspector"`. In the running app, Home, Editor and Labs in Kolbox and Default, dark and light: no console errors, controls 24 and lg 32, Inter in Kolbox and JetBrains Mono in Default.
