# Plan 123: The parts fxr still draws by hand go to KOL

**Raised:** 2026-12-31, the rest of ticket `lobby/inbox/OwnUiStillInFxr.md`, after plan 122. Points verbatim:
> ok so howd you deal with it? scan first? gather data? you can send a swarm of sonnets to read and report for example? big data read spread and consolidated ? just an idea

**Status:** BUILT 2026-12-31. Three tickets are with KOL: `DashedLineAndBoxWhileDrawing`, `FivePropsFxrSetsByHand`, `PreviewWindowFromOutput`. Parked items are listed under W3. The list: `docs/documentation/00-overview/03-ui-fxr-still-draws.md`.
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2: KOL owns every part fxr draws, fxr owns the engines. A part KOL lacks is a ticket to kol-ds-ui, never a local copy. Retired files go to `_local/retired/`. No label or copy changes. The phone rules are out: they are KOL's in `PhoneSizesFxrStillSets`.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks.

## W1: The scan

### 1.1: Six Sonnet readers, one list each: ✅ 2026-12-31
- What there is: 219 `.jsx` files, 32,337 lines, and 98 `.js` files that may build elements. Split by lines, so each reader has about 5,500.
- The areas: the canvas (`editor/compose`), the Editor's rails and windows in two halves (`editor/shell`), Labs with the phone, pages and the small `editor` folders, the type lab, and the rest (tune, deck, fx, landing, lyr, morfx).
- They read and change nothing. Each file gets one line: draws UI by hand, only places KOL's parts, or engine.
- Each piece drawn by hand gets a row: file and line, what the user sees, the screen, the code that draws it quoted, its size, corners, colours and states.
- A reader does not say whether KOL has the part. Six readers would answer that six ways.
- Acceptance: 219 `.jsx` and 98 `.js` files each have one line, and every row quotes a line that is in the file.

### 1.2: One list, checked: ✅ 2026-12-31
- One Opus agent puts the six lists together, joins rows that are the same part, and opens every row in the code. Rows that are wrong go.
- It then holds each row against KOL's own source, 481 files on the disk, and marks it: engine (stays), KOL has it (named, with its file), KOL lacks it, or used by nothing.
- A canvas mark, a letter, a slide and a layer are engine. A box, field, row, window or label around them is not.
- Acceptance: every row has one mark, every "KOL has it" names a KOL file that exists, and the seven things listed in plan 122 under "Not in this plan" are all in the list.

### 1.3: The count goes in the docs: ✅ 2026-12-31
- A table by file in `docs/documentation/00-overview/`, the four marks and the numbers on top.
- He sees the numbers and the list of parts before anything is swapped.
- Acceptance: the table's rows equal the list's, and `pnpm docs:check` passes.

## W2: The moves

The numbers are the `#` column of `docs/documentation/00-overview/03-ui-fxr-still-draws.md`. Restructured 2026-12-31 after Fable's review, on his words: "jesus I cant hold all this in my head and visualise". Each phase is one kind of change, so each is judged alone.

### 2.1: Swaps nobody can see (9)
- 19 nib dots, 20 turn cursor rule, 21 picked and dragged row, 22 alignment box, 25 Line Swell picture ground, 26 file name button, 29 hint lines (7 places), 35 picked picture, 37 keyframe diamond.
- 21 is checked on the Export rows and the Labs gradient row, which share its wash and are built differently. If either moves, 21 goes to 2.3.
- Acceptance: on the screens that hold them, computed size, colour, corner and place of every element are the same before and after, but 25's corner of 4.

