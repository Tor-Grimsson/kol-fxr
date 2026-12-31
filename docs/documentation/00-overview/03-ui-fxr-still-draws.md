---
title: UI fxr still draws
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-31
description: Every part of the screen fxr still draws by hand, held against KOL's source and marked as KOL has it, KOL lacks it, unused or engine, with its files by area.
tags:
  - project/kol-fxr
  - domain/architecture
  - editor/screen
aliases:
  - ui-fxr-still-draws
  - hand-drawn-parts
sources:
  - src/editor/kolbox.css
  - src/editor/styles/kol-editor.css
related:
  - "[[INDEX|overview]]"
  - "[[01-repo-map|repo map]]"
  - "[[02-names-and-icons|names and icons]]"
---

# UI fxr still draws

## Second scan, 2026-12-31 (plan 126)

Four readers went through every `.jsx` in `src/` and every rule in the four style files, and held each hit against KOL's source (kol-component 0.492.0). It is a reading of the code: a row was not opened on screen unless it says so. This table wins over everything below it.

| Mark | Rows | What happens |
|---|---|---|
| KOL has it | 28 | The rows in `src/editor/` and `kolbox.css` are swapped to KOL's part (his word, 2026-12-31), but for the Animation tab's sweeps, Media's "Sample library" line, the modulated setting's head, the family names and the phone's 104 |
| KOL lacks it | 29 | His to rule, each with what is missing (plan 126 4.3) |
| Unused | 4 | Retired |
| Engine | 8 | Stays fxr's |

