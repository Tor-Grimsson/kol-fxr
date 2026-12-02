# Plan — fxr owns its shape

**Raised:** 2026-11-28, the user. Points verbatim: *"why is recent already highlighted?!?!? THAT. IS. WRONG!!!!!! its a fuckign HOVER STATES"*, *"WHY THE FUCK wouldnt we OWN OUR OWN FUCKIGN NAVIGATION!?!?!?"*, *"what else are you still taking from DS? the only thing really should be base components - right?"*, *"what do you think we are consuming from DS that we SHOUDL own"*, *"make a plan to RECTIFY the situation"*, *"generator also will be here"*.
**Status:** BUILT — 2026-11-29, read against its lines on `vite preview` (plan 77 W3): all 11 phases built, `src/ownership.check.mjs` exits 0. Every line's "differs from its before picture by 0 pixels" cannot be measured: the before pictures went with `_local/tmp/054-plan64` when tmp was emptied. What each phase's walk did not reach is named on it. No rulings outstanding.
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

### 1.1 — The row — ✅ built 2026-11-28, read 2026-11-29
- Home's rail draws fxr's own `NavRow` (built 2026-11-28): the fill is the hover's alone; the place on screen has no fill and carries the accent label, glyph and a 2 by 14 accent bar. The selected mark is his to change.
- Every other list that is navigation (a place you go to, not an item in a tree) moves to `NavRow`: Morph's steps, Find's results, Labs' effects, the media, history and assets windows' side lists, Monitor's two rails, the writer's library.
- The lists that are trees (the Layers list, and any list with a chevron and children) get fxr's own `TreeRow` in `src/editor/ui/`, copied and restyled; there a filled selected row stays, as Figma's layer row.
- **Acceptance:** 0 imports of `TreeRow` from `@kolkrabbi` in `src/`; on every navigation list, the selected row's background is transparent at rest and a hovered row's is the field fill, read from the browser; exactly 1 row is marked on each list; the Layers list at 1440 by 900 differs from its before picture by 0 pixels.
- **Read 2026-11-29:** 0 imports of `TreeRow` from `@kolkrabbi` (ownership check exit 0). The place row's background at rest `rgba(0, 0, 0, 0)` on Home's rail and on the Type screen's two lists; a hovered row `color(srgb 1 1 1 / 0.04)`; 1 row marked (`aria-current`) on Home's place list and 1 on each of Type's two; the other lists mark none while the place shown is not on them. The first bullet's accent label and bar gave way to his later ruling (NavRow: no mark at all, the hover's fill only). The Layers list's 0-pixel diff: no before picture.

### 1.2 — The icon strip — ✅ built, read 2026-11-29
- `RailSwitcher` becomes fxr's, in `src/editor/nav/`: the mark, the divider, the app buttons, the settings button at the foot, the tooltips. The selected app is marked as `NavRow` marks a place (no fill at rest), the fill is the hover's.
- **Acceptance:** 0 imports of `RailSwitcher` from `@kolkrabbi`; the strip is as wide and its buttons sit where they did, within 1 px each; exactly 1 button is marked and it is the screen shown, on all 9 screens; a hovered button fills and the selected one does not; the mark still opens the main menu; `\` still hides the strip.
- **Read 2026-11-29:** 0 imports; 49 wide, 11 spaces at x 0 from y 56 every 40 px; exactly 1 marked and it is the screen shown on all 10 screens (Home, Library, Editor, Labs, Morph, Randomiser, Monitor, Write, Type, Tune). The marked tile is filled `#394360` and a hovered one `fg-04`: his later ruling (Figma's strip, `src/editor/nav/RailSwitcher.jsx`) in place of "the selected one does not" fill. The mark opens the main menu (1 menu, `aria-expanded` true); `\` hides the strip and shows it again.

### 1.3 — The rails — ✅ built, read 2026-11-29
- `Rail` and `RailHeader` become fxr's, in `src/editor/nav/`: the fill, the edge line, the header, body and footer slots, the resize edge where a rail has one. All nine rails use them.
- **Acceptance:** 0 imports of `Rail` or `RailHeader` from `@kolkrabbi`; at 1440 by 900 each of the nine screens differs from its before picture by 0 pixels; a rail that resized still resizes and keeps its width after a reload.
- **Read 2026-11-29:** 0 imports; rails drawn: Home 1, Editor 2, Labs 2, Morph 2, Randomiser 1, Monitor 2, Write 2, Type 2, Tune 2 (the Library has none). The Editor's left rail dragged 240 to 300 px, 300 after a reload, back to 240 on a double press.

### 1.4 — The account chip, the menu bar, the transport — ✅ built, read 2026-11-29
- `AccountMenu` (Home's rail and the editor's right rail), the writer's `MenuBar`, and the transport (`AppFloatNav` with `transport`, on Labs, Morph and the Editor) become fxr's.
- **Acceptance:** 0 imports of `AccountMenu`, `MenuBar` or `AppFloatNav` from `@kolkrabbi`; each screen that showed one differs from its before picture by 0 pixels; play, pause, the loop length and the time field each still change the transport (each checked once); the account menu's rows are the same, word for word.
- **Read 2026-11-29:** 0 imports. Labs' transport: paused 0.00 s stays 0.00 s; Play reads 0.73 s after 0.7 s; Pause holds 0.80 s; Stop returns 0.00 s; the loop length 4 s typed to 7 s. The account chip is the trigger only and its rows are its caller's ("Sign in…" signed out), so the copy cannot change them.

## W2 — Page layouts

### 2.1 — Home and Library — ✅ built, read 2026-11-29
- `CatalogPage`, `CatalogGrid`, `Table` and `SectionText` become fxr's, in `src/editor/layout/`: the page frame with its rail slot, the card grid, the file table with its sort, the title row with its actions.
- **Acceptance:** 0 imports of the four from `@kolkrabbi` (the two dev pages included); Home and Library, in grid and in list, differ from their before pictures by 0 pixels at 1440 by 900; sorting by each of the three columns orders the rows as before; selecting, dragging onto a folder and the right-click menu each still work (each checked once).
- **Read 2026-11-29:** 0 imports. Home: by Name the 14 rows are in alphabetical order; by Created and by Last modified in date order; grid 14 cards, list 14 rows; a press selects 1 row; the right-click menu holds Rename, Duplicate, Move to, Star, Delete. The Library in grid and in list (671 rows). Not walked: dragging onto a folder (a fresh profile has none).

## W3 — The editor's frame

### 3.1 — The shell and its docks — ✅ built, read 2026-11-29
- `EditorShell`, `ToolRail`, `ToolRailSlot`, `PropertyRail` and `TimelineDock` become fxr's, in `src/editor/shell/frame/`. `CanvasZoomContext` moves with them, one copy for the canvas and its tools.
- **Acceptance:** 0 imports of the six from `@kolkrabbi`; the Editor, Labs, Morph and Monitor each differ from their before pictures by 0 pixels; docked, floating and hidden chrome each still work on the Editor; the timeline opens, scrubs and resizes; zoom to fit, to width and to selection land on the same zoom values as before.
- **Read 2026-11-29:** 0 imports. The Editor docked: rails at x 49 and 1200, 240 each, canvas 911 wide; Minimize UI: one 240 pill, canvas 1440; hidden: no rails; back to docked, the same numbers. Zoom to fit 63%, to width 84%, to selection 545%, 100% and 200% exact. Morph's timeline opens 200 high and a press at 2 s moves the playhead from 541 to 839 px. "Resizes": the timeline has no resize edge, nor did KOL's `TimelineDock` it was copied from, so the clause has nothing to hold.

## W4 — The canvas tools

### 4.1 — On the canvas — ✅ built, read 2026-11-29
- `SelectionOverlay` and `CropOverlay` become fxr's, in `src/editor/compose/`, beside the handles fxr already owns.
- **Acceptance:** 0 imports of the two from `@kolkrabbi`; selecting, moving, resizing from each of the 8 handles, rotating and cropping a layer each leave the layer's stored numbers equal to the same gesture before the phase; the selection box and its label differ from the before picture by 0 pixels at 100% and 400% zoom.
- **Read 2026-11-29:** 0 imports. At 100%: a move by 30, 20 writes x +30, y +20; each of the 8 handles dragged 10 px outward moves exactly its own sides by 10 (N: y −10, h +10; SW: x −10, w +10, h +10; and so on); a rotate from the corner's zone 0° to 24°, one undo back to 0°; crop: the W edge in 63 screen px at 63% writes x +100, w −100, one undo back. The box is 260 by 210 at 100% and 1040 by 840 at 400%, its label "260 × 210" at both.

### 4.2 — In the inspectors — ✅ built, read 2026-11-29
- `BezierPathEditor`, `CurveEditor`, `KeyframeEditor`, `OriginPicker`, `AlignmentGrid`, `StepList`, `FunctionPlot` and `ParamBindDot` become fxr's, each beside the inspector that uses it.
- **Acceptance:** 0 imports of the eight from `@kolkrabbi`; each one's panel differs from its before picture by 0 pixels; one edit in each (a dragged node, a moved key, a picked origin, a picked alignment, a reordered step, a changed bind) writes the same value as before.
- **Read 2026-11-29:** 0 imports. AlignmentGrid: Align right writes x 820 (1080 − 260), Align left 0; OriginPicker: right bottom picked, the check moves from left top. Not walked: BezierPathEditor, StepList, ParamBindDot. `CurveEditor.jsx`, `KeyframeEditor.jsx` and `params/FunctionPlot.jsx` are imported by nothing in `src/`, so they have no panel to read (for plan 77 W1's dead-code phase).

## W5 — fxr's windows

### 5.1 — Search and the full-screen windows — ✅ reversed and built 2026-11-28, read 2026-11-29
- **Reversed 2026-11-28, his ruling** (*"this is pretty standard. we shouldnt have to have the window even"*): the search window and the full-screen shell are standard, so they are the DS's base parts again (`CommandOverlay`, `ShellSearchOverlay`, `FullscreenOverlay` from `@kolkrabbi/kol-component`; on the check's base list). fxr's three copies are in `_tmp/2026-11-28-plan64/retired/windows/`. The matching behind Cmd+K is the DS's engine too, `@kolkrabbi/kol-search` 0.3.0, in `src/editor/search/rows.js`.
- `CommandOverlay`, `ShellSearchOverlay` and `FullscreenOverlay` become fxr's, in `src/editor/windows/`. The plain window and popover shells under them stay the DS's.
- **Acceptance:** 0 imports of the three from `@kolkrabbi`; search (Cmd+K on Home, the Editor and Monitor), the shortcuts sheet, Morph's step picker, the colour modes, the files window and roll scopes each open, pick and close as before and differ from their before pictures by 0 pixels.
- **Read 2026-11-29:** fxr's copies retired, the three are the DS's. Cmd+K opens on Home, the Editor and Monitor and Escape closes it (0 left open); "library" then Enter goes to `#/library` from Home and the Editor (Monitor's search is its modules'); the shortcuts sheet opens on S and closes on Escape. Not walked: Morph's step picker, the colour modes, the files window, roll scopes.

### 5.2 — The generator windows — ✅ built, read 2026-11-29
*"generator also will be here"* (his ruling, 2026-11-28).
- The `Settings*` set (`SettingsGrid`, `SettingsPoint`, `SettingsRamp`, `SettingsRampHead`, `SettingsLights`, `SettingsFieldMap`, `SettingsDisclosure`, `SETTINGS_BASE`) becomes fxr's, in `src/editor/generate/`, beside the windows it draws (`ModalSettings.jsx`). The base fields inside them (inputs, sliders, toggles) stay the DS's.
- The inbox ticket from kol-ds-ui, `lobby/inbox/GeneratorWindowsFromDS.md`, asked for the opposite (build Generate, Repeat and Type on the DS's set). It is answered with his ruling and closed in the ledger as not taken: the generator windows are fxr's.
- **Acceptance:** 0 imports of the eight from `@kolkrabbi`; Generate's, Repeat's and Type's windows each differ from their before pictures by 0 pixels; one change of each control kind in them (a grid cell, a point, a ramp stop, a light, a field map, a disclosure) writes the same value as before; the ticket's row in `lobby/INDEX.md` is out of the queue with the ruling written on it.
- **Read 2026-11-29:** 0 imports (`src/editor/generate/settingsParts.jsx`). Generate › Screens: Centre X 0.6 typed to 0.25 writes the row's `fX` 0.25; the Advanced disclosure opens. The ticket's row is ⚫ retired with the ruling. Not walked: a ramp stop, a light, the field map, Repeat's and Type's windows.

## W6 — The line holds

### 6.1 — The check — ✅ built, green 2026-11-29
- One check, `src/ownership.check.mjs`: it reads every import from `@kolkrabbi/*` in `src/` and fails on any name that is not on the base list above. It runs with the other checks.
- Built first, as a list of what is over the line today; it goes green when W1 to W5 are done.
- **Acceptance:** run today it names every part in the table and nothing from the base list; after W5 it exits 0; adding `import { Rail } from '@kolkrabbi/kol-component'` to any file makes it exit 1.
- **Read 2026-11-29:** exit 0 on `src/`; a copy of the check beside a file importing `Rail` from `@kolkrabbi/kol-component` exits 1 and names it.

---

## Order
6.1 (the list) → 1.1 → 1.2 → 1.3 → 1.4 → 2.1 → 3.1 → 4.1 → 4.2 → 5.1 → 5.2 → 6.1 green.
