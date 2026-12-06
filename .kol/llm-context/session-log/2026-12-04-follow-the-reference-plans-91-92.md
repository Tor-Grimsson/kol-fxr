# Session: Follow the reference (plan 91) and Figma follows the code (plan 92)

**Date:** 2026-12-04
**Agent:** Claude (Grim)
**Summary:** Plan 91 built locally and double checked against his words; plan 92 brought the `fxr--kol` Figma file in step with it. Both closed. No tickets filed.

## Changes Made

### Files Modified
- `.kol/llm-plan/91-follow-the-reference.md` — Results, "The double check", the inline-fix table; CLOSED.
- `.kol/llm-plan/92-figma-follows-the-code.md` — new; frames table, measured tables, after-tables; CLOSED.
- `src/editor/nav/RailSwitcher.jsx` — `SwitcherTools` (a screen's own buttons in the switcher), tooltips to the right.
- `src/editor/nav/SectionSplit.jsx` — new; a dragged split between two rail sections.
- `src/editor/kolbox.css`, `index.html` — inline fixes to KOL controls (listed in plan 91's foot), body antialiased.
- `src/editor/` (Home rail and menus, rail head, right rail, layers, play, Preview, Present, keymap), `src/deck/` (slides rail, New slide window, sets), `src/typelab/` (one view, tabs, Font tab, info boxes, dock, right rail, Dylgjur data, all 26 letters refitted).
- `scripts/controls.allow.json` — four deck entries, on his word.
- `_local/retired/085` to `090`, `_local/tmp/021` to `036`, `_local/tmp/045-working-pictures/001` to `071`.

### Features Added/Removed
- Type is one view with tabs (Font and words), read from Glyphs; letters are `stroke` (a to z) or `outline` (the rest of Dylgjur, 217 glyphs from the Glyphs source).
- Deck: New slide window with template sets; Play menu, Preview window, Present.
- Figma `fxr--kol`: Home, File and Type redrawn; new screens for Type's Font tab, Deck, New slide, play menu, Preview, Present; new fxr masters on Panels.

## Current State

### Working
- `pnpm build`, `pnpm checks`, `pnpm docs:check` green at plan 91's close. Check scripts per phase in `_local/tmp/021` to `035` (run against `vite preview`).
- Figma audits clean on the touched roots apart from the errors listed below.

### Known Issues
- Plan 91 leftovers, under "The double check": submenu flips at a short window (needs KOL's Menu), align and flip icons not Figma's shapes, Glyphs' extra stroke ends and corners, dock names (Pen, Ellipse), outline letters show Weight, Contrast and Width, deck head keeps the rail toggle, 12.5 drawn only.
- Every inline fix to a KOL control is unticketed: he has not approved tickets. Plan 92 3.1 (library masters) waits on them.
- Three Figma law conflicts where the code was copied: X and Y labels in Type's info boxes (law 5), no gap in Type's left bar lists (law 16), the selected slide row's fill `oq/40` (law 16).
- Small Figma differences seen in pictures 070 and 071, not in the tables: Present's tagline about 8 high, Preview's head glyphs slightly large.
- Figma's call limit on the seat stopped the builder twice on 2026-12-04; it answered again minutes later.
- Decisions made without his word: Shift+I opens Inserts (hint toggle moved to Shift+Alt+I), "Draft saved" wording.

## Next Steps
1. His rulings on plan 91's leftovers and the three law conflicts.
2. On his approval: tickets to kol-ds-ui for the inline fixes, then plan 92 3.1.
