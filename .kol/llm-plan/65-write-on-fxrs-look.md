# Plan — Write, on fxr's look

**Raised:** 2026-11-28, the user, with nine shots of `#/write`. Points verbatim: *"lets stop talking about folio and align the writer to fxr current look?"*, *"text edit should be default we dont need this right rail for shortcuts, we use s or alt s if in write mode"*, *"document can go to settings, or keep in this rail. dunno about show/hide?"*, *"the top right is werid, werid padding"*, *"also top left"*, *"I feel like we can organise the top much better"*, *"and the ruler, cant we use same rules style as editor?"*, *"also we have no color hierarchy in surfaces. its all just [one grey]"*, *"and we dont have H1 H2 H3 H4 etc. some styleset for hierarchy"*, *"save to bucket? I mean i guess its fine as an option in settings or somethng in some save dialog, but default we are using browser and database right?"*, *"fold all this into plan with audit"*. Earlier the same day: *"ok WRITE"*, *"when you enter write we dont want this overlay modal"*, *"we dont want the tabs, we have tabs in the browser, we will use tabs in the taurus app later"*, *"input mono is wrong here"*, *"padding left and right?? are we using DS components?"*.
**Status:** CLOSED — 2026-11-28, on his word ("close the plan"). All eight workstreams built and checked; the top stands as picture A and Document stays in the right rail, as built. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the editor is this repo's source (ARCHITECTURE §2); the DS gives base parts only and fxr owns its shape (plan 64): Write's frame is built from fxr's own parts (`src/editor/nav/`, `src/editor/ui/`), its controls from the DS's base parts; never restyle a DS part with CSS from outside; Tailwind first, on kolbox's tokens; one library, one account: a document is a file like any other; user-facing text verbatim, and the word "Folio" appears nowhere a person reads; retire to `_tmp/`, never delete; a look that is not settled goes to him as pictures before it is built; pictures for him in `_screenshots/`, numbered, the replaced ones moved to `_screenshots/_tmp/`.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright at 1440 by 900 against the line and his words; each screen looked at beside the Editor before it is called done. A verification pass over more than the phase's own screen is asked of him first.

## The audit (read 2026-11-28, `src/writer/`, 1,667 lines in 8 files)

**Where its look comes from:**

| | Count | Where |
|---|---|---|
| Classes of the writer's old look (`kol-folio-*`) | 66 | Writer 25, Rich 15, CodeEditor 15, Media 6, EditorChrome 5 |
| Its own colour utilities (`text-folio-*`, `bg-folio-*`, `border-folio-*`) | 102 | Writer 53, Rich 27, EditorChrome 13, Media 9 |
| Sizes written as fixed pixels (`[56px]`, `[10px]`, …) | 245 | Writer 105, Rich 95, EditorChrome 27, Media 18 |
| Its own sheet | 1 | `src/writer/writer.css`: its colours mapped onto kolbox's, and its own type classes imported from the DS |

The most used: `kol-folio-meta` (32, its small text), `text-folio-muted` (43), `border-folio-rule` (18), `text-folio-green` (13).

**Its controls:**

| | Count | Which |
|---|---|---|
| The DS's base parts | 15 kinds | Button, ButtonGroup, Input, Textarea, Dropdown, Menu, TabsRow, Tooltip, QuantityInput, ModalDialog, ModalShell, CommandOverlay, CodeBlock, Figure, MediaPlayer |
| fxr's own parts | 2 | `Rail` (the library), `NavRow` (its rows) |
| Hand-made | 9 | the New document window's 3 cards; the font list's 2 option rows and the native colour box (`Rich.jsx`); the media picker's tab and tile (`Media.jsx`); the lint line's button (`Writer.jsx`). The source `textarea` is the editor itself and stays |

