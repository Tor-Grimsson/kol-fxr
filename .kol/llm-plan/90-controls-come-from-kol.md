# Plan — Controls come from KOL; Home's header and files as Figma's

**Raised:** 2026-12-03, the user, on four screenshots of Home beside Figma's. Points verbatim: *"what is Home + chevron button? it should have the logo in a circle ? did you measure ? GO FUCKING MEASRUE"*; *"are there many local components you are creating like buttons? because those should always come from kol-ds-ui , if its not shipped then you raise it with me and we decide if its a ticket"*; *"figma header and things that are layout not components [f.e. rails and comp of controls] stay in fxr but any controls dropdowns, buttons etc. come from ds"*; *"all dropdowns and menus should come from ds, but content is fxr. these groups are fxr but individually all controls should come from ds"*; *"dont show star by every file, only those who have been starred"*; *"the hover state needs rounding, its clipping"*; *"we dont need to show cog wheel and trash by every row item. just look at figma … thats the reference"*; *"so what do you need to gather those 100 plain and other controls that need to be connected to ds?"*; *"can you wrap this into a /p"*.
**Status:** CLOSED — 2026-12-03, on his word ("close it then"). Every phase built and checked; `pnpm controls` gap 0. Not checked, as the Results say: the tab strip inside the Mac app and the media picker's phone row. Checked after closing, 2026-12-03, on kol-icons 0.76.0: the patch, document, type, tuned form and deck tiles in Home's list (16 by 16, radius 2, each its own colour; `_local/screenshots/158-home-list-every-kind-tile.png`), every screen opened with 0 console errors and no icon without a drawing; the allow list pruned from 64 entries to the 30 that match a hit (the old list is in `_local/retired/009-plan90-allow-list-before-prune/`).
**Shape:** W › phase › list.
**Laws carried:** The line (his ruling): layout is fxr (rails, headers, the groups that compose controls, the div that places them); every control is KOL (buttons, dropdowns, menus, toggles, sliders, inputs, avatars), with fxr's content in it. A control KOL does not ship is raised with him, and he decides if it is a ticket; never built locally meanwhile. Figma's own file browser is the reference for Home; every size is measured from his screenshots or the running app, never by eye. Never touch user-facing text.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900, its numbers set beside Figma's.

## Measured from his screenshots, 2026-12-03 (2x, halved)

| | Figma | fxr now |
|---|---|---|
| Home header button | 32 tall; a round logo of 24 with a 1 px ring, 4 in from the left; gap 9; the name 12 or 13 px semibold (cap height 9); a small chevron, 10 in from the right | 24 tall; "Home" and a chevron, no logo |
| Header to search | 11 | 13 |
| Search | 32 tall, 8 from the rail's edges | same |
| Rows | 32 apart, label 44 from the rail's edge | same |
| Header menu | 232 wide (8 past the search field's right edge), right under the button, radius 12, 1 px border; a round logo of 40 centred at its head with the name under it; rows 24 tall, inset 8, label 44 from the menu's edge | 160 wide, 5.5 under the button, no head |

Table corrected 2026-12-03 from the raw readings (the first draft had 8, 224, 8 and 8 where it now reads 11, 232, 10 and 9).

KOL today: `Avatar` is round at 20, 32, 40, 56 and 96 (no 24, no ring); `WorkspaceSwitcher` is a plain Dropdown (no logo, no menu head).

## W1 — Find every control that is not KOL's

### 1.1 — The sweep
- A script, `scripts/controls.audit.mjs`, lists every hand-made control in `src/`: a plain `<button>`, `<select>`, `<input>`, `<textarea>`, an element with a control role (`button`, `menu`, `menuitem`, `switch`, `slider`, `tab`, `listbox`, `option`, `checkbox`, `radio`), a hand-drawn popover or menu, and a KOL control restyled past its variant (`!` overrides on size or shape). Each hit: file, line, what it is, and the KOL part it should be (from kol-component's exports), or "none shipped".
- Phone code (`src/editor/mobile/`) is listed but not changed: it is frozen until plan 81.
- **Acceptance:** the script runs in under 10 s and writes `_local/tmp/<n>-controls/controls.md`; every hit has a file and line; the 100 plain `<button>` tags counted 2026-12-03 all appear.

- **Results, 2026-12-03:** `scripts/controls.audit.mjs` (`pnpm controls`) sweeps 877 files in 0.3 s and writes `_local/trash/020-controls/controls.md`: 160 hits, all 100 plain `<button>` tags among them, plus 23 `<input>`, 4 `<textarea>`, 19 KOL controls restyled past their variant, 27 in the phone code. Its KOL guesses are rough; 1.2 sorts each by hand.

### 1.2 — The list for his word
- The list goes to him in three parts: swap now (KOL ships it), gaps (KOL ships nothing; one line on what it is and where), and layout (his ruling says it stays fxr). He marks which gaps become tickets.
- **Acceptance:** his word on each gap; the tickets he names filed with `/lobby-ds`, measured, nothing built locally.

- **Results, 2026-12-03:** all 160 hits opened and sorted by hand in `_local/trash/020-controls/controls-review.md`: 36 swap, 44 gap hits in 20 numbered gaps (the Avatar at 24 with its ring and the workspace trigger among them), 19 restyled (12 only place the control, 7 change its look), 14 layout, 16 native, 4 false hits, 27 in the frozen phone code (one phone-rung gap). Four swaps undo plan 64's copies (`AccountMenu`, `OriginPicker`, `ParamBindDot`, the inspectors' `StepList`). Waits on his word on each gap.

### 1.3 — The tickets
- His answers on the 20 gaps, 2026-12-03: the ring is a prop on `Avatar` (1); no "workspace" name in KOL: slots on `MenuTrigger` and `Menu` (2); 32 becomes a control size, on `Button` and the tool tile (3, 4); the field-looking button, the breadcrumb, the gradient bar, the grip, the two-line row, the bare input stand (6, 9, 13, 15, 16, 17); the icon gap is `Input`'s default, not a prop (10); the 20 toggle is a size and an on-ink (8); the rest explained to him and sent on his "send the tickets you need".
- Each ticket is per KOL component, merged (Avatar: 24, ring, remove state; control size 32; OptionRow: selected, second line; Menu: trigger slot and head), checked against kol-component's source that nothing shipped covers it, with fxr's places and measured numbers. Filed with `/lobby-ds`. Nothing built locally.
- **Acceptance:** every gap is in exactly one filed ticket or struck with the KOL part that already covers it; each ticket names the source lines read.

- **Results, 2026-12-03:** 16 tickets filed to kol-ds-ui (receipts in `lobby/outbox/`), read against kol-component 0.395.0; kol-ds-ui's source is the same version, so no newer KOL covers any gap, and no open ticket in either lobby asked the same. `AvatarSize24RingRemove` (1, 19); `ButtonControlSize32` (3, and 4's `TileButton` half); `MenuTriggerLeadingAndMenuHead` (2); `OptionRowKolboxSelectedAndDescription` (7, 17; `selected` already ships, so the ask is its kolbox look); `IconToggle2xsAccentTone` (8); `InputIconGapAndBareVariant` (9, 10); `AccountMenuShowsName` (18); `MediaTilePickVariant` (5); `ButtonFieldVariant` (6); `TabsDocumentPinnedTabAndDragRegion` (11); `TabsRowVerticalWithNote` (12); `BreadcrumbPart` (13); `SwatchStackPickPerChip` (14); `SliderStopsGradient` (15); `ButtonGripPart` (16); `CloseButtonOverMedia` (20). Struck: gap 4's dock slot (`src/editor/shell/frame/ToolRail.jsx:25`), covered by `ToolRailSlot` in kol-shell 0.137.0 (32 square, armed in the accent, lit in the field, its key in the tooltip); fxr dropped kol-shell in plan 64, so it is a swap for 2.1, not a ticket. Gaps 21 to 25, from 2.1's swap pass, the same day: one new ticket, `TagDismissNamedAndReachable` (22); 23 folded into `OptionRowKolboxSelectedAndDescription` (kolbox side padding 8, sans); 25 into `ButtonControlSize32` (the accent icon button keeps its ground under kolbox), with `ButtonSplit iconOnly`'s fixed 22 glyph and missing filled ground (gap 4's `SplitButton`); the chip's 36 by 20 against fxr's 51 by 24 into `AccountMenuShowsName`. Struck: 21, `CopyButton` already takes the caller's name, since its rest props land on `ActionButton` after its own `label` (`molecules/CopyButton.jsx:22-38`, `ActionButton.jsx:89, 127`), so `<CopyButton text label="Copy" />` reads "Copy"; 24, KOL's `TreeRow` draws the twisty as its own part with `onToggle` (`molecules/TreeRow.jsx:116-126`), and fxr's `TreeRow` is plan 64's copy of it, so the swap is the copy going back (its twisty is unreachable by Tab, noted in the Tag ticket as the same pattern).

