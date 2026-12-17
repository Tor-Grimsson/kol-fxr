# OldColourNames-fxr — off the old colour names, on kol-theme 0.295.0 and kol-component 0.455.0

**Staged:** 2026-12-16, from kol-ds-ui (plan-2026-12-16-colour-cut)
**Change:** code and bump

## The problem

kol-theme went from 675 colour names to 399. The old names below stay only because this repo still reads them; they leave when it stops.

## The fix

- Bump kol-theme to 0.295.0 and kol-component to 0.455.0 together (kol-framework 0.89.0 where it is used): either one alone can lose a colour.
- `src/deck/slideDoc.js`, `scripts/figma/data/bill-deck.json`: `--kol-color-absolute-black` is `--kol-color-black`, `--kol-color-absolute-white` is `--kol-color-white`.
- `src/editor/kolbox.css` (3): `--kol-float-well` is `--kol-app-well`.

## Acceptance

A search of the source finds none of the old names above outside what the list says stays, and the screens look as before.

## 🟠 ADDRESSED — 2026-12-16

kol-theme 0.295.0, kol-component 0.455.0, kol-framework 0.89.0 (exact). `--kol-color-absolute-black/white` became `--kol-color-black/white` in `src/deck/slideDoc.js` and `scripts/figma/data/bill-deck.json`; `--kol-float-well` became `--kol-app-well` in `src/editor/kolbox.css` (2). A search finds none of the old names; every `--kol-*` the source reads is defined by the packages; build green. Owed: his look at the screens, then 🟢.

## 🟢 CLOSED — 2026-12-16

Done as the ticket says: the bump and the three renames; a search of the source finds none of the old names.
