# Session: Plans 93 and 94, and nine measured tickets to kol-ds-ui

**Date:** 2026-12-04
**Agent:** Grim (Claude Fable 5.2, MBP)
**Summary:** Plan 93's leftovers and plan 94 W1 to W3 were built, then the inline fixes to KOL controls were measured against Figma and filed as nine tickets on his word.

## Changes Made

- Plan 93 closed out (2.4 create pills, 2.5 Drafts, All folders, Trash, Search); leftovers carried to plan 94.
- Plan 94 (`.kol/llm-plan/94-outstanding-before-tickets.md`) written and W1 to W3 built: Home search panel, folder cards (`src/editor/ui/FolderCard.jsx`), Trash tabs and trashed folders (`src/editor/files/places.js`), Settings row, deck Grid view button, Type tool keys and 12 colour labels. Docs corrected in the same change.
- Nine tickets filed to kol-ds-ui, receipts in `lobby/outbox/`: MenuKolboxAsFigma, ButtonKolboxTriggerPillFocus, AvatarRingInsideAndAccountChip, InputKolboxInterAndStepArrows, OptionRowAndTagSearchRows, TreeRowListLeadingSlot, ContentCardClassRenameAnnounced, IconsPlayRoundedCollapseLayers, PaletteKolboxTrueBlue. Reviewed copies and the measuring scripts: `_local/tmp/046-tickets-for-review/`.
- `_local/screenshots/` now holds only pictures he asked to see; working pictures moved to `_local/tmp/045-working-pictures/`. The dotfiles ticket for the plan-closing step came back closed.

## Current State

### Working
- Gates were green after the plan 94 build (build, checks, controls, docs:check).

### Known Issues
- Wrong in fxr and not yet fixed (found by measuring Figma): the Home menu's lit row is dim where Figma's hover is solid blue; the Home label is weight 550, Figma 500; the align and flip icons are fxr's own, not KOL's filled ones; the search field's corners are 5 against Figma's 8 and its icon 18 against 24 (the corner test was taken out of `_local/tmp/042-plan-94-home/check.mjs`, which was wrong).
- The deck's grid toggle sits beside the rail toggle; his ruling was that it takes its place.
- Rotate and Scale are on F and D, not the R and S he approved.
- Brown, magenta and light gray label colours are unverified hex values.
- Plan 93's `check2.mjs` fails at the new Settings row.

## How to work with him (learned the hard way this session)
- Measure both sides before claiming anything: KOL with fxr's patch removed, Figma from its own page in Chrome. A number on Figma's page can be clipped (the account chip).
- Never leave an item out quietly, never loosen a check to pass, never show a draft as a thing to review.
- Never edit dotfiles (skills included); file a dotfiles ticket.

## Next Steps
1. On each ticket's return, delete the local patch it names.
2. Plan 94 W6 (his File-screen walk, parked until tickets were done), which includes 6.8 the menu fixes; then the Known Issues above.
3. Plan 94 W5, the Figma sync, last.
