# Plan — After the tickets: the File screen walk, Home's head, then Figma

**Raised:** 2026-12-05, the user: *"list rest of plan thats open"*, then *"ok wrap to /p"*. The points are what plan 94 left open once its tickets came back: his walk of the File screen (plan 94 W6, his words kept verbatim below, pictures `_local/tmp/043-plan-94-references/06` to `20`), the Figma sync (plan 94 W5), and the known issues of the 2026-12-04 session log.
**Status:** W1 to W3 DONE; W4's Figma screens NOT done — 2026-12-05. His finding after this was called done: the screens in the fxr file were composed by hand and partly link to retired masters on the library's `_trash` ("Button kolbox"), and a box count could not see it. Plan 96 (`96-the-editor-screen-in-figma-read-whole.md`) replaces step 4.1. What was written before that finding: W1 to W3 are built and measured in the built app; build, checks, controls (gap 0) and docs:check green; every ticket is returned and adopted (kol-theme 0.255.0, kol-component 0.407.0, kol-icons 0.80.0, kol-framework 0.76.0). Figma: the library's kolbox masters are published on six passes; the fxr file's deck head, five Home screens and the editor's frame-selected screen are on them, audit clean, 147 of 158 measured boxes within 1px (the 11 that are not are named under 4.1). The three law departures are in the laws and the audit. Each phase's Results line says what is and is not done.
**Shape:** W › phase › list.
**Laws carried:** Layout is fxr, every control is KOL. No local patch on a KOL control: a gap in KOL is a ticket (his word 2026-12-05: *"these are ds components with overwrites?"*; fxr is kolbox's only app, so the skin's defaults carry it). A number comes from Figma's own page read in Chrome, or his picture laid over the built one, never from reading it by eye. A doc is corrected in the same change as the code it describes. He does not mind 1px.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, `pnpm checks`, `pnpm docs:check`, `pnpm controls`), then Playwright against `vite preview` and his own words; the built capture laid over Figma's or his picture, working pictures in `_local/tmp/`.

**Where the tickets left things, 2026-12-05:** fxr is on kol-theme 0.253.0, kol-component 0.406.0, kol-icons 0.78.0. The nine plan 94 tickets, `RowWeightRenameListRow` and `KolboxDefaultsFxrStillSets` are closed and adopted; fxr sets nothing on the Home menu, the pills, the right rail's fields or the account chip. A hovered menu row is the solid blue and a row with its submenu open is dim (plan 94 6.8, his second point: done by KOL). The Home label stays 550 (ruled "no" 2026-12-04). Measurements: `_local/tmp/047-nine-tickets-return/`.

## W1 — The File screen, his walk of 2026-12-04

### 1.1 — A selected layer shows on the canvas

- His words: *"a shape called background is selected but nothing on the canvas shows it selected"* (picture 06); Figma draws the selection box, its four handles and the size label (picture 07). *"is background a special layer? is it different from any other vector shape? it shouldnt, background color also usually is just set on the frame."*
- Cause: Background is special in the code. `BackgroundLayer` in `src/editor/compose/LayerRenderer.jsx` draws it apart from the other layers, so the selection overlay never sees it.
- Background is drawn and selected by the same code as a rectangle, or it is gone and the colour is the frame's fill. Which of the two is found by reading what else depends on the layer type (saved files, export, the Layers list).
- Acceptance: selecting Background in the Layers list draws a selection box with four handles and a size label, the same element count and classes as a selected rectangle; a file saved before the change opens with the same picture (pixel equal).
- **Results, 2026-12-05:** built. A selected Background draws KOL's `SelectionOverlay` round what it fills (its frame, else the page): the box, four handles and the label `1080 × 1350` on the Poster draft sample (`_local/tmp/048-plan-95/bg-selected.png`). NOT done: Background is still its own layer type, not a rectangle, so its handles size nothing (it always fills its frame); turning it into a rectangle means migrating saved files and the export, not started. No saved file changes, so the pixel-equal test does not apply.
- **Finished, 2026-12-05:** Background is a rectangle. A file's `background` layer opens as the rectangle the Rectangle tool draws, named Background, at its frame's box and turn with its colour (`src/editor/compose/background.js`, check `background.check.mjs`). In the built app the five Home samples that hold one open with it selectable, W and H in the rail, and typing W 500 resizes it (`bg-resized.png`). Before against after with nothing selected (`bgpx.mjs`): equal but for a 1px ring at the frame's edge, which the old layer left uncovered and the rectangle covers. The export drew the full frame before and does now.

### 1.2 — One frame icon

- His words: *"why are you using another frame icon in the layer then we already have in the toolbar?"* (pictures 08 and 09).
- Cause: not looked into. kol-icons 0.78.0 made `layer-frame` an alias of `frame`, which may already close it.
- Acceptance: the Layers row of a frame and the dock's Frame tool draw the same icon name, and the same path data in the built app.
- **Results, 2026-12-05:** built. The Layers row drew `hash`; it now draws `frame`, the dock's. Read in the built app: both draw `M3 6H21|M3 18H21|M18 3V21|M6 3V21` (`tip.mjs`). `src/editor/pages/Editor.jsx`.

