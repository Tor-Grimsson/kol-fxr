# KOL parts swapped in for fxr's own UI

**Date:** 2026-12-31
**By:** the kol-ds-ui session, on the owner's word

KOL audited every piece of UI that fxr draws itself: 294 pieces in 113 files. KOL already had the part for 110 of them. This session put 74 of those in and left 36.

Read from code only. The app was not run and nothing was looked at in a browser. KOL packages stayed at the installed versions.

- The audit, by screen: `kol-ds-ui/docs/operations/10-figma/17-fxr-audit.md`, pictures `kol-ds-ui/_local/screenshots/1160` to `1184`.
- Not touched, for plan 121: `labs/Parts.jsx`, `labs/Params.jsx`, `labs/Generative.jsx`, `properties/Sections.jsx`, `properties/PaintStack.jsx`, `ui/paintHost.jsx`, `ui/PopoverPaint.jsx`, the gradient files in `compose/`, and `src/loops/`.
- The other 184 pieces have no KOL part yet. The owner goes through them next; none has moved.

| Folders | Swapped | Left |
|---|---|---|
| `src/editor/` shell, compose, ui, play, tabs, files | 16 | 13 |
| The rest of `src/editor/` | 15 | 15 |
| `src/typelab/`, `src/tune/` | 17 | 6 |
| FX, Morfx, Decks, the dev pages | 26 | 2 |

## Editor: shell, compose, ui, play, tabs, files

29 rows: 16 swapped, 13 not swapped. Nothing was run or looked at in a browser.

### Swapped

| File | Piece | Swapped to |
|---|---|---|
| `src/editor/files/PatchHost.jsx` | Small window with its own dark layer, centering and Escape | ModalDialog. On open the focus is on the window, before it was on its first button |
| `src/editor/shell/export/renderQueue.jsx` | "Rendering" pill | Toast, in a wrapper that keeps the place and `data-rendering` |
| `src/editor/ui/RailInserts.jsx` | Inserts rows with height and weight overridden | TreeRow at its own size, overrides gone |
| `src/editor/ui/KeepStrip.jsx` | Small kept picture | MediaTile, pick look, 48 by 32. Hover is now the KOL fill, before it was an outline |
| `src/editor/shell/Properties.jsx` | Hint line when nothing is selected | RailHint docked, `data-rail-hint` kept on a wrapper |
| `src/editor/shell/Properties.jsx` | "Click + to replace mixed content" | RailHint docked, `data-mixed-content` kept on a wrapper |
| `src/editor/shell/Properties.jsx` | Fill row for a picture or gradient | RailPaintField, through the PaintField the stroke row uses. PaintRowFrame (press and drag) is unchanged. `aria-pressed` is gone, `aria-expanded` stays and draws the same line |
| `src/editor/shell/properties/Pattern.jsx` | Small label over a field (Cell), 7 places | LabeledControl |
| `src/editor/shell/properties/Pattern.jsx` | Help line under the expression field | RailHint |
| `src/editor/shell/properties/Parameters.jsx` | Morph hint line | RailHint docked |
| `src/editor/shell/properties/Styles.jsx` | Color square of a saved style | Swatch, 16, framed; the opacity is in its color |
| `src/editor/shell/properties/Shape.jsx` | Three arc fields | InputGroup, joined |
| `src/editor/shell/properties/Typography.jsx` | Size field with a list arrow | InputGroup with the field and a Button; the Menu is unchanged |
| `src/editor/shell/properties/Canvas.jsx` | "Clip content" box with a label typed beside it | Checkbox with its label, `data-clip-content` kept |
| `src/editor/shell/properties/Canvas.jsx` | Effect rows of a frame | RailEffectRow. `aria-expanded` is gone, `aria-pressed` stays |
| `src/editor/shell/lineSwell/LineSwellPicture.jsx` | Rounded box round the preset picture | MediaTile already holds it in both places, so its own rounding is gone |

### Not swapped

