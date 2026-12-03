# The kolbox Dropdown lays its list over its own field and ignores `align`

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxDropdownOpensUnder.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-11-28

## Why it went there
The Dropdown is a DS base part; fxr may not restyle it. Write draws its lists under their buttons through the part's own `menu` slot meanwhile.

## What stays here
**Remainder here:** when it returns: bump; Write's pickers go back to the plain Dropdown and `DropdownUnder` (`src/writer/parts.jsx`) retires to `_tmp/`.

## ✅ RETURNED — 2026-11-28, kol-theme 0.228.0 and kol-component 0.382.0

🟢 `closed` in **kol-ds-ui**: `Dropdown variant="kolbox"` opens its list through `PopoverLayer` under the field, 4 apart, and over it when there is no room under; `align="right"` puts the right edges together (`PopoverLayer` gains `placement="bottom-end"`). Measured: mid-page list top = field bottom + 4, field uncovered; at the window's foot list bottom = field top − 4; `align="right"` right edges 0 apart.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-component ≥0.382.0; Write's pickers go back to the plain Dropdown and `DropdownUnder` (`src/writer/parts.jsx`) retires to `_tmp/`.

## Remainder answered — 2026-11-29 (plan 76 2.3)

**Remainder here:** none — Write's pickers are `Dropdown variant="kolbox"`, `DropdownUnder` retired beside Tip; walked: 4 under the field, 4 over it at the window's foot.
