# AccountMenuShowsName

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/AccountMenuShowsName.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 18: the rail foot draws a second button for the account's name beside AccountMenu's chip. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump and swap the places the ticket names to the KOL part (plan 90 W4).

## Amended 2026-12-03 (plan 90 § 2.1's swap pass)
the compact chip's size added (KOL 36 by 20, fxr 51 by 24). When it returns, also: fxr's own `src/editor/nav/AccountMenu.jsx` goes back to KOL's.

## ✅ RETURNED — 2026-12-03 · kol-component@0.397.0

AccountMenu showName on both forms (one button, the name 8 after the circle). The amendment: under kolbox the compact chip measures 51 by 24, the avatar 24 and the chevron on its own field disc ringed 2, 3 over the picture. Decided for review: the ring is the primary surface. Details in the Built blocks above.

**Remainder here:** bump kol-component 0.397.0 and kol-theme 0.242.0

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted in part: Home's rail foot is one `AccountMenu showName` (the full form); RightRail's chips are `AccountMenu compact`; fxr's own `AccountMenu.jsx` is in `_local/retired/005-plan90-w4-header-rows/`. Not used: `compact showName`, where under kolbox the caret's disc lies over the name.

**Remainder here:** his word on a ticket for the chip's caret over the name (plan 90 4.9)

## Closed here — 2026-12-03 (plan 90 4.9)

What was left went out as a follow-up ticket, came back and was adopted the same day; `pnpm controls` reads gap 0.

**Remainder here:** none
