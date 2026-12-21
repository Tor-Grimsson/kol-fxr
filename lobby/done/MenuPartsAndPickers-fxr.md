# MenuPartsAndPickers-fxr: PickerFill, ObjectControlGradient and MenuSelect are ready; Dropdown is MenuDropdown

**staged:** 2026-12-21, from a kol-ds-ui session
**Release:** kol-theme 0.301.0, kol-component 0.460.0, kol-shell 0.177.0, kol-framework 0.91.0, kol-icons 0.84.0, kol-hardware 0.14.0, kol-folio 0.17.0, kol-dashboards 0.27.0, kol-chess 0.20.0, kol-content 0.20.0, kol-workshop 0.60.0

## What is new, for you to take up
- `PickerFill`: one picker for every fill (solid, linear, radial, angular, diamond, mesh, freeform, pattern, image), with stops, swatches and the colour fields. Built for fxr; nothing here uses it yet.
- `ObjectControlGradient`: the on-canvas gradient handles (flags, stops, the line) for the six gradient kinds, built from PickerFill.
- `MenuSelect`: a Button that opens a menu of picks (ticks or one choice), in the package now.
- `ground` on MenuPanel, Menu, MenuDropdown and InputSuggest: the menu's surface (tertiary, sunken, primary, secondary).
- Menu rows light on hover in any menu list.

## What changes
| Old | New |
|---|---|
| `Dropdown` | `MenuDropdown` (the old name still draws and warns once in dev) |
| `@kolkrabbi/kol-component/molecules/Dropdown` | the same path still works; `molecules/MenuDropdown` is the new one |
| `ColorPicker` | `PickerFill` (gone) |
| `ControlGradient` | `ObjectControlGradient` (gone) |
| `Combobox` | `InputSuggest` (gone) |
| `MultiSelect` | `MenuSelect` (gone) |
| `BezierPathEditor` | `Bezier` (gone) |

## The uses here
`Dropdown` in 26 files, among them `src/editor/controls.jsx`, `src/editor/shell/properties/*.jsx`, `src/editor/ui/RightRail.jsx`, `src/tune/*.jsx`, `src/typelab/RailSections.jsx`, `src/monitor/modules/**`. None of the five removed names is used here.

## Done when
- [x] kol-component bumped; no `Dropdown` warning in dev.
- [x] Where fxr picks a fill or edits a gradient, it uses PickerFill and ObjectControlGradient (his call where).


## ✅ RESOLVED — 2026-12-21

Already met in code when read (plan 116 1.1): `src/editor/controls.jsx` imports `MenuDropdown`; fills open KOL's `PopoverPaint` (PickerFill) through `src/editor/ui/PopoverPaint.jsx`; canvas gradient handles are `ObjectControlGradient` (`src/editor/compose/CanvasGradient.jsx`, plan 115). Checked in dev on kol-component 0.461.0: Home, Editor, Labs, Tuner, Type, Monitor, FX, Write and Deck give 0 `Dropdown` warnings. The one old name left, `Knob`, is now `ControlKnob` (`src/monitor/modules/parametric/Knob.jsx`).
