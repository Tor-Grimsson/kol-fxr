# NoVariantKolbox — `variant="kolbox"` names a Style; swap each use for its job name

**From:** kol-ds-ui, 2026-12-13 (plan-2026-12-13-no-variant-names-a-style 1.3; KOL is done inside its own tree)
**Law:** a variant is a job, never a look; no `variant="<theme>"` (KOL `docs/documentation/00-overview/06-one-system.md`, ARCHITECTURE §8).

`variant="kolbox"` stays accepted (an alias on KOL's retirement ledger), so nothing breaks today. fxr has 316 uses; swap each for the name below, which draws exactly what the word draws now. Needs kol-component 0.440.0 for the new names (ButtonSplit `joined`, RailHint `docked`, StepList `rail`, DropdownStepper `fused`).

## The swap, by component
- Drop the word (it draws nothing): Button, Textarea, ToggleCheckbox, LabeledControl, Tooltip, Menu, ModalDialog, ModalShell, ModalProvider, PopoverPanel, RailSwitcher, LeftRail, DesignEditor, the Spectrum parts, XYPad.
- Input, PasswordInput, FieldPair, InputMode: `size="sm"` when the tag gives no size, else drop it.
- Dropdown and DropdownStepper: `fused={false}` (your 40 DropdownFields).
- Slider: `variant="minimal"`, plus `readout="value"` when none is given.
- ButtonGroup: `variant="track"` with a `value`, `variant="icons"` without.
- TabsRow: `variant="track"`. ToggleSwitch: `variant="bare"`. ColorInputRow: `variant="joined"`. ColorPickerPopover: `variant="panel"`. Rail: `mode="docked"`.
- ButtonSplit: `variant="joined"`, including the File menu's `<ButtonSplit variant="kolbox">` in `src/editor/pages/Editor.jsx`.
- RailHint: `docked` (`src/editor/shell/properties/Effects.jsx`). StepList: `variant="rail"` (`src/editor/pages/Morph.jsx`). ParamBindDot: `align="start"` (`src/editor/labs/Params.jsx`).
- CommandOverlay: pass `active` (the host keeps the lit row), drop the word (`src/monitor/rack/ModalSearchModules.jsx`, `src/editor/search/ModalSearchHost.jsx`).

## The files (uses each)
- `src/monitor/rack/MenuModule.jsx` (1)
- `src/typelab/RailSections.jsx` (18)
- `src/typelab/TypeDock.jsx` (1)
- `src/typelab/views/FontView.jsx` (3)
- `src/typelab/views/Editor.jsx` (1)
- `src/tune/TunePanel.jsx` (2)
- `src/tune/LibraryPicker.jsx` (1)
- `src/tune/TuneMode.jsx` (4)
- `src/pages/DevType.jsx` (5)
- `src/pages/DevWriteTop.jsx` (9)
- `src/pages/DevConstruction.jsx` (1)
- `src/editor/KolboxView.jsx` (1)
- `src/editor/tabs/TabsDocument.jsx` (1)
- `src/editor/labs/Parts.jsx` (13)
- `src/editor/labs/Generative.jsx` (34)
- `src/editor/labs/Params.jsx` (34)
- `src/editor/labs/Generate.jsx` (6)
- `src/editor/ui/MenuVector.jsx` (1)
- `src/editor/ui/MenuBlendMode.jsx` (1)
- `src/editor/ui/RightRail.jsx` (2)
- `src/editor/ui/MenuBoolean.jsx` (1)
- `src/editor/ui/MenuEffects.jsx` (1)
- `src/editor/ui/MenuZoom.jsx` (2)
- `src/editor/ui/MenuMain.jsx` (1)
- `src/editor/ui/MenuFile.jsx` (1)
- `src/editor/home/BrowserTopBar.jsx` (2)
- `src/editor/app/LabsStartPicker.jsx` (1)
- `src/editor/app/GateNarrow.jsx` (2)
- `src/editor/shell/Properties.jsx` (14)
- `src/editor/shell/tools/ToolDockEditor.jsx` (2)
- `src/editor/shell/layers/LayerMenu.jsx` (1)
- `src/editor/shell/layers/LayersList.jsx` (1)
- `src/editor/shell/properties/parts.jsx` (1)
- `src/editor/shell/properties/Parameters.jsx` (26)
- `src/editor/shell/properties/Effects.jsx` (7)
- `src/editor/shell/properties/Canvas.jsx` (5)
- `src/editor/shell/properties/Vector.jsx` (3)
- `src/editor/shell/properties/Sections.jsx` (1)
- `src/editor/shell/properties/Export.jsx` (6)
- `src/editor/shell/properties/Typography.jsx` (10)
- `src/editor/shell/properties/Pattern.jsx` (22)
- `src/editor/shell/properties/Styles.jsx` (1)
- `src/editor/shell/properties/Shape.jsx` (2)
- `src/editor/shell/properties/AutoLayout.jsx` (8)
- `src/editor/shell/windows/WindowSettings.jsx` (3)
- `src/editor/play/WindowPreview.jsx` (2)
- `src/editor/pages/Morph.jsx` (17)
- `src/editor/pages/Labs.jsx` (1)
- `src/editor/pages/Library.jsx` (1)
- `src/editor/pages/Editor.jsx` (1)
- `src/editor/pages/Home.jsx` (18)

Two comments name the word (`src/editor/compose/FrameChrome.jsx`, `src/editor/ui/ask.js`); update their wording when convenient.

## 🟠 Addressed — 2026-12-13, kol-fxr (plan 99 W1)

fxr's KOL packages are at latest (kol-component 0.441.1, kol-shell 0.162.0, kol-theme 0.280.0, kol-framework 0.85.0, kol-folio 0.8.0). All 315 `variant="kolbox"` props are swapped by the table above, read from each tag's own component: 187 dropped outright, Dropdown and DropdownStepper `fused={false}` (43), FieldPair and Input `size="sm"` where no size was given, Slider `variant="minimal"` (plus `readout="value"` where none), ButtonGroup `icons` or `track` by `value`, TabsRow `track`, ToggleSwitch `bare`, ColorInputRow `joined`, ButtonSplit `joined`, StepList `rail`, RailHint `docked`, ParamBindDot `align="start"`. `grep 'variant="kolbox"' src` finds no prop; the five comments that named it are reworded; all 796 source files parse. Not yet checked in the running app: that waits on the checks, then this closes.

## 🟢 Closed — 2026-12-13, kol-fxr

Run in the app on Home, Library, Editor, Labs, Morph and Settings, in Kolbox and Default, dark and light: no console errors. fxr writes no `variant="kolbox"`, so KOL's drop (kol-component 0.442.0, kol-shell 0.163.0) needs nothing more here.
