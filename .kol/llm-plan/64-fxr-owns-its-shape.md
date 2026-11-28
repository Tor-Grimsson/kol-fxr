# Plan — fxr owns its shape

**Raised:** 2026-11-28, the user. Points verbatim: *"why is recent already highlighted?!?!? THAT. IS. WRONG!!!!!! its a fuckign HOVER STATES"*, *"WHY THE FUCK wouldnt we OWN OUR OWN FUCKIGN NAVIGATION!?!?!?"*, *"what else are you still taking from DS? the only thing really should be base components - right?"*, *"what do you think we are consuming from DS that we SHOUDL own"*, *"make a plan to RECTIFY the situation"*, *"generator also will be here"*.
**Status:** DRAFT — 2026-11-28. Built: 1.1's first list (Home's rail, `src/editor/ui/NavRow.jsx`). Open: everything else. No rulings outstanding.
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2); the DS gives fxr its base parts and nothing else, as npm packages pinned exact; never restyle a KOL part with CSS from outside (no rule on a `.kol-*` class); Tailwind first, on kolbox's own colour and size tokens; an owned part keeps the name it had, so its origin stays readable (a part with a new job gets a new name, as `NavRow`); retire to `_tmp/`, never delete; user-facing text verbatim; the kol-ds-ui repo is not touched; no KOL tickets for this work.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright at 1440 by 900 (and 428 by 926 where a phone draws the part) against the line and his words. Each screen is also looked at beside its before picture before it is called done.

**The cause.** fxr draws its layout, its navigation, its windows and its canvas tools with whole DS parts. A choice made in the DS (the selected row filled like a hover, "decided for his review" there on 2026-11-23) lands in fxr unseen, and fxr cannot change it without patching a DS part from outside, which is forbidden. One cause, five places it shows.

**What "own" means here, for every phase:**
- The part's source is copied from the installed package (`node_modules/@kolkrabbi/*/src`, published as source) into `src/`, under the folder named in the phase.
- Its look is rewritten as Tailwind utilities on kolbox's tokens, so it needs none of the DS stylesheet's rules for that part. A copy that still leans on `.kol-<part>` classes is not owned.
- Every screen that used the DS part uses fxr's. The look does not change, except a fix the phase names.
- The DS part is no longer imported anywhere in `src/`.

**What stays the DS's (the base parts):** buttons (`Button`, `ButtonGroup`, `ButtonSplit`, `CloseButton`), fields (`Input`, `Textarea`, `Dropdown`, `DropdownStepper`, `Slider`, `Stepper`, `QuantityInput`, `ToggleSwitch`, `ToggleCheckbox`, `Knob`, `XYPad`), `Tooltip`, the menu (`Menu`, `MenuItem`, `MenuDropdown*`, `ContextMenu`), the plain shells (`PopoverPanel`, `PopoverLayer`, `ModalDialog`, `ModalShell`, `ModalProvider`, the toast), `TabsRow`, `Divider`, `DividerLabel`, `Avatar`, `KbdKeys`, the label-and-control rows (`LabeledControl`, `LabeledControlSection`, `FieldPair`, `SettingsRow`, `InspectorSection`, `AccordionPanel`, `Section`, `ViewToggle`), the colour parts (`ColorInputRow`, `SwatchGrid`, `HueStrip`, `SBSquare`, `AlphaStrip`, `WheelTriangle`, `ColorSwatch`, `ColorPickerPopover` and the colour helpers), `CodeBlock`, `Figure`, `MediaPlayer`, the hooks and helpers, and the packages `kol-icons`, `kol-theme`, `kol-framework`, `kol-hardware`, `kol-media-client`, `kol-tuner`.

**Where the parts to own are used today (read 2026-11-28):**

