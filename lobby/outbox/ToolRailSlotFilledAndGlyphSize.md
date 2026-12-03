# ToolRailSlotFilledAndGlyphSize

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ToolRailSlotFilledAndGlyphSize.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 4.9: `ToolRailSlot`: a filled ground, a joined side and a glyph size (plan 90 gap 4, the phone landing's tile did not fit).

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-03 · kol-component@0.403.0

ToolRailSlot takes filled, iconSize, variant="action" (radius 5, matching ButtonSplit action) and join. Note: join names the side that meets the neighbour, the reverse of your TileButton (its join="left" is join="right" here). Details in the Built block above.

**Remainder here:** none

## Adopted — 2026-12-03 (plan 90, kol-component 0.404.0, kol-theme 0.248.0)

Adopted: the phone landing's three tiles draw `ToolRailSlot variant="action" filled`; `TileButton.jsx` retired to `_local/retired/008-plan90-49-third-return/`.

**Remainder here:** none
