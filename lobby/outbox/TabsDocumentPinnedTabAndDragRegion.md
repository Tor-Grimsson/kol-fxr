# TabsDocumentPinnedTabAndDragRegion

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/TabsDocumentPinnedTabAndDragRegion.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 11: fxr's tab strip has a pinned Home tab and the Mac app's drag region; TabsDocument has neither. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump and swap the places the ticket names to the KOL part (plan 90 W4).

## ✅ RETURNED — 2026-12-03 · kol-component@0.396.0

TabsDocument: a tab pinned (icon only, 40 square, no close, not draggable), dragRegion on the strip and its empty space, inset before the first tab. Details in the Built block above.

**Remainder here:** bump kol-component 0.396.0 and kol-theme 0.241.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Not adopted: KOL names each close "Close <file name>" where fxr's reads "Close tab", with no prop to set it, and has no middle-press close.

**Remainder here:** his word (plan 90 4.9)

## Closed here — 2026-12-03 (plan 90 4.9)

What was left went out as a follow-up ticket, came back and was adopted the same day; `pnpm controls` reads gap 0.

**Remainder here:** none
