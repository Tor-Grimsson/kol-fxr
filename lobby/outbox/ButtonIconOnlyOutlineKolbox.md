# ButtonIconOnlyOutlineKolbox

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ButtonIconOnlyOutlineKolbox.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 4.9: An icon-only `Button` keeps its outline under kolbox at lg (32 square with the line); lg's side padding against Figma's (plan 90 gap 3, two hits did not fit).

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-03 · kol-component@0.402.0

An icon-only Button in the outline tone keeps its 1px line (kolbox lg 32 by 32). Side padding: apps/folio draws labelled lg Buttons at 12 under kolbox, so both ship: Button narrow gives 8 at the sides at any size, the default stays 12. Details in the Built block above.

**Remainder here:** none

## Adopted — 2026-12-03 (plan 90 4.9, kol-component 0.402.0, kol-theme 0.246.0)

Adopted: Home's View options and Star are `size="lg" iconOnly` with no forced size; Export is `narrow` (52.5 wide, 8 in).

**Remainder here:** none