### 2.1 and 2.5, built 2026-12-31
- Swapped with no difference on 20 before and after captures: 19, 20, 22, 26, 37, and 25 (its tiles' corner goes 0 to 4).
- 29: two of seven places (`labs/Generative.jsx`). Morph's three were KOL's already. The phone Media line is left: it would go 13 to 11 px. The `Params.jsx` one is never drawn.
- Left alone: 21 (an Export row would drop its pick on a press between its two lines, and KOL's paint row takes no pick) and 35 (the picture can be dragged today, KOL's cannot). Both PARKED.
- 2.5: all nine retired to `_local/retired/209-plan-123-unused-ui/`. No name of a retired part is left in `src/`.
- Not seen in any capture: Morph's blocked hint, the Editor's Line Swell window, the phone's Create menu.
- Scratch: `_local/tmp/211-plan-123-build/`.

### 2.2: Small text and spacing (15)
- Text takes KOL's ink or size, 1 px at most: 23 Mixed, 24 clip export error, 33 and 34 modulated setting, 39 Generate headings, 41 active layer name, 42 read-only value, 43 glyph count, 45 rule part row, 48 text style field.
- Space between tiles or buttons goes from 4 to 8: 31 shape picker, 49 paragraph buttons.
- 15 pen points hold 8 px at any zoom. 38 start picker rows are KOL's list rows. 44 the logo board's tip is KOL's.
- Each is found on its real screen in the running app before it is swapped. One that cannot be found there is not swapped: it goes to 2.5 if nothing draws it, else it is left.
- Nothing is sent to him to look at.
- Acceptance: no element on those screens moves or resizes by more than 4 px, and no text changes by more than 1 px.

### 2.3: The eleven, ruled 2026-12-31
His words on the pictures: "i think these 2 are tickets, asking for dash prop?", "kol part is better here, but i have actually never seen this what you call current", "where do you think this is? its not in home", "Wild button is a component?", "i have no idea what this is saying", then "ok whatever".

- 16 line tool preview, 17 box while a layer is dragged out: tickets to KOL for a dashed option (2.4). fxr keeps its own until KOL has it.
- 18 canvas outline: KOL's. It is drawn only in an old file with one canvas and no frames, which is why he has not seen it. Swapped with 2.1.
- 30 Wild button: out of the list. It is one button handed to KOL's part, not a part.
- 27 folder star, 28 phone Media ground, 32 About card, 36 folder link, 40 values read off the font, 46 relation row, 47 reference row: PARKED, not ruled. fxr's stays as it is. Each needs showing to him on its real screen first, one at a time, and only if he asks.
- The pictures and `#/dev/swaps` stay for that. Made: `src/pages/DevSwaps.jsx`, `_local/screenshots/181` to `194`.
- What this showed: the list was read from code, not from the running app. Two of the first five were things he never sees. So 2.2 changes too, below.

### 2.4: What KOL lacks, read 2026-12-31
The scan flagged every place fxr puts a class or a rule near KOL's part, and I passed all 14 on as parts without reading them. His question, "are you being critical?", had the answer no. Each is now read in fxr's code and in kol-component 0.484.0. No new part is needed for any of them.

Filed, on his word: `DashedLineAndBoxWhileDrawing` (16, 17).

Not a gap. fxr hands its own content to a slot KOL gives for that, which is the right use (4):
- Tile ground (55 to 57). `MediaTile` takes `preview`, "the caller's image". The grey behind it is fxr's picture, not an override. The second line and the empty words (58, 59) are the same.
- Folder glyph (68). The title's `glyph` slot takes any node; fxr gives it a button.
- The word Modulated (72). Text in the control's place.
- Source card (73). fxr hides its own card under its own window.

fxr can fix it today, no ticket (2):
- Handle name on the Generate board (52). KOL's `OverlayTag` is not private: it imports from `@kolkrabbi/kol-component/utilities/OverlayMark`.
- Font size field (65). Same parts as KOL's own (`RailSections.jsx` 88), but fxr's arrow is 12 and KOL's is 8. That is why it does not match his Figma picture.

A real ask, one prop each, no new part (5). Filed 2026-12-31 as one ticket, `FivePropsFxrSetsByHand`, on his word ("ds is working the tickets so update now what needs to go there").
- `CanvasFrame` (53, 54): hide its edge and its ratio label. fxr's own comment has waited for `showEdge` and `showLabel` since plan 17. The 1 px line where the canvas ends short is a fault to report with it.
- `FieldPair` (63, 64): it has two fields and, with `trailing`, a third column. The rail sets the columns for every row, so a text row cannot go full width and the keyframe diamond does not fit. The ask: a row can set its own columns.
- `TabsRow variant="track"` (66, 67): a tighter size. Six tabs do not fit the rail's 288, and on touch the last is cut at 240.
- Rail section (69, 70): no dividing line inside a popover, and a side space per section. Pages rows sit 8 in and Layers rows 0, as Figma's rail.
- `TypeInfoBoxes` (62): fxr's Ink bar copies its box, key and number field class for class to sit beside it. The ask: export the three, or KOL owns the nib box.

Belongs elsewhere (2):
- Preview window (60): filed as `PreviewWindowFromOutput`, asking whether a floating `Output` can be it.
- Drop tint (71): kol-phrm's `DropZone`. Named in `FivePropsFxrSetsByHand` as a fourth fxr place.

Stays fxr's (3):
- Frame name with rename (50), metric line names (51): text in fxr's own canvas drawing.
- Finger readout (61): only Labs drags two values at once on touch. kol-shell 0.194.0 has no part for it. Not checked in the other apps.

- The fourteen drafts are in `_local/tmp/212-plan-123-tickets/pulled/`, out of KOL's inbox. They are wrong as written and are not to be sent.
- Asked in passing and not looked at: he cannot paste from the clipboard into fxr.

### 2.5: Retire what nothing uses (9)
- 74 to 82. Six were checked again by hand in the review and have no importer; 80, 81 and 82 are CSS rules that match no element.
- Acceptance: a grep for each retired name in `src/` finds nothing, and the app builds.

## W3: What is left

The scan was wrong often enough that nothing here is swapped from the list alone. Each one is read in fxr's code and in KOL's first, as 2.4 was, and dropped if it is not a gap.

### 3.1: Two fixes fxr can make today: ✅ one made, one struck
- 65 done: the font size arrow measures 8 (`src/editor/shell/properties/Typography.jsx`).
- 52 struck. I was wrong that `OverlayTag` fits: it is an HTML chip on the accent fill, and the handle name is plain SVG text inside the board's drawing. It stays fxr's.

### 3.2: The canvas outline (18): ✅ built, not seen
- `FrameChrome.jsx` draws no outline or square of its own: a file with one canvas and no frames gets KOL's corners round the page.
- Not seen in the browser: a new file has frames, and I had no old file with one canvas to open.

### 3.3: The fifteen small ones: ✅ read, two swapped
Swapped and seen:
- 15 pen path: KOL's `PathNodeOverlay`. Same line and points at the default zoom (5 px on screen, as before); the points now hold that size when zoomed.
- 43 glyph count in Type's Font tab: `kol-ui-help`, 11 on 15. One px less line height.

Read and struck, not a gap (fxr lays out its own row with KOL's type classes, or fills a slot):
- 23 Mixed, 33 and 34 modulated rows, 39 Generate headings, 42 read-only value, 45 rule part row.
- 41 layer name weight: fxr sets a variable KOL gives for that.
- 31 shape picker: KOL's tiles in fxr's grid of groups.

Left, with the reason:
- 24 clip export error, 49 glyph buttons' gap: real, but I could not get either on screen (a failed export, one preset group), so by this plan's rule they are not swapped.
- 38 start picker rows: `LabsStartPicker` did not show on a desktop or a phone; the phone draws KOL's "Choose a piece" list. It may be unused. Not swapped, not retired: PARKED for a check.
- 44 logo board tip: KOL's tooltip over a board as large as the window would float in its middle. The browser's stays.
- 48 text style field: KOL's `Input` has no read-only form.

### 3.4: Paste from the clipboard: ✅
- Cause: a paste read only text and fxr's own copied layers. A picture on the clipboard was ignored.
- Now a pasted picture or video lands at the canvas centre, as a dropped file does (`CanvasArea.jsx`, `state.jsx`). Seen: a pasted picture made a layer, and pasted text still makes a text layer.
- Still so: an old file with one canvas and no frames reads no paste at all. Not changed.

### Parked, his to raise
- Seven from the pictures: 27 folder star, 28 phone Media ground, 32 About card, 36 folder link, 40 values read off the font, 46 relation row, 47 reference row.
- Two the build left: 21 the picked row, 35 the picked picture.
- Stays fxr's: 50 frame name, 51 metric line names, 61 finger readout.

### Closing: ✅ 2026-12-31
- One look, dark: Editor (paste, pen, the size arrow), Type's Font tab, Labs on a desktop and a phone. Pictures in `_local/tmp/213-plan-123-w3/look/`.
- The count doc carries the verdicts in "After the read". `pnpm docs:check` passes, 180 docs.
- `lobby/inbox/OwnUiStillInFxr.md` is not closed by me: it is his to close.

## What the review found

Fable, 2026-12-31, read the list against the code.

- "KOL has it" held three different things as one: a swap nobody sees, a small shift, and a change of look. They are 2.1, 2.2 and 2.3 now.
- No "what changes" line was seen in a browser. All of them are read from KOL's source, so 2.3 is judged on pictures and 2.1 and 2.2 on measurements.
- 30, the Wild button, was listed as no change. It is passed to KOL's part as an extra today; making it one of KOL's own buttons changes what Alt and the seed do. Moved to 2.3.
- 17: the box for selecting, one line below it in the code, is already KOL's solid one. The dashed box may be dashed on purpose, to tell drawing from selecting. His call.
- 18: frames already draw KOL's outline. Only the canvas itself, with no frame, is still drawn by hand.
- The names `RailHint`, `RailAct` and `RollScopes` are real, inside `RailKit.jsx`, `RailSections.jsx` and `EffectBody.jsx`.
- The list's dropped 49 were read: layout, page grounds, the fxr mark and plain text in KOL's own classes. None belongs back.

## Waiting

- KOL, on five tickets: `DashedLineAndBoxWhileDrawing`, `FivePropsFxrSetsByHand`, `PreviewWindowFromOutput`, and plan 122's `PhoneSizesFxrStillSets` and `FolioReaderClassesTwice`. Each one back is a bump and the override out.

## Order

3.1 and 3.2 together, then 3.3, then 3.4, then the closing.