| Where | What it draws | Mark | KOL's part, or what is missing |
|---|---|---|---|
| `src/editor/shell/properties/PaintStack.jsx:14-15` (`PickRow`) | The blue wash behind a picked fill or stroke row, from one edge of the rail to the other | KOL has it | `RowPickGroup` with `selected={usePickedRow(id)}` and `onSelect={() => pickRow(id)}`, as `Export.jsx:10` already does. The class string is KOL's own (`utilities/rowPick.jsx`), copied. Looks the same. Labs draws through this one too (`labs/Params.jsx:556`, `labs/GradientRow.jsx:24`) |
| `src/editor/shell/properties/PaintStack.jsx:63-68` (`PaintRowFrame`) | The drag grip at a paint row's left on hover, the blue line where the row will land, and the fade of the row being dragged. Includes a `w-4!` override on `ButtonGrip` | KOL has it | The same `RowPickGroup`, with `grip={{ label, onPointerDown, onMove, dragging, drop }}` (`drop` is `'before'` or `'after'`). `FieldPair`, `ColorInputRow` and `RailPaintField` take the same `grip`. fxr keeps the order logic and `usePointerSort`. Looks the same |
| `src/editor/shell/properties/Styles.jsx:125` | The small grey headings "Text styles" and "Color styles" in the page's Styles list | KOL has it | `DividerLabel`, as the Effects list in the same rail uses. Same grey ink. It adds a line from the words to the end of the row, and the 4 under the words goes unless the list gets a gap |
| `src/editor/shell/properties/Parameters.jsx:77` | The value "3 layers" beside "Children" for a selected group, in a hand-set mono type and ink | KOL has it | `LabeledControl readout label="Children"` with the value as `children`. The value turns from mono to sans, and stands at the right of the row, not at the label column |
| `src/editor/shell/Properties.jsx:224` | Line Swell's settings card on several layers, pulled out over the card's own side padding (`-mx-4`) | KOL has it | `PopoverEffect footBleed`, and drop the wrapper. It also takes away the card's 16 under the last section |
| `src/editor/shell/Properties.jsx:863` | The same Line Swell card on one layer (`-mx-4`) | KOL has it | `PopoverEffect footBleed`, and drop the wrapper. Same 16 less at the bottom |
| `src/editor/shell/Properties.jsx:972` | The sweeps in an effect's Animation tab, pulled out over the card's side padding (`-mx-4`) | KOL has it | `PopoverEffect footBleed` on this tab. `footBleed` covers the whole foot, so `StageRolls` beside it then needs its own inset: `LabeledControlSection variant="editor" line={false}` |
| `src/editor/pages/Home.jsx:616` | The star button in a folder's top bar. fxr swaps the icon itself and colours it yellow by hand (`text-(--kol-status-starred)`) inside an outline Button | KOL has it | `Toggle` with `variant="boxed" size="md" icon="star" iconOn="star-solid" color="starred" label="Star" title={starred ? 'Unstar' : 'Star'} pressed onChange disabled`, as `FilesList` does at its own size. Different: corner 2, icon 18 in place of 20, a muted star while off. Toggle brings its own Tooltip, so the outer one goes |
| `src/editor/pages/Labs.jsx:86` | The effect picker at the top of Labs' right rail: a dropdown made from a Button stretched with `w-full justify-between`, a chevron and its own open state | KOL has it | `MenuDropdown` with `fused={false} variant="primary" className="w-full" ariaLabel="Effect" value={label} menu={(m) => <Menu {...m} groups={groups} onSelect={...} />}`, as `ui/RightRail.jsx:21` already does for the zoom field. The submenus stay. Different: the field's own height, text size and caret |
| `src/editor/pages/Library.jsx:223` | The "Sample library" line over the phone's Media page: a bare paragraph with its colour set by hand (`text-oq-64`) | KOL has it | `RailHint` with `docked className="kol-ui-help"`, as `pages/Morph.jsx:205` does. It carries the same colour, so nothing should look different. `MediaLibrary`'s `banner` can place the line, but draws what it is handed with no text style |
| `src/typelab/GenerateLetter.jsx` 273, 321 | The headings "Read from the font" and "Sketches" in the Generate window, size and weight set by hand | KOL has it | `LabeledControlSection variant="window" label="Read from the font"` round the part, with `className="min-h-0 flex-1"`. The heading takes the section title's weight, and the space under it is 16 |
| `src/typelab/GenerateLetter.jsx` 203, 204 | The baseline and x-height lines behind each letter on the Generate sheet | KOL has it | `ConstructionFrameLine d`, one per line. The line takes the construction line colour, stronger than the 16% ink now; `strokeOpacity` passes through to soften it |
| `src/typelab/GenerateLetter.jsx` 209, 235 | The empty box standing for a letter that cannot be drawn, on the sheet and in the proof line | KOL has it | `ConstructionFrameLine d` with the box as a path, as `views/Editor.jsx` 384 already does. Only the line colour changes |
| `src/typelab/RailSections.jsx` 38 (used at 156) | The value in each Tracks row in Animate, inset with a clear border and padding to line up with a field | KOL has it | `LabeledControl horizontal text` with the value as its child. The 8 px inset goes and the row lines up on the text's baseline; a spacer must keep the two buttons at the end |
| `src/typelab/LayersPanel.jsx` 32 to 36 | The letter's layer rows: `TreeRow` with its picked weight overridden by a class, and an eye put in by hand | KOL has it | `LayerRow name selected visible onToggleVisible onRename onClick`. The eye moves to the right end and shows on hover, a layer icon appears, a hidden layer dims, and renaming is in the row, not in a dialog **Waits on his word: the eye moves and the rename leaves its dialog.** |
| `src/tune/Rules.jsx` 121 | The browser's own tooltip on each measure handle, from an SVG `<title>` | KOL has it | `OverlayMark label`, already shown on hover at line 123, with `aria-label` on the mark for its name. The browser's second tooltip goes |
| `src/fx/Stage.jsx` 137 | The wash over the FX canvas while a file is held over it | KOL has it | `DropZone label onDrop` inside the stage box; `onDrop` hands the `dataTransfer`. An accent frame 16 in and a line of words are added, so it needs words from him **Waits on his word: KOL's part needs a line of words.** |
| `src/fx/FxScreen.jsx` 291 | The video icon and the word in the Record button, spaced and sized by hand | KOL has it | `ButtonSplit iconLeft="video"` with the word as its child. The icon's size and gap become the button's own |
| `src/morfx/construction.js` 48 to 52 (drawn by `src/morfx/MorfxScreen.jsx` 109) | Morfx's field lines: the frame's edge, the dashed contours, the cross and the diagonal, in a fixed blue | KOL has it | `ConstructionFrameLine d` for the edge, the cross and the diagonal, and with `guide` for the contours. The blue becomes the construction greys and the lines become 1 px |
| `editor/labs/Params.jsx:177-188` | The shape picker's list: a quiet heading over each group, then four pick tiles to a row | KOL has it | `AssetGrid cols={4} gap="gap-1" tiles={[{ id, label, preview, group }]} value onPick`. It draws the same heading (`kol-ui-help text-oq-64`) and the same `MediaTile variant="pick"`. `gap-1` only sets the tiles; headings and groups are 4 and 12 apart as now. `search` comes free. Put `data-shape` on each tile |
| `editor/labs/Params.jsx:441-444` | The head of each modulated setting: its name, and its source in quiet ink at the end | KOL has it | `LabeledControl readout label={name} hint={source}`. Different: the name takes the label's quiet ink, not full ink, and the 24 height goes |
| `editor/labs/Generative.jsx:426-433` | The "Wild" button after the roll buttons, with its side padding cut to 4 by hand to match them | KOL has it | `RollScopes scopes`: add `{ id: 'wild', label: 'Wild' }` last and branch on the id in `onRoll` and `onReset`. KOL sets the same padding on its own buttons, and Alt press goes to `onReset`. No difference seen |
| `editor/kolbox.css:8-14` | Loads the Inter font | KOL has it | `kol-typography.css:598` has the same face, same file `/fonts/inter/InterVariable.woff2`, same weights. No difference |
| `editor/kolbox.css:25-28` | Names the sans and mono families for Tailwind | KOL has it | `kol-typography.css:620` and `kol-typography-mono.css:21` set both from the same variables. The fallbacks never apply: KOL always sets both. So mono here is already TG Rot Mono, and the comments at 23 and 51 that say JetBrains Mono are wrong **Left: the mono name is also read by a KOL rule.** |
| `editor/kolbox.css:44-48` | The page's ground, ink and font | KOL has it | Class `bg-surface-primary` on `<body>` sets ground and ink from the same two variables (`kol-color.css:453`). The font already comes from `--font-sans` through Tailwind's base |
| `editor/kolbox.css:79-81` | On a phone, a screen ends 104 above the foot so the bar does not cover it | KOL has it | `--kol-phone-nav-clear` (`kol-components-shell.css:244`), set while `PhoneNav` is up: `height: calc(100% - var(--kol-phone-nav-clear, 0px))`. Different: 91, not 104, so screens are 13 taller. Which screens run under the bar stays the app's list **Waits on his word: screens get 13 taller.** |
| `editor/phone/phone.css:5` | Nothing itself: where the phone's top bar ends, for the main menu's place in the Randomiser | KOL has it | The two variables in it are KOL's. `PhoneTopBar` writes the same sum in its own class, so `WorkRandomiser.jsx:113`, the one reader, can too: `top-[calc(var(--kol-safe-top)+var(--kol-phone-top))]`. No difference |
| `kolbox.lib.css:3-6` | Loads Tailwind, the theme, KOL's source list and fxr's rules | KOL has it | Not a gap: this is how KOL is meant to be loaded (`kol-theme`, `kol-sources.css`) **Not a gap: how KOL is loaded.** |
| `src/editor/shell/properties/Typography.jsx:127-128` | The font size field with the small chevron that opens the size presets. fxr forces `pr-0!` on the field and `w-5!` on the button | KOL lacks it | A number field with a list of preset values at its end. KOL draws the same field with the same two overrides inside `RailSizeRow` (`SizeField` in `RailSections.jsx`), but does not export it, and its menu is for sizing modes. `InputGroup` with a plain `Button iconOnly` works, with a wider chevron cell |
| `src/editor/shell/properties/Typography.jsx:23` | The grey italic word "animated" in place of size, line height or letter spacing when motion drives the value | KOL lacks it | An "animated" state on `Input`. KOL draws the same word by hand inside `KineticPanel.jsx:242` and exports nothing for it |
| `src/editor/shell/properties/Parameters.jsx:245` | The same word "animated" in place of Morph's Blend slider | KOL lacks it | The same state, on `ControlGroup` |
| `src/editor/shell/properties/AutoLayout.jsx:51` and `:55` | The auto layout row where the gap field and the settings icon stand level with the top of the nine-dot box. fxr forces `items-start!` on the row and a 24 high box round the icon | KOL lacks it | A top alignment on `FieldPair` (for example `align="start"`) that also centres `trailing` on the first field's height. `FieldPair` always centres |
| `src/editor/shell/generate/ContentScopeAll.jsx:24` (drawn in the shell at `properties/Pattern.jsx:63` and `:78`) | The grey word "Mixed" after a section's title, when the selected layers disagree | KOL lacks it | A `hint` on `LabeledControlSection variant="editor"`. `LabeledControl` has it (`hint="Mixed"`), so the labelled rows in Labs that use this helper can take that |
| `src/editor/shell/properties/Parameters.jsx:97` | Nothing on screen: a hidden bare file `<input>` behind the photo's Upload image and Replace buttons | KOL lacks it | `pickImage` opens the same chooser but always returns a webp, so a GIF would stop moving and an SVG would become pixels. Missing: a way for it to hand back the file itself |
| `src/editor/shell/windows/InsertImage.jsx:42` | Nothing on screen: the hidden bare file `<input>` behind Insert image | KOL lacks it | The same gap in `pickImage` |
| `src/editor/pages/Home.jsx:655` | The large folder icon before a folder's name, a press on it opens the colour picker. fxr sets the corners, the ink and the folder's colour on a `ButtonBase` | KOL lacks it | `ChassisHome` (and `SectionText pageHeader` under it) takes only a finished `glyph` node. Missing: a folder glyph with an `iconColor` and a press, as `FolderCard`, `NavRow` and `FilesList` already take `iconColor` |
| `src/editor/compose/vector/ShapeBuilder.jsx:51` to `62` | Shape builder: the dashed accent outline round every area and the accent tint on the area under the pointer or swept | KOL lacks it | An overlay part for pressable areas, for example `OverlayRegions` with `regions [{ d }]`, `over`, `picked`, `onPress`, `onEnter`, `onLeave`. fxr keeps the geometry and gestures. KOL draws a similar tint in `PathNodeOverlay`'s Paint tool, but that piece is private and has no outline |
| `src/editor/compose/CanvasArea.jsx:2313` to `2321` | The dashed diagonal shown while Shift is held on a shape being drawn | KOL lacks it | A plain dashed line on `SelectionOverlay`, for example a `diagonal` variant that takes two points. `area` has no diagonal, and `PathNodeOverlay drawing dashed` adds point marks and a heavier line |
| `src/editor/ui/PickerEffects.jsx:27` | The icon tiles in the Generate picker, and a Shader tile with no picture yet: a grey ground, a centred 24 icon and its muted ink, all by hand | KOL lacks it | An `icon` on `AssetGrid`'s tiles (and on `MediaTile variant="pick"`) that draws the ground, the size and the ink. Today they take only a `preview` node. `IconFrame` has fixed sizes and does not fill a tile |
| `src/typelab/TypeScreen.jsx` 999 | The text caret in the string on the canvas, a 1 px accent line | KOL lacks it | A caret mark for a canvas (`x`, `y`, `height`). No overlay part draws one |
| `src/typelab/views/Editor.jsx` 454 | With the Ink tool, the small triangle at a line's end that a press steps through flat, round and square | KOL lacks it | `OverlayMark` has round, square and diamond: a `triangle` shape and a turn for it are missing |
| `src/typelab/views/Editor.jsx` 477 | The selection box round picked points, with an `!important` class that stops KOL's handles from taking the pointer | KOL lacks it | A prop on `SelectionOverlay` for handles that are drawn but do not answer the pointer. Its handles set `pointerEvents: 'auto'` themselves |
| `src/tune/Board.jsx` 255 to 257 | In Tune, the whole board as a bare `<label>` over a hidden file input: a press picks a file, a drop takes one | KOL lacks it | `DropZone label onDrop` covers the drop only. A press that opens the file picker (with `accept`) is missing on it |
| `src/tune/Rules.jsx` 122 | The thin accent line from a handle that was moved aside back to its true point | KOL lacks it | A prop on `OverlayMark` for the point it belongs to, which draws the line |
| `src/deck/DeckStage.jsx` 125 | The rounded corners of the slide on the stage, 8 | KOL lacks it | A slide frame on the stage: `DeckScreenChrome` puts its `stage` in a plain box with no corners |
| `src/morfx/construction.js` 42 to 47 (drawn by `src/morfx/MorfxScreen.jsx` 109) | Morfx's round handles on the frame, each with its percent beside it in a fixed blue | KOL lacks it | `OverlayMark label px hit` draws the handle and the name, in the accent. Missing: a side for the label, which here flips to the left near the frame's edge |
| `editor/labs/Params.jsx:176` | The shape picker's popover: 12 of padding, 320 wide, 384 high at most, its own scroll, text style and ink | KOL lacks it | `PopoverPanel` with `popover` has no padding, width or height prop: every caller writes them in `className` (KOL's own `AboutButton` does too) |
| `editor/labs/Params.jsx:144-151` | The light square behind a shape's picture, on the tiles and as the 16 icon in the row | KOL lacks it | No light ground: `Output` has `ground` plain, field, checker, black, none, and `MediaTile` pick fixes it to none. Missing: a light (construction) ground on `Output`, passed through by `MediaTile` and `AssetGrid`. `tune/LibraryPicker.jsx:28` and `tune/TuneMode.jsx:65` draw the same square |
| `editor/labs/FromPicture.jsx:111`, `editor/labs/LineSwellLabs.jsx:35` | The grey field behind a tile's picture before it is drawn | KOL lacks it | `ground` on `MediaTile` and `AssetGrid` tiles, so `ground="field"` can be asked for. The canvas itself is the engine's |
| `editor/labs/LineSwellLabs.jsx:87` | A second, quieter line "Still" under a tile's name | KOL lacks it | A `note` (second line) on `MediaTile` pick and on an `AssetGrid` tile. Now it is a styled span inside `label` |
| `editor/files/PatchHost.jsx:33` | The sentence in the "Patches open in Monitor now" window, padded 16 by hand | KOL lacks it | `description` on `ModalDialog`. `AlertDialog` has one with this same class and padding, but its two buttons cannot be a link plus a separate close |
| `editor/randomiser/WorkRandomiser.jsx:121` | Nothing visible: a full screen button, `z-[60]`, that brings the controls back after Hide UI on a phone | KOL lacks it | Hide UI on `MobileWork` (a `hidden` and `onShow` pair). KOL's desk `RailRandomiser` has the same button inside it (line 112) |
| `editor/kolbox.css:33-35` | The text ink on a part that names its own light or dark theme | KOL lacks it | The theme re-points the colours on such an element but does not set its `color`. On fxr's own elements the class `text-surface-on-primary` does it, but kol-folio's `Rich` also stamps the two attributes itself (`Rich.jsx:293`), so the default belongs in the theme |
| `editor/kolbox.css:37-42` | The page is the full height and does not bounce when scrolled past its end | KOL lacks it | No page base in the theme: no rule for `html`, `body` or `#root` height, and none for `overscroll-behavior` on the page (KOL sets it only on its own scrolling lists) |
| `editor/kolbox.css:63-73` | Interface text cannot be selected, typed text can | KOL lacks it | KOL turns selection off part by part (`kol-components-atoms.css:157` and others), never for a whole app. Missing: an app-wide switch that leaves fields and editable text alone |
| `editor/kolbox.css:104-106` | The card that asks for media hides while the media browser is open | KOL lacks it | Both are KOL's: `EffectSourceCard` (`data-source-card`) and `MediaPicker` (`data-window="media-picker"`). The rule belongs in the theme beside them |
| `kolbox.lib.css:10-11` | Loads the rich editor's rules and tells Tailwind to read kol-folio | KOL lacks it | Line 10 is normal use. Line 11 is the gap: `kol-sources.css` does not list kol-folio and `kol-folio.css` has no `@source` of its own |
| `src/editor/shell/LiveFilterRows.jsx:45-61` (`LiveFilterRows`) | The old Live Filters menu rows, with hand-set dividers and tick size | unused | A grep for `LiveFilterRows` over the repo finds only its own file, a comment in `MenuBar.jsx:77`, and `engine.js:59`, which takes `useEffectTarget` alone. Keep that hook |
| `src/editor/shell/LiveFilterRows.jsx:66-73` (`AdjustmentRows`) | The old Adjustment menu rows | unused | A grep for `AdjustmentRows` finds only its own definition. `MenuBar.jsx:78` has its own list |
| `editor/params/rolls.jsx:197-218` | `SeedField`, a seed row with a number box | unused | `grep -rn "\bSeedField\b" src` gives its own definition only. The `NumberField`, `SettingsRow`, `LabeledControl` and `controlSize` imports in the file serve only it |
| `editor/labs/Params.jsx:271,274` | The `emptyHint` line of `ParamList`, a quiet sentence when there are no settings | unused | `grep -rn "emptyHint=" src` gives nothing: no caller passes it. If it is wanted again, `RailHint docked` is the part |
| `src/typelab/views/Editor.jsx` 449, 450 | With the Ink tool, the pen nib's oval on each point and the arm to its angle handle | engine | The oval is the pen itself, its width, height and angle in font units, so only the engine can place it. Its three round handles are already `OverlayMark` |
| `src/tune/Rules.jsx` 213 to 220 | Your own parts on the board: the outlines of the circles, rectangles and lines that are dragged | engine | They are the shapes the form is cut from, placed, turned and dragged by the rules engine |
| `src/deck/DeckStage.jsx` 149 to 158 | The bare text field for typing on a slide | engine | It must wear the layer's own font, size, colour, turn and place in slide units, so the words do not move when typing starts |
| `src/pages/DevSwaps.jsx`, `DevNew.jsx`, `DevConstruction.jsx` | The proof pages under `#/dev/`, on the dev server only | engine | Proof pages, not itemised |
| `editor/kolbox.css:15-21` | Loads the JetBrains Mono font | engine | Artwork is set in it (`fx/engine/pipeline.js:54`, `loops/math/expression.js:258`, the type family list `editor/modes/type/families.js:186`). KOL ships no such face and its own mono is TG Rot Mono |
| `editor/styles/kol-editor.css:17-19` | The pointer over a layer is the active tool's | engine | The layers write their own `cursor: move` inline (`editor/generate/GenerateLayer.jsx:78`), and only the canvas knows its tool. It styles no KOL part |
| `editor/styles/kol-editor.css:22` | The pointer over a layer is the pipette while a colour is picked | engine | Same reason; `editor/color/canvasEyedropper.js:70` sets the mark on the stage |
| `kolbox.lib.css:8` | Tells Tailwind to read fxr's own files | engine | Not a gap: only the app can name its own folder |

