# The kolbox Dropdown lays its list over its own field and ignores `align`

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxDropdownOpensUnder.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed` · synced 2026-11-28

## Why it went there
The Dropdown is a DS base part; fxr may not restyle it. Write draws its lists under their buttons through the part's own `menu` slot meanwhile.

## What stays here
**Remainder here:** when it returns: bump; Write's pickers go back to the plain Dropdown and `DropdownUnder` (`src/writer/parts.jsx`) retires to `_tmp/`.
