# Plan — Home's rail head and its menu, by the numbers

**Raised:** 2026-12-04, the user, on first sight of plan 91's Home. Points verbatim: *"HOW FUCKING WIDE is this button.. why the fuck do you even THINK about fitting button to width?! FILL width and set a GAP"*, then on the menu: *"you cant take this and place it on top of [the built one] and paint by NUMBERS"*. His four pictures: `_local/tmp/037-plan-93-references/` (01 built head, 02 Figma's head, 03 Figma's menu, 04 built menu).
**Status:** W1 to W4 built — 2026-12-04. Open: the leftovers listed under 2.5 and W5, both carried to plan 94. No ticket filed for the inline fixes.
**Shape:** W › phase › list.
**Laws carried:** Layout is fxr, every control is KOL. A fix to a KOL control is inline and listed at the plan's foot; no ticket until he approves. A number comes from his picture laid over the built one, never from reading it by eye.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against `vite preview` at 1440 by 900 and against his own words; the built capture laid over his picture, saved in `_local/screenshots/`.

## W1 — Home's rail head

### 1.1 — The title button fills the row — ✅ built 2026-12-04

- Cause: the head row is `justify-between` and KOL's Menu wraps its trigger in an `inline-flex` root (`src/editor/ui/HomeRail.jsx:127` to `144`), so the button is as wide as the word "Home".
- The button fills the row's width up to the inbox button, with a set gap between them; the gap and the row's side padding are measured from picture 02.
- A long name cuts with an ellipsis inside the button; the chevron stays after the name, as in picture 02.
- Acceptance: button width = rail width, less the two side paddings, less the inbox button, less the gap, each within 1px of picture 02; the same holds with a 40 character name; the inbox button does not move when the name changes.

- **Results, 2026-12-04:** picture 02 measured at 2 pixels a point: Figma's button runs 8 to 193, the bell's button 200 to 232, the rail 240. Built: button 8 to 192, inbox 200 to 232, gap 8. With a 40 character name the button and the inbox do not move, the name is cut and the chevron ends at 183, inside the button. `src/editor/ui/HomeRail.jsx`. Check `_local/tmp/038-plan-93/check11.mjs`, two PASS. Overlay `_local/tmp/045-working-pictures/072-plan-93-1.1-head-figma-built-overlay.png`.

### 1.2 — The Home menu is Figma's menu — ✅ built 2026-12-04

- Cause: plan 91 2.4 took the menu's numbers by reading his picture and never laid the built menu over it, so what was not read was never checked.
- Lay picture 03 over a capture of the built menu at the same scale and list every difference in a table here before any code changes: panel position, width and radius; the head's circle, ring and its place; the name's place and type; row height, radius and side inset; icon column; label start; the lines and the space around them; the last rows without icons; the shortcut's place.
- Seen already, to be confirmed by the overlay: the lit row is filled with the accent blue where Figma's is a quiet fill.
- Each row of the table is then fixed, inline where the part is KOL's.
- Acceptance: every number in the table within 1px of picture 03; the lit row's fill equals the colour sampled from picture 03's lit row; the overlay picture saved beside the table.

- **The table, picture 03 over the built menu, 2026-12-04** (points; both pictures at 2 pixels a point, read by `_local/tmp/038-plan-93/scan.py`):

| Part | Figma, picture 03 | Built before | Built after |
|---|---|---|---|
| Panel left and right | 8 to 232 | 8 to 232 | same |
| Panel top under the trigger | 4 | 4 | same |
| Panel corner | 13 | 13 | same |
| Panel fill | 30, 30, 30 | 29, 32, 33 | not changed: KOL's surface |
| Circle, top from the panel | 24 | 23 (the ring outside) | 24 |
| Circle across, ring counted | 40 | 42 | 40 |
| Ring | inside, 139, 140, 145 | outside, 68, 68, 68 | inside, 143, 143, 143 |
| Name, top and bottom of its letters | 102.5 to 110.5 | 103 to 110.5 | same |
| Rows start under the name | 16 under the Pro tag | 16 under the name | same: fxr draws no tag |
| Row height and pitch | 24 | 24 | same |
| Row left and right | 16 to 224 | 16 to 224 | same |
| Row corner | 5 | 5 | same |
| Icon's middle | 36 | 36 | same |
| Label start | 53 | 53 | same |
| Lit row fill | 41, 41, 41 (11 over the panel) | 12, 140, 233, the accent | 40, 43, 44 (11 over the panel) |
| Lit row ink | the row's own | the accent's ink | the row's own |
| Line, colour | 56, 56, 56 | 68, 68, 68 | 56, 59, 60 |
| Line, width | the whole panel | the whole panel | same |
| Space round a line | 7 above, 7 below | 7 and 7 | same |
| Last rows without icons, label start | 24.5 | 25 | same |
| Chevron or shortcut, right end | 214 | 215 | same |

