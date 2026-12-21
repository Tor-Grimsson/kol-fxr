# WindowNewPerKind

**Filed:** 2026-12-21 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/WindowNewPerKind.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-21 — kol-component 0.462.1

## Why it went there
The New window's Transparent background switch does nothing for a Labs file; hiding it per kind is a change to KOL's WindowNew.

## What stays here
**Remainder here:** none. kol-component 0.462.1 bumped exact; Labs has `transparent: false` in `src/editor/home/newSizes.js`; the doc says Labs has no Transparent row.

## ✅ RETURNED — 2026-12-21 · kol-component@0.462.1

WindowNew takes transparent: false on a kind: the Transparent background row is not drawn for it and onCreate gets transparent: false; other kinds unchanged. Published in kol-component 0.462.1.

**Remainder here:** none. Done: kol-component 0.462.1 is in (see above).
