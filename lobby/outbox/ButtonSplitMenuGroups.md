# ButtonSplitMenuGroups

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ButtonSplitMenuGroups.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 4.9: `ButtonSplit`'s menu takes `Menu`'s `groups` with checked rows (plan 90 gap 4, `variant="action"` did not fit fxr's one caller).

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-03 · kol-component@0.401.0

ButtonSplit takes groups and onSelect; the chevron opens the one Menu in every shape, variant="action" included, with checked rows and a rule between groups. Details in the Built block above.

**Remainder here:** none

## Adopted — 2026-12-03 (plan 90 4.9, kol-component 0.402.0, kol-theme 0.246.0)

Adopted: fxr's `SplitButton` is retired (`_local/retired/006-plan90-49-returned/`); the right rail's Preview and the phone landing's Open draw `ButtonSplit variant="action"` with `groups`.

**Remainder here:** none