## W2 — Swap to KOL

### 2.1 — Every control KOL ships
- Each "swap now" hit replaced by its KOL part with fxr's content; the layout around it kept.
- My calls, on his "as you see fit": plan 64's four copies (`AccountMenu`, `OriginPicker`, `ParamBindDot`, `StepList`) go back to KOL's parts, since his ruling now is that every control is KOL's; a swap never changes a label (where KOL's part would, its label prop carries fxr's words, or the swap waits as a gap); the 7 forced styles that change a control's look are dropped where KOL's look stands, or join a ticket.
- The sweep learns the forced styles it missed (5 lines found by hand) before the check is built on it.
- **Acceptance:** the audit's "swap now" count is 0 outside the phone code; a check (`src/controls.check.mjs`) fails on a new plain `<button>` or `<select>` outside the allow list (layout hits he ruled fxr's, and the phone code).
- **Results, 2026-12-03:** 21 of the 36 swap hits went to KOL, Home's folder glyph was already `Button variant="bare"`, 14 wait as gaps: `Button` (crash screen), `Link` (sign in, Find), `Textarea` (file rail note), `Menu` (OpenType features), `MenuTrigger` (the writer's menu bar), `SettingsDisclosure` (generator Advanced; settingsParts' copy dropped), `IconToggle` and `Button` (params/Timeline, not mounted), `Button` (two zoom readouts), `ColorSwatch` (Swatches, None now KOL's unset mark), and `OriginPicker`, `ParamBindDot`, `StepList`, whose copies are in `_local/retired/003-plan90-kol-copies/`. Left as gaps, each measured or read: `AccountMenu` (KOL's chip 36 by 20, fxr's 51 by 24: gap 1); the accent mark (KOL's accent icon button draws no fill under kolbox: new gap 25); `SplitButton` (glyph, shift, ground, and the frozen phone landing uses it: gap 4); the effect type trigger (gap 2); `CopyButton` (its name, 21); `Tag` (dismiss unnamed and off the keyboard, 22); four `OptionRow` rows (16 a side in mono, 23); `TreeRow`'s twisty (a button in a button, 24). Forced styles: `px-2!` and `pl-2!` became `Input preset="rail"` (the field's text box 4 narrower on the right), Preview's `border-0! text-text!` and ten icon buttons' `text-text!` dropped (KOL's oq-64 ink at rest, Preview 2 wider); the gap 2 and 3 ones stand. The sweep reads whole tags now (it found the 5 plus Home's Create, Deck's and Write's `size-8!`, four zoom `pl-1!` and a `size-5!` twisty, the last five listed UNRULED for his word); `scripts/controls.allow.json` holds the rulings; `pnpm controls`: swap 0, gap 72, allowed 37, frozen 27. `src/controls.check.mjs` fails on a probe `<button>`. The Library's right-press menu gained Settings (opens the file rail; Delete was there). Build, checks, docs green; 14 screens at 1440, 0 console errors. Gaps 21 and 24 swapped after the ticket pass struck them: the docs' code block draws `CopyButton label="Copy" confirmLabel="Copy"` (fxr's word in both states), and every tree row is KOL's `TreeRow list` again (Layers, the lab picker, Find's page heads, Write's library rail, the fonts window), plan 64's copy in `_local/retired/004-plan90-treerow-copy/`; both out of the allow list, both names on the ownership list, the rails doc updated. Measured on two `vite preview` builds at 1440, dark and light: rows identical in height (32 tree, 28 sm), indent (8, 32 at depth 1), label x (52, 76; 6 on sm), twisty (20 square at 4,6), type glyph (16 at 28,8, oq-48 at rest), radius 4, selected fill and weight (550 dark, 500 light), hover fill; KOL's adds a transparent 2 by 14 bar on the selected row, unseen. Write's library rail lists no documents on a preview build, so its sm rows were read in the fonts window. The copy button is 32 square (was 28) in the same 36 bar (2 from its top, was 4; 4 from the right), at rest a 2% ground and 72% ink (was none and the muted ink), hover 8% (was 4%), the copied check and the clipboard as before. `pnpm controls`: swap 0, gap 70, allowed 37, frozen 27. Build, checks, docs green; 0 console errors. Pictures `_local/screenshots/124` to `149`.

## W3 — Home as Figma's

### 3.1 — The header
- The header button as measured: round logo, name, chevron, 32 tall; the logo is KOL's `Avatar` (24 and the ring are a gap, raised in 1.2); the head's layout is fxr's.
- The menu as measured: 232 wide, right under the button, radius 12; its head the logo at 40 and the name; KOL's `Menu`, fxr's rows.
- **Acceptance:** at 1440, the button 32 tall with the logo 24 round, 4 from its left; the menu 232 wide, at most 1 under the button, its head logo 40; the numbers within 1 px of the table above.

### 3.2 — Files: the star only where starred
- A file shows its star only when it is starred, as Figma's list (a filled star in the row's margin); an unstarred file shows none at rest, and an outline star in the same place on hover, pressed to star (Figma's hovered row shows it). First read what Home's top-right Star button stars today, and keep it. Starring stays where it is: the Star button in the file's own header (Figma's top right).
- **Acceptance:** in Recents with 3 files, one starred, exactly one star is drawn at rest.

