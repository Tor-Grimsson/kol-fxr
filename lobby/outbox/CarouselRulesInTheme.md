# CarouselRulesInTheme — the Carousel's rules in kol-theme, beside the part

**Filed:** 2026-12-15 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/CarouselRulesInTheme.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-16, kol-theme 0.290.0, kol-framework 0.86.0, kol-shell 0.171.0

## Why it went there

The Carousel is kol-component's; its look sits in kol-framework.css, which fxr leaves out on purpose (`src/index.lib.css`).

## What stays here

Bump kol-theme when it returns and drop `stills={[]}` in `src/landing/Landing.jsx`; look at the landing's screens row.

**Remainder here:** 📌 bump kol-theme to 0.290.0 and kol-shell to 0.171.0, then pass `stills` again (Landing.jsx passes `[]`). The landing's header and hero now fill the first screen, the picture capped to fit; nothing for fxr to change for it.

## ✅ ADOPTED — 2026-12-16

kol-theme 0.290.0; `stills={[]}` dropped from `src/landing/Landing.jsx`. At 1440 the screens sit in one row, the first 900 wide and the next at 1056, and Next moves it. kol-shell 0.171.0 and kol-framework 0.86.0 taken the same day; the header and hero fill the first screen in light and dark, the screens below.
