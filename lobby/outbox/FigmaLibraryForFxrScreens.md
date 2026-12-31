# FigmaLibraryForFxrScreens

**Filed:** 2026-12-21 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/FigmaLibraryForFxrScreens.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed` 2026-12-21

## Why it went there
fxr's screens should be assembled in Figma from the KOL library, and the library is kol-ds-ui's. Plan 117 read 18 screens from the running app against the library: 98 parts, 42 have, 22 have but miss a variant the code uses, 34 don't have. The ticket asks for the last two; the code parts already exist. The full list is `_local/tmp/074-plan-117/have-and-need.md`.

## What stays here
It was: when it returns, plan 117 3.2, the screens built in Figma, on his word.

## ✅ RETURNED — 2026-12-23 · library--kol-ds-ui@2026-12-23

All parts and variants in this ticket are built in the KOL Figma library from the code, audited clean, and published by him 2026-12-23. Assemble fxr's screens from library instances.

It was: enable the published library in fxr--kol and swap to the new masters.

## Settled here: 2026-12-30, plan 119 3.3

The 18 screens stand in `fxr--kol`, drawn from the published library `pkH8n7uJB7rIZltD92GtFk`. `scripts/figma/check.mjs` reads 0 on all 18 for wrong set, retired, props, icons, colours, hand opacity, not found, and boxes over 2 px. The parts that library lacks are left out of those numbers and are listed in `FigmaLibraryRebuildLostParts`, filed to kol-ds-ui the same day.

**Remainder here:** none
