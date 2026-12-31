# Session: paint opacity, the lobby, and the second scan

**Date:** 2026-12-31
**Agent:** Claude (Grim), working from a kol-ds-ui session
**Summary:** Plan 126 built: a paint that is not solid has its own opacity; the lobby is empty; a second scan counted what fxr still draws by hand, and the rows KOL covers were swapped.

## Changes Made

- fxr is on kol-component 0.492.0, kol-shell 0.198.0, kol-theme 0.323.0. The answered tickets' swaps are in: `OptionRow`, `PointReadout`, `OverlayName`, `OverlayMark label`, `Tooltip asChild`, `RailTweaks line`, `ConstructionFrameLine label` and `anchor`. The body's `antialiased` class is out and the TG Rot Mono files are the new drawing.
- Paint opacity (plan 126 W1): a gradient, pattern or picture keeps `opacity` on the paint itself, never `fillOpacity`. The Fill, Stroke and Page rows show the cell. The page paint draws in a box under everything (`data-page-paint`, `-z-10`). Seen in the editor; the export was read, not opened.
- Lobby: `OwnUiStillInFxr` and `AccountServerIsShared` closed, 60 stale rows under Filed elsewhere marked closed. `docs/operations/01-services/INDEX.md` and `03-accounts-rollout/INDEX.md` say the account server is shared.
- Second scan: the table at the top of `docs/documentation/00-overview/03-ui-fxr-still-draws.md` (28 KOL has, 29 KOL lacks, 4 unused, 8 engine).
- Swapped to KOL's parts from that table: paint rows to `RowPickGroup`, Styles headings to `DividerLabel`, "Children" to `LabeledControl readout`, Line Swell cards to `footBleed`, the folder star to `Toggle boxed`, the Labs effect picker to `MenuDropdown`, the shape picker to `AssetGrid`, Wild into `RollScopes`, the Inter face and page ground out of `kolbox.css`, `phone.css` retired; in Type: Generate's headings, lines and empty boxes, the Tracks rows, the measure handle's name, the Record button. Before copies: `_local/retired/218-plan-126-scan-swaps/` and `219-plan-126-scan-swaps-type/`.

## Current State

### Working
- The paint opacity cells, on screen. `paintOrder.check.mjs`, `layerModel.check.mjs`, `gradient.check.mjs` pass.

### Known Issues
- None of the scan's swaps has been seen in a browser.
- Not swapped, because KOL's part differs: the "Sample library" line (11 against 13 on a phone), the Animation tab's sweeps, the modulated setting's head, the Morfx field lines (kept for speed), `LayersPanel` to `LayerRow`, `fx/Stage.jsx` to `DropZone`, the phone 104.
- The four unused parts in the table are still in the tree.

## Next Steps
1. One browser look at the swaps, dark, Kolbox.
2. The 29 rows KOL lacks: fxr takes KOL's close part as shipped for most; the list with each loss is in kol-ds-ui `.kol/llm-context/plan-2026-12-31-what-fxr-draws-that-kol-lacks.md`. KOL built only `pickImage({ file: true })`, `OverlayRegions`, `OverlayCaret`, the source card rule and kol-folio's own Tailwind source, all unpublished.
