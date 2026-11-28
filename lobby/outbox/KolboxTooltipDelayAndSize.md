# The kolbox Tooltip waits a second before it shows, and its box is Figma's 24 high

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxTooltipDelayAndSize.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed` · synced 2026-11-28

## Why it went there
The Tooltip is a DS base part, on every button in fxr; the user wants it to wait a second and be Figma's smaller box, and only the DS can change it for the base parts.

## What stays here
**Remainder here:** when it returns: bump, swap `src/editor/ui/Tip.jsx` for the DS's Tooltip in TileButton, SplitButton and RailSwitcher, retire `Tip.jsx` to `_tmp/`.