- `src/editor/tabs/TabsDocument.jsx`, search field: Menu's `search` does not take the focus on open, has no Enter that opens the first hit and shows no shortcut in the field. It also adds a "Nothing matches" row.
- `src/editor/play/WindowPreview.jsx`, whole window and its head (2 rows): ModalDialog marks itself as an open overlay even when it does not block, and the editor turns off Escape and other keys while one is open. It also closes on Escape, which this window does not.
- `src/editor/shell/Canvas.jsx`, grid: CanvasStudio is a full canvas with its own pan and zoom, not a grid to put behind CanvasEditor. Missing: the grid as a part of its own.
- `src/editor/compose/CanvasArea.jsx`, box while drawing: SelectionOverlay has no fill, and this box has a 12% accent tint.
- `src/editor/compose/FrameChrome.jsx`, older outline and corners: SelectionOverlay needs a box with a size, and the built-in frame hands none. Its corners must also let a press through; SelectionOverlay's catch it.
- `src/editor/shell/Properties.jsx`, head buttons for several layers: RailHeaderActions always draws Edit object, has one fixed boolean icon and label (this one shows the last operation used), and has no place for More.
- `src/editor/shell/properties/Styles.jsx`, paint row with a style name: RailPaintField has no muted state for a hidden paint and fixes its label to "Edit ...". The row is already FieldPair with RailFieldButton.
- `src/editor/shell/properties/Typography.jsx`, text style chip: RailFieldButton has no place at the right for the size, and it is a button while the chip is not pressable.
- `src/editor/shell/properties/parts.jsx`, number field (Field): already KOL's Input with drag, tight fit and letter. What is left only turns text into a number.
- `src/editor/shell/properties/parts.jsx`, field joined to a sizing menu (ModeField): already InputGroup, Input, Button and Menu. Its one use is the auto layout Gap; RailSizeRow draws only Width and Height.
- `src/editor/shell/properties/parts.jsx`, three column grid (Row3): nothing uses it.
- `src/editor/shell/properties/parts.jsx`, narrow icon button (Narrow): its one use was the size arrow, now a Button in the InputGroup.

### Left unused

- `src/editor/shell/properties/parts.jsx`: `Row3`, `Narrow` and `Cell` have no user now. The file itself is in use.
- No whole file is left unused.

## Editor: Labs, Randomiser, Library, pages, app

30 audit rows in these folders. 15 swapped, 15 not swapped. Nothing was run: no checks, no browser.

### Swapped

| File | Piece | Swapped to |
|---|---|---|
| `src/editor/EditorErrorBoundary.jsx` | Crash screen: title, error text, two buttons | `EmptyState`; the full height ground stays round it |
| `src/editor/app/GateNarrow.jsx` | Dim layer behind the card | `FullscreenOverlay` with `scrim`, no close button. `data-gate-narrow` moved to the box inside it |
| `src/editor/modes/pattern/RuleRow.jsx` | On and off chip | `Toggle` (primary), same names and tips |
| `src/editor/library/FilesDialog.jsx` | File thumbnail | `Image` |
| `src/editor/library/FilesDialog.jsx` | "Cloud sync is not configured" line | `RailHint` |
| `src/editor/library/LibraryFile.jsx` | Picture of the file | `Image` |
| `src/editor/pages/Labs.jsx` | Row of glyph buttons | `ButtonGroup` with `wrap`, the 4 px gap kept |
| `src/editor/labs/Stage.jsx` | Frames a second chip | `FpsChip`. The hook is now `data-fps-chip` (was `data-fps`; nothing in the repo reads it) |
| `src/editor/labs/Variations.jsx` | Tile button | `MediaTile` pick, in the canvas ratio |
| `src/editor/labs/LineSwellLabs.jsx` | Box round the live preset picture | `MediaTile`'s picture slot sets the ratio and corners; only the grey ground is left on the canvas |
| `src/editor/labs/FromPicture.jsx` | Box round the live tool picture | The same |
| `src/editor/app/LabsStartPicker.jsx` | Dim layer, centering and Escape handling | `PopoverLayer` (center, modal), the layer `ModalDialog` is built on |
| `src/editor/pages/Morph.jsx` | Three help lines | `RailHint` docked, `text-help` kept so the phone size still applies |
| `src/editor/randomiser/WorkRandomiser.jsx` | Two column grid of roll buttons | `ButtonGroup` with `columns={2}` |
| `src/editor/randomiser/WorkRandomiser.jsx` | Effect rows with remove and roll buttons | `ButtonGroup` with `columns={2}`, the same edit |

