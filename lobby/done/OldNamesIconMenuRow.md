# Move off the old names Icon and MenuDropdownItem and ControlSection

**Staged:** 2026-12-13, from a kol-ds-ui session
**Change:** one import rename per file, no behaviour change

---

## The problem, in one case
These names are aliases on KOL's retirement ledger (`kol-ds-ui/docs/operations/01-release/04-retirements.md`), past their 30-day window. KOL cannot drop them while this repo imports them.

- `Icon` → `IconLoader` (same component, same props, from `@kolkrabbi/kol-icons` or kol-component).
- `MenuDropdownItem` → `MenuRow` (same component, same props, kol-component).
- `ControlSection` → `LabeledControlSection`. 24 files. KOL named it `ControlSection` this morning and named it back the same day on the user's word (*"I only know it as LabeledControlSection"*). `ControlSection` keeps working as an alias until it drops.

Files (read 2026-12-13):
- `src/monitor/modules/parametric/LabeledJack.jsx:6`
- `src/monitor/modules/parametric/IconButton.jsx:5`
- `src/monitor/modules/parametric/IconSelect.jsx:4`
- `src/monitor/modules/math/kit.js:3`
- `src/editor/shell/LiveFilterRows.jsx:2`

## The fix
Rename the import and its uses in each file. No other change.

## Definition of done
- [ ] 0 imports of the old names in this repo
- [ ] the app runs as before

## ✅ RESOLUTION — 2026-12-15 · kol-component@0.450.0

Bumped kol-component to 0.450.0. Icon is IconLoader in the four monitor files, LiveFilterRows uses MenuRow, MenuDivider and MenuFlyout (Divider and Nest are on the same ledger), and ControlSection is LabeledControlSection in 24 files. grep finds no import of the old names. Ran on vite preview across Home, Editor, Write, Monitor, Labs, Type, Tuner, Deck and Library with 0 console errors (plan 100 W2).

**Remainder here:** none — kol-ds-ui none.

