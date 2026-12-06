# Session: The phone, plans 79 and 80

**Date:** 2026-12-02
**Agent:** Claude (Opus 5.5)
**Summary:** Fixed the 11 phone defects he found on the deploy (plan 79), then cut the phone to files, Labs and the Randomiser (plan 80).

## Changes Made

### Files Modified
- `src/editor/KolboxView.jsx`: the phone opens on Recents after its first visit (`fxr.phone.opened`); desk-only places wrapped in `GatePhone`
- `src/editor/app/GatePhone.jsx` (new): the phone's card for Monitor, Write, Type, Tuner, Library and Media, with the file's name when there is one
- `src/editor/nav/spaces.js`: `PHONE_SPACES`, `deskOnly`, `screenOf`; `spaces.check.mjs` asserts them
- `src/editor/mobile/screens/AppCarousel.jsx`: 4 phone cards; landing card 72% of the height
- `src/editor/ui/MenuMain.jsx`: phone Chromes lists phone places only, no Media row
- `src/editor/pages/Home.jsx`: phone Create keeps New motion, New folder…, Open file…
- `src/editor/kolbox.css`: 44 touch size and 16 px UI text on phone screens
- `src/editor/shell/frame/EditorShell.jsx`, `ui/RightRail.jsx`, `labs/Transport.jsx`: phone column, canvas then transport then rails
- `src/editor/labs/Generative.jsx`, `labs/Kinetic.jsx`: Type and Category as steppers
- `src/editor/shell/windows/WindowMediaPicker.jsx`: one folder level at a time, picked row lit, preview
- `src/editor/compose/state.jsx`: phone restores the draft silently
- `src/editor/compose/useComposeFile.js`, `OutputView.jsx`, `mobile/screens/ScreenFile.jsx`: phone output opens in place with a close button
- `scripts/stills.mjs`: shoots 4 phone stills
- Plans 79 and 80 written and built; docs in `17-phone/`, `01-frame/`, `05-generative/`, `10-export/`, `11-media/`, `03-files-and-accounts/` updated
- Lobby `ConfirmCancelHasNoGround` filed and closed (DS cancel is `tone="secondary"`); KOL at component 0.395.0, theme 0.240.0

## Current State

### Working
- Phone: Recents first, 44 controls, one overlay at a time, media picker by folder, output closes, 4 landing cards, desk-only places draw a card
- Desk unchanged; build, 49 checks and 131 docs green

### Known Issues
- None found

## Next Steps
1. His check of the phone on the deploy
2. Figma publish (plan 78) when he is ready

## Amended — 2026-12-02

- On his phone (428 by 926) the deploy was still off: the landing card a phone inside a phone, the Labs picker floating, a 1 px line on the stage's right edge, Export flush to the edge. Cause: the phone never had a design; plans 79 and 80 folded the desk and closed on numbers.
- Plan 81 (`.kol/llm-plan/81-the-phone-has-no-design.md`): phone code frozen; W1 built by a kol-figma-agent in `fxr--kol`: phone masters (section `153:6812`, 02 Panels) and 8 proposed frames at 428 by 926 (section "Proposed, 428", `151:1342`, 07 Phone), audit 0 errors, PNGs `_local/tmp/045-working-pictures/007` to `014-plan81-*`.
- Next: W2, his edits of the frames; then W3, build each screen as drawn, checked side by side at 428 and 390.
