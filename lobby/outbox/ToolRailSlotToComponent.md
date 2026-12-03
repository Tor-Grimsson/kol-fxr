# ToolRailSlotToComponent

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ToolRailSlotToComponent.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 4.9: `ToolRailSlot` exported from kol-component, as `Breadcrumb` was (plan 90 gap 4's dock slot; fxr has no kol-shell).

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-03 · kol-component@0.401.0

ToolRailSlot lives in kol-component (moved verbatim, imports nothing from kol-shell); kol-shell 0.140.0 re-exports it. Details in the Built block above.

**Remainder here:** none

## Adopted — 2026-12-03 (plan 90 4.9, kol-component 0.402.0, kol-theme 0.246.0)

Adopted: fxr's own slot is gone from `ToolRail.jsx`; the docks import `ToolRailSlot` from kol-component (32 by 32, radius 4).

**Remainder here:** none
