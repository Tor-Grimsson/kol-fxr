# Session: The second round: mobile, tablet, landing and menus

**Date:** 2026-12-29
**Agent:** Claude Opus 5.6 (Grim), working from kol-ds-ui
**Summary:** fxr's part of the second review round, built from kol-ds-ui and on the new KOL packages.

## Changes Made

- Landing: `/home` is KOL's `AppLanding variant="stage"` with a live piece that answers the mouse (`src/landing/pieces/`); `?piece=` takes flow, flock, packing, layered, smoke, spiral. The old carousel is in `_local/retired/145-landing-carousel`.
- Home rail: only the places he keeps, Docs among them. Editor, Files and Screens each have one name everywhere.
- Dev is out of every menu, its views in `_local/retired/142-dev-views`. `#/dev/construction` stays because the docs draw it.
- Shortcuts: the list shows only keys that work where it is opened. Minimize UI is Dock / undock, and search finds it.
- The too-narrow message is KOL's `Card` (`src/editor/app/CardGate.jsx`).
- Mobile: Home with rows of files, Files, Media, Settings, Labs, Morph and the Editor stand on KOL's mobile layout; the old ones are in `_local/retired/144-mobile-screens`.
- Write comes from kol-folio 0.22.0: Read and Edit on one button, and drawings in Text and Markdown.
- A press on a file's name edits it in the Editor, Write, Type, FX and Deck; the chevron opens the menu.
- KOL packages: kol-theme 0.313.0, kol-component 0.473.0, kol-framework 0.96.0, kol-shell 0.189.0, kol-folio 0.22.0.

### Read this for the why

- `~/dev/projects/kol-ds-ui/docs/operations/14-reviews/02-2026-12-29-second-round.md`: every point in his words, the pictures, and what is open. The first round is `01-…` beside it.
- The mobile rule: a window under 768, or a tablet held upright, gets the mobile layout (`useMobile()` from kol-component, `mobile:` and `desk:` in Tailwind). A tablet on its side gets the desktop. Say mobile, not phone.

## Current State

### Working
- It builds on the published packages. Looked at once at 390, 820 and 1180 wide, Kolbox dark.

### Known Issues
- On his iPhone (seen in chess): the places bar stands too high (P51) and the fade under the status bar covers the top of the title (P52). Both are in kol-shell, logged only; fixed there, not here.
- Not tried: a real iPhone, iPad or Pencil, signed in, or the repo's own checks after the round.
- Type, Deck, FX and Morfx still ask for a wider window on mobile, on purpose.

## Next Steps
1. Wait for his look. Nothing under "His look" in the document is built until he says go.
2. Parked: an interface board in Labs, P50 in the document. Its source is `~/dev/projects/kol-lofi-ani`, `src/synth`.
