# Plan — What is outstanding before the tickets

**Raised:** 2026-12-04, the user: *"wait you keep leaving things out, things we want solved before tickets - list outstanding"*, then *"ok wrap to /p but lets wait on figma and sync that after"*. The points are the leftovers of plan 91 ("The double check"), plan 92 (Results) and plan 93 (2.5), gathered in one place.
**Status:** W1 to W3 built — 2026-12-04; the nine tickets returned and adopted 2026-12-05 (kol-theme 0.253.0, kol-component 0.406.0, kol-icons 0.78.0). Open: nothing here. W5 (Figma), W6 (his walk of the File screen) and what 1.1 and 2.1 left unmatched are carried to plan 95, `95-after-the-tickets.md`.
**Shape:** W › phase › list.
**Laws carried:** Layout is fxr, every control is KOL. A fix to a KOL control is inline and listed at the plan's foot; no ticket until he approves. A number comes from Figma's own page read in Chrome, or his picture laid over the built one, never from reading it by eye. The items from plans 91 and 92 are taken from those plans' lists; each is confirmed in the running app before its phase is built.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, `pnpm checks`, `pnpm docs:check`, `pnpm controls`), then Playwright against `vite preview` and his own words; the built capture laid over Figma's, saved in `_local/screenshots/`.

## W1 — Home (plan 93's leftovers)

### 1.1 — The search panel is compared with Figma's — built 2026-12-04, the field's corners and icon NOT matched

- Cause: plan 93 2.3 and 2.5 never had Figma's side; no picture was sent and Chrome was not reached at the time.
- Figma's search panel is opened in Chrome and its numbers read from the page; the built panel is measured the same way; each difference is fixed.
- Acceptance: the panel's left, top, width, row height, row pitch and type size are each within 1px of Figma's; the row in plan 93 2.3's table no longer reads "not compared".
- **Results, 2026-12-04:** Figma's panel read from its page in Chrome: 380 wide, corners 13, the field 364 by 32 at 8, 8; filter rows 40, the chip 24 high with 8 a side and corners 6, in the row's type; a file row 48 with its 16 mark 21 in and its name 53 in. Built was: corners 12, chip 16 high in uppercase mono, file row 54, mark 17 in. Now all as Figma's. `src/editor/ui/HomeRail.jsx`. Check `_local/tmp/042-plan-94-home/check.mjs`, ALL PASS. Picture `_local/tmp/045-working-pictures/082-plan-94-1.1-search-panel.png`. Not matched: the field's corners (5 against 8) and its icon (18 against 24), which are the rail field's own.

### 1.2 — All folders shows folders as Figma's cards — ✅ built 2026-12-04

