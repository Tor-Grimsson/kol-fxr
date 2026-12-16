# SignedOutLanding — one signed-out landing for every open app

**Filed:** 2026-12-15 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/SignedOutLanding.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-15, kol-shell 0.170.0

## Why it went there

The landing's layout is kol-shell's `AppLanding`; every open app should share one (plan 101 W1).

## What stays here

The words (`src/landing/words.js`), the stills re-shot with `pnpm stills`, and the FXR mark in place of the wave.

**Remainder here:** 📌 bump to kol-shell 0.170.0; pass `picture` (a large still beside the words), your own mark in place of the wave, and one hero action: Try the demo stays `primary`, drop the hero's second Sign in. Stills re-shot with `pnpm stills` read at 16:10.

---

## ✅ ADOPTED — 2026-12-15 · kol-shell 0.170.0

Bumped to kol-shell 0.170.0. The landing passes `picture` (16:10 stills in public/previews/landing/, `STILLS_ONLY=landing pnpm stills`), the FXR mark, and one hero action, Try the demo. The Carousel drew stacked (its rules are in kol-framework.css, which fxr leaves out): filed as CarouselRulesInTheme, and `stills={[]}` until it returns.
