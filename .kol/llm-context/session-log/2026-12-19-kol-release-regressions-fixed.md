# Session: the KOL release's regressions in fxr, found and fixed

**Date:** 2026-12-19
**Agent:** Grim (Claude Opus 5.5)
**Summary:** The user found fxr changed after the same day's KOL move; six looks were filed as FxrTextAndHoverAfterRelease, fixed in kol-theme 0.299.0, and measured in fxr.

## Changes Made

### Files Modified
- `package.json` and the lockfile — kol-theme 0.299.0.
- `src/editor/pages/Home.jsx` — the create pills, More, Folder, Create, Share, view options and star Buttons are `size="md"` (KOL's 32; `lg` is 40 now).
- `src/editor/tabs/TabsDocument.jsx` — the tab search Button is `size="md"`.
- `docs/documentation/01-frame/02-rails.md` — the tile button's size word is `md`.
- `lobby/` — FxrTextAndHoverAfterRelease filed to kol-ds-ui, returned and closed the same day.

### Features Added/Removed
- None. Back as before the move: 11 text on every control, the ring on the account photo, both halves of the file title's split lighting on hover, no line round dark menus, a slider track 2 high.

## Current State

### Working
- All six measured in a build of fxr, light and dark (`_local/tmp/065-release-compare/six.mjs`). The dev server loads.
- The old build in `_local/tmp/062-tools-audit/dist` (2026-12-17, before the move) is the thing to compare a KOL move against: `_local/tmp/065-release-compare/measure2.mjs` and `diff.py` measure every control on 13 screens.

### Known Issues
- `2026-12-19-kol-release-move.md` says the Tuner was looked at. It was not: the script used `#/tuner`, which shows Home; the route is `#/tune`.
- The full checks were not run after the bump to 0.299.0.
- The ring was measured on a stand-in picture, not the user's own photo.
- `src/editor/app/GatePhone.jsx` still passes `size="lg"`: the phone start screen's buttons are 40 high, were 32.
- The release's other changes stay, by the user's word that they are normal: white switches, ticks at the right, bigger dropdown arrows, no box round sliders.
- kol-folio 0.16.0 is out; fxr is on 0.15.0.

## Next Steps
1. Run the full checks on kol-theme 0.299.0.
2. Check 106's 3.2 and 6.1 and 105's 2.7 and 4.3 in the app, then close those receipts.
3. Swap fxr's own phone parts for KOL's (105 W8); then his iPhone check and plan 103's W6 and 7.2.
