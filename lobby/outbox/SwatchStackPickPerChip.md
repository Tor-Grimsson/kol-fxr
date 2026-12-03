# SwatchStackPickPerChip

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/SwatchStackPickPerChip.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 14: the colour window picks fill or stroke by pressing a chip; KOL's chips all fire onSwap. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump and swap the places the ticket names to the KOL part (plan 90 W4).

## ✅ RETURNED — 2026-12-03 · kol-component@0.396.0

SwatchStack onPick on both forms: a chip press picks its paint with aria-pressed; the arrow still swaps. Details in the Built block above.

**Remainder here:** bump kol-component 0.396.0 and kol-theme 0.241.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Not adopted: KOL's chips are named "Fill color", "Stroke color", "Swap colors", "Clear color" where fxr's read "Fill", "Stroke", "Swap fill and stroke", "None"; and they are 16 round where fxr's are 20 square.

**Remainder here:** his word (plan 90 4.9)

## Closed here — 2026-12-03 (plan 90 4.9)

What was left went out as a follow-up ticket, came back and was adopted the same day; `pnpm controls` reads gap 0.

**Remainder here:** none
