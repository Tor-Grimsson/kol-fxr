# OptionRowAndTagSearchRows

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/OptionRowAndTagSearchRows.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: `OptionRow` and `Tag`: row heights 40 and 48, a 24 leading column, the hint in the row's type, a 24 filter chip, as Figma's search panel.

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.252.0 and kol-component 0.405.0

🟢 `closed` in **kol-ds-ui** — The five rows as built 2026-12-04: lg 40 with a 24 chip and 48 with two lines, a 24 leading column with the label 12 after it, the hint in the row's type (`.kol-option-row-hint`), a Tag in a row 24 high, 8 a side, corners 6, the field fill, not uppercase. In the changelogs of both versions.
**Remainder here:** none — adopted 2026-12-05: the section's class list and the two leading wrappers deleted; nothing kept. Measured before and after in the built app (`_local/tmp/047-nine-tickets-return/`). Was: bump kol-theme 0.252.0 and kol-component 0.405.0; delete the class list on the search panel's `<section>` in `HomeRail.jsx` and the two `mr-1 flex w-6 justify-center` wrappers.