## The first count, 2026-12-31 (plan 123)

KOL owns every part of the screen, fxr owns its engines. This is the list of what fxr drew by hand on 2026-12-31: 84 parts, each with one mark.

| Mark | Parts | What it means | What happens to it |
|---|---|---|---|
| KOL has it | 35 | A KOL part, prop or default gives the same thing | fxr's drawing is swapped for it |
| KOL lacks it | 24 | The screen needs it and KOL has no way to say it | 14 families, one ticket to KOL each |
| Unused | 9 | Nothing draws it | It is retired |
| Engine | 14 | Artwork, a letter, a slide, a layer, or a mark only the engine can place | It stays |

2 more entries are phone rules, which KOL already has in a ticket: see [Phone rules](#phone-rules).

## After the read

The marks below came from a scan of the code. Each open one was then read against KOL's source, and many changed. This table wins over the rows below it.

| # | Part | Verdict |
|---|---|---|
| 15 | Pen path being drawn | Done: KOL's PathNodeOverlay |
| 16, 17 | Line tool preview, box while a layer is dragged out | Done: KOL's parts with `dashed` (kol-component 0.485.0) |
| 18 | Canvas outline with corner squares | Done: KOL's SelectionOverlay round the page |
| 19, 20, 22, 25, 26, 37 | The swaps nobody sees | Done |
| 29 | Hint lines | Two of seven done; the rest were KOL's already, are never drawn, or would shrink on a phone |
| 43 | Glyph count in the foot bar | Done: `kol-ui-help` |
| 65 | Font size field and its arrow | Done: the arrow is 8, as KOL's own |
| 23, 31, 33, 34, 39, 41, 42, 45 | Small text rows | Not a gap: fxr lays out its own row with KOL's type classes |
| 55 to 59, 68, 72, 73 | Tile grounds, folder glyph, Modulated, source card | Not a gap: fxr fills a slot KOL gives for that |
| 54, 62, 63, 64, 66, 67 | Frame edge in preview, Ink bar, FieldPair columns, tabs | Done: KOL's props (kol-component 0.485.0, kol-shell 0.195.0) |
| 53, 69, 70 | Canvas edge clip, rail section edges | Done: KOL's `CanvasFrame` with `--kol-canvas-zoom`, `RailTweaks line={false}` and `LeftRail`'s own insets (kol-component 0.491.0) |
| 60 | Preview window | Done: KOL's `ModalDialog movable` with an `Output` inside |
| 71 | Drop tint | kol-phrm's ticket `DropZone` |
| 50, 51, 52, 61 | Frame name, metric line names, handle name, finger readout | Done: KOL's `OverlayName`, `ConstructionFrameLine label`, `OverlayMark label` and `PointReadout` (kol-component 0.489.0 to 0.492.0) |
| 21, 27, 28, 32, 35, 36, 40, 46, 47 | Export row, folder star, phone Media, About card, picked picture, folder chip, read-out, relation row, reference row | Done: KOL's parts (kol-component 0.487.0 and 0.488.0) |
| 24, 38, 44, 48, 49 | Clip export error, start picker rows, logo board tooltip, text style field, paragraph buttons | Done: `FieldError`, `OptionRow`, `Tooltip asChild`, `Input`, `ButtonGroup`'s own 8 |
| 30 | Wild button | Out of the list: one button handed to KOL's part |
| 74 to 82 | Unused | Retired |
| 83, 84 | Phone rules | Done: out on KOL 0.485.0, but for the bar's strip in `kolbox.css`; `phone.css` is retired |

## KOL has it

A swap with "yes" in the last column changes the look by more than KOL's own size or corner, so it waits for a word.

A row that is finished says so under What changes. Line numbers are those of the day of the count, before any move. A path in plain type is a file that is retired.

| # | Part | Where | KOL part | How | What changes | Ask |
|---|---|---|---|---|---|---|
| 15 | Pen path being drawn | `src/editor/compose/CanvasArea.jsx` 2314, 2324 | PathNodeOverlay, kol-component `organisms/PathNodeOverlay.jsx` | drawing={{ nodes, cursor }} | The points stay 8 px on the screen at any zoom; today they grow and shrink with it. |  |
| 16 | Line tool preview | `src/editor/compose/CanvasArea.jsx` 2365 | PathNodeOverlay, kol-component `organisms/PathNodeOverlay.jsx` | drawing={{ nodes, cursor }} pointMark="round" | The dashed line becomes solid; the round start dot stays. | yes |
| 17 | Box while a layer is dragged out | `src/editor/compose/CanvasArea.jsx` 2348 | SelectionOverlay, kol-component `utilities/SelectionOverlay.jsx` | variant="area" | The dashed edge becomes solid and the tint goes from 12% to 8%. | yes |
| 18 | Canvas and frame outline with corner squares | `src/editor/compose/FrameChrome.jsx` 65, 77 | SelectionOverlay, kol-component `utilities/SelectionOverlay.jsx` | variant="corners" showLabel={false} | The four filled accent squares become white 6 px squares with an accent edge. | yes |
| 19 | Nib dots | `src/typelab/views/Editor.jsx` 456, 457, 458 | OverlayMark, kol-component `utilities/OverlayMark.jsx` | shape="round" size={8} picked, and size={6} | Done 2026-12-31. None. |  |
| 20 | Turn cursor on the selection | `src/editor/styles/kol-editor.css` 58 | SelectionOverlay, kol-component `utilities/SelectionOverlay.jsx` | none, it reads --kol-cursor-rotate itself | Done 2026-12-31. None: the rule is gone. |  |
| 21 | Picked, dragged and dropped setting row | `src/editor/shell/properties/PaintStack.jsx` 15, 64, 67 | FieldPair, kol-component `molecules/FieldPair.jsx` | selected, onSelect, grip={{ label, onPointerDown, onMove, dragging, drop }} | Not swapped: the Export row is two FieldPairs under one wash, and a press in the 8 px between them picks it today and would drop the pick; a gradient's row and the Labs gradient row are KOL's RailPaintField, which takes no `selected`, `onSelect` or `grip`. |  |
| 22 | Alignment box ground | `src/editor/shell/properties/AutoLayout.jsx` 52 | OriginPicker, kol-component `atoms/OriginPicker.jsx` | no class | Done 2026-12-31. None: the class is gone. |  |
| 23 | Mixed beside a name | `src/editor/shell/generate/ContentScopeAll.jsx` 24 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | hint="Mixed" | The word takes KOL's quiet ink. |  |
| 24 | Clip export error | `src/editor/shell/export/WindowClip.jsx` 40 | FieldError, kol-component `atoms/FieldError.jsx` | children | The words go from 11 to 12 px and a little stronger, and are read out. |  |
| 25 | Line Swell picture ground | `src/editor/shell/lineSwell/LineSwellPicture.jsx` 32 | Output, kol-component `molecules/Output.jsx` | ground="field" | Done 2026-12-31. KOL's corner of 4. |  |
| 26 | File name split button held open | `src/editor/pages/Editor.jsx` 328 | ButtonSplit, kol-component `molecules/ButtonSplit.jsx` | menuOpen | Done 2026-12-31. None: the class is gone. |  |
| 27 | Folder star | `src/editor/pages/Home.jsx` 603 | Toggle, kol-component `atoms/Toggle.jsx` | variant="plain" icon="star" color="starred" size="md" | The outline round the button goes; the yellow is KOL's. | yes |
| 28 | Phone Media screen ground | `src/editor/pages/Library.jsx` 220 | MobileScreen, kol-shell `MobileScreen.jsx` | children | The screen starts at least 8 px lower, under the phone's status bar. | yes |
| 29 | Quiet hint line in a rail | `src/editor/pages/Library.jsx` 222<br>`src/editor/pages/Morph.jsx` 205, 206, 229<br>`src/editor/labs/Generative.jsx` 325, 389<br>`src/editor/labs/Params.jsx` 274 | RailHint, kol-component `organisms/RailKit.jsx` | docked className="kol-ui-help" | Done 2026-12-31 in Generative (2 places): none. Morph's 3 are RailHint already and keep the class, without which the weight goes from 400 to 500. Not swapped: Library, a phone line, 13 px to 11; Params 274, which no caller fills. |  |
| 30 | Wild button | `src/editor/labs/Generative.jsx` 428 | RollScopes, kol-component `organisms/EffectBody.jsx` | Wild as one more scope | None: RollScopes gives its buttons that padding. |  |
| 31 | Shape picker groups | `src/editor/labs/Params.jsx` 176, 179 | AssetGrid, kol-component `molecules/AssetGrid.jsx` | cols={4}, tiles with group | The space between tiles goes from 4 to 8 px. |  |
| 32 | About card | `src/editor/labs/Params.jsx` 414 | AboutButton, kol-component `organisms/EffectBody.jsx` | about={{ kind, engine, dimension, basis }} | The card opens in the middle of the window, not under its button, and the word "still" is lost. | yes |
| 33 | Modulated setting and its source | `src/editor/labs/Params.jsx` 451<br>`src/typelab/GenerateLetter.jsx` 309 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | horizontal text | The name takes KOL's label ink and the source its value type. |  |
| 34 | Modulated setting with a Constant button | `src/typelab/GenerateLetter.jsx` 297 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | horizontal text, the button beside the value | The same as the row above. |  |
| 35 | Picked picture preview | `src/editor/labs/Params.jsx` 563 | Output, kol-component `molecules/Output.jsx` | fit="cover" radius={4} className="size-6" | Not swapped: today the picture can be dragged; Output makes it not draggable. |  |
| 36 | Folder link in the file header | `src/editor/ui/LeftRail.jsx` 29 | Button, kol-component `atoms/Button.jsx` | variant="text" | The underline on hover goes and the word sits in a 24 px button. | yes |
| 37 | Keyframe diamond | `src/editor/params/keyframes.jsx` 124 | RailAct, kol-component `organisms/RailSections.jsx` | variant="ghost" icon label | Done 2026-12-31. None. |  |
| 38 | Start picker rows | `src/editor/app/LabsStartPicker.jsx` 16 | OptionRow, kol-component `molecules/OptionRow.jsx` | as="button" icon trailing | KOL's list row in place of a stretched button; the picked row takes KOL's picked fill. |  |
| 39 | Headings in the Generate window | `src/typelab/GenerateLetter.jsx` 274, 323 | LabeledControlSection, kol-component `organisms/SettingsPanel.jsx` | variant="window" | KOL's heading weight, and 16 px to what is under it. |  |
| 40 | Values read off the font | `src/typelab/GenerateLetter.jsx` 278 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | horizontal text hint={source} | Each row goes from 15 to 24 px high and the source stands beside the name, not at the end. | yes |
| 41 | Type lab layer row title | `src/typelab/LayersPanel.jsx` 33 | LayerRow, kol-component `molecules/LayerRow.jsx` | no class | The active layer's name goes from weight 450 to 500. |  |
| 42 | Read-only value in a rail row | `src/typelab/RailSections.jsx` 39 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | horizontal text | The value takes KOL's value type and loses its 8 px inset. |  |
| 43 | Glyph count in the foot bar | `src/typelab/views/FontView.jsx` 25 | kol-ui-help type class, kol-theme `kol-type-ui-classes.css` | className="kol-ui-help" | One px less line height. |  |
| 44 | Logo board tooltip | `src/tune/Board.jsx` 254 | Tooltip, kol-component `utilities/Popover.jsx` | asChild label | KOL's tooltip in place of the browser's. |  |
| 45 | Rule part row | `src/tune/Rules.jsx` 97 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | horizontal align="end" | The name takes KOL's label ink. |  |
| 46 | Relation row | `src/tune/Rules.jsx` 265 | LabeledControl, kol-component `molecules/LabeledControl.jsx` | size="md" align="end" description | "(could not hold)" moves to a line of its own under the sentence. | yes |
| 47 | Reference row | `src/tune/TuneMode.jsx` 63 | FileRow, kol-component `molecules/FileRow.jsx` | size="xl" tree={false} thumb actions | A 48 px row that lights on hover. | yes |
| 48 | Applied text style field | `src/editor/shell/properties/Typography.jsx` 114 | Input, kol-component `atoms/Input.jsx` | size="xs" slotLeft={Ag} value={name} suffix={size}, no onChange | The size takes KOL's suffix ink. |  |
| 49 | Paragraph glyph buttons | `src/editor/pages/Labs.jsx` 67 | ButtonGroup, kol-component `molecules/ButtonGroup.jsx` | wrap, no class | The space between buttons goes from 4 to 8 px. |  |

## KOL lacks it

| # | Family | Part | Where | What is missing |
|---|---|---|---|---|
| 50 | Names on the canvas | Frame name and its rename field | `src/editor/compose/FrameChrome.jsx` 94, 114 | A name above a frame, with rename on a double click. |
| 51 | Names on the canvas | Metric line names | `src/typelab/views/Editor.jsx` 367 | A name at the end of a guide line. |
| 52 | Names on the canvas | Handle name and value | `src/tune/Rules.jsx` 125 | A name beside a hovered handle; KOL keeps its OverlayTag private. |
| 53 | A frame with no edge, label or fill line | Frame fill shown at the edge | `src/editor/pages/Randomiser.jsx` 201<br>`src/editor/labs/Stage.jsx` 238 | CanvasFrame lets its fill show past the picture; fxr cuts 1 px off. |
| 54 | A frame with no edge, label or fill line | Preview without edge and label | `src/editor/styles/kol-editor.css` 51 | CanvasFrame has no way to hide its edge and its ratio label. |
| 55 | The ground and words of a picture tile | Tile picture on the field colour | `src/editor/labs/FromPicture.jsx` 111<br>`src/editor/labs/LineSwellLabs.jsx` 35<br>`src/editor/ui/PickerEffects.jsx` 27, 31 | AssetGrid and MediaTile have no ground for their picture. |
| 56 | The ground and words of a picture tile | Tile picture on the plain ground | `src/editor/ui/KeepStrip.jsx` 14<br>`src/typelab/GenerateLetter.jsx` 325 | The same, on the plain surface. |
| 57 | The ground and words of a picture tile | Tile picture on the light ground | `src/editor/labs/Params.jsx` 147<br>`src/tune/LibraryPicker.jsx` 28<br>`src/tune/TuneMode.jsx` 64 | The same, on the light construction ground, whatever the theme. |
| 58 | The ground and words of a picture tile | Second line under a tile's name | `src/editor/labs/LineSwellLabs.jsx` 87 | A quiet second line, here the word Still. |
| 59 | The ground and words of a picture tile | Words in an empty tile | `src/tune/Rules.jsx` 320 | Words in a tile that has no picture. |
| 60 | The Preview window | Preview window | `src/editor/play/WindowPreview.jsx` 19, 36, 37 | A small window that floats over the canvas with a head to drag, its own buttons and a live picture. KOL has only the full screen PresentFrame. |
| 61 | Values under a finger | Values above the finger | `src/editor/labs/Stage.jsx` 242 | A readout of names and values that follows the finger. |
| 62 | The ink bar | Ink bar | `src/typelab/InkBar.jsx` 8, 9, 19 | A bar over the canvas with short number fields. TypeInfoBoxes has the same box, key and field, but keeps them private. |
| 63 | Column room in a FieldPair | Room for the keyframe diamond | `src/editor/shell/properties/Sections.jsx` 43 | A way to give the last column more room. |
| 64 | Column room in a FieldPair | Two fields over the whole rail | `src/editor/shell/properties/Typography.jsx` 47 | A way to leave the last column out. |
| 65 | A number field with a presets button | Font size field and its chevron | `src/editor/shell/properties/Typography.jsx` 128, 129 | KOL draws this inside RailSizeRow only; no part gives it to another field. |
| 66 | Closer tabs | Right rail tabs on touch | `src/editor/ui/RightRail.jsx` 15 | A closer side space for a full row of tabs. |
| 67 | Closer tabs | Six effect tabs in the rail head | `src/fx/FxScreen.jsx` 281 | A closer side space and gap for a full row of tabs. |
| 68 | A title glyph you can press | Folder glyph that opens the colour picker | `src/editor/pages/Home.jsx` 642 | The large title takes a glyph, but not one that is a button. |
| 69 | Rail section edges | Rail sections inside a popover | `src/typelab/TunePopover.jsx` 16 | A rail section with no line, set edge to edge in a popover. |
| 70 | Rail section edges | Pages and Layers row inset | `src/editor/kolbox.css` 101, 103 | A side space a section can set for its own rows. |
| 71 | A drop tint | Tint while a file is dragged over the stage | `src/fx/Stage.jsx` 137 | A light tint over a stage while a file is held over it. |
| 72 | A setting that is modulated | Modulated in place of a control | `src/fx/Rows.jsx` 28 | A bound state for a control, with the word in its place. |
| 73 | The source card stands aside | Source card hidden under the media window | `src/editor/kolbox.css` 120 | EffectSourceCard stays up while the media window it opened is over it. |

## Unused

| # | Part | Where | Proof |
|---|---|---|---|
| 74 | Narrow, Cell and Row3 | `src/editor/shell/properties/parts.jsx` 56, 61, 55 | No file uses the three names outside parts.jsx. Retired 2026-12-31. |
| 75 | Pattern rule row, with its bordered box | `src/editor/modes/pattern/RuleRow.jsx` 107, 119, 129, 172, 137 | RuleRow box, from plan 122. Only its rule lists are imported; shell/properties/Pattern.jsx draws its own row from KOL parts. Retired 2026-12-31. |
| 76 | Live or drawn mark | `src/typelab/RailSections.jsx` 45 | Mark is exported and never imported. Retired 2026-12-31. |
| 77 | Old Type canvas, Frame and Specimen | src/typelab/canvas/Canvas.jsx 181, 201, 200, 204, 228, 238, 278, 280, 344, 369, 388, 396, 410, 175<br>src/typelab/views/Frame.jsx 23, 28<br>src/typelab/Specimen.jsx 1 | Nothing imports views/Frame.jsx, and only it imports the other two. Retired 2026-12-31. |
| 78 | Old Files window | src/editor/library/FilesDialog.jsx 91, 124, 141, 144, 156<br>src/editor/library/FilesDialogHost.jsx 20 | FilesDialogHost and FilesDialog are re-exported three times and never rendered. filesDialogStore.js is still used. Retired 2026-12-31. |
| 79 | Old Tuner export window | src/tune/WindowExportFrame.jsx 14<br>src/tune/toDesign.js 1 | Nothing imports WindowExportFrame.jsx or toDesign.js. Retired 2026-12-31. |
| 80 | Hover tip rules | `src/editor/styles/kol-editor.css` 25, 26, 46 | data-kol-tip is written by no file in fxr or KOL. Retired 2026-12-31. |
| 81 | Phone menu edge | `src/editor/kolbox.css` 169 | data-menu-mobile is written by no file in fxr or KOL. Retired 2026-12-31. |
| 82 | Mono counts in Type's left bar | `src/editor/kolbox.css` 135 | KOL's LeftBar rows carry no font-mono class, so the rule meets nothing. Retired 2026-12-31. |

## Engine

| # | Part | Where | Note |
|---|---|---|---|
| 1 | Diagonal while a shape is drawn | `src/editor/compose/CanvasArea.jsx` 2338 | KOL has no plain guide line of this kind; it follows the drag. |
| 2 | Shape builder areas | `src/editor/compose/vector/ShapeBuilder.jsx` 59 |  |
| 3 | Layer shape in its row | `src/editor/shell/layers/LayersList.jsx` 42 | The outline of the layer itself. |
| 4 | Repeat preview | `src/editor/generate/tool.jsx` 163 |  |
| 5 | Generated letters, the grid of them and the proof line | `src/typelab/GenerateLetter.jsx` 201, 203, 205, 209, 232, 243, 282 |  |
| 6 | Text caret on the Type canvas | `src/typelab/TypeScreen.jsx` 999 |  |
| 7 | Letters on the Type canvas | `src/typelab/views/Editor.jsx` 348, 387, 392, 394, 396, 398, 400, 405, 411, 454, 459, 355 |  |
| 8 | Slides | `src/deck/DeckStage.jsx` 125, 149<br>`src/deck/SlideRenderer.jsx` 32, 63 | The slide's own corner of 8 is part of how a slide looks on the stage. |
| 9 | Form on the Tune board | `src/tune/Board.jsx` 116, 210, 215<br>`src/tune/Rules.jsx` 122, 217, 228 | The light ground is the paper the form is drawn on. |
| 10 | Variation picture on the file's canvas colour | `src/editor/labs/Variations.jsx` 65 |  |
| 11 | Moving form | `src/tune/MoveStage.jsx` 50 |  |
| 12 | Type and mark pictures | `src/tune/RailTypes.jsx` 19<br>`src/tune/Rules.jsx` 291<br>`src/tune/TunePanel.jsx` 186 |  |
| 13 | Page paint and cursors on the canvas | `src/editor/color/canvasEyedropper.js` 69<br>`src/editor/compose/CanvasArea.jsx` 2086<br>`src/editor/styles/kol-editor.css` 17, 55 |  |
| 14 | fxr's own setup rules | `src/editor/kolbox.css` 8, 15, 25, 33, 37, 44, 63, 67 | Not a drawing: the two font files, the theme hook, the page's height, ground and text selection. An app sets these itself. |

## Phone rules

| # | Part | Where | Ticket |
|---|---|---|---|
| 83 | Phone rules in kolbox.css | `src/editor/kolbox.css` 78, 89, 146, 161, 176, 184, 195 | PhoneSizesFxrStillSets |
| 84 | Phone rules in phone.css | `src/editor/phone/phone.css` 3 | PhoneSizesFxrStillSets |

## Files by area

The files read for this list, and how many of them, with the style sheets, carry an entry.

| Area | .jsx read | .js read | With an entry |
|---|---|---|---|
| Canvas | 12 | 6 | 3 |
| Editor's rails and windows | 92 | 13 | 20 |
| Labs, Morph and the Randomiser | 27 | 1 | 10 |
| Type | 21 | 1 | 11 |
| Tune and Generate | 8 | 1 | 9 |
| Decks | 8 | 2 | 2 |
| FX and Morfx | 7 | 4 | 3 |
| Home, Media, the frame and the rest | 44 | 70 | 6 |
| All | 219 | 98 | 64 |

Each file with an entry, and the entries' numbers under their mark.

| Area | File | KOL has it | KOL lacks it | Unused | Engine | Phone |
|---|---|---|---|---|---|---|
| Canvas | `src/editor/compose/CanvasArea.jsx` | 15, 16, 17 |  |  | 1, 13 |  |
| Canvas | `src/editor/compose/FrameChrome.jsx` | 18 | 50 |  |  |  |
| Canvas | `src/editor/compose/vector/ShapeBuilder.jsx` |  |  |  | 2 |  |
| Editor's rails and windows | `src/editor/color/canvasEyedropper.js` |  |  |  | 13 |  |
| Editor's rails and windows | `src/editor/generate/tool.jsx` |  |  |  | 4 |  |
| Editor's rails and windows | src/editor/library/FilesDialog.jsx |  |  | 78 |  |  |
| Editor's rails and windows | src/editor/library/FilesDialogHost.jsx |  |  | 78 |  |  |
| Editor's rails and windows | `src/editor/modes/pattern/RuleRow.jsx` |  |  | 75 |  |  |
| Editor's rails and windows | `src/editor/params/keyframes.jsx` | 37 |  |  |  |  |
| Editor's rails and windows | `src/editor/play/WindowPreview.jsx` |  | 60 |  |  |  |
| Editor's rails and windows | `src/editor/shell/export/WindowClip.jsx` | 24 |  |  |  |  |
| Editor's rails and windows | `src/editor/shell/generate/ContentScopeAll.jsx` | 23 |  |  |  |  |
| Editor's rails and windows | `src/editor/shell/layers/LayersList.jsx` |  |  |  | 3 |  |
| Editor's rails and windows | `src/editor/shell/lineSwell/LineSwellPicture.jsx` | 25 |  |  |  |  |
| Editor's rails and windows | `src/editor/shell/properties/AutoLayout.jsx` | 22 |  |  |  |  |
| Editor's rails and windows | `src/editor/shell/properties/PaintStack.jsx` | 21 |  |  |  |  |
| Editor's rails and windows | `src/editor/shell/properties/Sections.jsx` |  | 63 |  |  |  |
| Editor's rails and windows | `src/editor/shell/properties/Typography.jsx` | 48 | 64, 65 |  |  |  |
| Editor's rails and windows | `src/editor/shell/properties/parts.jsx` |  |  | 74 |  |  |
| Editor's rails and windows | `src/editor/ui/KeepStrip.jsx` |  | 56 |  |  |  |
| Editor's rails and windows | `src/editor/ui/LeftRail.jsx` | 36 |  |  |  |  |
| Editor's rails and windows | `src/editor/ui/PickerEffects.jsx` |  | 55 |  |  |  |
| Editor's rails and windows | `src/editor/ui/RightRail.jsx` |  | 66 |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/app/LabsStartPicker.jsx` | 38 |  |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/labs/FromPicture.jsx` |  | 55 |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/labs/Generative.jsx` | 29, 30 |  |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/labs/LineSwellLabs.jsx` |  | 55, 58 |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/labs/Params.jsx` | 29, 31, 32, 33, 35 | 57 |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/labs/Stage.jsx` |  | 53, 61 |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/labs/Variations.jsx` |  |  |  | 10 |  |
| Labs, Morph and the Randomiser | `src/editor/pages/Labs.jsx` | 49 |  |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/pages/Morph.jsx` | 29 |  |  |  |  |
| Labs, Morph and the Randomiser | `src/editor/pages/Randomiser.jsx` |  | 53 |  |  |  |
| Type | `src/typelab/GenerateLetter.jsx` | 33, 34, 39, 40 | 56 |  | 5 |  |
| Type | `src/typelab/InkBar.jsx` |  | 62 |  |  |  |
| Type | `src/typelab/LayersPanel.jsx` | 41 |  |  |  |  |
| Type | `src/typelab/RailSections.jsx` | 42 |  | 76 |  |  |
| Type | src/typelab/Specimen.jsx |  |  | 77 |  |  |
| Type | `src/typelab/TunePopover.jsx` |  | 69 |  |  |  |
| Type | `src/typelab/TypeScreen.jsx` |  |  |  | 6 |  |
| Type | src/typelab/canvas/Canvas.jsx |  |  | 77 |  |  |
| Type | `src/typelab/views/Editor.jsx` | 19 | 51 |  | 7 |  |
| Type | `src/typelab/views/FontView.jsx` | 43 |  |  |  |  |
| Type | src/typelab/views/Frame.jsx |  |  | 77 |  |  |
| Tune and Generate | `src/tune/Board.jsx` | 44 |  |  | 9 |  |
| Tune and Generate | `src/tune/LibraryPicker.jsx` |  | 57 |  |  |  |
| Tune and Generate | `src/tune/MoveStage.jsx` |  |  |  | 11 |  |
| Tune and Generate | `src/tune/RailTypes.jsx` |  |  |  | 12 |  |
| Tune and Generate | `src/tune/Rules.jsx` | 45, 46 | 52, 59 |  | 9, 12 |  |
| Tune and Generate | `src/tune/TuneMode.jsx` | 47 | 57 |  |  |  |
| Tune and Generate | `src/tune/TunePanel.jsx` |  |  |  | 12 |  |
| Tune and Generate | src/tune/WindowExportFrame.jsx |  |  | 79 |  |  |
| Tune and Generate | src/tune/toDesign.js |  |  | 79 |  |  |
| Decks | `src/deck/DeckStage.jsx` |  |  |  | 8 |  |
| Decks | `src/deck/SlideRenderer.jsx` |  |  |  | 8 |  |
| FX and Morfx | `src/fx/FxScreen.jsx` |  | 67 |  |  |  |
| FX and Morfx | `src/fx/Rows.jsx` |  | 72 |  |  |  |
| FX and Morfx | `src/fx/Stage.jsx` |  | 71 |  |  |  |
| Home, Media, the frame and the rest | `src/editor/kolbox.css` |  | 70, 73 | 81, 82 | 14 | 83 |
| Home, Media, the frame and the rest | `src/editor/pages/Editor.jsx` | 26 |  |  |  |  |
| Home, Media, the frame and the rest | `src/editor/pages/Home.jsx` | 27 | 68 |  |  |  |
| Home, Media, the frame and the rest | `src/editor/pages/Library.jsx` | 28, 29 |  |  |  |  |
| Home, Media, the frame and the rest | `src/editor/phone/phone.css` |  |  |  |  | 84 |
| Home, Media, the frame and the rest | `src/editor/styles/kol-editor.css` | 20 | 54 | 80 | 13 |  |

## How it was made

Six readers went through 317 files: every `.jsx` file, and the `.js` files that may build an element. They wrote down 187 pieces drawn by hand, and a search added 13 more. Each was opened in the code, joined with the others of the same part, and held against KOL's source as installed: kol-component 0.484.0, kol-shell 0.194.0 and kol-theme 0.318.0.

49 pieces left the list, for these reasons.

| Reason | Pieces |
|---|---|
| Plain text in a KOL type class and colour | 11 |
| Only layout: space, size or place | 21 |
| A hidden point a KOL menu hangs from | 2 |
| A letter sample in the style's own font | 1 |
| The page or canvas ground in KOL's colour | 9 |
| A pointer shape while dragging | 1 |
| The fxr mark | 2 |
| Drawn by KOL's SelectionOverlay | 2 |

"Unused" was proven by following every import from `src/main.jsx` and by a search for each name. The rules of `src/editor/kolbox.css` and `src/editor/styles/kol-editor.css` were marked one by one with the same marks.
