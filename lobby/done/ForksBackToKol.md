# ForksBackToKol — the parts fxr copied from KOL go back to KOL's

**From:** kol-ds-ui, 2026-12-09 (plan-2026-12-08-ds-owns-the-ui 1.4)
**Law:** the DS owns the UI, fxr owns its engines (KOL ARCHITECTURE §10; ticket DsOwnsTheUi).

fxr's plan 64 (2026-11-28) copied these KOL parts into `src/editor/nav`, `ui`, `shell`, `compose` and `layout` and rewrote
them; their headers say "Copied from KOL's X". KOL ships every one. Each file goes back to importing KOL's part; what the
copy does that KOL's does not becomes a ticket to kol-ds-ui, not a local change. "Should be" names are matched by name and
export, not prop by prop: check each.

## The copies
- src/editor/nav/Rail.jsx — edge rail shell — Rail
- src/editor/nav/RailHeader.jsx — rail title row — RailHeader
- src/editor/nav/LabeledControlSection.jsx — collapsible rail section — LabeledControlSection
- src/editor/nav/RailSwitcher.jsx — space switcher strip — RailSwitcher
- src/editor/nav/MenuBar.jsx — Write's menu bar — MenuBar
- src/editor/nav/Transport.jsx — floating transport — AppFloatNav
- src/editor/ui/NavRow.jsx — navigation row — NavRow
- src/editor/ui/HomeRail.jsx — Home's rail — HomeRail
- src/editor/shell/frame/EditorShell.jsx — editor frame — EditorShell
- src/editor/shell/frame/TimelineDock.jsx — timeline dock — TimelineDock
- src/editor/shell/frame/ToolRail.jsx — tool dock — ToolRail
- src/editor/shell/CanvasView.jsx — canvas, rulers, guides — CanvasEditor
- src/editor/compose/SelectionOverlay.jsx — selection chrome — SelectionOverlay
- src/editor/compose/CropOverlay.jsx — crop chrome — CropOverlay
- src/editor/compose/vector/PathNodeOverlay.jsx — path handles — PathNodeOverlay
- src/deck/DeckStage.jsx — slide selection chrome — SelectionOverlay
- src/editor/compose/inspectors/BezierPathEditor.jsx — bezier field — BezierPathEditor
- src/editor/shell/properties/AlignmentGrid.jsx — align row — AlignmentGrid
- src/editor/layout/CatalogPage.jsx — Home/Library frame — CatalogPage
- src/editor/layout/CatalogGrid.jsx — card grid — CatalogGrid
- src/editor/layout/SectionText.jsx — title row — SectionText
- src/editor/ui/FileCard.jsx — file card — ContentCard
- src/editor/generate/settingsParts.jsx — generator setting controls — SettingsPanel parts

## Done when
None of the files above defines a part KOL exports; each imports it from `@kolkrabbi/kol-component` or `kol-shell`, or is
retired. Anything KOL's part lacks is filed back to kol-ds-ui.

The 48 parts KOL does not have yet come over separately, one area at a time (windows, then rails, then the phone kit).

## State, 2026-12-09 (kol-fxr)
In from KOL (fxr's copies in `_local/retired/099-fxr-forks-of-kol/`): Rail (`mode="docked"`), RailHeader (`docked`), NavRow (every size; his ruling, selected is one look), CatalogPage (`browser`), AlignmentGrid (`layout="strips"`), MenuBar (`variant="rail"`), SelectionOverlay (`corners`, DeckStage too), CropOverlay, BezierPathEditor, settingsParts (KOL's Settings* and `MEDIA_SETTINGS_BASE`), and fxr's CanvasZoomContext (every reader takes KOL's). Screens 0 px against their baselines, the animated canvases aside.
Open, filed to kol-ds-ui's lobby 2026-12-09, one ticket each: EditorShellDockedPhone, ToolRailDockPhoneWrap, AppFloatNavRewindLabel, CatalogGridBrowserTracks, SectionTextPageHeaderGlyph, LabeledControlSectionCollapsible, RailSwitcherSlotsAndLit, TimelineDockLayersControls, ContentCardRecordCover, PathNodeOverlayVectorTool, CanvasEditorFxrViewport. This ticket closes when all eleven have returned and fxr imports each part.

Update, 2026-12-09, later: nine of the eleven have returned and are swapped and measured (kol-component 0.420.0, kol-shell 0.145.0, kol-theme 0.267.0), with fxr's copies in `_local/retired/099-fxr-forks-of-kol/`. Open on two forks, both his call: CatalogGridBrowserTracks (`layout/CatalogGrid.jsx`) and TimelineDockLayersControls (`shell/frame/TimelineDock.jsx`).

## 🟢 Closed — 2026-12-09, kol-fxr

All 23 parts fxr copied from KOL on 2026-11-28 import KOL's again (kol-component 0.421.0, kol-shell 0.146.0, kol-theme 0.268.0); none of the 22 files the ticket names, nor `shell/frame/CanvasZoomContext.js`, is left in `src/` (checked by path). Every copy is in `_local/retired/099-fxr-forks-of-kol/` (INDEX row 099). What KOL lacked went to kol-ds-ui as eleven tickets, all closed there on fxr's measurements: EditorShellDockedPhone, ToolRailDockPhoneWrap, AppFloatNavRewindLabel, CatalogGridBrowserTracks, SectionTextPageHeaderGlyph, LabeledControlSectionCollapsible, RailSwitcherSlotsAndLit, TimelineDockLayersControls, ContentCardRecordCover, PathNodeOverlayVectorTool, CanvasEditorFxrViewport. Not measured, noted on the canvas ticket: Safari pinch, and a frame moved by `offset` alone.
