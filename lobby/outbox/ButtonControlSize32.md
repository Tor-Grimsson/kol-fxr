# ButtonControlSize32

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ButtonControlSize32.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 3, 4 (the TileButton half): every kolbox Button is 24 at every size; fxr forces 32 on seven call sites and keeps its own TileButton. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump; drop `h-8!` and `size-8!` on the seven call sites; TileButton goes to KOL's Button (plan 90 W4). The dock's slot (gap 4's other half) is a swap to kol-shell `ToolRailSlot`, plan 90 W2.

## Amended 2026-12-03 (plan 90 § 2.1's swap pass)
gap 25 (the accent icon button draws no ground under kolbox) and `ButtonSplit iconOnly`'s fixed 22 glyph and missing filled ground (gap 4, fxr's `SplitButton`) added. When it returns, also: the accent marks in Editor, Randomiser and LeftRail, and `SplitButton`, go to KOL's parts.

## ✅ RETURNED — 2026-12-03 · kol-component@0.397.0

kolbox Button lg is 32, labelled and icon-only (20 glyph); md stays 24. The amendment: ButtonSplit iconOnly takes iconSize and filled, shift left out, hover kept per half (decided for review); an icon-only Button with accent, primary, secondary or inverted keeps its ground under kolbox (24 square on the accent, measured light and dark). Details in the Built blocks above.

**Remainder here:** bump kol-component 0.397.0 and kol-theme 0.242.0

## ✅ RETURNED, follow-up — 2026-12-03 · kol-component@0.398.0

On the user's ruling, both hovers ship as variants of `ButtonSplit iconOnly`: `variant="tool"` (the default, the dock's per-half hover) and `variant="action"` (fxr's SplitButton: a hover on either half fills both, outer corners 5, the open chevron on the accent tint, `filled` at rest on both). This replaces "hover kept per half (decided for review)" above.

**Remainder here:** bump kol-component 0.398.0 and kol-theme 0.243.0; `SplitButton` moves to `<ButtonSplit iconOnly variant="action">`.

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted in part: `size="lg"` on Create, Share, Export and the panel buttons; the accent marks are `Button variant="accent"`; the tab strip's two tiles are `Button`. Left: Home's View options and Star (an icon-only outline button draws no line under kolbox, a labelled lg is 44 wide); `SplitButton` (its menu passes `groups` with checked rows, `ButtonSplit` takes plain `items`); `TileButton` and `SplitButton` stay for the frozen phone landing. Export reads 60 wide at lg, was 52.

**Remainder here:** his word on the three left (plan 90 4.9)

## Closed here — 2026-12-03 (plan 90 4.9)

What was left went out as a follow-up ticket, came back and was adopted the same day; `pnpm controls` reads gap 0.

**Remainder here:** none
