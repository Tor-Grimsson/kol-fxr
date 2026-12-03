# The kolbox Tooltip waits a second before it shows, and its box is Figma's 24 high

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxTooltipDelayAndSize.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-11-28

## Why it went there
The Tooltip is a DS base part, on every button in fxr; the user wants it to wait a second and be Figma's smaller box, and only the DS can change it for the base parts.

## What stays here
**Remainder here:** when it returns: bump, swap `src/editor/ui/Tip.jsx` for the DS's Tooltip in TileButton, SplitButton and RailSwitcher, retire `Tip.jsx` to `_tmp/`.

## ✅ RETURNED — 2026-11-28, kol-theme 0.228.0 and kol-component 0.382.0

🟢 `closed` in **kol-ds-ui**: `Tooltip variant="kolbox"` opens after `delay` ms of rest (default 1000), at once when another tip closed under 500 ms ago, and closes at once on leave, press or blur. 24 high, padded 4 by 8, radius 5 (`--kol-radius-5`) on `--kol-kolbox-tooltip` (`#1e1e1e`, a kolbox-theme token), white 11 / 16 at 450 with 0.005em, Figma's two drops, a 14 by 7 point toward the trigger; under it 6 clear and centred, over it when there is no room. Measured: not in the DOM at 600 ms, present at 1200 ms; box 24, gap 6; the next trigger within 500 ms opened in 3 ms; gone on leave and on press; a 30 fps recording of a hover along a toolbar row watched.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-component ≥0.382.0 and kol-theme ≥0.228.0; swap `src/editor/ui/Tip.jsx` for the DS's Tooltip in TileButton, SplitButton and RailSwitcher, retire `Tip.jsx` to `_tmp/`.

## Remainder answered — 2026-11-29 (plan 76 2.2)

**Remainder here:** none — kol-component 0.386.0 / kol-theme 0.232.0 pinned; TileButton, SplitButton and RailSwitcher render `Tooltip variant="kolbox" asChild`, `Tip.jsx` in `_local/retired/078-plan76-retired/`. Walked: absent at 600 ms, present at 1300 ms, 24 high, 6 under, next in 4 ms, recording watched.
