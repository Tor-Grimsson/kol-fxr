# InputBareNarrowAndUnit

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/InputBareNarrowAndUnit.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 4.9: `Input variant="bare"`: no 6 character floor when asked, and a unit in the field's own type (plan 90 gap 9, the timeline's time cells did not fit).

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-03 · kol-component@0.401.0

Input minChars (default 6): variant="bare" minChars={1} is one character wide; the unit takes the field font, size and color. Details in the Built block above.

**Remainder here:** none

## Adopted — 2026-12-03 (plan 90 4.9, kol-component 0.402.0, kol-theme 0.246.0)

Adopted: the timeline's time cells draw `Input variant="bare" minChars={1}`. One look change: the unit is in the ink where fxr's was muted, and sits against the value where fxr's was 2 apart (ticket `InputBareUnitQuiet`).

**Remainder here:** none
