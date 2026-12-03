# OptionRowKolboxSelectedAndDescription

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/OptionRowKolboxSelectedAndDescription.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 7, 17: OptionRow has `selected` but no kolbox look, and no line under the label; fxr hand-draws six lists. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump and swap the places the ticket names to the KOL part (plan 90 W4).

## Amended 2026-12-03 (plan 90 § 2.1's swap pass)
gap 23 added (kolbox side padding 8 and sans type; Params, Styles and HomeRail's two search rows). When it returns, also: those four rows swap.

## ✅ RETURNED — 2026-12-03 · kol-component@0.396.0

OptionRow description; the row reads --kol-option-row-* and kolbox sets 24 at xs, 8 in each side, the UI sans, selected the accent tint with accent ink. The amendment needed no change: 8 and the sans measure as asked on this version. Details in the Built block above.

**Remainder here:** bump kol-component 0.396.0 and kol-theme 0.241.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted in part: Styles, the expression examples, Home's search rows and the paint popover's style row are `OptionRow`. Left: the layer effects rows and the type lab's layer rows (`leading` is hidden from a screen reader, and they hold a checkbox and a named mark), the media picker's phone list row (56 tall; OptionRow gives 54 or 62).

**Remainder here:** his word on the three left (plan 90 4.9)

## Closed here — 2026-12-03 (plan 90 4.9)

What was left went out as a follow-up ticket, came back and was adopted the same day; `pnpm controls` reads gap 0.

**Remainder here:** none
