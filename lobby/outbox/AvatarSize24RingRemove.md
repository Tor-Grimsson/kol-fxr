# AvatarSize24RingRemove

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/AvatarSize24RingRemove.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 1, 19: KOL's Avatar has no 24, no ring and no remove state; Home's header logo and the Profile picture need them. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump and swap the places the ticket names to the KOL part (plan 90 W4).

## ✅ RETURNED — 2026-12-03 · kol-component@0.396.0

Avatar takes size="24", ring (a 1px line outside the disc) and onRemove with removeLabel (a button, the x on hover and focus). Decided for review: the ring is the ui line, the x is white on the scrim. Details in the Built block above.

**Remainder here:** bump kol-component 0.396.0 and kol-theme 0.241.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted: Home's header logo is `Avatar size="24" ring`; the Profile picture is `Avatar onRemove`.

**Remainder here:** none
