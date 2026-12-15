# Session: No variant names a Style, fxr and KOL

**Date:** 2026-12-13
**Agent:** Claude (Grim), from the kol-ds-ui session
**Summary:** fxr is on the latest KOL packages and writes no `variant="kolbox"`; KOL stops reading `kolbox` and `folio` as variants (plan 99 W1 and 2.1).

## Changes Made
- Pins: kol-component 0.441.1, kol-shell 0.162.0, kol-theme 0.280.0, kol-framework 0.85.0, kol-folio 0.8.0.
- `src/`: 315 `variant="kolbox"` props swapped for their job names (ticket NoVariantKolbox's table and files); five comments reworded.
- kol-ds-ui: 37 component and shell files no longer check either word (old copies in `_local/retired/208-theme-word-alias/`); 48 rows left the retirement ledger; kol-component 0.442.0 and kol-shell 0.163.0 bumped, unpublished; Code Connect comments updated.
- Tickets: NoVariantKolbox 🟢 closed; NoVariantWordsWebsite filed and closed: kol-website's FoundryNextKolbox.jsx 12 uses swapped.
- KolRelease0437Breaking: the 7 `tone="primary"` main actions are `accent`, the 16 `secondary` and 9 `grey` are `primary`; `LabeledControlSection` is `ControlSection` in 23 files, RuleRow's `Section` is `ControlSection variant="inspector"`. Closed with KolboxLightNeutral (measured, nothing to change). fxr's queue is empty.

## Current State
- fxr run on Home, Library, Editor, Labs, Morph and Settings in Kolbox and Default, dark and light: no console errors; Kolbox light rails white and text black, dark page #212121; controls 24 and lg 32.

## Next Steps
1. KOL: publish kol-component 0.442.0 and kol-shell 0.163.0, and run its checks and tracker, on his word.