| Part | Files | Where |
|---|---|---|
| `RailSwitcher` | 1 | `editor/KolboxView.jsx` (the far-left icon strip) |
| `Rail` | 9 | Home, the editor's two rails, the file rail, the Randomiser, Monitor's two, the writer |
| `RailHeader` | 6 | the same rails |
| `TreeRow` | 12 | layers, Find, Morph, Labs' effects, the media, history and assets windows, Monitor, the writer |
| `AccountMenu` | 2 | Home's rail, the editor's right rail |
| `MenuBar` | 1 | the writer |
| `AppFloatNav` | 3 | the transport on Labs, Morph and the Editor |
| `CatalogPage`, `CatalogGrid`, `Table` | 2 each | Home, Library |
| `SectionText` | 4 | Home, Library, two dev pages |
| `EditorShell` | 4 | Editor, Labs, Morph, Monitor |
| `ToolRail`, `ToolRailSlot` | 3, 2 | the tool docks, the transport, the writer |
| `PropertyRail` | 1 | the generator's settings rail |
| `TimelineDock` | 2 | Editor, Morph |
| `SelectionOverlay`, `CropOverlay` | 2, 1 | the canvas |
| `BezierPathEditor`, `CurveEditor`, `KeyframeEditor` | 2, 1, 1 | the inspectors |
| `OriginPicker`, `AlignmentGrid`, `StepList`, `FunctionPlot`, `ParamBindDot` | 1 to 2 each | the inspectors and params |
| `CommandOverlay` | 4 | search, shortcuts, Monitor's search, the writer |
| `ShellSearchOverlay`, `FullscreenOverlay` | 1, 3 | Morph's step picker; colour modes, files, roll scopes |
| the `Settings*` set | 1 | the generator windows |

---

## W1 — Navigation

### 1.1 — The row
- Home's rail draws fxr's own `NavRow` (built 2026-11-28): the fill is the hover's alone; the place on screen has no fill and carries the accent label, glyph and a 2 by 14 accent bar. The selected mark is his to change.
- Every other list that is navigation (a place you go to, not an item in a tree) moves to `NavRow`: Morph's steps, Find's results, Labs' effects, the media, history and assets windows' side lists, Monitor's two rails, the writer's library.
- The lists that are trees (the Layers list, and any list with a chevron and children) get fxr's own `TreeRow` in `src/editor/ui/`, copied and restyled; there a filled selected row stays, as Figma's layer row.
- **Acceptance:** 0 imports of `TreeRow` from `@kolkrabbi` in `src/`; on every navigation list, the selected row's background is transparent at rest and a hovered row's is the field fill, read from the browser; exactly 1 row is marked on each list; the Layers list at 1440 by 900 differs from its before picture by 0 pixels.