What a person can see:

- Variations: the piece in the middle is marked by KOL's tint in a 4 px edge, not an accent ring.
- Frames chip: 16 px from the corner (was 12), has a line round it, and can be dragged.
- Narrow window gate and Labs start picker: KOL's dim. The gate now sits above the page at KOL's modal level and holds Tab inside it.
- Crash screen: KOL's type. Cloud sync line: 10 px (was 12).
- Pattern rule chips: grey fill when off, not an outline. `RuleRow` is not drawn anywhere today.

Decided for review:

- `LabsStartPicker`: the audit named `ModalDialog`, which always draws a close button when it can be closed. This window has none on purpose, so it uses the layer under it.
- `WorkRandomiser`: the audit named `RailRandomiser`, which cannot stand inside `MobileWork`. `ButtonGroup` draws the same grid.

### Not swapped

| File | Piece | Reason |
|---|---|---|
| `src/editor/app/CardGate.jsx` | Too narrow card | `PhoneDeskOnly` has no file name line, no button icons, no second line, and is a full phone page, not a card |
| `src/editor/modes/pattern/RuleRow.jsx` | Number field | Already KOL's `Stepper`; nothing hand made is left to swap |
| `src/editor/library/FilesDialog.jsx` | Name field with Save current | `WindowSaveAs` opens a second window with folder and keep choices and needs a save engine; this saves by name in place |
| `src/editor/pages/Labs.jsx` | Effect picker | `MenuDropdown` has no submenus, and cannot show the category's name while an effect is the value |
| `src/editor/app/LabsStartPicker.jsx` | Icon rows, second page and Back | `StepPicker` has a fixed "Add step" title, a search field, its own "All categories" back row and one icon a row |
| `src/editor/pages/Randomiser.jsx` | Stage with pinch zoom | `CanvasStudio` does not play and pause on a mouse press, and adds scroll, zoom and letter keys the stage does not have |
| `src/editor/mobile/MobileCanvasContent.jsx` | Pan and pinch box | `CanvasStudio` does not pan on a plain mouse drag, cannot fit the frames under the top bar (its reset goes elsewhere), and adds keys |
| `src/editor/randomiser/WorkRandomiser.jsx` | Loop length row | Private inside `RailRandomiser`, where it also has Play and Pause. Its field and buttons are already KOL's |
| `src/editor/randomiser/WorkRandomiser.jsx` | "Show controls" press area | Private inside `RailRandomiser`. Already KOL's `ButtonBase` |
| `src/editor/randomiser/WorkRandomiser.jsx` | Anchor point for the menu | `MobileTools` anchors only the menus of its own buttons; this menu opens from a row in More |
| `src/editor/labs/Generative.jsx` | Camera keys hint | Off limits: another plan rewrites the file |
| `src/editor/labs/Params.jsx` | Two fields side by side | Off limits, the same |
| `src/editor/labs/Params.jsx` | Shape picture | Off limits, the same |
| `src/editor/labs/Params.jsx` | Hint line | Off limits, the same |
| `src/editor/labs/Params.jsx` | Response curve box | Off limits, the same |

### Left unused

No file was left unused by these swaps.

## Type lab and Tune

23 rows had the verdict "use the KOL part". 17 swapped, 6 not. Read from code only: nothing was run or opened in a browser.

