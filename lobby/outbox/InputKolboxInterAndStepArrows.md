# InputKolboxInterAndStepArrows

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/InputKolboxInterAndStepArrows.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: small kolbox `Input`: Inter 11 / 16 at 450; step arrows as a feature.

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.252.0 and kol-component 0.405.0

🟢 `closed` in **kol-ds-ui** — Row 1: the kolbox `value` role is Inter 11 / 16 at 450 and the kolbox xs and sm Input read it, no local rule (kol-theme, the ui type roles as variables). Row 2: `Input stepper`, an up and a down arrow, each a press of the field's own arrow key (kol-component). Both in the changelogs.
**Remainder here:** none — adopted 2026-12-05: the value's font, size and weight rules deleted; `StepField` is KOL's `Input stepper`. Kept: the field label in the sans through KOL's three affix variables. The opacity's font line is gone on kol-theme 0.252.1 (measured, unchanged). Measured before and after in the built app (`_local/tmp/047-nine-tickets-return/`). Was: bump kol-theme 0.252.0 and kol-component 0.405.0; delete the five `[data-rail="right"]` rules in `kolbox.css`; `StepField` in `TransformationsPanel.jsx` becomes `<Input size="sm" stepper value onCommit />` (a `step` other than 1 is not carried: the keys step by 1 and 10).