- **Results, 2026-12-04:** three parts differed and are fixed inline in `src/editor/ui/HomeRail.jsx`: the lit row, the line's colour, the circle's ring (in the trigger too). The lit row's fill is 11 over the panel as Figma's is; it reads 40, 43, 44 against 41, 41, 41 because the panel under it is KOL's surface (29, 32, 33 against Figma's 30, 30, 30). The surface is KOL's colour and is not changed here: his ruling if fxr should carry Figma's greys. Overlay `_local/tmp/045-working-pictures/073-plan-93-1.2-menu-figma-built-overlay.png`.

### 1.3 — The menu's panel is Figma's grey — ✅ ruled 2026-12-04: "keep kol". Nothing changes

- Cause: the Home menu's panel is KOL's surface (`--kol-surface-primary`, 29, 32, 33), a tinted grey, where Figma's panel in picture 03 is neutral (30, 30, 30). Every fill laid on it carries the tint, so the lit row reads 40, 43, 44 against Figma's 41, 41, 41. The rail's fill differs the same way (40, 40, 40 against 44, 44, 44).
- His ruling: fxr keeps KOL's greys, or fxr carries Figma's greys. If Figma's, whether that is this menu, every fxr surface, or a ticket to KOL.
- Acceptance, once ruled for Figma's: the panel's fill and the lit row's fill each equal the colour sampled from picture 03, channel for channel.

## W2 — Home shows where you are

Raised 2026-12-04, his words: *"here I am in RECENTS indicated by the BLUE ACTIVE STATE in the rail"*, *"but here we are in recent with NO select state, only hover state"*, *"this is 'a starred' folder while this is 'recent'. SEE WHAT happened? the top changed"*, *"actually click around"*. Pictures 05 to 10 in the same folder.

### 2.1 — The rail row of the place on screen is lit — ✅ built 2026-12-04

- Cause: `src/editor/ui/NavRow.jsx` was written so the current place is "marked, never filled": `selected` only sets `aria-current`, and the row draws like every other row.
- The row of the place on screen takes Figma's lit fill (picture 05), in the fixed items and in Starred alike (picture 08: a starred folder lit). Hover stays the quiet fill (picture 07).
- Fill, radius, inset and label colour are sampled and measured from picture 05.
- Acceptance: in each of Home's places, exactly one rail row has the lit fill and it is that place's row; its fill equals the colour sampled from picture 05; a hovered row that is not the place on screen has the hover fill, a different colour.
- **Results, 2026-12-04:** picture 05 measured: the lit row is 28 high, 8 from each rail edge, filled 59, 67, 94, the label white. Built: `--fxr-accent-selected` (57, 67, 96) on the row of the place on screen, in Home's rail only (`sm`); hover stays the ink at 4%. In each of the 12 places exactly one row is lit and it is that place's. `src/editor/ui/NavRow.jsx`. Check `_local/tmp/038-plan-93/check2.mjs`, ALL PASS.

### 2.2 — Recents has its own top, a folder has a folder's top — ✅ built 2026-12-04, the create buttons and tabs wait on his ruling

