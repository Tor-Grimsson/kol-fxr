# OwnUiStillInFxr: find every piece of UI fxr still writes itself, and move it to KOL

**staged:** 2026-12-31, from a kol-ds-ui session, on his word
**Law it serves:** fxr's ARCHITECTURE §2: every part fxr draws is KOL's, fxr owns the editor's engines ([DsOwnsTheUi](../done/DsOwnsTheUi.md))
**Change:** none yet. This is a count first, then the moves.

## Why

On 2026-12-31 the Editor's Position, Layout and Appearance rows and the type lab's Position row moved to KOL's `RailPosition`, `RailLayout` and `RailAppearance` (kol-component 0.484.0). Asked whether that leaves fxr with no UI of its own, the answer was no, and nobody has counted what is left.

## What was seen, not a full count

| What | Where | Size |
|---|---|---|
| fxr's own style rules | `src/editor/kolbox.css` | 451 lines |
| more style files | `src/editor/styles/kol-editor.css`, `src/editor/phone/phone.css`, `src/index.lib.css`, `src/kolbox.lib.css` | 158 lines |
| fxr's own UI parts | `src/editor/ui/` (`PopoverEffect.jsx`, `paintHost.jsx` and the rest) | not counted |
| `.jsx` files that import nothing from `@kolkrabbi/kol-*` | all of `src/` | 40 of 219 |
| class strings that set padding, corners or borders by hand | all of `src/` | 27 lines |

These are greps, not a reading. A file that imports nothing from KOL can be an engine, which is fxr's to keep.

## What to do

1. Count it: every style rule and every part in fxr that draws UI and is not KOL's, by file, each marked engine (stays), KOL has it (swap), or KOL lacks it (file to kol-ds-ui).
2. Swap what KOL already has.
3. File what KOL lacks to kol-ds-ui's lobby, one ticket per part or family.
4. Retire each emptied rule and part to `_local/retired/`.

## Closes when

The count is in fxr's docs, every "KOL has it" row is swapped and seen running, and every "KOL lacks it" row has a ticket in kol-ds-ui.

## ✅ RESOLUTION: 2026-12-31

Closed (plan 126 2.1). The count is `docs/documentation/00-overview/03-ui-fxr-still-draws.md`. Every "KOL has it" row is swapped (plans 122 to 125, and the swaps to kol-component 0.492.0, `_local/retired/216-kol-0-492-swaps/`). What KOL lacked was ticketed and came back: `OwnUiLastNine`, `CanvasNameAndChipAtRest`, `PaintRowAsHexRow`, `EditorFileHeadAsFigma`, `FilePlaceChip` and the five of plan 123. A second scan of the code is plan 126 W4.