**Its frame, top to bottom, as drawn today:** a row with the way back and the name, and Save to bucket, Export and Done at the right; a row with the file name, the saved line, and the shelf picker; the menu bar with Find & replace, Library and Rail at the right; the toolbar; in Text, the ruler; the page; the footer. Five rows over the page, each with its own left and right inset (the menu bar starts 87 in, the rows above and below it 125). All of it sits on one grey, `#282828`: rail, top, ruler ground, page ground, footer.

**Its right rail:** Document (Shelf, Format, File, Length), Details in Markdown (date, language, description), and a list of shortcuts.

**Its ruler:** its own, in `Rich.jsx` (a tick every 16 px, a number every 64, two blue markers).

---

## W1 — Write is drawn with its own old parts, not fxr's

### 1.1 — The frame on fxr's parts
- The cause of the look: Write still wears the classes, colours and pixel sizes it came with. It is laid out again on what the Editor is built from: fxr's `EditorShell`, `Rail` and `RailHeader`, `NavRow` and `TreeRow` for the library, `LabeledControlSection` and the DS's `LabeledControl` for a rail's rows, `ToolRail` for the toolbar, kolbox's type and colour tokens for text.
- `src/writer/writer.css` loses its colour map and the imported type classes; what a document's own content needs (the rich text sheet, the Markdown preview's styles, the code colours) stays, named for Write.
- **Acceptance:** in `src/writer/`, 0 `kol-folio-` class names and 0 `-folio-` utilities (66 and 102 today); fixed-pixel utilities in the frame's files at most 20 (245 today), each beside a comment saying what it measures; the library rail's box, fill and edge line equal the Editor's left rail's, read in the browser (240 wide, the same two colours); a row in the library is 24 or 28 high, as the Editor's and Home's.

### 1.2 — The hand-made controls
- The nine hand-made controls become base parts or fxr's own: the font list's rows are a `Menu`; the text colour opens fxr's own colour picker (`src/editor/ui/PopoverPaint.jsx`, the one picker everywhere, plan 59); the media picker's tab is `TabsRow` and its tiles fxr's `FileCard`; the lint line's button a `Button`.
- The New document window is not opened any more: it goes to `_tmp/2026-11-28-writer/`.
- **Acceptance:** 0 raw `<button>` and 0 raw `<input>` in `src/writer/` (9 today); the one `<textarea>` left is the source editor; picking a text colour changes the selection's colour and the picker is the Editor's (the same part mounts).

## W2 — The top

### 2.1 — Pictures of the top, for his pick — TALK — STALE heading 2026-11-29 (plan 77): picture A, ruled at the close
- *"I feel like we can organise the top much better"*: the arrangement is his to pick, so it goes to him as pictures first, three of them, built on a dev page with fxr's real parts and taken at 1440 by 900 into `_screenshots/`.
- Proposed, picture A: the Editor's own arrangement. The file's name and its saved line are the library rail's header (as the Editor's left rail carries the file name); the seven menus go into the main menu under the wave mark, as the Editor's and Labs' do, and the menu bar row is gone; the account chip, the preview and Export are the right rail's top row, as on the Editor; the toolbar is one row over the page, starting where the page's text starts. Two rows in all where there are five.
- B and C vary where the menus and the toolbar sit (the menus kept as a bar on the toolbar's row; the toolbar floating over the page as the Editor's tool dock).
- His to rule: which picture.