- Cause: the built Home draws every place with one top, the folder's (picture 06: the folder glyph, the large title, Create, Share, star), where Figma draws Recents and a folder differently (pictures 09 and 08).
- A folder's top, from picture 08: back and forward arrows and the place's path in the bar; Create, Share, the settings button and the star at the right; under it the folder's glyph and large name with its menu; then the type and sort filters and the two view buttons.
- Recents' top, from pictures 09 and 10: back and forward arrows and "Recents" in the bar; the row of create buttons at the right; under it the tabs at the left and the filters and view buttons at the right; no folder glyph, no large title, no Share, no star.
- What fxr's create buttons and tabs are is his ruling before this is built: Figma's are its own file kinds and its shared lists, and fxr has neither by those names.
- Acceptance: on Recents the folder glyph, large title, Share and star are absent, yes or no; the arrows are present on every place; each part's position within 1px of pictures 08 and 10.
- **Results, 2026-12-04:** pictures 08 and 09 are 1680 points wide at 2576 pixels; the built screen was captured at the same size and laid under each. Arrows: Figma's middles 32.7 and 57.3 from the rail, built 32 and 56; the breadcrumb 77 against 76. Recents: Figma's row middle 81 down, built 81; the list's head 132 against 132.5. Folder: the large name's middle 93 against 93, the list's head 164.7 against 164.5, the glyph and the name's start within 1. The arrows walk a trail of the places gone to (Back, Back, Forward checked). Recents and the kinds draw the list's top; Drafts and the folders he made the folder's, their bar naming Home. Built without his ruling, as it was: the one Create button stands where Figma has its row of create buttons, and no tabs are drawn. `src/editor/pages/Home.jsx`, `src/editor/home/BrowserTopBar.jsx`. Pictures `_local/tmp/045-working-pictures/074-plan-93-2.2-recents-figma-over-built.png`, `075-plan-93-2.2-folder-figma-over-built.png`.

### 2.3 — Every place is opened and compared — ✅ built 2026-12-04, Figma's side only where he sent a picture