### 1.2 — The icon strip
- `RailSwitcher` becomes fxr's, in `src/editor/nav/`: the mark, the divider, the app buttons, the settings button at the foot, the tooltips. The selected app is marked as `NavRow` marks a place (no fill at rest), the fill is the hover's.
- **Acceptance:** 0 imports of `RailSwitcher` from `@kolkrabbi`; the strip is as wide and its buttons sit where they did, within 1 px each; exactly 1 button is marked and it is the screen shown, on all 9 screens; a hovered button fills and the selected one does not; the mark still opens the main menu; `\` still hides the strip.

### 1.3 — The rails
- `Rail` and `RailHeader` become fxr's, in `src/editor/nav/`: the fill, the edge line, the header, body and footer slots, the resize edge where a rail has one. All nine rails use them.
- **Acceptance:** 0 imports of `Rail` or `RailHeader` from `@kolkrabbi`; at 1440 by 900 each of the nine screens differs from its before picture by 0 pixels; a rail that resized still resizes and keeps its width after a reload.

### 1.4 — The account chip, the menu bar, the transport
- `AccountMenu` (Home's rail and the editor's right rail), the writer's `MenuBar`, and the transport (`AppFloatNav` with `transport`, on Labs, Morph and the Editor) become fxr's.
- **Acceptance:** 0 imports of `AccountMenu`, `MenuBar` or `AppFloatNav` from `@kolkrabbi`; each screen that showed one differs from its before picture by 0 pixels; play, pause, the loop length and the time field each still change the transport (each checked once); the account menu's rows are the same, word for word.

## W2 — Page layouts

### 2.1 — Home and Library
- `CatalogPage`, `CatalogGrid`, `Table` and `SectionText` become fxr's, in `src/editor/layout/`: the page frame with its rail slot, the card grid, the file table with its sort, the title row with its actions.
- **Acceptance:** 0 imports of the four from `@kolkrabbi` (the two dev pages included); Home and Library, in grid and in list, differ from their before pictures by 0 pixels at 1440 by 900; sorting by each of the three columns orders the rows as before; selecting, dragging onto a folder and the right-click menu each still work (each checked once).

## W3 — The editor's frame

### 3.1 — The shell and its docks
- `EditorShell`, `ToolRail`, `ToolRailSlot`, `PropertyRail` and `TimelineDock` become fxr's, in `src/editor/shell/frame/`. `CanvasZoomContext` moves with them, one copy for the canvas and its tools.
- **Acceptance:** 0 imports of the six from `@kolkrabbi`; the Editor, Labs, Morph and Monitor each differ from their before pictures by 0 pixels; docked, floating and hidden chrome each still work on the Editor; the timeline opens, scrubs and resizes; zoom to fit, to width and to selection land on the same zoom values as before.

## W4 — The canvas tools

### 4.1 — On the canvas
- `SelectionOverlay` and `CropOverlay` become fxr's, in `src/editor/compose/`, beside the handles fxr already owns.
- **Acceptance:** 0 imports of the two from `@kolkrabbi`; selecting, moving, resizing from each of the 8 handles, rotating and cropping a layer each leave the layer's stored numbers equal to the same gesture before the phase; the selection box and its label differ from the before picture by 0 pixels at 100% and 400% zoom.

### 4.2 — In the inspectors
- `BezierPathEditor`, `CurveEditor`, `KeyframeEditor`, `OriginPicker`, `AlignmentGrid`, `StepList`, `FunctionPlot` and `ParamBindDot` become fxr's, each beside the inspector that uses it.
- **Acceptance:** 0 imports of the eight from `@kolkrabbi`; each one's panel differs from its before picture by 0 pixels; one edit in each (a dragged node, a moved key, a picked origin, a picked alignment, a reordered step, a changed bind) writes the same value as before.

## W5 — fxr's windows

### 5.1 — Search and the full-screen windows
- **Reversed 2026-11-28, his ruling** (*"this is pretty standard. we shouldnt have to have the window even"*): the search window and the full-screen shell are standard, so they are the DS's base parts again (`CommandOverlay`, `ShellSearchOverlay`, `FullscreenOverlay` from `@kolkrabbi/kol-component`; on the check's base list). fxr's three copies are in `_tmp/2026-11-28-plan64/retired/windows/`. The matching behind Cmd+K is the DS's engine too, `@kolkrabbi/kol-search` 0.3.0, in `src/editor/search/rows.js`.
- `CommandOverlay`, `ShellSearchOverlay` and `FullscreenOverlay` become fxr's, in `src/editor/windows/`. The plain window and popover shells under them stay the DS's.
- **Acceptance:** 0 imports of the three from `@kolkrabbi`; search (Cmd+K on Home, the Editor and Monitor), the shortcuts sheet, Morph's step picker, the colour modes, the files window and roll scopes each open, pick and close as before and differ from their before pictures by 0 pixels.

### 5.2 — The generator windows
*"generator also will be here"* (his ruling, 2026-11-28).
- The `Settings*` set (`SettingsGrid`, `SettingsPoint`, `SettingsRamp`, `SettingsRampHead`, `SettingsLights`, `SettingsFieldMap`, `SettingsDisclosure`, `SETTINGS_BASE`) becomes fxr's, in `src/editor/generate/`, beside the windows it draws (`ModalSettings.jsx`). The base fields inside them (inputs, sliders, toggles) stay the DS's.
- The inbox ticket from kol-ds-ui, `lobby/inbox/GeneratorWindowsFromDS.md`, asked for the opposite (build Generate, Repeat and Type on the DS's set). It is answered with his ruling and closed in the ledger as not taken: the generator windows are fxr's.
- **Acceptance:** 0 imports of the eight from `@kolkrabbi`; Generate's, Repeat's and Type's windows each differ from their before pictures by 0 pixels; one change of each control kind in them (a grid cell, a point, a ramp stop, a light, a field map, a disclosure) writes the same value as before; the ticket's row in `lobby/INDEX.md` is out of the queue with the ruling written on it.

## W6 — The line holds

### 6.1 — The check
- One check, `src/ownership.check.mjs`: it reads every import from `@kolkrabbi/*` in `src/` and fails on any name that is not on the base list above. It runs with the other checks.
- Built first, as a list of what is over the line today; it goes green when W1 to W5 are done.
- **Acceptance:** run today it names every part in the table and nothing from the base list; after W5 it exits 0; adding `import { Rail } from '@kolkrabbi/kol-component'` to any file makes it exit 1.

---

## Order
6.1 (the list) → 1.1 → 1.2 → 1.3 → 1.4 → 2.1 → 3.1 → 4.1 → 4.2 → 5.1 → 5.2 → 6.1 green.
