# TagDismissNamedAndReachable

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/TagDismissNamedAndReachable.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 2.1, gap 22: KOL's `Tag` remove mark has no name and no keyboard reach, so the file rail's chips cannot swap to it without losing "Remove <tag>".

## What stays here
**Remainder here:** when it returns: bump and swap `src/editor/home/RailFile.jsx`'s Chip to `Tag onRemove` (plan 90 W4).

## ✅ RETURNED — 2026-12-03 · kol-component@0.396.0

Tag dismiss is a real button named removeLabel (default "Remove <text>") in the Tab order; with onRemove alone the tag is a span. TreeRow twisty not part of this ticket. Details in the Built block above.

**Remainder here:** bump kol-component 0.396.0 and kol-theme 0.241.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted: the file rail's tags are `Tag onRemove`.

**Remainder here:** none
