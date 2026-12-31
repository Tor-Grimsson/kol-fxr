# Session: fxr's own UI to KOL (plans 122 and 123)

**Date:** 2026-12-31
**Agent:** Grim (Claude Fable 5.2, with Opus and Sonnet agents), kol-fxr session, MBP
**Summary:** The inbox ticket `OwnUiStillInFxr` was worked: fxr's own style names are gone, the hand-drawn parts were counted and judged, and three real asks are with KOL.

## Changes Made

### Plan 122, built
- `src/kolbox.lib.css` is the one sheet; `src/editor/kolbox.css` went from 451 lines to 198; `src/index.lib.css` is retired. fxr's own size, corner, shadow and text names are KOL's (`kol-ui-*`, `--kol-kolbox-ctl`, `--kol-radius-4`).
- The main screens measure the same before and after. Media's foot text is 1 to 2 px larger; the styles popover is 240 wide.

### Plan 123, built
- A scan by six Sonnet readers gave 84 hand-drawn parts: `docs/documentation/00-overview/03-ui-fxr-still-draws.md`. Its section "After the read" holds the verdicts and wins over the rows.
- Swapped to KOL's parts with no visible change: nib dots, turn cursor, alignment box, Line Swell tiles, file name button, keyframe diamond, two hint lines, the pen path, the glyph count, the font size arrow (8).
- `FrameChrome.jsx` draws KOL's corners round the page of a file with one canvas. Built, not seen: no such file to open.
- A pasted picture or video lands at the canvas centre (`CanvasArea.jsx`, `state.jsx`).
- Nine unused parts retired to `_local/retired/209-plan-123-unused-ui/`.
- `src/pages/DevSwaps.jsx` at `#/dev/swaps` draws eleven parts twice, fxr's beside KOL's.

### Lobby
- Filed to kol-ds-ui: `PhoneSizesFxrStillSets`, `FolioReaderClassesTwice`, `DashedLineAndBoxWhileDrawing`, `FivePropsFxrSetsByHand`, `PreviewWindowFromOutput`.
- Fourteen tickets filed without his approval were pulled back the same hour. Drafts: `_local/tmp/212-plan-123-tickets/pulled/`, wrong as written.

### Disk
- `src-tauri/target` and six old `_local/tmp` folders deleted on his word. The repo went from 6.5 GB to 1.5 GB.

## Current State

### Working
- `pnpm docs:check` passes, 180 docs. One browser look at the changed places, dark.

### Known Issues
- The scan read code, not the running app. Several of its "parts" were things nobody sees, or fxr filling a slot KOL gives. Do not act on the count doc's rows without the "After the read" table.
- `LabsStartPicker` never showed on a desktop or a phone. It may be dead code.
- An old file with one canvas and no frames reads no paste.
- Parked in plan 123: folder star, phone Media ground, About card, folder link, values read off the font, relation row, reference row, the picked row, the picked picture, the clip export error, the glyph buttons' gap.

## Next Steps
1. When KOL answers a ticket: bump, and take the override out (each receipt in `lobby/outbox/` names it).
2. `lobby/inbox/OwnUiStillInFxr.md` is his to close.
3. No ticket goes to KOL from this work until he has seen the thing and said yes.
