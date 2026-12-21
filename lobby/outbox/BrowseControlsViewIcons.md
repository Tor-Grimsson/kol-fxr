# BrowseControlsViewIcons

**Filed:** 2026-12-21 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/BrowseControlsViewIcons.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-21 — kol-shell 0.177.1, synced 2026-12-21

## Why it went there
Home's grid or list switch draws ToggleGroup's default grey track, not the joined icon group: kol-shell 0.177.0's `BrowseControls` lost `icons` and never got `variant="icons"`. fxr can't pass a variant through it.

## What stays here
**Remainder here:** bump kol-shell to 0.177.1, look at Home's switch in light and dark.
