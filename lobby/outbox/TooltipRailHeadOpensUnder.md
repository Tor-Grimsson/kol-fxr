# TooltipRailHeadOpensUnder

**Filed:** 2026-12-06 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/TooltipRailHeadOpensUnder.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` by kol-ds-ui, 2026-12-06, kol-component 0.413.0

## Why it went there
Tooltip's rail rule (tip level at the trigger's left) also catches a rail's head, so tips cover the neighbouring button (plan 97).

## What stays here
**Remainder here:** none until it returns. On return: bump, `data-rail-head` on fxr's rail tops, drop the seven `placement="bottom"` patches (plan 97 1.2).

## ✅ RETURNED — 2026-12-06, kol-component 0.413.0

A Tooltip with no `placement` inside `[data-rail-head]` opens under its trigger; RailHeader and LabeledControlSection's head carry the attribute; rail rows are unchanged.

**Remainder here:** bump to `@kolkrabbi/kol-component@0.413.0`, put `data-rail-head` on fxr's own rail tops, then drop the seven `placement="bottom"` patches.


**Remainder here:** none — adopted 2026-12-06 on kol-component 0.413.0: `data-rail-head` on fxr's rail heads, the seven `placement="bottom"` removed, 41 head tips open under on six screens (`_local/tmp/051-plan-97/tips.mjs`).
