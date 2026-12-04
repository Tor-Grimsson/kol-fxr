# Plan — Home's rail head and its menu, by the numbers

**Raised:** 2026-12-04, the user, on first sight of plan 91's Home. Points verbatim: *"HOW FUCKING WIDE is this button.. why the fuck do you even THINK about fitting button to width?! FILL width and set a GAP"*, then on the menu: *"you cant take this and place it on top of [the built one] and paint by NUMBERS"*. His four pictures: `_local/tmp/037-plan-93-references/` (01 built head, 02 Figma's head, 03 Figma's menu, 04 built menu).
**Status:** DRAFT — 2026-12-04. Nothing built.
**Shape:** W › phase › list.
**Laws carried:** Layout is fxr, every control is KOL. A fix to a KOL control is inline and listed at the plan's foot; no ticket until he approves. A number comes from his picture laid over the built one, never from reading it by eye.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against `vite preview` at 1440 by 900 and against his own words; the built capture laid over his picture, saved in `_local/screenshots/`.

## W1 — Home's rail head

### 1.1 — The title button fills the row

- Cause: the head row is `justify-between` and KOL's Menu wraps its trigger in an `inline-flex` root (`src/editor/ui/HomeRail.jsx:127` to `144`), so the button is as wide as the word "Home".
- The button fills the row's width up to the inbox button, with a set gap between them; the gap and the row's side padding are measured from picture 02.
- A long name cuts with an ellipsis inside the button; the chevron stays after the name, as in picture 02.
- Acceptance: button width = rail width, less the two side paddings, less the inbox button, less the gap, each within 1px of picture 02; the same holds with a 40 character name; the inbox button does not move when the name changes.

### 1.2 — The Home menu is Figma's menu

- Cause: plan 91 2.4 took the menu's numbers by reading his picture and never laid the built menu over it, so what was not read was never checked.
- Lay picture 03 over a capture of the built menu at the same scale and list every difference in a table here before any code changes: panel position, width and radius; the head's circle, ring and its place; the name's place and type; row height, radius and side inset; icon column; label start; the lines and the space around them; the last rows without icons; the shortcut's place.
- Seen already, to be confirmed by the overlay: the lit row is filled with the accent blue where Figma's is a quiet fill.
- Each row of the table is then fixed, inline where the part is KOL's.
- Acceptance: every number in the table within 1px of picture 03; the lit row's fill equals the colour sampled from picture 03's lit row; the overlay picture saved beside the table.

## W2 — Home shows where you are

Raised 2026-12-04, his words: *"here I am in RECENTS indicated by the BLUE ACTIVE STATE in the rail"*, *"but here we are in recent with NO select state, only hover state"*, *"this is 'a starred' folder while this is 'recent'. SEE WHAT happened? the top changed"*, *"actually click around"*. Pictures 05 to 10 in the same folder.

### 2.1 — The rail row of the place on screen is lit

- Cause: `src/editor/ui/NavRow.jsx` was written so the current place is "marked, never filled": `selected` only sets `aria-current`, and the row draws like every other row.
- The row of the place on screen takes Figma's lit fill (picture 05), in the fixed items and in Starred alike (picture 08: a starred folder lit). Hover stays the quiet fill (picture 07).
- Fill, radius, inset and label colour are sampled and measured from picture 05.
- Acceptance: in each of Home's places, exactly one rail row has the lit fill and it is that place's row; its fill equals the colour sampled from picture 05; a hovered row that is not the place on screen has the hover fill, a different colour.

### 2.2 — Recents has its own top, a folder has a folder's top

- Cause: the built Home draws every place with one top, the folder's (picture 06: the folder glyph, the large title, Create, Share, star), where Figma draws Recents and a folder differently (pictures 09 and 08).
- A folder's top, from picture 08: back and forward arrows and the place's path in the bar; Create, Share, the settings button and the star at the right; under it the folder's glyph and large name with its menu; then the type and sort filters and the two view buttons.
- Recents' top, from pictures 09 and 10: back and forward arrows and "Recents" in the bar; the row of create buttons at the right; under it the tabs at the left and the filters and view buttons at the right; no folder glyph, no large title, no Share, no star.
- What fxr's create buttons and tabs are is his ruling before this is built: Figma's are its own file kinds and its shared lists, and fxr has neither by those names.
- Acceptance: on Recents the folder glyph, large title, Share and star are absent, yes or no; the arrows are present on every place; each part's position within 1px of pictures 08 and 10.

### 2.3 — Every place is opened and compared

- Cause: plan 91 closed Home on the one place that was captured; the other places were never opened beside Figma.
- Open every place in Home's rail (the fixed items, Starred, a folder, Trash, the search panel) and lay each over Figma's same place; list what differs in a table here. Places Figma has and fxr does not, and the reverse, are listed, not invented.
- Each difference is fixed under 2.1 or 2.2 if it shares their cause, or gets its own phase.
- Acceptance: a table with one row per place, the built capture and Figma's side by side in `_local/screenshots/`, no row blank.

## W3 — The play triangle

Raised 2026-12-04, his words: *"this play triangle should or could use a 1px rounding"*. Picture 11.

### 3.1 — The play triangle's corners are rounded 1

- Cause: the triangle is KOL's `play` icon (kol-icons, `kol-icon-set-signal/transport/play.svg`), a path with three sharp corners; its round line joins only soften the outer edge, and drawn at 32 in the File screen's right rail (`src/editor/ui/RightRail.jsx:110`) the points read sharp.
- The triangle's three corners take a 1 radius at the size it is drawn, the rest of the shape and its line weight unchanged.
- The icon is KOL's, so the fix is inline here and listed at the foot until he approves a ticket.
- Acceptance: each corner of the drawn triangle is an arc of radius 1 at the 32 size, read from the path; the triangle's box and line weight are the same before and after.

## W4 — The canvas cursor

Raised 2026-12-04, his words: *"why the fuck is this pointer here??? its like something is interactive??? but its just a frame"*. Pictures 12 and 13.

### 4.1 — A layer on the canvas shows the arrow, not the hand

- Cause: the background layer sets the hand on itself, `cursor: 'pointer'` in `BackgroundLayer` (`src/editor/compose/LayerRenderer.jsx:822`), so the whole frame reads as a link.
- The hand comes off; the canvas shows the cursor of the tool in hand (the arrow for Move), over the background as over any other layer.
- Every other layer kind is checked for the same line while there.
- Acceptance: with Move in hand, the computed cursor over the background layer, a shape, a text layer and the empty canvas is the same value and it is not `pointer`.

## W5 — A util library that every file draws its cover from — TALK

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

None yet.
