# MinimizedUI-fxr — the minimized UI as Figma's: 48 pill, the right rail floats whole, 12 inside the rulers

**Staged:** 2026-12-16, from kol-ds-ui (plan-2026-12-16-minimized-ui)
**Change:** bump, then adopt

## The problem

fxr's minimized UI draws the old form: a 32-high pill, the right side as a small pill, and the right rail's sections faked one card per section by drawing the whole rail and hiding the rest. Its floating pieces sit 12 from the window and overlap the rulers by 6.

## The fix

Bump to kol-theme 0.291.0, kol-component 0.452.0, kol-shell 0.172.0. Then:
- `RailPill` is 48 high on its own; keep `LeftRail float { layers }` under it as now (Layers stays in view).
- Pass the screen's `EditorRightRail` as `RailPillRight`'s children with no `account`, `zoom` or `onPreview`: it floats whole as one card, top level with the pill, as tall as its content, capped at the canvas less 12 top and foot. Drop the one-card-per-section trick.
- Give `EditorShell docked` the `rulers` flag from fxr's ruler state (or set `--kol-canvas-ruler: 18px` on the canvas), so both stacks sit 12 inside the rulers, 12 from the edge when hidden.
- `RailFloat` is gone from both packages; fxr imports none.
- Read kol-ds-ui `docs/documentation/04-compositions/29-chassis.md`, row Undocked.

## Definition of done

- [x] Minimized at 1440×900 with a frame selected: pill 48 high at radius 12, Layers under it 8 apart, the right rail one card with its top level with the pill.
- [x] Rulers on: pill and card 12 inside the 18 rulers; rulers off: 12 from the edges.
- [x] No code hides parts of the right rail to fake sections.

## ✅ RESOLUTION — 2026-12-16 · kol-shell 0.172.0

Bumped kol-theme 0.291.0, kol-component 0.452.0, kol-shell 0.172.0. The right rail floats whole in RailPillRight under its RailTop; the section trick and View › Panels' right rows are gone; EditorShell docked gets rulers. Measured at 1440×900: pill 48 at radius 12, Layers 8 under it, card top level with the pill at 30 with rulers and 12 without.

**Remainder here:** none — kol-ds-ui none.