### 1.3 — Enter goes into a frame

- His words: *"enter doesnt enter frame content like figma."*
- Cause: no key is bound for it (`src/editor/state/keymap.js`).
- Acceptance: with a frame selected, Enter selects its children; Shift+Enter selects the parent; neither fires while a field has focus. The shortcuts sheet and `docs/documentation/04-editor/` list both.
- **Results, 2026-12-05:** built. Frame selected, Enter: both rectangles selected; a rectangle selected, Shift+Enter: the frame (`file.mjs`). The handler leaves fields, windows and menus alone, as the path Enter beside it. Listed in the shortcuts sheet (`keymap.js`) and `docs/documentation/04-editor/04-tools-and-the-dock.md`.

### 1.4 — No focus line on a mouse press, in fxr's own parts

- His words: *"for the i dont know what number of time i say this, FUCKING FOCUS RING!! what is the issue? why is it always coming up? figma does not have it."* (picture 10, the line round the Background row).
- Ruled 2026-12-05: a ring on Tab only, none after a mouse press, none on a control focus returns to. KOL's controls hold this since kol-theme 0.252.1.
- Cause, what is left: fxr's own rows and buttons (the Layers rows, NavRow, the switcher, the dock) each carry their own focus rule and have never been walked.
- Acceptance: a script opens every screen, presses every focusable element with the pointer and reads its computed outline and box-shadow: 0 rings. The same walk by Tab finds a ring on each. Any KOL control that fails is a ticket, not a patch.
- **Results, 2026-12-05:** built, and the cause was not fxr's own parts. Chrome rings no control on a pointer press, but rings the one still holding focus as soon as any key follows, KOL's and fxr's alike: 311 controls pressed on Home, File, Type and Deck, 0 rings on the press, 273 after one key (`focus.mjs`). Now `<html>` carries `data-pointer-focus` from a pointer press until Tab, and one rule draws no ring while it is set (`src/editor/lib/pointerFocus.js`, `src/editor/kolbox.css`). After: 0 rings in 311 presses with a key after each; Tab rings (Home's bell, 1px solid). Text fields keep their own look. Asked of KOL as row 9 of `SelectionHeadSplitAndFigmaGaps`. The Tab walk was read on one control, not every one.
- **After the ticket, 2026-12-05:** KOL carries it (kol-theme 0.254.0, kol-component 0.407.0, kol-icons 0.79.0, kol-framework 0.76.0). `main.jsx` calls kol-framework's `installPointerFocus()`; fxr's `pointerFocus.js` and its rule are in `_local/retired/093-pointer-focus/`. Re-walked: 311 presses with a key after each, 0 rings.

### 1.5 — Collapse layers is Figma's icon