| File | Piece | Swapped to |
|---|---|---|
| `src/typelab/views/Editor.jsx` | Box round the picked points | `SelectionOverlay`, drawing only: the canvas still finds the handles itself, so its presses and cursors are the same |
| `src/typelab/RailSections.jsx` | Ends picker | `ToggleGroup` options with `icon` and `ariaLabel` |
| `src/typelab/RailSections.jsx` | Holder that pushes a switch right (Nib, Loop) | `LabeledControl` `align="end"`, label column width kept |
| `src/typelab/InkPopover.jsx` | Stack of three buttons | `ButtonGroup` `columns={1}` |
| `src/typelab/GenerateLetter.jsx` | Help and nothing-here lines (3) | `RailHint` `docked` |
| `src/typelab/GenerateLetter.jsx` | Saved sketch | `MediaTile` `variant="pick"` `aspect="16/9"` |
| `src/tune/TuneMode.jsx` | Readout lines | `RailHint` `docked` |
| `src/tune/TuneMode.jsx` | Source rows and their holders | `NavRow` straight in the section |
| `src/tune/TunePanel.jsx` | Note that H hides the marks | `RailHint` `docked` |
| `src/tune/TunePanel.jsx` | Advanced row | `LabeledControl` `align="end"`, label column width kept |
| `src/tune/Rules.jsx` | Circle, Rectangle and Line buttons | `ToggleGroup` `size="sm"`; a press on the lit one still puts the tool down |
| `src/tune/Rules.jsx` | Lock and Locks buttons | `ButtonGroup` `wrap` |
| `src/tune/Rules.jsx` | Help and count lines | `RailHint` `docked` |
| `src/tune/Rules.jsx` | Yours list | `NavRow` at the section's own inset; a plain column stays so the rows still touch |
| `src/tune/Rules.jsx` | Line while Yours is empty | `RailHint` `docked` |
| `src/tune/Rules.jsx` | No form | `MediaTile` `variant="pick"` `disabled` |
| `src/tune/LibraryPicker.jsx` | Loading and could-not-be-read lines | `RailHint` `docked` |

Small visible changes that come with the KOL parts: the lit rule tool takes the toggle's fill in place of the accent button, Lock and Locks stand 8 apart in place of 4, a saved sketch has the pick tile's 4 inset and hover fill, No form is dimmed as a disabled tile, and the Ends icons show their name as a tooltip.

Hooks dropped, because `RailHint` and `ToggleGroup` options take no `data-*`: `data-peek-hint`, `data-readout-row`, `data-rule-count`, `data-rule-tool`, `data-modulation-empty`, and `data-sketches` on the empty line only. `data-box-handle` is now the overlay's `data-handle`. A search of `src/`, `scripts/` and `docs/` found nothing that reads them.

### Not swapped

| File | Piece | KOL part | Reason |
|---|---|---|---|
| `src/typelab/LayersPanel.jsx` | Layer row | `LayerRow` | Its eye is at the right and shows only on hover while the layer is shown; fxr's is always there, before the name. Its eye says Hide or Show without the layer's name, and it dims a hidden row. |
| `src/typelab/RailSections.jsx` | Read-only value beside a label | `LabeledControl` `text` | `text` lines its row up on the text baseline, for a value alone. This row also holds a bin and a keyframe button. Missing: a text value with buttons after it. |
| `src/typelab/RailSections.jsx` | Clip section | `RailTweaks` | Its number field rounds to whole seconds, pulls a value back into range where fxr ignores it, and has no drag to change. |
| `src/tune/Rules.jsx` | Part row | `StepList` | It always writes a number before the name. Its remove is an x named "Remove step 1", not a minus named "Remove Circle 1". The `rail` variant takes no control. |
| `src/tune/MoveStage.jsx` | Placing of the transport | `EditorShell` `toolbar` | The shell is mounted outside these folders, in `src/editor/`. |
| `src/tune/WindowExportFrame.jsx` | Two buttons side by side | `ButtonGroup` | The file is unused, so it was left as it is. |

### Left unused

Nothing the app runs imports these; none was edited or removed.