- **Results, 2026-12-03:** the top bar's Star stars the folder on screen (disabled elsewhere), kept as it was. Rows (`src/editor/layout/Table.jsx`) and cards (`src/editor/ui/FileCard.jsx`) draw KOL's `IconToggle` (outline `star`, solid `star-solid`) only on a starred file. Measured at 1440 on `vite preview`, Recents with 3 files, one starred: list at rest 1 star (was 3), on hover of an unstarred row 2 (the solid one and one outline), a press stars it (starred 1 to 2); grid at rest 1 (was 3), on hover 2. 0 console errors, dark and light. Pictures `_local/screenshots/100` to `109`.

### 3.3 — Files: no cog and bin on every row
- The Settings and Delete buttons leave the card's foot (`src/editor/ui/FileCard.jsx`) and the list's rows (`src/editor/layout/Table.jsx`); both stay in the file's right-press menu and on the keys (Delete), as Figma's. Verify the menu holds both before removing; on a coarse pointer (no right-press) the buttons stay, since the phone code is frozen.
- **Acceptance:** at rest and on hover, no row and no card draws a cog or a bin; Delete and Settings are in the right-press menu of a file.

- **Results, 2026-12-03:** the right-press menu had Delete but no Settings; Settings added (one file only, as Rename; opens the file rail, checked). Menu now: Rename, Settings, Duplicate, Move to, Star, Delete. The cog and bin draw only on a coarse pointer (`pointer-fine:hidden` on the card's foot, the list's actions gutter only when `(pointer: fine)` fails; the Size column stays). At 1440: 0 cogs and 0 bins at rest and on hover, list and grid (were 3 and 3); the Delete key trashes the selected file. The Library uses the same card and list and its menu has no Settings, so on a desk its cog is gone with no other way in: its menu needs the row (`src/editor/pages/Library.jsx:283`, not touched here).

### 3.4 — Files: the hover fill rounded, not cut
- Find the cause first (which box cuts the fill, read in Playwright) and name it in the Results line.
- The list row's hover fill takes the row's radius and sits inside the list with room on both sides, so nothing clips it.
- **Acceptance:** the hover fill's corners are rounded (radius read in Playwright) and its box lies wholly inside the list's scroll box.

- **Results, 2026-12-03:** cause: the row's grid was inset 32 at the right (`mr-8`) and 0 at the left, so the fill started on the scroll box's own left edge (x 240, the box `[data-file-list]` with `overflow-y: auto`, which makes its x overflow clip too), flush against the rail's hairline, square (radius 0). Fix at the row: `ml-2` and `rounded-control`, the star column 33 to 25 so the names stay at 273 under the title. Read on hover: radius 4, fill 248 to 1408 inside the scroll box's 240 to 1440 (8 left, 32 right).

### 3.5 — Search: the overlay at Figma's size
- Raised 2026-12-03 on the live Editor's search beside Figma's quick actions: *"what is going on here? did it just break? it didnt look like this? … basically the text is wayy to big"*.
- Cause: the overlay is KOL's `CommandOverlay` (grouped build), which fixes its field at `size="lg"` (44 tall, 16 type) and its rows at `size="lg"` (40 tall, 14 type) with no prop to change either (`CommandOverlay.jsx:604`, `:638`). Read off his two screenshots at one scale, Figma's field and rows are about 32 tall with 13 type; ours are about 1.3 times that.
- Measure Figma's overlay properly first (field, tabs, group title, row, icon, type, width, radius), then a ticket to kol-ds-ui for a `size` on `CommandOverlay` (or its kolbox sizes set to the measured ones); fxr changes nothing locally.
- **Acceptance:** at 1440 the Editor's search field and rows measure within 1 px of the Figma numbers written here, type included.