### 2.2 — The top as picked
- Built to the picked picture. Whatever the pick, every row over the page starts at one left inset and ends at one right inset, on fxr's row heights.
- **Acceptance:** the rows over the page share 1 left inset and 1 right inset, read in the browser (3 different left insets today: 87, 125 and the rail's); at most 2 rows over the page (5 today); every control that was in the top is still reachable: each of the 7 menus' rows, Find and replace, the library and rail toggles, Export (each opened once).

## W3 — Text is what Write opens on
- *"text edit should be default"*: a new document is Text (the rich text format, saved as `.html`), not Markdown. Markdown and Code are picked from the Format menu or the footer's picker, as now.
- **Acceptance:** `#/write` with nothing after it opens a document whose format reads Text and whose file name ends `.html`, with 0 windows over it; typing a line, waiting 2 s and reloading shows the line; the footer's picker still changes it to Markdown and to Code and back, 1 file each time.

## W4 — The right rail

### 4.1 — Shortcuts leave the rail
- *"we dont need this right rail for shortcuts, we use s or alt s if in write mode"*: the list comes out. S opens fxr's shortcuts sheet (the one with the search field) with Write's keys; while the caret is in a document, where S types an s, Alt+S opens it.
- **Acceptance:** the right rail holds 0 shortcut rows; with the focus outside the document S opens the sheet in 1 press; with the caret in the document Alt+S opens it and S types "s"; the sheet lists as many rows as Write has keys (the same list the rail had, counted); typing 3 letters of a key's name in its field leaves that key.

### 4.2 — Where Document goes — TALK — STALE heading 2026-11-29 (plan 77): Document in the right rail, ruled at the close
- *"document can go to settings, or keep in this rail. dunno about show/hide?"*
- Proposed: it stays in the right rail, drawn as the Editor's Properties are: a Document section (Shelf, Format, File, Length) and, in Markdown, a Details section (date, language, description), each a `LabeledControlSection` with `LabeledControl` rows. The rail shows and hides as the Editor's right rail does, by the same key and the same View row, and is open by default. Nothing of it goes to Settings, since it is about this document, not about the app.
- His to rule: rail or Settings, and whether the rail starts open.

## W5 — The ruler
- *"cant we use same rules style as editor?"*: Write's own ruler goes; Text draws the Editor's ruler part across the page's width, with the two margin markers kept on it.
- **Acceptance:** the ruler's height, its tick colour, its label colour and its label size each equal the Editor's top ruler's, read in the browser on both screens; the two margin markers still drag and still move the page's margins; the old ruler's code is in `_tmp/2026-11-28-writer/`.

## W6 — Surfaces
- *"we have no color hierarchy in surfaces"*: Write takes the Editor's three levels. The rails, the top and the footer are the panel; the ground behind the page is the Editor's stage colour; the page stands on it (in Text the sheet; in Markdown and Code the editor's own ground, one step off the stage); fields are the field fill.
- **Acceptance:** read in the browser, the rail's fill equals the Editor's rail's and the ground behind the page equals the Editor's stage's; at least 3 different surface colours are on screen in each of the three formats (1 today); the page's edge is visible against the ground without a border (their colours differ).

## W7 — Headings
- *"we dont have H1 H2 H3 H4 etc. some styleset for hierarchy"*: Text gets a style picker in the toolbar: Body, Heading 1, Heading 2, Heading 3, Heading 4. A style is the block's tag (`p`, `h1` to `h4`), so it survives a save and an export. One styleset draws them, in Text's page and in Markdown's preview alike, in `src/writer/writer.css`.
- The scale is decided for his review when built (each level a clear step: size, weight and the space over it), and shown to him as a picture of the five on one page.
- **Acceptance:** the picker holds the 5 styles; picking Heading 2 on a line makes that block an `h2` in the saved source and the picker reads Heading 2 when the caret returns to it; each level's computed size is larger than the next one's, Body the smallest; a `## line` in Markdown's preview has the same computed size, weight and colour as a Heading 2 in Text; exported `.html` holds the tags.

## W8 — Saving
- *"default we are using browser and database right?"*: yes. A document saves itself to the library (this browser, and the account when signed in) a second after typing stops; that is the save, and the saved line says so. Save to bucket leaves the top: it is a row in the File menu and in the export window, as one more place to put a copy.
- **Acceptance:** the top holds 0 controls reading "Save to bucket"; File has the row and it still writes the copy (checked once, on the local server); typing, 2 s, reload restores the text with 0 presses on any save control; signed out, 0 requests leave the browser on a save.

## PARKED
- Text's toolbar letters (B, I, U, S and the A for colour) stay letters (his, 2026-11-28: "keep all as letter, but we deal with it later - park it"). For then: kol-icons has `bold`, `italic`, `underline` and `letter-a`, and no strikethrough.
- The four older review points that came with the writer (plan 61 W7): judged again once Write is on fxr's look, since two of them are about a top bar and a window this plan replaces.

---

## Order
3 → 8 → 4.1 → 1.1 → 1.2 → 6 → 5 → 7 → 2.1 (pictures, his pick) → 2.2 → 4.2 (his ruling).

---

## Results — 2026-11-28

Gates: `pnpm build` green, 28 of 28 `*.check.mjs` green (the ownership check went green when the half-moved media library was put back on the DS's, see below). Console clean on `#/write` in Text, Markdown and Code and on `#/editor`. Builders' notes: `_tmp/2026-11-28-plan65/one-notes.md`, `two-notes.md`; retired code and before-copies: `_tmp/2026-11-28-plan65/retired/`.

| Phase | Result, measured |
|---|---|
| 1.1 | 0 `kol-folio-` classes (66), 0 `-folio-` utilities (102), 2 fixed-pixel utilities (245), both the A4 page height with a comment. Library rail 240 wide, fill rgb(40,40,40), edge rgb(68,68,68), equal to the Editor's; rows 28 high |
| 1.2 | 0 raw `<button>`, 0 raw `<input>`, 1 `<textarea>` (the source editor). Text colour is `PopoverSolid` from `ui/PopoverPaint.jsx` (the default picker needs the Editor's state). Font rows are `TreeRow`, not a DS `Menu`: the DS has no inline kolbox list |
| 2.1 | A built; B and C as pictures from `#/dev/write-top/b` and `/c` (`src/pages/DevWriteTop.jsx`) |
| 2.2 | 1 row over the page in Markdown and Code, 2 in Text with the ruler (5). The row has 80 left and 80 right; the page text, the first tool and the ruler's 0 all start at 369. Every old top control opened once from its new place (the 7 menus under the wave mark, Find and replace, the two toggles, Export, Done as File › Back to library, the shelf picker in Document) |
| W3 | `#/write` opens on Text, `untitled.html`, 0 windows; typed line back after a reload; Text to Markdown to Code to Text, 1 file each time |
| 4.1 | 0 shortcut rows in the rail; S opens the sheet, in the page S types "s" and Alt+S opens it; the sheet lists the rail's rows (Text 20, Markdown 30, Code 34); "und" leaves Undo first |
| 4.2 | Document (Shelf, Format, File, Length) and Details in Markdown, as `LabeledControlSection` rows; the rail open by default, on comma and View › Rail |
| W5 | The Editor's ruler (`CanvasRuler`, new `axes` prop, default unchanged): height 18, fill, label colour and size equal on both screens; a marker dragged 60 moved the margin 56 to 111 |
| W6 | Rail rgb(40,40,40), stage rgb(57,57,57), page rgb(29,32,33) in all three formats, equal to the Editor's rail and stage; light theme read too |
| W7 | Picker: Body, Heading 1 to 4; Heading 2 saves an `h2`. Sizes 34, 26, 21, 18, 16, the same in Text's page and Markdown's preview |
| W8 | 0 "Save to bucket" controls in the top; File › Save to Media runs the same code. The upload itself was not exercised (no local server started) |

Added by the lead after the builders: the toolbar no longer scrolls sideways. A tool that does not fit wraps out of sight and a More tools button opens Format and Insert as a menu (`ToolRow` in `Writer.jsx`); Heading 4 and the four alignments joined the Format menu so they stay in reach.

Open, for his review:
- At 1440 with both rails open Text's row shows the four pickers, B, I, U, S and the colour; alignment, List and Spacing are under More tools.
- Decided without him: "Open the Rail at Shortcuts" reads "Shortcuts"; Markdown's preview body text is 16 (was 14) to share the styleset; Preview flips the preview in Markdown and opens the exported file in Text and Code.

Fixed after his first look, the same day:
- The ownership check: the files window's body is the DS's `MediaLibrary` again (`src/editor/library/FilesDialog.jsx`), fxr's half-moved copy (`MediaLibrary`, `ColumnBrowser`, `ContentFilters`, `SettingsPanel`, `ContentRow`) is in `_tmp/2026-11-28-plan64/retired/library/`, `MediaLibrary` is on the check's base list. Nothing mounts `FilesDialogHost`, so that window is on no screen today.
- View › Light canvas and Dark canvas work: the stage names the variant beside its theme, and `src/editor/kolbox.css` re-reads the colour roles and fxr's accents on such an element. Stage rgb(238,235,226), page rgb(247,246,240), ink rgb(60,56,54) in light; back to rgb(57,57,57) in dark. Picture `_screenshots/75-write-light-canvas.png`.
- The image picker picks on one click again (120 cards listed, one click inserted the image and closed the picker).

Finished the same day, on "can you finish this without me fighting you":
- Save to Media and Save to Private are retired (`_tmp/2026-11-28-plan65/retired/save-to-bucket.jsx.txt`). In fxr the Media bucket is read-only by ruling, so the writer's `upload` (`src/writer/fxrClient.js`) only downloaded the file: the rows did what Export does and then showed an "In Media" link to a local blob. This replaces W8's "File has the row". A real save into the bucket needs the API to write to it, which is his ruling to change.
- Images in Text (`src/writer/Rich.jsx`). Insert has Image…, the same picker Markdown uses; a new image comes in at the caret, 320 wide when it is larger. A click picks an image (frame and corner handle; Delete removes it) and the right rail shows an Image section over Document: Placement (In line; Left, text wraps; Right, text wraps; Center; Full width) and Width. Measured: left, the text line starts 16 after the image's right edge; right, it ends 26 before the image's left; the handle dragged 80 took the width 320 to 240; the frame sits on the image in all five placements (0 off); placement and width are the image's own inline style and came back after a reload. Picture `_screenshots/76-write-image-wraps.png`. Markdown is unchanged: an image there is a block with an optional width and caption.
- After a pick in a toolbar picker or a menu command the page takes the keyboard back. Before, the focus stayed on the picker and the next "s" opened the shortcuts sheet.
- The unused old-look branches are out of the Editor's `NavRow`, `Rail` and `ToolRail` (`_tmp/2026-11-28-plan65/retired/old-look-branches.txt`).
- Gates at the end: `pnpm build` green, 28 of 28 checks green, console clean in Text, Markdown and Code.

Known, small: a placement or width change is not on the browser's undo list (the image's style is set directly); an image put in at the very start of a paragraph stands before that paragraph instead of in it, which reads the same.

Closed with the top as picture A and Document in the right rail. B and C stay as pictures 73 and 74 and the dev page `#/dev/write-top`.

After the close, the same day, on his look at the built screen:
- The rails are on `[` and `]` (were L and comma); Alt with the key while writing.
- The tool row, the find row and the footer are 24 in at each side (were 80), and the ground round the page is the page's colour: his "it shoud be same color but keep the padding". W6's third surface level is gone on his word.
- The library rail follows the Editor's: the header is the file's name as a ghost split button with its own menu (New document…, Rename…, Save, Export, Back to library), the saved line and the rail's toggle; a shelf is a section with a search and a plus in the first one's head; the filter opens from the search; no fill at rest anywhere (0 measured), a document's row has hover only.
- The right rail has the Editor's second row: the three formats at the left (ghost buttons on the tab's look and padding, since the DS's tab track shares its width equally and Markdown does not fit beside the zoom at 240) and the zoom at the right (Text's page, Code's type; none in Markdown). The format picker and the zoom left the footer.
- `RightRailTop` takes `row`; `RAIL_ZOOM` is the zoom's look, one copy for the Editor and Write. Build green, 28 of 28 checks, console clean in the three formats.
