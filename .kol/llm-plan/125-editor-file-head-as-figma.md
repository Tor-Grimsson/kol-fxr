# Plan 125: The Editor's file head and Home's folders as Figma's

**Raised:** 2026-12-31, after plan 124, from his pictures 12, 13 and 14. Points verbatim:
> editor [Image #12] has bigger size, you have or had two small sizes and wrong hyperlink when it should be a chip button type [Image #13]

> [Image #14] this should say Undock, and if ui is docked the it should say 'dock' and the icon needs alight corner radius like other icons, dont we have a rule for this? and i would make it slightly horizontal rather then 1:1 follow keylines? horizontally most outer rectangle and vertically second outer?

> folders dont show up in fxr at least not the live version, folder is not a type that shows [Image #15] so only way to see it is here [Image #16] which A. uses a square logo when it should be a filled folder and the star is wrong - this is the reference [Image #17]

> [Image #19] I'd also check the clock, it could be bigger, slightly ? and the folder could be smaller? and all folders should use another icon, we have one thats 4 squares, used in 'boards' in chess it just needs slight rounding. add it to /p

> this is fxr, why the fuck would it stay, arent we running things throug DS? what planet ar eyou on, Ive been telling you what ds needs to ship for us

> mono text 'image' is wrong, and would we not just use an fill layer that you click and get this view [Image #24] why would we maintain another version for this?

> also look at this ref [Image #25] we need this type of version of the slider, similar to how fill is [Image #26]

> by the way if I press new solid in fill with image, it removes the image, not sure if its fixed?

> and the light component also is important, do we have this? [Image #27] [Image #28]

> [Image #29] dumbass WRONG

> also we have a smaller chevron in layeres, why dont we use that? this one is so big?

> dont o work, plan it

**Status:** The ticket `EditorFileHeadAsFigma` is filed, 2026-12-31, on his word. fxr's own phases are built and seen, 2026-12-31. Open: what waits on KOL (2.2, 3.2, 4.3).
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2: KOL owns every part fxr draws. Old files go to `_local/retired/`, never deleted. Docs corrected in the same change. No ticket to KOL without his yes on that one: his yes on this plan is the yes for the one ticket in 2.1, and for no other.
**How a phase closes:** on its measurable acceptance line. One browser look, dark, when the plan closes. `pnpm docs:check` once, then.

The pictures: 12 is Figma (the title large, Drafts a grey chip). 13 is fxr (the title smaller, Drafts an underlined link). 14 is fxr's button at the head's right, its tip reading "Dock / undock".

Who draws what, read in the code:

| Thing | Drawn by | File |
|---|---|---|
| Drafts, the underlined link | fxr | `src/editor/ui/LeftRail.jsx` 29, handed to KOL as `place` |
| The title and its size | KOL | `RailHeader size="sm"`, class `kol-rail-header-title--sm` |
| The button's tip, "Dock / undock" | KOL | `organisms/LeftRail.jsx` 84, a fixed string |
| The button's icon, `panel-left` | KOL | kol-icon-set |
| The same words in the View menu and the shortcut list | fxr | `src/editor/pages/Editor.jsx` 202, `src/editor/state/keymap.js` 114 |

## W1: What fxr draws

### 1.1: Drafts is a chip
- The folder name under the title becomes KOL's `Button`: the grey fill, its smallest size, no underline. A press still opens that folder on Home.
- His word, 2026-12-31: "small chip much smaller then f.e. 'Design' 'Prototype' in editor right top rail". So it is lower than those tabs, about the height of its own line of text, as picture 12.
- "Draft saved" and "Not saved" stay plain words: they are not links.
- The old link goes to `_local/retired/`.
- Acceptance: `[data-file-place-link]` is a `.kol-btn` with a fill and no `text-decoration`; a press sets the address to `#/home?place=<folder>`; the chip is lower than the right rail's Design tab; the head grows by 4 px at most.

### 1.2: The menu row says the state
- The View menu's row reads "Undock" while the rails are docked and "Dock" while they are not, in place of "Dock / undock" with a check. The shortcut list's row keeps one name for the key: "Dock or undock".
- Acceptance: with the rails docked the row's text is "Undock"; after a press it is "Dock"; no row in `src/` reads "Dock / undock".

### 1.3: Media on a phone stands on KOL's screen
- Ruled 2026-12-31: "media yes". The phone Media screen's own ground (`src/editor/pages/Library.jsx` 220) becomes kol-shell's `MobileScreen`. The screen then starts under the phone's status bar, 8 px lower at least.
- Acceptance: `Library.jsx` draws no ground of its own on a phone; at 390 by 844 the first row's top is below the status bar's safe area.

### 1.4: The Picture row in a Modulation card is the Fill row
- Picture `_local/screenshots/195-labs-picked-picture.png` is fxr's own: a 24 px thumbnail and a Change button (`src/editor/labs/Params.jsx`, `PicturePick`). His picture 24 is the Editor's Fill row on a picture: the thumbnail and "Image" in one field, a press opens the paint picker on its picture tab with Choose image, Library and the fit menu.
- The row becomes that same paint field and picker, the ones the Editor's Fill uses (`PopoverPaint`, `RailPaintField`), held to the picture tab. `PicturePick` goes to `_local/retired/`. One version, not two.
- The source's name at the card's top right ("Image" in the picture) is in mono. It takes the UI sans, as every label in the rail.
- Acceptance: `Params.jsx` has no `PicturePick` and no `<img>` of its own; the row is a `RailPaintField`; a press opens the picker with Choose image in it; the source name's font family is the rail's, not mono.

### 1.5: The Fill plus on a picture fill keeps the picture
- His report: pressing the plus on a Fill that holds a picture removed the picture. The code today (`Properties.jsx` 720, `addFill`) adds one more row on a shape or a path and leaves `fill` alone, so it reads as fixed. It is tried on screen, not trusted.
- If the picture goes: the cause is found and fixed in this phase.
- Acceptance: a rectangle with a picture fill, the plus pressed once: the layer still has `fill.type === 'image'` and has one new row; the canvas still draws the picture.

## W2: What KOL draws

### 2.1: One ticket, `EditorFileHeadAsFigma`: ✅ filed 2026-12-31
- Three asks, each with his picture and his words:
  1. The file title in the left rail's head at Figma's size (picture 12 beside 13). KOL measures it.
  2. The head button's tip says "Undock" while docked and "Dock" while undocked. `LeftRail` knows the state by `collapsed`; `RailPill`'s button says "Expand" today.
  3. The `panel-left` icon: 2 px corners as the icon rule has it (`02-icons/04-authoring.md`, "Plain 2 px radius on straight points"), and wider than tall: the outer keyline rectangle across, the second one down.
- Filed in KOL's inbox with its row and history line, and a receipt here.
- Acceptance: the ticket holds the three asks and the three pictures, and both ledgers carry its row.

## W3: Home's folders (pictures 15, 16, 17)

Picture 16 is fxr's All folders page. Picture 17 is Figma: a folder's own page, folders and files in one list.

### 3.1: Folder rows are filled
- A folder with no colour draws the outline folder today (`Home.jsx` 236: `d.color ? 'folder-solid' : 'folder'`). KOL's rule for the row is "Every folder is solid". Every folder row, card and rail row draws the filled folder, in the rail's ink when it has no colour.
- Acceptance: no `'folder'` outline icon is handed to a folder row, card or rail row in `Home.jsx`; an uncoloured folder's icon has a fill.

### 3.2: The row's star as Figma's
- Figma: the star sits in a small square with a line round it and 2 px corners, at the row's left, yellow when starred; a row not starred shows the outline star on hover. fxr: a bare yellow star.
- First read who draws it (fxr's `lead`, or KOL's list). If KOL's, it joins the ticket in 2.1 as a fourth ask with pictures 16 and 17.
- Acceptance: a starred row's star has a 1 px edge round it and measures the same box as Figma's in picture 17, within 2 px.

### 3.3: The All folders head is a filled folder
- Ruled 2026-12-31: "yes". The head's mark is the filled folder in the rail's ink, in place of fxr's square mark (`Home.jsx` 635). The word "Home" stays.
- Acceptance: the All folders head holds no `IconIdentity`; its mark is the filled folder icon at the size a folder page's head draws.

### 3.4: Folders inside a folder
- Ruled 2026-12-31: "yes", as Figma has.
- A folder gets a `parent` (`src/editor/files/places.js`); none means it sits at the top. Folders saved today have none, so nothing moves.
- A folder's page lists its folders first, then its files, in one list as picture 17. All folders lists the top ones only.
- New folder made on a folder's page is made inside it. A folder drags onto another to move in; it cannot go into itself or into one of its own.
- The crumbs name the path. Deleting a folder takes what is in it to Trash with it, and Restore brings all of it back.
- The type menu (picture 15) gets "Folder".
- Acceptance: a folder made inside another shows on that folder's page and not in All folders; the crumbs read both names; a folder dropped on its own child is refused; a deleted and restored parent has its child and files back.

## W4: Home's rail icons (picture 19)

Picture 19 is the rail's six icons: clock, page, four squares, book, bin, cog.

### 4.1: Read first
- Which icon each row uses, who hands it (fxr or KOL's Home rail), and each drawing's size inside the 24 grid against the keylines: the clock's circle, the folder, the four squares.
- Find the four squares icon the chess app uses on Boards, by name, in kol-icon-set.
- Acceptance: a table in this plan: row, icon name, who hands it, the drawing's width and height on the 24 grid.

### 4.2: All folders takes the four squares icon
- If fxr hands the icon: swap the name here. If KOL's rail does: a fifth ask in the ticket (2.1).
- Acceptance: the All folders row draws the same icon name as the chess app's Boards row.

### 4.3: The drawings, to KOL
- Three asks, added to the ticket in 2.1 with picture 19: the clock slightly bigger, the folder smaller, the four squares icon with the 2 px corners of the icon rule. 4.1's numbers go with them, so KOL sees how far each is from the keylines.
- Acceptance: the ticket holds the three asks, the picture and the measured sizes.

### 2.2: KOL ships fxr's look where fxr's is the better one
- His rule, 2026-12-31: nothing stays fxr's because KOL's part is worse. Where he picked fxr's, KOL changes its part to that look, and fxr then uses KOL's.
- Asks, added to the ticket in 2.1, each with its picture from `_local/screenshots/`:
  1. About card (192, 193): `AboutButton` opens its card under its button, on the floating surface, and can show "still". Today it opens unanchored.
  2. Values read off the font (189): a small read-out row, 15 px high: name, value, and where it came from at the end. `LabeledControl` cuts the names short.
  3. Relation row (190): a sentence with a note beside it on the same line and a switch at the end, at fxr's text size.
  4. Reference row (191): a picture, a name and a remove button in a section. `FileRow`'s highlight has its own inset and sits uneven there.
  5. The picked or dragged row in the Editor's right rail: a `FieldPair` pick that covers two rows under one wash.
  6. The slider and its number as one field (his picture 25, Figma's Glass card, beside picture 26, fxr's joined Fill row): the track and the value in one box with a line between them, the track's lit part in the accent. KOL has `ControlGroup` with `ControlSlider`, two boxes with a gap. Asked as a `joined` look of that part, as `ColorInputRow variant="joined"` is.
  7. The light control (his pictures 27 and 28, Figma's Glass card): a square pad with a small picture of the shape's corner lit from one side and a light to drag round it, with two number fields beside it, the angle in degrees and the strength in percent. KOL has `XYPad` (one point in a square, two values) and no light. Neither has fxr.
     His word: "at least glass would use it probably also many many other settings could use it". fxr has 17 settings on a plain slider today that set an angle (11), a direction (4) or a light (2): asked as a general control, not Glass's own.
- fxr keeps its own until each one ships. Then each is swapped and seen on its real screen.
- Acceptance: the ticket holds the seven asks with their pictures; nothing in "Not in this plan" says "stays".

### What the reads for the ticket found
- The row's star (3.2) is KOL's: `organisms/FilesList.jsx` 125. It is ask 4.
- Home's rail icons (4.1) are named by fxr (`Home.jsx` 401 to 403): `clock`, `file`, `grid-2x2`. The drawings are KOL's: `clock` 18 across, `folder` 20 by 16, `board` 18 square with square corners. The chess icon is `board`. 4.2 is fxr's: `grid-2x2` becomes `board`.
- The ticket holds twelve asks in four groups, with 14 pictures in KOL's `lobby/_assets/`.

## What was built, 2026-12-31

- 1.1: Drafts is KOL's `Tag`, 18 high (the Design tab is 24), 5 px corners, its box on the title's left edge, no underline. A press goes to `#/home?place=drafts`. The head went 72 to 66. Not `Button` as first written: its smallest is 24. The underline is off by one class and the size by the Tag's own knobs. Picture: `_local/screenshots/196-editor-drafts-chip.png`.
- 1.2: the View row reads "Undock", and "Dock" while undocked, with no check. The key's name is "Dock or undock". Read in the code, not opened on screen.
- 1.3: phone Media stands on `MobileScreen`; its top space is 8 px or the safe area.
- 1.4: the Picture row is `RailPaintField` with KOL's `PickerFill` held to Image: Choose image and Library. No `<img>` of fxr's own. The source's name is in Inter. Picture: `_local/screenshots/197-labs-picture-row-as-fill.png`. Left: KOL's picker draws its fit menu even with none to offer, so it is handed one, Fill.
- 1.5: tried on screen. A rectangle with a picture fill, the plus pressed: the picture row stays and one row is added. Nothing to fix.
- 3.1, 3.3, 4.2: every folder draws `folder-solid`; the All folders head is a filled folder; the All folders row draws `board`.
- 3.4: `places.js` has `parent`, `childFolders`, `pathOf`, `moveFolder`. Tried in the page: a folder in a folder in a folder; the path reads all three; a move into its own child and into itself is refused; Delete takes the three and the file to Trash, which lists the top one alone; Restore brings all back.
- 3.4 on screen: Beta inside Alpha lists Gamma, the crumbs read Home, Alpha, each a press. The Type menu has Folder on a folder's page.
- 3.4, a choice of mine: in a folder's list a folder row's cog asks for a new name and its bin deletes it, since KOL's list draws both on every row.
- Tried on screen after: a folder dragged onto a folder in All folders (grid) and on a folder's page (list) moves inside it; dragged onto Drafts in the rail it goes back to the top; the Type menu's Folder lists the folders alone; a folder card in grid view opens by double click.
- No error in the console on Home, the Editor, Labs or phone Media. Old files: `_local/retired/213-plan-125-fxr-own/`. Docs corrected in `02-home-and-library/01` and `02`, `01-frame/01`, `02`, `04`, `05`. `pnpm docs:check` passes, 180 docs.

### After his picture 29, 2026-12-31
- The chip at 18 with 11 px words read too large beside KOL's 13 px title. Measured on his Figma picture: the chip is 1.7 of the title's capital height and its words 0.8 of the title's. It is now 16 high with 10 px words.
- The title's chevron is KOL's `ButtonSplit`, with no size prop. Added to the ticket as ask 3b, with his picture.

### After his picture 30, 2026-12-31
- His words: "this is what you are happy with? the chip? its a ds ?", "why did you make one side corner ratio different then the other?"
- The cause of the uneven corners: the chip was pulled 5 left with a negative margin and KOL's `.kol-rail-header-sub` clips (`truncate`), which cut 1 px off its left corners. The margin is out.
- Figma's chip measured from his picture 12: 18 high, 40 wide, corners 5, 6 at each side, words 11 medium, fill 55 on 44. fxr's is set to those on the Tag's own knobs. Measured after: 18 high, 46 wide, corners 5 on all four, words 11 at 500.
- The chip as KOL's own part is the ticket `FilePlaceChip`, filed on his word.

### `EditorFileHeadAsFigma` came back, 2026-12-31
- Closed with all thirteen shipped: kol-icons 0.91.0, kol-theme 0.320.0, kol-component 0.487.0, kol-shell 0.196.0.
- Owed here: bump the four; swap the five in group C (`AboutButton about`, `LabeledControl readout`, `LabeledControl sentence`, `FileRow flush`, `RowPickGroup`); `ControlGroup variant="joined"` for sliders; `LightPad` for angle and light settings (its 0 is above, `refractEngine.js` has 0 at the right).

### Both tickets back and taken, 2026-12-31
- His words: "after you /bump and take ticket". Bumped: kol-component 0.485.0 to 0.488.0, kol-theme 0.319.0 to 0.321.0, kol-shell 0.195.0 to 0.197.0, kol-icons 0.90.0 to 0.91.0, kol-folio 0.25.0 to 0.26.0.
- The chip: `LeftRail` is handed `place` (the name) and `onPlace` (the press); the Tag and its six overrides are out. Measured: 16 high, 40 wide for "Drafts". Picture: `_local/screenshots/196-editor-drafts-chip.png`.
- Swapped to KOL's: `AboutButton about={{ …, still }}` (Labs), `LabeledControl readout` (Type, Generate's read-out), `LabeledControl sentence` (Tune, Locks), `FileRow flush` (Tune, Reference), `RowPickGroup` (Export rows).
- Sliders: `ControlGroup variant="joined"` in Labs settings, the Labs transform rows, FX rows, Type's rail and three rows in the Editor's Parameters. Seen in Labs and FX. The two with a text readout (Pattern's rule opacity, Morph's resolution) are not joined: KOL's joined is for a number field.
- Light: the glass filter's Light angle is KOL's `LightPad` in `src/fx/Rows.jsx`, by `control: 'light'` on the setting; the row converts (the shader's 0 is at the right and turns against the clock). Only that one: the other angle settings are not lights, and the relief's light turns on the ground of a 3D scene, not on the screen.
- Seen: Home, Editor, Labs, FX, Type and `#/dev/swaps` load with 0 errors; the smaller chevrons; the joined sliders.
- Not seen on screen: the read-out rows, the Locks sentence row, the Reference row, an Export row picked, the LightPad on glass.
- Old files: `_local/retired/214-plan-125-kol-0-487-swaps/`.

### After his pictures 31 to 35, 2026-12-31
- His words: "1 yes", "2 I dont get this nr 2", "3 if its input then yes probably?", "4 ok", "also notice the chip, only bg on hover", and on the Picture row: "this is not correct did you completely forget the ref", "I was sending yoiu whats already in FXR editor".
- The Picture row is now the Editor's own: `PaintRowFrame`, `PaintField` and the paint host (`usePaint` with `paint` and `onPaint`, as Labs' gradient row), so the picker has its Custom and Libraries head, Choose image, Library and Fill, and the row has a minus. Seen: `_local/screenshots/197-labs-picture-row-as-fill.png`.
- 3: the applied text style is KOL's `Input`, read only, with the size as its suffix. 4: the clip error is KOL's `FieldError` (imported by its own path: the index does not export it). Neither seen on screen.
- Ticket `CanvasNameAndChipAtRest` filed: the chip with no fill at rest, and a part for a frame's name.
- Open with him: 2 (he asked what it is), and 5 to 12 of the list, not ruled.
- Old files: `_local/retired/215-plan-125-picture-row-and-two-swaps/`.

### After his pictures 36 and 37, 2026-12-31
- His words: "its the same component as HEX why? BECAUSE ITS A UFCKKING FILL", "NOT this".
- The cause is not in Labs: KOL's `RailPaintField` draws every paint that is not solid, in the Editor too, as a plain button with no opacity cell. Ticket `PaintRowAsHexRow` filed.

### The last nine filed, 2026-12-31
- His words: "you can file all of it, include photos and im talking to DS im done with you".
- Ticket `OwnUiLastNine`: the nine by screen, four pictures. Five have no picture (start picker, glyph buttons, the 1 px fill, the finger readout, the Tune popover in Type, the browser tooltip): not reached on screen, said in the ticket.
- None of the three swaps fxr could do itself (start picker, glyph gap, tooltip) is done: he handed all nine to KOL.

## Waiting

- KOL's answer to `CanvasNameAndChipAtRest`, `PaintRowAsHexRow` and `OwnUiLastNine`.

## Closing

- One look, dark: the Editor's left rail head docked and undocked, the View menu open.
- Docs: `04-editor/01-the-screen.md` and `01-frame/02-rails.md` where they name the link or "Dock / undock".
- `pnpm docs:check`.

## Not in this plan

- Nothing: every place fxr still draws itself is either built here (W1, W3, W4) or asked of KOL (W2).
