# The kolbox Dropdown's and ButtonSplit's chevron is drawn at 1.25 px; fxr's and Figma's are 1 px

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxCaretOnePxLine.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-11-28

## Why it went there
The two carets are drawn by DS base parts; fxr may not restyle them from outside. fxr's own split button and account chip already draw the 1 px line.

## What stays here
**Remainder here:** when it returns: bump kol-component and kol-theme; read the four chevrons' line again (plan 66 13.1).

## ✅ RETURNED — 2026-11-28, kol-theme 0.228.0 and kol-component 0.382.0

🟢 `closed` in **kol-ds-ui**: `.kol-dd-caret--kolbox` and the chevrons in `.kol-btn-split--kolbox` (the text split's ⌄ and the icon split's menu half) draw the 1px non-scaling line. Measured at 1x: all three 6 by 3, `stroke-width` 1px, `vector-effect: non-scaling-stroke`.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-theme ≥0.228.0; read the four chevrons' line again (plan 66 13.1).

## Remainder answered — 2026-11-29 (plan 76 2.4)

**Remainder here:** none — the kolbox carets and split chevrons measured 1px, `non-scaling-stroke`, at 1x.
