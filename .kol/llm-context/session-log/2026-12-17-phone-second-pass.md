# Session: The phone, second pass (plan 103, W1 to W5)

**Date:** 2026-12-17
**Agent:** Claude (Opus 5.5)
**Summary:** His iPhone feedback on plan 102 became plan 103; W1 to W5 are built: two fingers move the picture and one plays the piece, a catalog that swipes down, one size table, stepping dropdowns, fine sliders, and the Randomiser as a tab in Labs.

## Changes Made

### Files Modified
- `src/editor/phone/` — `scrub.js` (a slider's drag, slower off the track), `touch.js` (which two sliders one finger drives), `RailDropdown.jsx` (arrows either side) are new; `phone.css` holds the one size table for the rail and the windows over it; `PhoneParts.jsx` (top bar without a band, sticky catalog head, Roll's hold fill, the rolls, the Touch rows); `PhoneRail.jsx` (swipe down closes the catalog); `phone.js` (opens Labs on the Randomiser tab)
- `src/editor/labs/Stage.jsx` — one finger never pans; hold to look; the edge line trimmed
- `src/editor/labs/Generative.jsx`, `Params.jsx`, `Generate.jsx`, `Parts.jsx`, `pages/Morph.jsx` — stepping dropdowns, the Randomiser tab, no Color Modes on a phone
- `src/editor/pages/Labs.jsx`, `KolboxView.jsx`, `app/PhoneNav.jsx` — the fourth tab, its routes, one live phone test
- `src/editor/OutputView.jsx`, `pages/Randomiser.jsx` — the same edge line in Preview and the Randomiser
- `docs/documentation/17-phone/02`, `20-navigation/` — corrected; the windows left out on a phone are listed in 17-phone/02
- `.kol/llm-plan/103-phone-second-pass.md` — the plan, W1 to W5 marked built

### Features Added/Removed
- The Randomiser's address on a phone opens Labs on its tab; its own screen stays for a saved Randomiser file and the Effects door.
- Color Modes is not offered under 768.

## Current State

### Working
- Chrome under touch emulation at 390 by 844, dark and light: the acceptance script passes 27 of 27; the picture's edge is clean at six widths, in Preview too. `pnpm docs:check` and `pnpm build` pass (one width rule for the colour picker's Hex came after the build).

### Known Issues
- Nothing tried on a real iPhone.
- Line Swell's and Kinetic's dropdowns have no arrows: the panels are KOL's.
- kol-brand 0.4.0 and kol-theme 0.296.0 are out; not bumped.
- The test scripts are in `_local/tmp/060-phone-second-pass/`.

## Next Steps
1. He uses it on his iPhone (W9); fix what his pictures show.
2. Then W6 (last rolls as a strip, keep a setting out of Roll, Export to the share sheet) and 7.2 (screen awake while playing).
3. 7.3, 7.4 and W8 wait until he picks.