- His words: *"its not this icon, thats a flip icon, we want collapse icon, same as figma"* (picture 11 Figma's, picture 12 built).
- Since 2026-12-05 the button draws KOL's `collapse-layers` (kol-icons 0.78.0), which kol-ds-ui drew from picture 11. Not yet laid over it.
- Acceptance: the built button's icon laid over picture 11 at the same size is within 1px on every edge. A difference is a ticket to kol-icons.
- **Results, 2026-12-05:** measured, not matched. Built glyph 12.5 by 10 in a 16 box; picture 11's 14 by 10: 1.5 narrow. Row 5 of the ticket (low, by his word on 1px).
- **After the ticket, 2026-12-05:** kol-icons 0.79.0 draws it 13.5 by 10 (27 by 20 at 2x) against picture 11's 14 by 10. Matched within 1px.

### 1.6 — The align and flip icons are KOL's filled ones

- His words: *"we have filled version variants of those icons we should be using here"* (picture 13).
- Cause: plan 94 2.1 drew eight outlined glyphs and registered them inline in `src/editor/shell/properties/Sections.jsx` (`align-guide-*`, `flip-axis-*`).
- KOL's filled names take their place; the inline set is retired to `_local/retired/`.
- Acceptance: no icon is registered inline in `Sections.jsx`; the six aligns and two flips each resolve to a kol-icons name; `grep -rn registerIcons src` lists no align or flip.
- **Results, 2026-12-05:** built. The six aligns are KOL's `align-*-solid`; the flips are `flip-horizontal` and `flip-vertical`, since KOL has no filled flip. No icon is registered inline in `src` (`grep -rn registerIcons src`: nothing). The inline set is in `_local/retired/092-inline-align-flip-icons/`.

### 1.7 — Auto layout is Figma's

- His words: *"auto layout options and icons are missing. this is not right, it looks like this"* (picture 14 built, picture 15 Figma's: four direction buttons with their icons, wrap, W and H with their modes, the nine-point alignment box with its marks, the gap field with its menu, the two padding fields with their icons, the three buttons at the right, Clip content).
- Cause: not looked into. First step is a table here, picture 15's controls against what the section draws and what the layout engine supports, before any build.
- A control KOL lacks (the nine-point box, a field with a mode menu) is a ticket first.
- Acceptance: every control in picture 15 is in the section with its icon; each control's box read from Figma's page in Chrome equals the built one within 2px; each control changes the frame's layout when used (one script line per control).
- **Results, 2026-12-05:** partly built. Picture 15 against the section and the engine:

| Picture 15 | Built now | Left, and why |
|---|---|---|
| The head's button, lit | `layer-autolayout`, lit while on; a press turns it off | |
| Four flows in one strip | Free form (off), Vertical, Horizontal, Grid dimmed | Grid: the engine lays none. The four icons are the nearest KOL names (ticket row 6) |
| Wrap at the row's right | a toggle on the horizontal flow | |
| W with a mode menu, H with a mode tag, resize to fit | as before: plain W and H and two dropdown rows | KOL has no field with a mode menu or a tag (row 7) |
| Nine-point box with marks, two rows tall | KOL's `OriginPicker`, nine dots | row 8 |
| Gap with a menu (Auto) | the gap field | the engine has no space-between; the field shape is row 7 |
| Two padding fields, the button at their right | both, and Individual padding opens one field a side | |
| The three buttons at the right | Wrap and Individual padding | alignment settings: nothing behind it in the engine |
| Clip content | in the Layout section, as before | Figma has it here; not moved |

Each built control changes the frame in the built app (`al.mjs`, `al.txt`: 8 of 8 that should). Boxes were not read against Figma's page in Chrome. `src/editor/shell/properties/AutoLayout.jsx`, `docs/documentation/04-editor/08-auto-layout.md`.
- **After the ticket, 2026-12-05:** the three rows that waited on KOL are built. W and H are KOL's `InputMode`: hugging, each reads its number quiet with the tag Hug; the tag opens Fixed and Hug (Fill on a member); Fixed gives the chevron and the frame resizes (`adopt.mjs`). The two dropdown rows are gone. The alignment box is `OriginPicker flow`, 88 by 56, the picked point drawn as bars. The four flows are `flow-free`, `flow-vertical`, `flow-horizontal`, `flow-grid`. Still not built: Grid (no engine), the gap's Auto menu (no engine), resize to fit and alignment settings buttons, Clip content's place. Boxes were read in the built app, not against Figma's page in Chrome. Picture `_local/tmp/048-plan-95/adopt-layout.png`.
- **Finished, 2026-12-05:** every control of picture 15 is in the section and works. W and H sit in the section while auto layout is on (the Layout section is gone then, Figma's), Resize to fit at their right sets both to hug; the gap carries its menu (the number, Auto: the members spread over a fixed size); the settings button opens First on top and Last on top; Grid lays columns (a Columns field, the row gap); Clip content closes the section. Engine: `gapMode`, `cols`, `stacking` in `src/editor/compose/autoLayout.js` with checks. In the built app 18 of 18 presses change the frame (`al2.mjs`, `al2.txt`; a mode switch alone moves nothing, as it should), 0 console errors. Against picture 15 at 2x: the head button, the flow strip (184 by 24), W and H (88 by 24), the alignment box (88 by 56), the gap level with its first row, the padding row and the three right-hand buttons all sit within 1px, rows 32 apart as Figma's (`al2.png`). Read from his picture of Figma, not from Figma's live page. Five icons are the nearest KOL names, ticket `IconsAutoLayoutFiveMore`. A group's W and H stay in its Layout section.
- **Icons, 2026-12-05:** kol-icons 0.80.0 shipped the five (`resize-to-fit`, `gap-between`, `padding-horizontal`, `padding-vertical`, `padding-individual`); swapped in, 18 of 18 controls still change the frame.

### 1.8 — The head's boolean is a split button, its labels sit under

- His words, 2026-12-05: *"wrong component and the labels are in the way. figma does it right placing labels under so its not in the way. its also supposed to be a split button, what are we using??"* (pictures: built, the label over the layer's name; Figma's, the label under, the button and its chevron one split).
- Cause: the head drew two separate `Act` buttons (the row's 16 icon button) side by side, and their labels opened where the layout engine put them, over the title.
- The boolean is KOL's `ButtonSplit` in its icon shape (`variant="action"`); every head action's label opens under it.
- Acceptance: in the built app the boolean is one `.kol-btn-split--action` with two halves; each head action's label box lies wholly below its button and never crosses the title's box. A size KOL's split lacks is a ticket.
- **Results, 2026-12-05:** partly built. The boolean is one `ButtonSplit variant="action"` (1 `.kol-btn-split--action`, two halves) on both heads. Mask and Edit object open their labels under (button to 117, label from 123). NOT matched: the split's own two labels still open left, over the title (label 93 to 117 beside the button), since `ButtonSplit` has no placement; and it is 32 tall beside 24 buttons. Rows 1 and 2 of the ticket; fxr does not patch it.
- **After the ticket, 2026-12-05:** matched. The split passes `size="sm"`: main 24 by 24, chevron half 16 by 24, level with the head's 24 buttons; both its labels open under (button to 117, label from 123) with no prop, kolbox's default. Picture `adopt-head.png`.

### 1.9 — The head's icons are Figma's size and fill

- His words, 2026-12-05: *"look at icons in figma vs. ours, small and incorrect fill"* (Figma's: the half-filled mask, the filled boolean squares; built: three outlined circles, an outlined boolean, in a 16 box).
- Cause: the head used `Act`, sized for a row (a 16 box), and the outlined names `blend` and `boolean-unite`.
- The head's buttons are KOL's kolbox icon button at its own size; mask is `mask-solid`, the boolean its `-solid` name. Figma's Edit object (a square with four corner nodes) has no KOL icon: a ticket.
- Acceptance: each head button's box and glyph box read in the built app equal Figma's head within 2px (24 and 16); the mask and boolean glyphs carry a filled path.
- **Results, 2026-12-05:** built but for one icon. Head buttons 24 by 24 with 16 glyphs (were 16 boxes); mask is `mask-solid`, the boolean `boolean-*-solid`, both with a filled path. Edit object is still `vector-nodes`: KOL has no square with corner nodes (row 3).
- **After the ticket, 2026-12-05:** Edit object draws kol-icons' `edit-object` (a square with a round node on each corner). All three head icons are now Figma's.

## W2 — Home's head and search

### 2.1 — The head's button is a bell, the chevron is Figma's size

- His words: *"put a bell icon not inbox icon and the chevron is too big"* (picture 16 built, 17 Figma's).
- Cause: plan 91 2.2 took his earlier word (*any icon but a bell*) and drew `inbox`; the chevron is KOL's MenuTrigger glyph, 6 by 3 where Figma's reads 5.2 by 3.1, so size alone does not explain it. Its stroke is measured side by side.
- Acceptance: the button draws kol-icons' bell; the chevron's box and stroke width read from picture 17 equal the built one within 0.5px. A difference in the chevron is a ticket to KOL's MenuTrigger.
- **Results, 2026-12-05:** the bell is drawn (kol-icons `bell`, 16). The chevron is not matched: built 7 by 4 with its stroke (62 lit pixels at 2x), picture 17's 5 by 3.5 (36). `MenuTrigger` has no size for it: row 4 of the ticket.
- **After the ticket, 2026-12-05:** the chevron is matched with nothing passed: 10 by 7 lit at 2x, 33 pixels, against picture 17's 10 by 7, 36.

### 2.2 — A menu's group label is Figma's

- His words: *"look at section label 'current account' and 'community' do we account for any such section labels?"* (picture 20).
- KOL's kolbox Menu label is 11 / 16 at 450, 16 in, 24 high since kol-theme 0.252.0, built from the ticket and not yet measured in fxr against picture 20. Whether Home's menu gets a labelled group stays as ruled (plan 94 2.3: no).
- Acceptance: the account menu's label ("Not signed in") laid over picture 20's label: type size, weight, colour, inset and the space above and below each within 1px.
- **Results, 2026-12-05:** read, nothing to change. Built label "Not signed in": 11 / 16 at 450, 178 grey, 16 in from the panel's edge, row 24. Picture 20's labels sit 16 in at the same size by eye; it was not laid over pixel for pixel.

### 2.3 — The search field is Figma's

- Cause: plan 94 1.1 matched the panel and its rows but not the field. Its corners are 5 against Figma's 8 and its icon 18 against 24, and the corner test was taken out of `_local/tmp/042-plan-94-home/check.mjs` to let it pass.
- The corner test goes back in. The field is KOL's Input (`size="md" preset="rail"`), so the numbers are a ticket if KOL has no size that draws them.
- Acceptance: the field's corner radius is 8 and its icon box 24, read in the built app; `check.mjs` carries both tests and passes.
- **Results, 2026-12-05:** built. Both search fields take corners 8 and a 24 glyph through the Input's own variables (`--kol-input-r`, `--kol-input-icon`). `_local/tmp/042-plan-94-home/check.mjs` carries the corner and icon tests again: ALL PASS (field 364 by 32, 8px, icon 24).

## W3 — Left over in the session log

### 3.1 — The Type tile takes yellow

- Cause: since kol-theme 0.252.0 the kolbox palette's `blue` is Figma's blue. Plan 91 3.1 gave Type the `blue` key when it was grey green (his word: *"make new type the currnet 'file' color"*), so Type and Design both draw `#0c8ce9`.
- Decided 2026-12-05: Type takes `yellow` in `KIND_COLOR` (`src/editor/files/kindIcon.js`). The law there is eight kinds, eight fills, and yellow is the one palette key no kind uses; the grey green is no longer a key, and a hex of fxr's own would be a local patch.
- Acceptance: no two kinds but Motion and Randomiser (one screen family) share a fill, read from the create pills and the file rows in the built app; `docs/documentation/02-home-and-library/01-home.md` names yellow for Type.
- **Results, 2026-12-05:** built. Type's tile reads 250, 189, 47; Design 12, 140, 233; no two kinds share a fill but Motion and Randomiser. The doc names yellow.

### 3.2 — The deck's grid toggle takes the rail toggle's place

- Ruled 2026-12-04 (plan 94 2.4); built with the grid toggle beside the rail toggle instead.
- Acceptance: the deck head holds the grid view toggle where the rail toggle was; the rail toggle is in the rail's own head; one button in each place.
- **Results, 2026-12-05:** built. The head's buttons are the project split and Grid view, nothing else; a press shows the grid, a second returns; `[` hides and shows the rail (`rest.mjs`).

### 3.3 — Rotate and Scale are on R and S

- He approved R and S (plan 94 3.2); they are on F and D. If R or S is taken in Type's keymap, the clash is named here and ruled, not worked round.
- Acceptance: in Type, R selects Rotate and S selects Scale; the dock's tooltips, the shortcuts sheet and `docs/documentation/14-type/02-tools-and-keys.md` say the same.
- **Results, 2026-12-05:** built. R picks Rotate, S Scale, F Rectangle (Glyphs' key for its primitives; R was Rectangle's). The keys sheet in Type opens on `?`, since S is Scale's; the sheet and `docs/documentation/14-type/02-tools-and-keys.md` list all four.

### 3.4 — The three label colours come from KOL

- Cause: brown, magenta and light gray in `src/typelab/views/GlyphCell.jsx` are hex values nobody measured; KOL's palette has no such keys, so they are a local patch.
- Decided 2026-12-05: the twelve labels stay, as Glyphs has twelve (plan 91: Type follows Glyphs). The three are measured from Glyphs' own label colours, light and dark, and filed as one ticket to kol-ds-ui for three palette keys; on return `GlyphCell.jsx` reads the keys and the hex values go.
- Acceptance: the ticket carries the six measured values and where each was read; after the bump no hex colour is left in `GlyphCell.jsx`, and each of the twelve labels in the built app equals Glyphs' within 2 a channel.
- **Results, 2026-12-05:** NOT done but for the ticket. Row 10 of `SelectionHeadSplitAndFigmaGaps` asks for the three keys; Glyphs' own values were not measured, so the row carries the three hex values fxr draws today and says so. `GlyphCell.jsx` is unchanged.
- **After the ticket, 2026-12-05:** kol-ds-ui answered no until measured: it wants Glyphs' own six values (brown, magenta, light gray, light and dark) and will make them `--kol-palette-brown`, `-magenta`, `-light-gray`. Still NOT done: nobody has measured Glyphs.
- **Measured, 2026-12-05:** Glyphs 4's own framework was asked (`+[GSGlyphsInfo labelColors]`, under the light and the dark appearance, `_local/tmp/048-plan-95/glyphs-labels/`). The twelve are the same in both; brown 166,122,51, magenta 250,92,171, light gray 191,191,191, which are fxr's three hex values to the channel. Filed as `PaletteGlyphsLabelColours` for the three keys. Left: on its return `GlyphCell.jsx` reads the keys. The other nine draw KOL's palette, not Glyphs' values (the table is in the ticket).
- **Done, 2026-12-05:** kol-theme 0.255.0 carries `--kol-palette-brown`, `-magenta`, `-light-gray`. `GlyphCell.jsx` reads them and holds no hex colour. In the built app the three draw 166,122,51, 250,92,171 and 191,191,191, Glyphs' own to the channel (`labels.mjs`). The other nine are KOL's palette, not Glyphs' values, so the line's "each of the twelve within 2 a channel" holds for these three only.

### 3.5 — Plan 93's check fails at the Settings row

- Cause: plan 94 1.5 added a Settings row to Home's rail; `_local/tmp/038-plan-93/check2.mjs` still counts the rows as they were.
- Acceptance: `check2.mjs` passes with the row counted.
- **Results, 2026-12-05:** fixed. The check skipped nothing and pressed the Settings row as a place; it now leaves that row out. ALL PASS.

## W4 — Figma follows, last

Waits until W1 to W3 are built. The plans call the file `fxr--kol`; he says that is not its name, so its name is read from Figma before anything is written.

### 4.1 — The fxr Figma file is brought in step with the code

- Everything plans 93, 94 and this one change is drawn: Home's head and menu, the lit rail row, the three tops, the create buttons, All folders, Trash, the play triangle, the search panel, and what W1 to W3 build.
- Acceptance: each touched frame's numbers read from Figma equal the built screen's within 1px; the file's audit is clean on the touched roots.
- **Results, 2026-12-05:** NOT started. Read only: the file (key `uaSKxmR49yOgWg9c3fTwpi`) has pages Frame, Panels and seven screen pages; its name does not come back from Figma's API (it reads "Document"), so the name is still his to say. Its Home screen `57:9625` is the shape from before plan 93 (the large title with the folder glyph, a Create button, Share, the star, no create pills, no arrows, no lit row, no kind tiles; picture `_local/tmp/048-plan-95/figma/home-before.png`). So 4.1 is a redraw of the ten Home screens and then File, Deck and Type from new measured masters, not a touch-up. The Figma protocol runs that on the Figma agent in the background; this run was ruled no agents.
- **Figma agent, 2026-12-05:** the deck head is drawn, in a new section "Deck, head after plan 95" (`264:2750`; Deck `264:2751`, Deck, New slide `264:2753`): its one button at 248,12, 24 by 24 with a 16 glyph, the built one at 249,12. Home and Editor are NOT drawn: the library has no master matching the code for the create pills, the 24 nav arrows, the search field (corners 8, 24 icon), the yellow kind tile (library 255,227,46, code 250,189,47), the 32 Home trigger, `play`, the 24 split, `edit-object`, the filled mask and boolean icons, the flow icons, the InputMode tag and the 88 by 56 alignment box. They wait on 4.4's masters and on the library being published (his click). Audit on the Editor page: the new section passes; 1 error and 3 warnings are on his own Screens section `55:4553`, untouched. Pictures `_local/tmp/048-plan-95/figma/049` to `051`.
- **After his publish, 2026-12-05:** the library update is accepted in the file. Home is drawn in a new section `270:7261`, five screens 1440 by 900: Home `270:7262` (arrows, crumb, search field 8,48 224 by 32, rows from 90 every 32, table head 248,113 1160 by 39, all within 1px of the built screen), Main menu `275:17159`, Search `275:17226`, All folders `275:17293`, Trash `275:17360`. Audit on the new sections: 0 errors. NOT matched yet, no local copies made: Button lg 39 against 32, Dropdown 26 against 24, MenuRow 38 against 24 (the screens used the default Menu), OptionRow 58 against 48, pills 2 to 4px off, Input md without its field fill, no Tag chips, no small tab chips (Trash's tabs), three icons. The Editor's selected-frame state (section `276:12529`) is NOT drawn yet. Both are on a further pass.
- **Editor, 2026-12-05:** "Editor, frame selected" `280:1533` is drawn (the Layers frame row with the frame icon, Position with filled flips, the Auto layout section whole: flows 183 wide with Wrap, W and H with their tags and Resize to fit, the alignment box 88 by 56 with the gap and settings level with its first row, padding, Clip content; picture `figma/055`). NOT done: its rows are 26 high and 34 apart where the built ones are 24 and 32, because the published ButtonGroup, InputMode and MenuTrigger are 26; its rows are plain frames since FieldPair has no trailing slot; Fill, Stroke, Effects and Export are not drawn. A frame shows no selection head in the code, so none is drawn there. Audit on both new sections: 0 errors, 0 warnings. The library's third pass fixed Button (24, lg 32), Dropdown xs, OptionRow 48, the pill's label and Input md's fill; a fourth pass is on the rest. All of it waits on his next publish.
- **After his second publish, 2026-12-05:** every instance in the three new sections is on the published masters (305 swapped, 1255 instances, none unlinked); audit on all three: 0 errors, 0 warnings. Editor `280:1533`: Fill, Stroke, Effects and Export are drawn; the Auto layout rows are 24 high and 32 apart on FieldPair, InputMode, ButtonGroup and OriginPicker. NOT within 1px: the Position rows are 26 and 34 (FieldPair's empty trailing slot hugs to 26), so Rotation sits 2 low and Auto layout 3 low; from Appearance down everything is 5 high (ToggleCheckbox is 16 where the built control is 24); the frame trigger is 9 right and 6 wide; the fill row is 151 against 156 (ColorInputRow has no opacity part and no colour property); Appearance's Blend button (the paint-drop glyph, one button) was added after: the eye is at 1380 and Blend at 1408, as built. 3 of about 43 measured boxes are within 1px. Home `270:7261`: rail rows, table rows, Button lg 32, Dropdown 24 and OptionRow 48 are within 1px; the create pills are 2 to 3 left; Main menu is on Menu kolbox=true with 24 rows but its panel is 160 by 338 against 224 by 362 (the master's width is fixed); Search stays a PopoverPanel as the code draws it, filter rows within 1, file rows 11 high because the label row is 24 against 35. No local copies were made over any gap; the five masters are on a fifth library pass, and its result needs one more publish (his click). Pictures `figma/061` to `064`.
- **After his third publish, 2026-12-05:** the fifth pass is in the screens; audit on the three sections 0 errors, 0 warnings. Editor `280:1533`: 56 of 74 boxes within 1px, every row on the built y, Position rows 24 and 32 apart, Clip content and the fill row fit. Main menu `275:17159`: the menu is 224 by 362 as built, 10 of 27 within 1px. Search `275:17226`: the file rows are on the built y, 4 of 27 within 1px. NOT matched, each a master's limit, no local copies made: FieldPair has no empty 24 trailing column (inputs 103.5 against 88); the frame trigger is 79 at 1217 against 73 at 1208; Button lg's right chevron box is 16 against 12 (create pills 2 to 4 left); MenuRow's lead column is 16 against 24; OptionRow has no Tag and an 18 file icon; PopoverPanel's content is 1px inside; InputMode's mode label sits 3 to 4 left; six top bar widths. A sixth library pass is on these, proven in the library file against the built numbers before it is handed to him to publish. Picture `figma/065`, numbers `figma/m/sel3.txt` and `m/home3.txt`.
- **Done, 2026-12-05, after his fourth publish:** the sixth pass is in all three sections; full audit 0 errors, 0 warnings on each; 1255 instances, none unlinked. 147 of 158 measured boxes are within 1px of the built app: Editor `280:1533` 46 of 50, Home `270:7262` 12 of 14, Main menu `275:17159` 33 of 37, Search `275:17226` 27 of 31, All folders `275:17293` 7 of 9, Trash `275:17360` 6 of 6. The 11 NOT within 1px, none redrawn locally: seven are text Figma sets a pixel or two wider or narrower than the browser (the Design and Motion pills 1.2 to 1.8 right, the Prototype tab 1.3, the menu head's label 1.8, the Type and In tags 1.5 and 2, the Folder button 1.8, the Home heading 67 against 72.5); the frame trigger is 67 against 73.3; the flow buttons are four equal widths where the built Horizontal is 2 wider (1.2 to 1.8 off); the menu head's box sits inside the panel's 8 padding where the built one runs full width (16,52,208,100 against 8,44,224,108), with its avatar, label and every row on the built numbers. Left in the library for a later pass: Button lg narrow's label is not wired to `label` (the screen sets "Export" on the text). Picture `figma/066`.
- **NOT done, his finding, 2026-12-05:** the box count above does not show what the screens are made of. He traced instances to retired sets on the library's `_trash` page ("Button kolbox" under `_kolbox masters (2026-12-02)`), and found the wrong frame icon, an old collapse icon, a full-size chevron, an old tool dock and hand-set strengths on the editor screen. The cause and the rebuild are plan 96.

### 4.2 — The Figma laws take the three kolbox exceptions

- Cause: the Figma protocol's laws were written for KOL's own apps; fxr's screens are measured from the references he chose (Figma for the frame, Figma Slides for decks, Glyphs for Type, plan 91), and three numbers differ. The same question on the selected slide row was already settled for the code (plan 92).
- Decided 2026-12-05, the code and the drawing stand in all three, since each was measured from its reference: Type's info boxes keep X and Y as text labels (Glyphs'); Type's left bar lists have no gap and the selected slide row is `oq/40` (Glyphs', Figma Slides'); the rails are 240 (Figma's), not 264 and 360.
- The laws live in the dotfiles' Figma skill, which fxr never edits: one ticket to dotfiles asks for the three exceptions to be written beside laws 5, 6 and 16, scoped to kolbox.
- Acceptance: the ticket is filed with the three measurements and their sources; after it returns, the file's audit run on the Type, Deck and frame roots reports 0 findings for these three.
- **Results, 2026-12-05:** the ticket is filed: `~/.dotfiles/lobby/inbox/figma-laws-kolbox-three-exceptions.md`, receipt in `lobby/outbox/`. The audit run waits on its return.
- **Returned and run, 2026-12-05:** the laws and the audit took all three. Read only: Type parts `210:9137` 5 exempt (raw-label 2, list-no-gap 3), Deck parts `242:8590` 1 exempt (row-selected-filled), Deck screens `246:1972` 0 errors. The Frame page `2:4` still gives list-no-gap 2 and row-selected-filled 4, and none is one of the three: the two lists are the Spaces slot of the local RailSwitcher master (`9:191`, `9:369`), the four rows are the selected members of the local NavRow set `7:275`, filled accent. So the three settled departures report 0 errors; RailSwitcher and NavRow are from before this plan and are left. Other findings on these roots are not these three and are from before this plan: master-off-master-page 14, 14 and 19, section-style 4 and 11, one spill on Type screens `52:10`. The audit script throws on a library main's page; ticket `audit-js-null-page-on-library-main` is filed to dotfiles, receipt in `lobby/outbox/`.

### 4.3 — Two small differences

- Present's tagline is about 8 high and Preview's head glyphs are slightly large (pictures 070 and 071).
- Acceptance: both within 1px of the built screen.
- **Results, 2026-12-05:** NOT started, with 4.1.
- **Done, 2026-12-05, nothing to change:** both already sit within 1px. Present's tagline: Figma 53,330, 613 by 139, built 53.33,330.33, 613.33 by 139.33. Preview's head buttons: 24 with 16 glyphs in both. Seen and left: Figma's poster ground is white where the built sample is yellow (PosterOutput `250:348`).

### 4.4 — The library masters

- Plan 92 3.1 waited on each ticket; all are closed. The library's kolbox masters take what the tickets shipped: the Menu, the pill, the Input's value and label, the account chip, the palette's blue, `play`, `collapse-layers`.
- Acceptance: each master's numbers read from Figma equal KOL's showcase in kolbox within 1px.
- **Results, 2026-12-05:** NOT started. These masters are in kol-ds-ui's library file, and publishing it is his click.
- **Figma agent, 2026-12-05, first pass:** six of seven done in the library, each within 1px of the showcase under kolbox. The pill (Button `8:32`), the Home trigger `2909:7856` at 108 by 32, MenuTrigger's chevron 5 by 3.5; Input `9:20` with kolbox's value and label type and a `stepper` boolean, the new InputMode set `3035:11567`; the avatar ring inside (`20:48`) and the account chip `2910:7878` at 47 by 24; the palette's blue #0C8CE9; icons `play`, `collapse-layers`, `collapse-all`, `edit-object` and the four flows on Iconset; ButtonSplit `1632:8621` at its 24 rung and OriginPicker `283:1047` with `flow` at 88 by 56. NOT done: Menu, whose kolbox group label is not uppercase; Figma cannot switch text case by mode, so it needs a variant and his ruling. Audit: 2 errors, both from before this run (ButtonSplit's two-value `variant`, the code's own tool and action; the Button specimen 53 wider than its doc frame), 12 warnings. Nothing is published: his click. Pictures `_local/tmp/048-plan-95/figma/library/`. A second pass is building the remaining parts the Home and Editor screens need.
- **Second pass, 2026-12-05:** the parts the Home and Editor screens lacked are in. The create pill (Button `8:32`, a new `iconFrame` boolean; 32 high, full radius, padding 16, gap 8, the IconFrame 16 at 16,8); the 24 icon button with its glyph settable to 12; Input md under kolbox at 32 high (corners 8 and the 24 icon are fxr's own setting on the search field, set on the instance); MenuTrigger lg 32 high under kolbox; fourteen icons redrawn or new on Iconset, the five of kol-icons 0.80.0 among them; InputMode's two shapes confirmed. The yellow was already right (250,189,47 in kolbox dark): the screens must be in the kolbox mode. One limit: a label-only trigger keeps right padding 7 where the code has 12. Audit on the touched sets: 0 errors, 7 warnings from before. Still NOT done: Menu (his ruling), and nothing is published (his click).
- **Menu, 2026-12-05, on his ruling ("sure sounds good" to a kolbox variant):** done. Menu `1311:11714` has a `kolbox` true/false variant on all six members (new: `3048:20177`, `3048:20180`, `3048:20401`). Against the showcase under kolbox: panel 160 by 214, corners 13, padding 8; rows 144 by 24 at the code's heights; the group label 11/16, not uppercase, 1px off; the submenu 4 right and 8 above its row; the key box 20 by 16 against 19.4 by 16; a new `tag` part on MenuRow `273:323` ("beta" 33 by 14 against 32.2 by 14). Audit on Menu, MenuRow, MenuList: 0 errors, 0 warnings. With this every master of 4.4 is within 1px. The Menu's new variables and members wait on one more publish (his click).
- **Third and fourth pass, 2026-12-05, for what the redrawn screens found off:** under kolbox Button is 24 and lg 32 with a pressed state, the round lg icon button 32; Dropdown has xs, all 24; OptionRow 40 and 48; the pill's label is tied to its property (92 by 32 against the code's 92.64 by 32); Input md has its field fill, 32 high; ButtonGroup hugs (24) and has the code's icons look (184 by 24 stretched); MenuTrigger 24, lg 32; FieldPair is a set with `first`, `second`, `trailing` slots and a `span` toggle (`3060:51320`); MenuRow is 24 through `menu/row-h`. Audits: 0 errors, 0 warnings. NOT done, his call: Avatar has no way to show the fxr mark (a property on a shared atom); Tag has no `tertiary` variant (it never drew in the built app, nothing to measure). All of it, and the Menu's kolbox members, waits on his next publish.
- **Fifth pass, 2026-12-05, after the screens took the published masters:** FieldPair `3060:51320` is 24 high under kolbox with its trailing slot empty or filled. Menu kolbox takes a width set on the instance (224 tested, rows 208); its height for fxr's main menu is 342 against 362, of which 16 is fxr's own margin on its head (set on the screen, not a library matter) and 4 the head label's line. ToggleCheckbox `20:20` has kolbox's 24 hit box with the 16 box centred, checked and unchecked. ColorInputRow `1384:12933` is rebuilt as the code's joined field, 240 by 24, with `hex`, `opacity` and `showOpacity`; the swatch colour is a fill override on its `swatch` layer, since Figma has no colour property. The search panel's 35-high "Recent" row is CommandOverlay's group title, not a MenuRow: new set CommandGroup `3086:6374`. Blend's 16 box is fxr's own class on a Button, so a screen resizes that instance. Audit on the six sets: 0 errors, 1 deliberate warning (the swatch's raw fill). None of this is published (his click).
- **Sixth pass, 2026-12-05, proven in the library before publish:** a proof frame of the edited masters, set up as fxr's screens are, measured against the built numbers (now `_tmp fxr proof` `3102:12910` on _trash). FieldPair's trailing column is a fixed 24 (inputs 88 as built); MenuTrigger `2909:7875` 73 against 73.3 (the 9 offset is fxr's own negative margin, the screen pads 8 left); Button `8:32` has a `chevron` boolean with a 12 box (More 79 against 79.3); MenuRow's lead column is 24 under kolbox; OptionRow `1760:8765` has a `tag` boolean and the file row's 16 icon at the built inset (the Tag is 49 against 47.5, Figma has no weight 450); PopoverPanel's stroke takes no layout space (rows 364); InputMode's Hug at 58 against 58.3; a medium tab track is new (TabsRow `3102:13587`, Design 53 against 52.6, Prototype 69 against 67.7). Audit on the nine sets: 0 errors from this pass; OptionRow's hover and selected fills are the code's tokens and fail law 16 (8 hits, from before, the code stands). Not published (his click).

## Parked, carried from plan 94

### P.1 — The cover library — PARKED: plan 93 W5, for later on his word 2026-12-04
### P.2 — A submenu flips too far at a short window — PARKED: needs KOL's Menu, a ticket not yet filed
### P.3 — Glyphs' extra ends, corner, compass and mask — PARKED: engine work, on his word 2026-12-04
### P.4 — Fit Curve and Dimensions — PARKED: with P.3, on his word 2026-12-04
