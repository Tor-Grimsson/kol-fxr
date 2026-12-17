# Session: The phone rebuilt (plan 102)

**Date:** 2026-12-17
**Agent:** Claude (Opus 5.5)
**Summary:** Labs, Morph and the Randomiser get a phone layout of fxr's own (the stage is the screen, one rail with three rests over it), every control was decided for a hand, and the screens run edge to edge; walk, docs home and plan 102 built except his iPhone check.

## Changes Made

### Files Modified
- `src/editor/phone/` (new) — `phone.js` (phone query, rail rests under `fxr.phone.rest`, bar hide, Roll hand-off, status bar colour), `PhoneRail.jsx` (three rests, drag, fling, swipe down, slider focus), `PhoneParts.jsx` (top bar, Play, loop chip, Undo, Redo, Roll, tabs, catalog), `phone.css`
- `src/editor/pages/Labs.jsx`, `Morph.jsx`, `Randomiser.jsx` — the phone branches; desk unchanged
- `src/editor/labs/Stage.jsx` — phone stage: full screen, picture full width under the top bar, transform zoom, one-finger move, double tap resets
- `src/editor/labs/Generative.jsx`, `Params.jsx` — on a phone: no picker rows, no "i", no key hints, rolls to the head's Roll, Off/On a switch
- `src/editor/app/PhoneNav.jsx` — bar hides while a rail is up; status bar colour; File opens Designs
- `src/editor/mobile/screens/ScreenSettings.jsx` — Settings above the Randomiser's modal
- `src/editor/kolbox.css` — 104 strip rule leaves the editing screens; 47 band gone; Recents' title in the avatar row; menus, windows, fields and list rows at phone size; KOL windows one column; Create's menu lifted; Randomiser's transport row 44
- `docs/documentation/20-navigation/` — the docs home (new), rewritten for the new screens
- `.kol/llm-plan/102-phone-walkthrough.md` — the plan, built

### Features Added/Removed
- Earlier this session: the old-colour-names bump (logged 2026-12-16), File in the bar, Settings' Done.
- Phone tickets to kol-ds-ui filed and withdrawn by his ruling; inbox copies in `_local/retired/131-phone-tickets-withdrawn/`.

## Current State

### Working
- Measured in Chrome, framed at 390 by 844 and 428 by 926, mouse and scripted pointer events: rests, catalog, slider focus, Morph timeline tab, Randomiser live without the bar, Export one column, File and colour picker pinned at the foot. `pnpm build` and `pnpm docs:check` pass.

### Known Issues
- Nothing tried on a real iPhone or under touch emulation.
- Colour picker's field is tall on a phone; its mode menu reads "H…"; the File window's Audio tabs are small.
- The see-through status bar (picture under the clock) not tried, for WebKit 301108.
- The walk's script was in the old scratchpad; a re-walk needs it rewritten.

## Next Steps
1. He uses it on his iPhone from the home-screen app, re-added once (plan 102 3.6); fix what his pictures show.
2. Ticket the phone layout back to KOL only on his word.