- `src/typelab/views/Frame.jsx`: no importer.
- `src/typelab/canvas/Canvas.jsx`: imported only by `Frame.jsx`.
- `src/typelab/Specimen.jsx`: imported only by `Frame.jsx`.
- `src/tune/WindowExportFrame.jsx`: no importer (`src/lyr/LyrExport.jsx` uses KOL's own).

The swaps left no other file unused.

## FX, Morfx, Decks, dev pages

26 swapped, 2 not swapped. Read from the code only: nothing was run or looked at in a browser.

### Swapped

| File | Piece | Swapped to |
|---|---|---|
| `src/fx/FxScreen.jsx` | Full-height box round the editor frame | Gone: `EditorShell docked` fills and clips itself (`ChassisEditor` is not in the installed packages) |
| `src/fx/FxScreen.jsx` | Floating bar: Record, Capture, Copy link, Settings | `ToolRail variant="labels"`, `ToolSplit` for the icons, `ButtonSplit` kept for Record |
| `src/fx/FxScreen.jsx` | Recording mark | `Badge variant="secondary"` with `icon` |
| `src/fx/Stage.jsx` | Floating bar: Frame the model, Reset the view | `ToolRail variant="labels"` with `ToolSplit` |
| `src/fx/SourceRail.jsx` | Column of sections | Gone: `Rail` stacks them |
| `src/fx/SourceRail.jsx` | Upload and Library | `ButtonGroup columns={2}` |
| `src/fx/SourceRail.jsx` | Quiet line about dropping files | `RailHint docked` |
| `src/fx/SourceRail.jsx` | List of 3D shapes | `NavRow` in the section, hand-made outward step gone |
| `src/fx/SourceRail.jsx` | List of your files | The same |
| `src/fx/EffectsRail.jsx` | Column of sections | Gone: `Rail` stacks them |
| `src/fx/EffectsRail.jsx` | Add an effect | `Menu` with its own `trigger` |
| `src/fx/EffectsRail.jsx` | Preset picker | `InputGroup` of Button, `MenuDropdown`, Button |
| `src/fx/EffectsRail.jsx` | Randomise and Reset | `ButtonGroup columns={2}` |
| `src/fx/EffectsRail.jsx` | Palette picker | `InputGroup` of Button, `MenuDropdown`, Button |
| `src/fx/EffectsRail.jsx` | Palette colour with remove | `FieldPair span` with `ColorInputRow` and `RailAct` |
| `src/fx/EffectsRail.jsx` | Effect stack | `StepList variant="labs"` |
| `src/fx/EffectsRail.jsx` | Quiet line under an empty stack | `RailHint docked` |
| `src/fx/Rows.jsx` | Switch at the row's right end | `LabeledControl align="end"` |
| `src/morfx/MorfxScreen.jsx` | Full-height box round the editor frame | Gone: `EditorShell docked` fills and clips itself |
| `src/morfx/MorfxScreen.jsx` | Quiet line with the font's axes | `RailHint docked` |
| `src/morfx/MorfxScreen.jsx` | Fixed 160 high box round the curve | `Bezier aspect={2}` |
| `src/morfx/MorfxScreen.jsx` | Floating bar: Play, Show the field, Capture, Record loop | `ToolRail variant="labels"`, `ToolSplit` for the icons, `Button` kept for Record loop |
| `src/pages/DevConstruction.jsx` | 50, 100 and 200 percent buttons | `ToggleGroup` |
| `src/pages/DevNew.jsx` | List's column | `Rail` with `LabeledControlSection variant="rail"` |
| `src/pages/DevNew.jsx` | Count line | `RailHeader docked` with `subtitle` |
| `src/pages/DevNew.jsx` | Group's head and count | `LabeledControlSection` with `label` and `end` |

### What changed with the parts

- Effect stack: rows now have a grip and a number. Dragging is new; the old stack only had the up and down buttons, which stay. The first effect has a grip too, but it cannot be moved and nothing can go above it: `StepList` cannot lock one row.
- Effect stack: a `labs` row is not focusable by keyboard, so the name is a `ButtonBase` inside the row. Selection stays on the row's place, not the effect, when the order changes, as before.
- Preset and palette pickers: previous now stands left of the menu and next right of it. Both used to stand after it.
- Palette with two colours: the space for the remove button stays empty at the right.
- Falloff curve: its height follows the rail's width (about 160 at 288 wide).
- DevNew: the count stays at the top while the list scrolls. DevConstruction: the group has the accessible name "Zoom", which is new.
- Hooks gone, no test in the repo reads them: `data-fx-screen`, `data-fx-source`, `data-fx-effects`, `data-fx-eye`, `data-morfx-screen`, `data-morfx-curve`. `data-fx-stack-row` is now on the effect's name. Old recordings in `scripts/figma/data/bill-fx.json` still contain `data-fx-eye`.

### Not swapped

- `src/deck/DeckScreen.jsx`, hidden file field for a picture: `pickImage` gives only the picture's address. The deck needs its width and height to place it. It also limits the longer side, where the deck limits the width, and saves at quality 0.82 by default, not 0.85.
- `src/pages/DevConstruction.jsx`, the page: `PageDocked` always draws an h1 and this page has no title, so it would need new copy. Its controls also scroll away with the page, where these stay at the top.

### Left unused

None. No file or helper lost its last user.