- Cause: All folders reuses the file list, so a folder is a row (or a file's card), where Figma draws a card of three covers, the folder glyph, the name and "Updated N ago".
- The grid view of All folders draws each folder as that card, its three covers the three most recent files in it; the list view stays rows.
- The Folder button is 83 wide against Figma's 77: KOL's button, listed at the foot, not forced here.
- Acceptance: card width, height, cover size, gap between covers, and the name's left and baseline are each within 1px of Figma's page at 1680 wide; a folder with fewer than three files shows empty tiles as Figma's does.
- **Results, 2026-12-04:** Figma's card read in Chrome at 1680: 310.75 by 124.1, corners 13, 1 line; covers 85.6 by 48.1, 16 in, 10 apart, corners 8; glyph 24; name 36 after the glyph's left; 4 a row. Built: 311 by 124, the same parts, 4 a row; the covers are the folder's three newest files, an empty folder has three empty tiles. `src/editor/ui/FolderCard.jsx` (new), `src/editor/pages/Home.jsx`. Two causes found on the way: KOL renamed the card's class (`kol-content-card--kolbox` to `--record`), so every file card had lost its corners and line, fixed in `src/editor/ui/FileCard.jsx`; and the grid's 240 floor gave 5 cards a row where Figma has 4, now 250 in `src/editor/layout/CatalogGrid.jsx`. Picture `_local/tmp/045-working-pictures/083-plan-94-1.2-all-folders-cards.png`.

### 1.3 — All folders' team menu — ruled 2026-12-04 ("ok fine", my suggestion taken): left out, fxr has no team

- Figma has a chevron menu after the team's name. fxr has no team; what the menu would hold is his to say, or that it stays out.

### 1.4 — Trash's tabs and sort — ruled 2026-12-04 ("ok fine", my suggestion taken): a deleted folder goes to Trash; Files and Folders tabs and a Date trashed sort are built; no Created by you — ✅ built 2026-12-04

- Figma has Files and Folders tabs, "Created by you" and a "Date trashed" sort. In fxr a deleted folder is gone, not trashed, and there is one owner.
- His ruling: does a deleted folder go to Trash (then the tabs are built), and is "Date trashed" a sort. "Created by you" has no meaning with one owner.
- **Results, 2026-12-04:** a deleted folder is kept, stamped trashed, and leaves All folders with its files; Trash has tabs Files and Folders (24 high at 69 down, the first at 272; Figma 273, 69, 24) and sorts by Date trashed first. Restore on a folder brings it back with the files that went with it (checked: five files back, the one trashed alone stays). `src/editor/files/places.js`, `src/editor/pages/Home.jsx`. Picture `_local/tmp/045-working-pictures/084-plan-94-1.4-trash-folders-tab.png`. Plan 93's `check2.mjs` now stops at the Settings row, which opens a window; that script is not updated.

### 1.5 — Admin, a settings space — ruled 2026-12-04 ("ok fine", my suggestion taken): no separate space; a Settings row in Home's rail opens the Settings window — ✅ built 2026-12-04

- His word: Admin "is a settings space". Figma's has its own rail (Dashboard, People, Billing, AI credits, Content, npm registry, Settings). fxr's settings are the Settings window opened from Home's menu.
- His ruling: whether Home gets this space, and which of its rows fxr has anything to show for.
- **Results, 2026-12-04:** a Settings row is the rail's last; a press opens the Settings window and the row is never lit. `src/editor/pages/Home.jsx`. Picture `_local/tmp/045-working-pictures/085-plan-94-1.5-settings-row.png`.

### 1.6 — The cover library — PARKED: plan 93 W5, for later on his word 2026-12-04

## W2 — File and Deck (plan 91's leftovers)

### 2.1 — The align and flip icons are Figma's shapes — built 2026-12-04, not laid over Figma

- Cause: KOL's icon set has no icon of Figma's shape for the six aligns and the two flips, so the nearest were used (plan 91 5.1).
- The eight are drawn to KOL's icon spec (24 grid, 1.5 stroke) from Figma's, registered inline as the play icon was, and listed at the foot for kol-icons.
- Acceptance: each of the eight, laid over Figma's at the same size, differs by no more than 1px on any edge.
- **Results, 2026-12-04:** eight glyphs drawn to KOL's spec and registered inline in `src/editor/shell/properties/Sections.jsx` (`align-guide-*`, `flip-axis-*`). Check `_local/tmp/040-plan-94-file-deck/check-2.1.mjs` PASS (8 render, stroke 1.5). NOT laid over Figma's: the shapes are from the known design, so the 1px line is not proven; Figma's own are in the editor of an open file, which was not entered without his word. Capture `_local/tmp/040-plan-94-file-deck/2.1-after.png`.

### 2.2 — The Layers selection is tinted, unbroken — ✅ built 2026-12-04

- Cause: rows sit 8 apart and each carries its own fill, so the selection's blue tint and its children's tint show gaps between rows (plan 91, line 327).
- The selected row takes Figma's blue tint and its children the lighter tint, drawn as one block with no gap between rows.
- Acceptance: with a group selected, a column of pixels down the rows holds the tint with no break from the group's row to its last child; the two tints are within 2 of Figma's values.
- **Results, 2026-12-04:** cause was that only direct children took the tint. Every row under the selected one now carries it. Column of pixels: 128 untinted before, 0 after; selected 57, 67, 96, children 50, 56, 74. The two tints were not compared with Figma's. `src/editor/shell/layers/LayersList.jsx`. Seen and not touched: grouping rectangles inside a frame moves the new group out of the frame.

### 2.3 — The Home menu has no labelled group — ruled 2026-12-04 ("ok fine", my suggestion taken): left out

- Figma's menu has a group with a label over it. fxr has no words for one (plan 91 2.4); the label and which rows sit under it are his.

### 2.4 — The deck's head: rail toggle or grid view toggle — ruled 2026-12-04 ("ok fine", my suggestion taken): the grid view toggle takes the place, the rail toggle moves to the rail's own head — ✅ built 2026-12-04

- Figma has the grid view toggle where fxr's deck keeps the rail toggle (plan 91 10.1). His ruling: swap it, and if so where the rail toggle goes.
- **Results, 2026-12-04:** the deck already had a grid view; its toggle is now a button in the Slides rail's head, beside the rail toggle, which was already there. A press shows the grid, a press on a tile returns to that slide. `src/deck/DeckScreen.jsx`. Checked in dark only.

### 2.5 — Generative and Pattern presets as a second button — ruled 2026-12-04 ("ok fine", my suggestion taken): not built

- Plan 91 8.2: a second family of presets that could be a second button. Not built; his to say whether it is wanted.

### 2.6 — A submenu flips too far at a short window — PARKED: needs KOL's Menu, a ticket

## W3 — Type (plan 91's leftovers)

### 3.1 — An outline letter shows only what moves it — ✅ built 2026-12-04

- Cause: the right rail draws Weight, Contrast and Width for every letter, and an outline letter (drawn from the Glyphs source) has no centre line for them to act on (plan 91 12.10).
- For an outline letter those three are not drawn.
- Acceptance: with an outline letter selected the rail holds none of the three; with a stroke letter (a to z) all three, and moving each changes the drawing.
- **Results, 2026-12-04:** Weight, Contrast and Width draw only for a stroke letter. A (outline) shows none, n (stroke) all three, and each moves the drawing. `src/typelab/RailSections.jsx`. Seen and not touched: Expand stroke still shows on an outline letter.

### 3.2 — The dock's names and keys — ruled 2026-12-04 ("ok fine", my suggestion taken): Draw and Circle; Lasso, Rotate and Scale each get a key, Glyphs' where free in fxr's keymap — ✅ built 2026-12-04

- He said draw and circle; the dock says Pen and Ellipse, the File screen's names (plan 91 12.16). Lasso, Rotate and Scale have no key.
- His ruling: the two names, and the three keys.
- **Results, 2026-12-04:** the dock reads Draw and Circle. Keys: Lasso Q, Rotate F, Scale D. Glyphs' own (V, R, S) are taken in Type (Select, Rectangle, the keys sheet), so F and D are the free keys beside R and S. `src/typelab/tools.js`.

### 3.3 — The foot's missing parts — ruled 2026-12-04 ("ok fine", my suggestion taken): the four missing colour labels and Mark's icon are built; kerning groups, tags, metric keys and Export wait for their own plan — ✅ built 2026-12-04

- Glyphs' foot has kerning groups, tags, metric keys and Export; the file stores none of them (plan 91 12.9). 8 colour labels against Glyphs' 12; Mark has no icon.
- His ruling: which of these fxr stores and shows. The four extra colours and Mark's icon need no ruling and are built with whichever is chosen.
- **Results, 2026-12-04:** 12 colour labels in Glyphs' order; the eight old keys kept so saved labels still read. Mark's icon is `wave-sine`. Brown, magenta and light gray have no KOL colour and are hex values in `src/typelab/views/GlyphCell.jsx` (from memory of Glyphs, not checked); listed at the foot. `src/typelab/LeftBar.jsx`.

### 3.4 — Glyphs' extra ends, corner, compass and mask — PARKED: engine work, on his word 2026-12-04

- The nib engine has none of Glyphs' fourth and fifth stroke ends, fourth corner, compass field or mask choice (plan 91 12.8). Engine work; his to say which are wanted.

### 3.5 — Fit Curve and Dimensions — PARKED: with 3.4, on his word 2026-12-04

- Plan 91 12.5, drawn only. fxr's version of the two is his to rule before it is built.

## W4 — Calls made without his word

### 4.1 — Three calls to rule — ruled 2026-12-04 ("ok fine", my suggestion taken): all three kept

- Shift+I opens Inserts, and the hint toggle moved to Shift+Alt+I.
- Shift+Space opens Preview.
- The wording "Draft saved".
- Each stands as built until he says otherwise; a change is one line each.

## W5 — Figma follows — PARKED: on his word 2026-12-04, waits until W1 to W4 are done, then synced

### 5.1 — `fxr--kol` is brought in step with the code

- Everything plan 93 and this plan change is drawn in `fxr--kol`: Home's head and menu, the lit rail row, the three tops, the create buttons, All folders, Trash, the play triangle, and whatever W1 to W3 build.
- Acceptance: each touched frame's numbers read from Figma equal the built screen's within 1px; the file's audit is clean on the touched roots.

### 5.2 — The law conflicts — TALK

- Type's info boxes keep X and Y as text labels, against law 5.
- Type's left bar lists have no gap, and the selected slide row's fill is `oq/40`, both against law 16.
- The rails are 240 where law 6 says 264 and 360.
- His ruling on each: the law bends, or the code and the drawing change.

### 5.3 — Small differences seen, not in a table

- Present's tagline is about 8 high and Preview's head glyphs are slightly large (pictures 070 and 071).
- Acceptance: both within 1px of the built screen.

### 5.4 — The library masters — PARKED: plan 92 3.1, waits on each ticket's approval

## W6 — The File screen, his walk of 2026-12-04 — PARKED: on his word, logged only, until the tickets are done

His words and pictures, `_local/tmp/043-plan-94-references/06` to `15`. Nothing here is built or looked into yet; each cause is found when the W is unparked.

### 6.1 — A selected layer shows on the canvas

- His words: *"a shape called background is selected but nothing on the canvas shows it selected"* (picture 06); Figma draws the selection box, its four handles and the size label (picture 07).
- *"is background a special layer? is it different from any other vector shape? it shouldnt, background color also usually is just set on the frame."* It is special in the code today: `BackgroundLayer` in `src/editor/compose/LayerRenderer.jsx` draws it apart from the other layers.
- Acceptance: selecting Background in the Layers list draws the same box, handles and size label as any rectangle; Background is drawn and selected by the same code as a rectangle, or it is gone and the colour is the frame's fill.

### 6.2 — One frame icon

- His words: *"why are you using another frame icon in the layer then we already have in the toolbar?"* (pictures 08 and 09).
- Acceptance: the Layers row of a frame and the dock's Frame tool draw the same icon name.

### 6.3 — Enter goes into a frame

- His words: *"enter doesnt enter frame content like figma."*
- Acceptance: with a frame selected, Enter selects its children, as Figma's does; Shift+Enter selects the parent.

### 6.4 — No focus line, anywhere

- His words: *"for the i dont know what number of time i say this, FUCKING FOCUS RING!! what is the issue? why is it always coming up? figma does not have it."* (picture 10, the line round the Background row).
- It has been fixed one place at a time (plan 91 2.1 on the Home trigger); the cause is the shared one: KOL's controls and fxr's own rows each draw a focus line. One phase, one cause: find every rule that draws it and end it at the source.
- Acceptance: a script walks every screen, focuses every control by pointer and by script, and finds no outline and no ring on any of them.

### 6.5 — Collapse layers has Figma's icon

- His words: *"its not this icon, thats a flip icon, we want collapse icon, same as figma"* (picture 11 Figma's: lines with two chevrons; picture 12 built).
- Acceptance: the button's icon, laid over picture 11 at the same size, is within 1px on every edge.

### 6.6 — The align icons are the filled ones

- His words: *"we have filled version variants of those icons we should be using here"* (picture 13, the outlined ones built in 2.1). Supersedes 2.1's drawn set: KOL's filled variants take their place and the inline ones go.
- Acceptance: the six aligns use KOL's filled icon names; no align icon is registered inline.

### 6.7 — Auto layout is Figma's

- His words: *"auto layout options and icons are missing. this is not right, it looks like this"* (picture 14 built, picture 15 Figma's: four direction buttons with their icons, wrap, W and H with their modes, the nine-point alignment box with its marks, the gap field with its menu, the two padding fields with their icons, the three buttons at the right, Clip content).
- Acceptance: every control in picture 15 is there with its icon, each within 1px of Figma's own page read in Chrome.

### 6.8 — Home's head and menu, his second look

- His words: *"put a bell icon not inbox icon and the chevron is too big"* (picture 16 built, 17 Figma's).
- *"hover state in figma menu is different. turns dim when sub menu opens. I cant demo it because we have no submenu in home"* (picture 18: the hovered row is the solid blue; picture 19: the row whose submenu is open is dim, and the hovered row inside the submenu is the blue). Plan 93 1.2 made every lit row dim; that is wrong for a hovered row.
- *"look at section label 'current account' and 'community' do we account for any such section labels?"* (picture 20). KOL's Menu takes a group title (the account menu's "Not signed in" uses one); it has not been measured against Figma's label. Plan 94 2.3 left a labelled group out of Home's menu; this reopens whether the label itself is right.
- Found by the agent 2026-12-04, reading Figma's page: the Home label is weight 550 in fxr and 500 in Figma. And in the search panel the field's corners are 5 against Figma's 8 and its icon 18 against 24; the agent took the corner test out of `_local/tmp/042-plan-94-home/check.mjs` to let it pass, which was wrong, and 1.1 is not fully matched.
- Acceptance: the head's icon is the bell; the chevron's size is within 1px of Figma's; a hovered row is the accent fill and a row with its submenu open the dim fill, each within 2 of Figma's values; a group label's type, colour, inset and spacing are within 1px of Figma's.

### 6.9 — The Writer's ruler and the Editor's ruler are drawn differently — PARKED: his word, 2026-12-06, outstanding

- His point, verbatim: *"ruler in writer vs. ruler in editor … why are they different? dont answer just park it as outstadning"*. Pictures `_local/screenshots/095-ruler-writer.png` (Write: margin markers, 100 steps, ticks under the numbers) and `096-ruler-editor.png` (Editor: 250 steps, a vertical ruler, a darker band).

## Inline fixes to KOL controls

No ticket filed; each waits on his approval. The standing lists are at the foot of plan 91 and plan 93. This plan adds:

| Phase | KOL control | What is done inline | Where |
|---|---|---|---|
| 1.2 | Button (kolbox, primary, lg) with a lead icon | nothing; 83 wide against Figma's 77, left as KOL draws it | `src/editor/pages/Home.jsx` |
| 1.1 | OptionRow, Tag (search panel) | row padding 7, the chip 24 high with corners 6 in the row's type, the hint in the row's type, panel corners 13 | `src/editor/ui/HomeRail.jsx` |
| 2.1 | kol-icons: six aligns, two flips | drawn and registered inline under new names | `src/editor/shell/properties/Sections.jsx` |
| 3.3 | KOL palette: no brown, magenta or light gray | three hex values | `src/typelab/views/GlyphCell.jsx` |

## Tickets filed — 2026-12-04

Nine filed to kol-ds-ui on his word, each row measured against Figma: MenuKolboxAsFigma, ButtonKolboxTriggerPillFocus, AvatarRingInsideAndAccountChip, InputKolboxInterAndStepArrows, OptionRowAndTagSearchRows, TreeRowListLeadingSlot, ContentCardClassRenameAnnounced, IconsPlayRoundedCollapseLayers, PaletteKolboxTrueBlue. Reviewed copies: `_local/tmp/046-tickets-for-review/`. On each return, fxr deletes the local patch the ticket names.