- Cause: plan 91 closed Home on the one place that was captured; the other places were never opened beside Figma.
- Open every place in Home's rail (the fixed items, Starred, a folder, Trash, the search panel) and lay each over Figma's same place; list what differs in a table here. Places Figma has and fxr does not, and the reverse, are listed, not invented.
- Each difference is fixed under 2.1 or 2.2 if it shares their cause, or gets its own phase.
- Acceptance: a table with one row per place, the built capture and Figma's side by side in `_local/screenshots/`, no row blank.
- **The table, 2026-12-04** (every row of Home's rail pressed in turn by `_local/tmp/038-plan-93/check2.mjs`; built captures in `_local/tmp/038-plan-93/places/`, the sheet `_local/tmp/045-working-pictures/077-plan-93-2.3-every-place-built.png`):

| Place | Lit row | Top | Figma's same place | What differs |
|---|---|---|---|---|
| Recents | Recents | list | picture 09 | create buttons and tabs: his ruling (2.2) |
| Designs, Motion, Patches, Documents, Type, Tuner, Decks | its own | list | Figma has no such place | fxr's own places, drawn as Recents |
| Drafts | Drafts | list (2.5) | picture 15 | none |
| All folders | All folders | its own (2.5) | picture 16 | listed under 2.5 |
| Trash | Trash | list, no create buttons (2.5) | picture 17 | listed under 2.5 |
| A starred folder | the folder's | folder | picture 08 | within 1 (2.2) |
| Search panel | none changes | opens over the rail's top | no picture sent | not compared |
| Community, Resources, Admin | | | Figma has them (pictures 08, 09) | fxr has none; not invented |

- **Results, 2026-12-04:** every place opens, lights its own row and carries the two arrows. Figma's side is laid beside the built one for Recents and a folder only: his pictures hold no Drafts, All folders, Trash or search panel, and the browser tool could not reach his Figma. Those four rows stay open until he sends pictures.

### 2.4 — Recents' create buttons and tabs — ✅ built 2026-12-04, on his "sounds good"

- Cause: 2.2 was built without the ruling it named. Figma's Recents (pictures 09 and 10) has a row of create buttons at the bar's right (Design, FigJam, Slides, Make, Spec, More) and three tabs under it (Recently viewed, Shared files, Shared folders); fxr draws its one Create button there and no tabs.
- My reading, his to correct: five create buttons, Design, Motion, Document, Deck and Type, then More holding the rest of Create's rows (New patch, New tuned form, New folder, Open file, From a Glyphs package folder). No tabs, because fxr has no shared files or shared folders to list.
- The kind places (Designs, Motion and the rest) draw Recents' top today; whether they take the same row of buttons is part of the ruling.
- Acceptance, once ruled: each create button's left edge, width and height within 1px of picture 10; each button makes its kind's file; the tabs, if he wants them, within 1px of picture 10 and each lists what its name says.
- **Results, 2026-12-04:** Figma's numbers were read from its own page in Chrome (window 1680 by 898), not from a picture: each create button 32 high at 8 down, filled 56, 56, 56, corners full, its 16 icon 16 in, the label 8 after it, 16 to the end, 8 apart, the last ending at 1648. Built: Design, Motion, Document, Deck, Type and More, the same numbers (the last ends at 1648); the fill is KOL's field fill. More opens New patch, New tuned form, New folder, Open file, From a Glyphs package folder. The Deck button was pressed and opened a deck. No tabs. The kind places and Drafts draw the same row, as Figma's Drafts does. `src/editor/pages/Home.jsx`. Check `_local/tmp/038-plan-93/check25.mjs`, ALL PASS. Picture `_local/tmp/045-working-pictures/078-plan-93-2.5-recents-create-buttons-figma-over-built.png`.

### 2.5 — The places not compared — ✅ built 2026-12-04 from his pictures 14 to 18 and Figma's own pages; the search panel is still not compared

- Cause: 2.3 laid Figma beside the built screen for Recents and a folder only. He sent no picture of the other four, and the browser tool could not reach his Figma (the extension was not connected), so their rows in 2.3's table read "not compared".
- Known without a picture: All folders and Trash still draw the folder's top, with a Share and a star that mean nothing there, and Trash a Create.
- On his pictures: each is laid over the built place at the same size, the differences listed in 2.3's table, and each fixed under 2.2 if it shares its cause or in a phase of its own.
- Acceptance: the four rows of 2.3's table each hold Figma's picture, the built capture and the list of differences; none reads "not compared".
- **Results, 2026-12-04:** his pictures are `_local/tmp/039-plan-93-references-2/14` to `18`; Figma's numbers were read from its pages in Chrome.

| Place | Figma | Built | Left over |
|---|---|---|---|
| Drafts | the list's top: bar names Drafts, the create buttons, a 24 row at 69 with filters and view buttons, no tabs, no large name; a New file button on the rail's Drafts row (24, at 204 in the 240 rail) | the same: bar names Drafts, the six buttons, the row at 69; New file on the Drafts row at 204, 2 down from the pill, shown while Drafts is on screen or under the pointer | none |
| All folders | no path; Folder and Share in the bar; the team's mark 40 at 273, 73, corners 4; its name 24 / 32 at 329; the plan tag 12 after the name; a team menu; sort and view buttons | no path; Folder (makes a folder) and Share; fxr's mark 40 at 272, 73, corners 4; "Home" at 328; the plan tag only signed in; sort and view buttons | no team menu (fxr has nothing to put in it); the Folder button is 83 wide against 77 (KOL's button); folders are drawn as rows and cards, not Figma's cards of three covers |
| Trash | bar names Trash, nothing at its right; tabs Files and Folders; Created by you, All files, Date trashed, view buttons | bar names Trash, nothing at its right; type, sort, view buttons | no tabs (a deleted folder is gone in fxr, not trashed); no Created by you (one owner); no Date trashed sort |
| Admin | a settings space with its own rail (Dashboard, People, Billing, AI credits, Content, npm registry, Settings) | fxr's settings are the Settings window, opened from Home's menu | not built: his word was that it is a settings space; whether Home's rail gets a row for it is his |
| Search panel | no picture | built capture `_local/tmp/038-plan-93/places/20-search-panel.png` | not compared |

- The list row ends 34 from the window's edge as Figma's does (1646), the bar's buttons 32 (1648). Pictures `_local/tmp/045-working-pictures/079` (Drafts), `080` (All folders), `081` (Trash), each Figma over built.

## W3 — The play triangle

Raised 2026-12-04, his words: *"this play triangle should or could use a 1px rounding"*. Picture 11.

### 3.1 — The play triangle's corners are rounded 1 — ✅ built 2026-12-04

- Cause: the triangle is KOL's `play` icon (kol-icons, `kol-icon-set-signal/transport/play.svg`), a path with three sharp corners; its round line joins only soften the outer edge, and drawn at 32 in the File screen's right rail (`src/editor/ui/RightRail.jsx:110`) the points read sharp.
- The triangle's three corners take a 1 radius at the size it is drawn, the rest of the shape and its line weight unchanged.
- The icon is KOL's, so the fix is inline here and listed at the foot until he approves a ticket.
- Acceptance: each corner of the drawn triangle is an arc of radius 1 at the 32 size, read from the path; the triangle's box and line weight are the same before and after.
- **Results, 2026-12-04:** the right rail draws `play-round`, KOL's triangle with three arcs of 0.75 in the 24 box, 1 at the 32 it is drawn; the points are moved out so the shape's box is KOL's own (7, 6, 10 by 12), the line weight unchanged. Registered in `src/editor/ui/RightRail.jsx`. Check `_local/tmp/038-plan-93/check34.mjs`, PASS. Picture `_local/tmp/045-working-pictures/076-plan-93-3.1-play-before-after.png`.

## W4 — The canvas cursor

Raised 2026-12-04, his words: *"why the fuck is this pointer here??? its like something is interactive??? but its just a frame"*. Pictures 12 and 13.

### 4.1 — A layer on the canvas shows the arrow, not the hand — ✅ built 2026-12-04

- Cause: the background layer sets the hand on itself, `cursor: 'pointer'` in `BackgroundLayer` (`src/editor/compose/LayerRenderer.jsx:822`), so the whole frame reads as a link.
- The hand comes off; the canvas shows the cursor of the tool in hand (the arrow for Move), over the background as over any other layer.
- Every other layer kind is checked for the same line while there.
- Acceptance: with Move in hand, the computed cursor over the background layer, a shape, a text layer and the empty canvas is the same value and it is not `pointer`.
- **Results, 2026-12-04:** the hand is off the background layer, and the four-way arrow off the 12 other layer kinds that set it: with Move in hand the frame's ground, a shape, a text layer and the empty canvas all read `default`, and a stored file's background layer too. A live camera rig still sets `grab`. `src/editor/compose/LayerRenderer.jsx`. Checks `check34.mjs` and `check41b.mjs`, PASS.

## W5 — A util library that every file draws its cover from — PARKED: for later, on his word 2026-12-04; it is the components library feature

Raised 2026-12-04, his words: *"I think we should try to make a util team library with at least a cover thumbnail connected to every file via command P search thumbnail. Proof components instancing variables styles interfile team library publishing sync. If that works then its getting bragging rights."*

My reading, his to correct: one fxr library file, "util", holds a cover component built on variables and styles. Every file places an instance of it and sets it as the file's thumbnail from Cmd+P ("thumbnail"). Change the master, publish, and every file's cover follows. That one path proves components, instances, variables, styles, publishing a library across files, and sync.

### 5.1 — What fxr has of this today

- Cause: nothing records which of the six pieces exist in fxr (components, instances, variables, styles, a library published across files, sync of a published change) and which are names only.
- Read the code and click each one in the running app; list each piece as working, partial or absent, with the file that holds it.
- Find what Cmd+P does now and whether a file's thumbnail can be set by hand.
- Acceptance: a table here, six rows plus Cmd+P and the thumbnail, each with a state and a path; no row blank.

### 5.2 — The cover path, end to end — TALK

- Waits on 5.1 and his ruling on the reading above. Its phases are written then, one per missing piece.
- The proof it must pass, stated now: the util file's cover master is changed and published; a second file that holds an instance shows the change without being edited; that file's card on Home shows the new cover.

## Inline fixes to KOL controls

No ticket filed; each waits on his approval.

| Phase | KOL part | What fxr sets inline | Where |
|---|---|---|---|
| 1.1 | Button: its inner row has no `min-w-0`, the chevron no `shrink-0` | both, so a long label is cut inside a filled button | `src/editor/ui/HomeRail.jsx` |
| 1.1 | Menu: the trigger's root is `inline-flex` | `rootClassName` (KOL's own prop) to fill the row | `src/editor/ui/HomeRail.jsx` |
| 1.2 | Menu (kolbox): the lit row is the accent | the ink at 5% in the row's own ink, this menu only | `src/editor/ui/HomeRail.jsx` |
| 1.2 | Menu: the line is the edge line | the ink at 12%, this menu only | `src/editor/ui/HomeRail.jsx` |
| 1.2 | Avatar: `ring` draws outside in the edge line | inside, the ink at 48% | `src/editor/ui/HomeRail.jsx` |
| 2.4 | Button (kolbox, outline): no pill shape | corners full, the field fill, 15 a side under its 1 line, this row only | `src/editor/pages/Home.jsx` |
| 3.1 | kol-icons `play`: three sharp corners | `play-round`, registered by fxr, drawn in the right rail | `src/editor/ui/RightRail.jsx` |