- **fxr as drawn, 2026-12-03** (1440, `vite preview`, kol-component 0.398.0): the overlay 576 wide, radius 12; the field 44 tall, 12 in at the sides, type 16/22 at 500; the tabs 36 tall, type 11/16 at 450; a row 40 tall, radius 4, 12 in at the left, type 16/22 at 450; the list 320 tall.
- **Figma as drawn, 2026-12-03** (the live editor's DOM in Chrome, Cmd+K): the window 586 wide, radius 13; the field 570 by 32, 8 in, radius 5, text from 44, type 13/22 at 450; the tabs 24 tall, 8 under the field, radius 5, type 11/16 (550 lit); a group's title 11/16 at 450, 16 in; a row 570 by 32, 8 in each side, radius 5, glyph 24 at 12, label from 44, type 13/22 at 450. fxr's field is 12 taller, its rows 8 taller, its type 3 bigger.
- **Results, 2026-12-03:** ticket `CommandOverlayKolboxSizes` filed to kol-ds-ui with both sets of numbers. Waits on its return; fxr changes nothing locally.
- **Results, 2026-12-03, on its return** (kol-component 0.402.0, kol-theme 0.246.0): `src/editor/search/ModalSearchHost.jsx` passes `size="md"`. At 1440: panel 586, radius 13; field 570 by 32 at 8, radius 5, text at 44, 13/22 at 450; tab track 24; rows 570 by 32, 32 apart, radius 5, label at 44, 13/22 at 450. Equal to Figma's. Not measured: the 8 between field and tabs, a group title's 16 inset. Closed.

### 3.6 — The dock's corner
- Raised with it: *"this is too rounded right?"* on the Editor's dock.
- Measure the dock's radius and Figma's toolbar radius from his screenshots and the running app, find where the radius is set (fxr's kolbox tokens or KOL's `ToolPalette`), and set it at that one place; if it is KOL's, a ticket.
- **Acceptance:** the dock's radius equals Figma's measured radius, read in Playwright.

- **fxr as drawn, 2026-12-03:** the dock is 48 tall with radius 13, set in one place, fxr's own layout: `rounded-(--kol-radius-13)` on `[data-kol-dock]` (`src/editor/shell/frame/ToolRail.jsx:42`).
- **Results, 2026-12-03:** Figma's toolbar read in the live editor's DOM (`toolbelt--root`, role toolbar): 48 tall, radius 13, 12 from the window's foot. fxr's dock: 48 tall, radius 13. Equal, so nothing changed. If it still reads too round to him, it is a look to rule, not a mismatch with Figma.

### 3.7 — A press away lets go
- Raised 2026-12-03 on the Editor's Page opacity field, its caret still blinking after a press elsewhere: *"clicking away from anything should descelect., f.e. here is the input text indicator blinking... if i click anywhere away, it should not be in focus anymore. thats a global thing, pretty stnadard"*.
- Find the cause first: which surfaces swallow the press so the field never blurs (the canvas and the rails' empty ground are the likely ones: a `preventDefault` on pointer down, or a ground that cannot take focus). Fix it once, at the frame every screen shares, not per field: a press on anything that is not a text field or its own popover blurs the field in focus and commits its value as Enter does; the same press still does its own work (picks a layer, starts a drag).
- Global: every screen (Editor, Home, Labs, Monitor, Write, Type, Tuner, Deck) and every window and popover.
- **Acceptance:** on each screen, with a field in focus, a press on the canvas, on a rail's empty ground and on another control each leaves `document.activeElement` off that field and its typed value committed; a check walks the screens in Playwright.

- **Results, 2026-12-03:** built. Cause: the canvas's overlays stop the press (a press at the canvas's top edge reached no `mousedown`), so the browser never moved focus; the rails and the canvas's middle already let go. Fixed once: `src/editor/lib/pressAway.js`, a capture-phase `pointerdown` on the document mounted in `src/main.jsx`, blurs the field in focus unless the press is in the field, its own label, or a list or menu; a document's own text keeps its caret (Write's source, the type lab's recipe, a slide's text). The press still does its work. `src/pressAway.check.mjs` holds the rule. Walked at 1440: the Editor's Page opacity with a typed value, a press on the canvas, the canvas's top, each rail's ground and Export: 5 of 5 let go with the value kept; Type, Tuner, Deck and Monitor let go; Write hands focus to the document; Home's search still opens a pressed result and Cmd+K still takes a pressed row. Not walked: Labs and the Randomiser (no field on screen at rest), windows and popovers.

### 3.8 — Files: a colour tile per file kind
- Raised 2026-12-03 on Home's list (a bare outline glyph by every file) beside Figma's Create row and its file list (each kind a small filled square, the glyph in white): *"Im gonna need color containers for different file types"*, then on Figma's list rows: *"you see ? wrap to /p"*.
- Measure first, mine to do, in Figma's live file browser (the DOM in Chrome, as 3.5 was; his word: *"yes you can you have chrome you can measure"*): the tile's size, corner, the glyph's size and ink, its gap to the name, in the list row, the grid card and the Create row. Off his 2x screenshots the tile reads about 16 square; that is a reading, not the measure.
- The tile is a control, so it is KOL's: a ticket to kol-ds-ui for a kind tile (a filled rounded square, a glyph in the on-colour, the fill a prop), with the measured numbers. Nothing drawn locally meanwhile.
- One colour per kind, all eight: design, motion, patch, document, type, tuned form, deck, morph. The colours are mine to pick (his word, 2026-12-03, asked for his pick: *"I dont give a shit"*): eight fills from KOL's palette, told apart at a glance, white glyph readable on each; the eight drawn in one picture in `_local/screenshots/` when built, for the record, not for a pick.
- Where it draws: Home's list rows (`src/editor/layout/Table.jsx`), the grid cards (`src/editor/ui/FileCard.jsx`), the Create menu and the search panel's file rows; the Library uses the same row and card. A folder keeps its own glyph and colour.
- **Acceptance:** at 1440 every file row and card draws its kind's tile, its size and corner within 1 px of Figma's measured tile; 8 kinds, 8 different fills, each the colour he picked; no file row draws a bare outline glyph.

- **Figma's tile, measured 2026-12-03** (its live file browser's DOM in Chrome): 16 by 16, radius 2, the glyph white inside the 16 box; in the Create row 16 in from the button's left, the label 8 after it; in a grid card the name 12 after it. Fills: Design rgb(12,140,233), FigJam rgb(138,56,245), Slides rgb(246,80,9), Spec rgb(102,119,153).
- **The eight, picked:** design blue, motion purple (a randomiser file with it), morph teal, patch green, document neutral, type project red, tuned form orange, deck yellow; KOL's palette keys, drawn light and dark in `_local/screenshots/154-file-kind-colour-tiles.png`.
- **Ticket:** `IconFramePaletteColorAnd16` filed to kol-ds-ui (KOL's `IconFrame` has no palette fill and no 16 square). Waits on its return.

- **Results, 2026-12-03, on its return** (kol-component 0.404.0, kol-theme 0.248.0): `kindIcon.js` holds `KIND_COLOR` and `kindTile`; the tile is KOL's `IconFrame size="3xs"`. Walked at 1440 on a built copy: 14 list rows, the grid cards, 7 Create rows, the search rows and the Library's rows each draw a tile 16 by 16, radius 2, glyph 12; the name 12 after it in rows and cards, 8 in the menu and search (Figma's 12 and 8). Fills by kind as picked (dark: blue rgb(131,165,152), purple rgb(211,134,155), teal rgb(142,192,124), green rgb(184,187,38), neutral rgb(146,131,116), red rgb(251,73,52), orange rgb(254,128,25), yellow rgb(250,189,47)). A folder keeps its glyph. 0 console errors. Pictures: `_local/screenshots/155-home-kind-tiles-list.png`, `156-home-kind-tiles-create-menu.png`. Not seen in a list: a patch, document, type, tuned form and deck file (the sample set has none); their tiles are seen in the Create menu.

### 3.9 — Files: each kind's icon, from one list
- Raised 2026-12-03 on Home's Create menu: *"no way 'file' is a computer monitor?/? motion is globe? is this AS PER the identity 'docs'?"*, then on the icon set's page in Figma: *"there are so many fucking icons, please dont pick BULLSHIT"*. The picks below got his *"sure wrap to /p"*.
- Cause: Home keeps its own list of kind icons (`MARK_ICON`, `src/editor/pages/Home.jsx:73`) beside the switcher's (`src/editor/nav/spaces.js`), which the docs' Names and icons page reads. The two disagree on a design file (`desktop` against `file`), and nothing stops them drifting.
- The picks, from kol-icons 0.75.0, candidates drawn in `_local/screenshots/152-file-kind-icon-candidates.png`: design `pen-nib` (was `desktop`); motion `keyframe` (was `globe`); document `file-text` (was `file-pen`); tuned form `drafting-compass` (was `bezier`); patch `rack-h`, type project `type`, deck `presentation`, morph `swap` kept.
- One list of kind icons, read by Home's rows and cards, the Create menu, the rail's places, the search panel's file rows; `MARK_ICON` goes. The docs' Names and icons page keeps reading the switcher's list for screens.
- Ruled 2026-12-03, on Figma's own switcher: *"File is just the active editor view regardless of file type"*. The switcher is not touched: File keeps `file`, and every screen keeps its own icon. A screen's icon and a file kind's icon are two things, so two lists: `spaces.js` for screens, one list of kind icons for files.
- The list lives in one new file, `src/editor/files/kindIcon.js`, keyed by a file's type; a randomiser file keeps `refresh` (not among the picks); a type with no entry draws the design icon. Its readers: `src/editor/pages/Home.jsx` (rows, cards, the rail's places, both Create menus, the search rows) and `src/editor/tabs/TabsDocument.jsx` (a tab's icon).
- 3.8's tiles draw these glyphs.
- **Acceptance:** `MARK_ICON` has 0 uses in `src/`; the Create menu's rows and a file of each kind in the list draw the picked icon, read by name in Playwright (8 kinds, 8 names as listed); the switcher's icons read the same before and after.

- **Results, 2026-12-03:** `src/editor/files/kindIcon.js` is the list; `MARK_ICON` has 0 uses in `src/`. The Library's marks (`src/editor/library/files.js`, a third copy found on the way) read it too. Seen on a built copy: Home's rows draw the pen nib, the keyframe and the swap by kind. The glyph's name cannot be read from the DOM (the set draws a bare svg), so the 8 by name are checked in the list, not in Playwright.

### 3.10 — The switcher: Home, File and Settings only
- Raised 2026-12-03 on Figma's own switcher (the mark, a rule, the file, three of its tools, a rule, one more) and its logo menu: *"we add to that 'home icon' and 'settings icon', others can be accessed from the logo … and we'd have space for potential other use"*.
- The switcher draws three tiles: Home, File, Settings. File is the open editor whatever the kind of file in it (3.9's ruling), lit on every screen that holds a file.
- The other screens (Media, Library, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner, Deck) leave the switcher and open from the logo's menu, which lists every screen today (`appRows` in `src/editor/ui/MenuMain.jsx`, the row labelled "Chromes", read from `src/editor/nav/spaces.js`), and from Home, where a file opens in the screen that made it.
- `spaces.js` stays the one list of screens; a screen says whether the switcher draws it. The menu, Cmd+K and the docs' Names and icons page keep reading the whole list.
- Decided, no text renamed: the menu row keeps its label "Chromes"; Library and Media open from the menu only.
- As the code stands: `Switcher` in `src/editor/KolboxView.jsx` passes every screen of `SPACES` as `items` and Settings as `FOOT`; Home draws no switcher (plan 88 1.1), so the Home tile shows on every other screen and leads back. Settings stays the foot row it is.
- The File tile is lit when the screen shown holds a file (the Editor, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner, Deck); on Library and Media no tile is lit. A press on the lit File tile does nothing; from Library or Media it opens the Editor.
- Measure first, mine to do in Chrome on Figma's live editor (his word: *"yes you can you have chrome you can measure"*): tile size, gap, the rules, where the last group sits, set beside fxr's. Nothing waits on him for it.
- Docs: `docs/documentation/01-frame/01-app-strip-and-addresses.md` and the pages that list the switcher's tiles; the docs still say "app strip" where the name is the switcher.
- **Acceptance:** at 1440 the switcher holds exactly 3 screen tiles (Home, File, Settings), read by name in Playwright on the Editor, Labs, Monitor and Library (Home draws no switcher); each of the other 10 screens opens from the logo's menu in one pick, 10 of 10; on Labs the File tile is lit, on Library none is.

- **Figma's switcher, measured 2026-12-03** (the live editor's DOM in Chrome): column 49 wide with a 1 line at the right; mark 32 at 8, 8, radius 5; a rule 16 by 1 at y 48; rows 48 by 40 from y 56, glyph box 24; a second rule at y 224, 8 under the last row, its row at y 232. fxr's: 49 wide, mark 32 at 8, 8, rows 48 by 40 from y 56. Equal. One difference kept: Figma's last tile sits under a second rule, fxr's Settings at the foot (y 856), as it was.
- **Results, 2026-12-03:** `spaces.js` marks Home and File `switcher: true`; `Switcher` in `KolboxView.jsx` draws those and lights File where a file is held. Walked on a built copy at 1440: the Editor, Labs and Monitor read Main menu, Home, File (lit), Settings; Library and Media the same with none lit; Home no switcher. A press on the lit File on Labs stays on Labs; the Home tile lands on Home (14 rows). From the logo's menu, Chromes: 10 of 10 screens open in one pick. 0 console errors.

## W4 — When KOL's release returns

### 4.1 — Bump, the header, the gap swaps
- Bump `@kolkrabbi/*`; build 3.1's header and menu on the shipped parts; swap every gap hit to its part; the audit's gap count goes to 0 outside the phone code.
- **Acceptance:** 3.1's line, and `pnpm controls` reports 0 gaps and 0 swaps outside the phone code.
- **State, 2026-12-03:** all 17 tickets returned (kol-component 0.396.0 to 0.398.0, kol-shell 0.138.0). Bumped: kol-component 0.395.0 to 0.398.0, kol-theme 0.240.0 to 0.243.0. Nothing swapped yet; the work is 4.2 to 4.8, and this phase closes when they do.

### 4.2 — The header on the shipped parts (builds 3.1)
- `AvatarSize24RingRemove`: `Avatar size="24" ring` is the header's logo; `onRemove` with `removeLabel` on the Profile picture.
- `MenuTriggerLeadingAndMenuHead`: the header button is `MenuTrigger` with `leading`, `chevron` and `size`; its menu is `Menu` with `head` (`MenuHead`, the logo at 40 and the name). RightRail's title menu drops its overrides.
- KOL kept the label at the UI text 11/16/500; Figma reads 12 or 13 semibold. His call, not changed here.
- **Acceptance:** 3.1's line; `pnpm controls` lists 0 hits for gaps 1, 2 and 19; RightRail's title menu carries no `!` override.

- **Results, 2026-12-03:** built. Home's header is `MenuTrigger size="lg" chevron` with `leading` an `Avatar size="24" ring` holding the `fxr` mark at 16; its menu is `Menu minWidth={232} offset={0}` with `MenuHead` (the mark at 24 in a 40 disc, "Home" under it). Measured at 1440 on `vite preview`: the button 32 tall (was 24), the logo 24 round, 4 to 5 from the button's left; the menu 232 wide, 0 under the button; the head logo 40. RightRail's title menu and the effect type trigger are `MenuTrigger chevron` with no override; the Profile picture is `Avatar onRemove`. The rail title now reads KOL's 11/16 at 500 (was 14). Gaps 1, 2 and 19: 0 hits. This closes 3.1.

### 4.3 — Buttons
- `ButtonControlSize32`: `h-8!` and `size-8!` dropped on the seven call sites for `size="lg"`; `TileButton` goes to KOL's `Button`; the accent marks in Editor, Randomiser and LeftRail go to the accent icon `Button`; `SplitButton` becomes `<ButtonSplit iconOnly variant="action">`.
- `ButtonFieldVariant`: the five field-looking buttons in the properties rail's FieldPair slots become `Button variant="field"`.
- `ButtonGripPart`: the labs step rows draw `ButtonGrip` with `usePointerSort`.
- `CloseButtonOverMedia`: the output view's close becomes `CloseButton variant="media"`.
- `IconToggle2xsAccentTone`: the eye and lock toggles become `IconToggle size="2xs" tone="accent"`.
- **Acceptance:** `pnpm controls` lists 0 hits for gaps 3, 4, 6, 8, 16, 20 and 25; at 1440 each swapped control's box is within 1 px of its size before the swap; fxr's own `TileButton` and `SplitButton` are in `_local/retired/`.

- **Results, 2026-12-03:** built but three hits. Swapped: `size="lg"` on Create, Share, Export and the panel-left buttons (Home, LeftRail, Tuner, Type, Deck, Write); the accent marks in Editor, Randomiser and LeftRail (`Button variant="accent" iconOnly="wave"`); the tab strip's Create and Search tabs (`Button size="lg"`); the five field buttons (`Button variant="field"`); the labs grip (`ButtonGrip`, `usePointerSort`); the output view's close (`CloseButton variant="media"`); the eye and lock (`IconToggle size="2xs" tone="accent"`). At 1440 the layers rail's 86 controls read the same boxes before and after, hover included; Export is 60 wide (was 52: lg pads 12, fxr forced 8). Left, each in 4.9: Home's View options and Star, and `SplitButton`. `TileButton.jsx` and `SplitButton.jsx` are not retired: the frozen phone landing imports both.

### 4.4 — Fields, rows and tags
- `InputIconGapAndBareVariant`: Home's search drops `gap-2.5! pl-2!`; the three rename and time fields become `Input variant="bare"`.
- `OptionRowKolboxSelectedAndDescription`: the six hand-drawn lists and the four rows of gap 23 (Params, Styles, HomeRail's two search rows) become `OptionRow`, with `description` where a second line stands.
- `TagDismissNamedAndReachable`: `src/editor/home/RailFile.jsx`'s Chip becomes `Tag onRemove`.
- `AccountMenuShowsName`: the rail foot's two buttons become one `AccountMenu showName`; fxr's `src/editor/nav/AccountMenu.jsx` is retired for KOL's.
- **Acceptance:** `pnpm controls` lists 0 hits for gaps 7, 9, 10, 17, 18, 22 and 23; the tag's remove button is reached by Tab and named "Remove <tag>"; the rail foot draws one button.

- **Results, 2026-12-03:** built but four hits. Swapped: Home's search (no `!` left); the frame and layer rename fields (`Input variant="bare"`: the layer's rename draws no box now, 43 wide at its text where the old field was 166 with an outline); `OptionRow` in Styles, the expression examples, the paint popover's style row and Home's search rows (the file row with `description`, 54 tall, was 48); the file rail's tags (`Tag onRemove`); the rail foot, one `AccountMenu showName` in its full form (one button, 24 tall, its menu above it), since `compact showName` under kolbox draws the caret's disc over the name. fxr's `AccountMenu.jsx` is in `_local/retired/005-plan90-w4-header-rows/`. Styles' rows now sit 8 in (were 16) and their second text is KOL's mono hint. Left, each in 4.9: the timeline's time cells, the layer effects rows, the type lab's layer rows, the media picker's phone row.

### 4.5 — Tabs
- `TabsDocumentPinnedTabAndDragRegion`: fxr's tab strip becomes `TabsDocument` with the Home tab `pinned`, `dragRegion` and the inset before the first tab.
- `TabsRowVerticalWithNote`: the generator window's steps become `TabsRow orientation="vertical"` with each tab's note.
- **Acceptance:** `pnpm controls` lists 0 hits for gaps 11 and 12; in the Mac app the window still drags by the strip's empty space; up and down keys move the generator's steps.

- **Results, 2026-12-03:** the generator's steps are `TabsRow orientation="vertical"` with each tab's note (gap 12: 0 hits; the window was not opened in the walk, so the keys are unwalked). The tab strip is not swapped (gap 11, in 4.9): KOL names each close "Close <file name>" where fxr's reads "Close tab".

### 4.6 — Colour and media
- `SliderStopsGradient`: the gradient stop bar becomes `SliderStops`.
- `SwatchStackPickPerChip`: the colour window's fill and stroke chips become `SwatchStack onPick`.
- `MediaTilePickVariant`: the twelve picture tiles become `MediaTile variant="pick"`.
- **Acceptance:** `pnpm controls` lists 0 hits for gaps 5, 14 and 15; a press on the bar adds a stop and a drag 32 off removes it; a chip press picks its paint and the arrow still swaps.

- **Results, 2026-12-03:** the gradient bar is `SliderStops` (gap 15: 0 hits; arrow keys move a stop now). Five tiles are `MediaTile variant="pick"`: Assets' Images and Logos, the media picker's folder and file tiles, the Tuner's library. Not swapped, in 4.9: the colour window's chips (gap 14) and seven tiles (gap 5). The paint popover and the pickers were not opened in the walk; their sizes are unmeasured.

### 4.7 — The breadcrumb — TALK
- `BreadcrumbPart` came back as kol-shell 0.138.0's `Breadcrumb`, not a kol-component part. fxr dropped kol-shell in plan 64, so the swap of the two hand-made breadcrumbs means taking kol-shell back as a dependency. The same holds for the dock's slot (`ToolRailSlot`, struck in 1.3). His word on kol-shell returning before either is swapped.
- Ruled 2026-12-03: he asked kol-ds-ui to move `Breadcrumb` to kol-component; its agent is on it. The two breadcrumbs wait on that release, then swap from kol-component with no kol-shell. Only the dock's slot still hangs on kol-shell.
- **Results, 2026-12-03:** it shipped the same hour as kol-component 0.399.0; bumped. The media picker's path is `Breadcrumb` ("Media" as text, the bucket and each folder a button, the last the page). The Media page's path in the top bar is not swapped (in 4.9).
- **Acceptance:** on his yes: `pnpm controls` lists 0 hits for gap 13 and the dock slot, both drawn from kol-shell.

### 4.8 — Close out
- The gap entries leave `scripts/controls.allow.json`; each receipt in `lobby/outbox/` and its row in `lobby/INDEX.md` marked adopted; docs corrected in the same change as each swap.
- **Acceptance:** `pnpm controls` reports 0 gaps and 0 swaps outside the phone code (4.7's hits aside until his word); build, checks and docs check green; 0 console errors on the 14 screens at 1440.

- **Results, 2026-12-03:** `scripts/controls.allow.json` 90 entries to 78; `pnpm controls`: swap 0, gap 23 (was 70), allowed 37, frozen 27. The 17 receipts and their ledger rows say what was adopted: 9 whole, 6 in part, 2 not. `src/ownership.check.mjs` knows the seven new parts. Checks, docs check (139 docs) and the build green; 18 screens and states walked at 1440 on two `vite preview` builds, 0 console errors. The 23 gap hits left are 4.9's, the dock's slot, and the phone landing's two files.

### 4.9 — What KOL's parts did not fit
- Each is a hit left hand-made because the shipped part would rename a control, crop its picture or change its size. His word on each: a ticket, or it stays fxr's.
- The tab strip (gap 11): KOL's close reads "Close <file name>", fxr's "Close tab"; no middle-press close.
- The colour window's chips (gap 14): KOL's names ("Fill color", "Stroke color", "Swap colors", "Clear color") against fxr's ("Fill", "Stroke", "Swap fill and stroke", "None"); 16 round against 20 square.
- Seven picture tiles (gap 5): `MediaTile` pick is square and takes no aria-label; slides are 16:9, Line Swell 3:2, the type lab's glyph tile holds its caption inside.
- Home's View options and Star (gap 3): an icon-only outline `Button` draws no line under kolbox.
- `SplitButton` (gap 4): its menu passes `groups` with checked rows; `ButtonSplit` takes plain `items`.
- The timeline's time cells (gap 9): `Input variant="bare"` is 6 characters wide at least; a cell holds one digit.
- The layer effects rows and the type lab's layer rows (gap 7): `OptionRow` hides `leading` from a screen reader; these hold a checkbox and a named mark. The media picker's phone row is 56 tall; OptionRow gives 54 or 62.
- The rail foot's chip: `AccountMenu compact showName` under kolbox draws the caret's disc over the name; the full form is used meanwhile, with no chevron.
- The Media page's path (gap 13): the top bar's type is 13/22, 16 apart; KOL's `Breadcrumb` is 11/16, 4 apart.
- Export at lg is 60 wide, was 52.
- The dock's slot: kol-shell's `ToolRailSlot`; fxr has no kol-shell.
- **Acceptance:** his word on each line; then `pnpm controls` reports 0 gaps outside the phone code.

- **Results, 2026-12-03:** his word: "so you have been waiting for WHAT ???? whats the problme?", so each went out as a ticket, 10 here and 3.5's: `TabsDocumentCloseLabelAndMiddlePress`, `SwatchStackLabelsAndSquareChips`, `MediaTilePickAspectAndName`, `ButtonIconOnlyOutlineKolbox` (Export's width in it), `ButtonSplitMenuGroups`, `InputBareNarrowAndUnit`, `OptionRowLeadingReachable`, `AccountMenuCompactShowNameCaret` (a defect), `BreadcrumbTopBarSize`, `ToolRailSlotToComponent`. Receipts in `lobby/outbox/`. Each swap waits on its return.

- **Results, 2026-12-03, the 11 returns** (kol-component 0.402.0, kol-theme 0.246.0): gap hits 23 to 7; `pnpm controls` reads swap 0, gap 7, allowed 37, frozen 27. Swapped: the dock's slot (`ToolRailSlot` from kol-component, 32 by 32, radius 4; fxr's own retired), the time cells (`Input variant="bare" minChars={1}`), the Preview and the phone landing's Open (`ButtonSplit variant="action"` with `groups`; `SplitButton.jsx` retired to `_local/retired/006-plan90-49-returned/`), the Home rail's foot (`AccountMenu compact showName`: picture, caret, name, nothing over anything), `Breadcrumb size="lg"` (media picker, and `BrowserTopBar` for Home, Library and Media: 13/22 at 450, 16 to the slash), Home's two icon buttons with no forced size, Export `narrow` (52.5 wide), six `MediaTile` tiles, two `OptionRow` rows, `SwatchStack variant="square"`, the search window (3.5).
- **Looks that changed with KOL's parts:** the time cells' unit is in the ink and against the value (was muted, 2 apart); Decks' picked slide is the accent tint (was an accent ring), its grid caption 11/16 UI text (was mono 10/14 muted); the colour window's Swap and None are KOL's small marks in the stack (were two 24 Buttons), chips 20 (were 28); the type lab's lit layer row is the accent tint, 8 in (was 6); Home's lone crumb is white (was muted); the Tuner's tile gains 4 padding and a hover fill.
- **Still hits, 5 tickets filed 2026-12-03:** `TabsDocumentTrailingSlot` (the tab strip, 4 hits), `MediaTileNameInsideColumn` (the type lab's glyph tile), `OptionRowFitsControl24` (the layer effects row), `ToolRailSlotFilledAndGlyphSize` (`TileButton`), and `InputBareUnitQuiet` (the time cells' unit, a look not a hit).
- **Not walked:** the media picker's phone row (the built copy has no media).

- **Results, 2026-12-03, the last 5 returns** (kol-component 0.403.0, kol-theme 0.247.0): `pnpm controls` reads swap 0, gap 0, allowed 37, frozen 27. The tab strip is KOL's `TabsDocument` (checked with the Mac app's flag faked, not in the Mac app), the type lab's glyph tile `MediaTile`, the layer effects row `OptionRow height={24}`, the phone landing's tiles `ToolRailSlot` (`TileButton.jsx` retired), the time cells' unit quiet again. Looks that changed: tab close buttons 24 (were 20), Create 24 (was 32), a file tab 134 wide (was 128) at weight 450, the lit tab KOL's wash; layer effects labels all white (were muted but the picked one), 8 in at the sides; the type lab's lit glyph tile and the landing's open mark in KOL's accent.

## Order
1.1 → 1.2 → 1.3 (tickets out) → 2.1 beside 3.2, 3.3, 3.4 → 3.5, 3.6 (measure, then ticket), 3.7 → W4 with 3.1 when the release returns. Then 3.9 (the kind icons, one list), 3.10 (the switcher's three tiles), then 3.8: measure, his pick of the colours, the ticket, the build on its return. Docs in the same change: Home's header and files (`02-home-and-library/`), the names and icons page, and a short rule doc on the layout/control line in `00-overview/`.
