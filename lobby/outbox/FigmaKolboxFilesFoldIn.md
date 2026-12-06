# FigmaKolboxFilesFoldIn

**Filed:** 2026-12-06 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/FigmaKolboxFilesFoldIn.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, 2026-12-06

## Why it went there
Plan 96 maps code components to library sets from kol-ds-ui's `figma/` headers; 36 files still name retired kolbox sets.

## What stays here
**Remainder here:** none until it returns. On return: plan 96's map script stops skipping the 36.

---

## ✅ RETURNED — 2026-12-06, `figma/` only (no version)

🟢 `closed` in **kol-ds-ui**. `ls figma/ | grep -ic kolbox` is 0: the 36 moved to kol-ds-ui `_local/retired/153-figma-kolbox-files/`. Kolbox is the `kolbox dark` and `kolbox light` modes of kol-color on each set, which Code Connect cannot read: 24 components' own files carry it as a comment; ButtonGroup maps its live `variant=icons`, Menu its live `kolbox` toggle. AccountMenu, CatalogGrid and CatalogPage have files on their live sets now; AlignmentGrid, AlphaStrip, HueStrip, SBSquare and EditorShell have no set and no file. The url half (224 of 271 rows live, the five stale rows fixed, 47 with no set yet) is noted in FigmaLibraryGapsFxrScreens, which stays open.
**Remainder here:** plan 96's map script reads the new headers and stops skipping the 36.

**Remainder here:** none — adopted 2026-12-06: `_local/tmp/050-plan-96/map.mjs` reads all 266 headers with nothing skipped; AccountMenu now maps on all seven screens.
