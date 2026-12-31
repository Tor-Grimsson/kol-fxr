# SwitchXsAndRowStatesFromLabs

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/SwitchXsAndRowStatesFromLabs.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🔵 `filed` 2026-12-31

## Why it went there
The theme draws every desk switch at one size, and KOL's field rows have no picked state or grip. fxr never edits KOL's parts.

**Remainder here:** none

## Added 2026-12-31: a gradient with one kind

`PickerFill` on Gradient always draws the "Gradient type" menu. With one entry in `gradient.kinds` it should draw none: fxr's Finish gradient has stops alone, by the user's ruling, and shows a menu with only Linear in it (`src/editor/labs/GradientRow.jsx`).

## ✅ RETURNED — 2026-12-31 · kol-theme@0.318.0

All five points shipped in kol-theme 0.318.0 with kol-component 0.480.0: Switch xs is 20 by 12 (it drew at 28 by 16), the switch and checkbox take the looks from Figma, and the choice control draws its picked cell edge to edge.

**Remainder here:** none
