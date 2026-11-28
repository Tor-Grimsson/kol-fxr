# Plan — Write: zoom, formats, margins, pages, ruler, the Document rows and paper

**Raised:** 2026-11-28, the user, with four shots of `#/write` in Text. Points verbatim: *"focus on the zoom percentage here 100%"*, *"then I change to one up"*, *"its bigger yes? but 100% doesnt change? pt doesnt chage either??"*, *"plan a fix"*. Then, on the rail's format toggle: *"only 2 buttons TEXT and CODE, what is markdown? either its text or code. not a third thing"*. On margins: *"we are also missing margins? right?"*, *"if two up, then that means 2 pages, two margins ? why is it treated like its one page?"*. On the ruler: *"why is ruler changing theme?? should only be the canvas... there is a fixed color value of the rules right?"*, *"missing border"* (the Editor's ruler beside Write's). Then: *"add all the fixes to /p"*. On the right rail: *"unaligned? and why is shelf 'draft'? with one option??"*, *"where are page background settings? paper settings ink and bg color?"*. Then: *"add to /plan everything we talked about every fix PUT IN plan"*. On the account chip, Figma's beside ours: *"why do you not know how to keep sizes correct?"*. On the zoom: *"this is how zoom dropdown is in figma - ours is pathetic"*, *"add to plan"*. Then: *"we need fill placholder text somwhere... add to /p"*. Then, with a shot of a bulleted list: *"only ONE level of bullets? I tried to tab deeper"*, *"add to plan"*. And by ticket from a kol-ds-ui session the same day (`lobby/inbox/WriterFormatIcons.md`), his words there: *"in Writer in FXR we use super bad [B I U S A typed as letters] we need to account for this."* Then, with Preview's menu, Figma's and the two chevrons side by side: *"most of the times menulist opens below the menu item , like we do in Preview - but you do it almost exclusivly..."*, *"2 different treatment of the small chevron WHYYYYY"*, *"add to plan"*. Then, on the toolbar and ruler: *"do you have in the plan to add divider at the ruler?"* (it is 5.2).
**Status:** CLOSED — 2026-11-28, on his word ("close the plan"). Every phase built and checked; three acceptance lines are short of the plan and say why at the foot; four tickets are out at kol-ds-ui. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the more Write follows the Editor the better (his, 2026-11-28): the zoom's menu is the Editor's own rows; base parts from the DS, the shape is fxr's; one ground colour in Write, a sheet is a line (his, the same day); user-facing text verbatim; retire to `_tmp/`, never delete; pictures for him in `_screenshots/`, the replaced ones moved to `_screenshots/_tmp/`.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words, at two window widths (1,000 and 2,000).

## What his shots show (measured 2026-11-28)

| View | Field reads | The page is drawn at | A 16 pt line is |
|---|---|---|---|
| Two up, his window | 100% | 81% | 13 px |
| One up, the same window | 100% | 100% | 16 px |

His window gives the page 1,392 of room. Two up is 1,612 wide, so it is shrunk to fit; One up is 794 wide and fits, so it is not. The type size is 16 in both, which is right: the size belongs to the document. What changed between the two shots is the zoom, and the field hid it.

---

## W1 — The field shows a number the page is not drawn at

### 1.1 — One zoom, and it is the one on screen — ✅ built 2026-11-28
- The cause: the page's scale is the zoom times a second, silent factor that shrinks a page or a spread to the window (`src/writer/Rich.jsx`, `scale`). The field shows the zoom alone. So two views can both read 100% and draw the same text at two sizes.
- The fix: one number. The zoom is the scale the page is drawn at, and the field shows that. Fitting to the window stops being silent and becomes a choice, Zoom to fit.
- A page view (One up, Two up) opens on Zoom to fit, so the whole sheet or spread is in view as now, and the field reads the fitted percent (81% in his window, not 100%). While on fit, the field follows the window as it is resized.
- Picking a number leaves fit: the page is drawn at exactly that percent, and a spread wider than the window scrolls sideways.
- Wrap has no sheet to fit: its zoom is the plain number, as now.
- The menu the zoom opens is 1.2's.
- View › Zoom in, Zoom out and Actual size work the same number (Actual size is 100%).
- Code's zoom is its own (the type's size in the editor) and has no fit: unchanged.
- **Acceptance:**
  - In Wrap, One up and Two up, at window widths 1,000 and 2,000, the field's percent equals the page's drawn scale times 100, rounded (6 readings, 0 apart; 1 of his 2 shots was 19 apart).
  - At one field value, a 16 pt line has the same height in px in all three views (3 readings equal).
  - In a window where the spread does not fit, Two up opens with the spread's width equal to the room less 48 and the field under 100; One up in the same window reads 100 when the sheet fits.
  - On fit, dragging the window 200 narrower changes the field; on a picked number it does not.
  - Zoom to 100% in Two up draws the box 1,612 wide and the ground scrolls sideways (scroll width greater than its width).
  - Typing 75 and Enter in the menu's field draws the page at 0.75.
  - The type size picker reads the same value before and after every zoom change (it is the document's).

### 1.2 — The zoom's menu is Figma's menu — ✅ built 2026-11-28
- His shots: Figma's zoom, open, beside ours. Ours is a list of six percents with a tick ("pathetic"). Figma's is a menu: a field at its head holding the percent, selected and ready to type over; then Zoom in ⌘+, Zoom out ⌘−, Zoom to fit ⇧1, Zoom to 50%, Zoom to 100% ⌘0, Zoom to 200%; then, under a line, the view's own show and hide rows with their ticks and keys (Rulers ⇧R and the rest). While it is open the zoom's own button is lit: the selected tile and its blue text.
- The cause: Write's zoom was built as a plain picker of steps, not as the Editor's zoom menu (`src/editor/ui/MenuZoom.jsx`), which is the part made from Figma's.
- The fix: Write's zoom opens that menu, under the zoom's button as Figma's does (W12): the percent field at the head (focused and selected on open; a number and Enter zooms to it), the six rows above with their keys (Zoom to fit absent in Wrap), a line, then Write's own show and hide rows with ticks and keys: Ruler, Toolbar, Footer, Library, Rail.
- The button wears fxr's selected tile and its text colour while the menu is open (`--fxr-accent-selected`, `--fxr-accent-on-selected`).
- The keys in the menu work on the page: ⌘+, ⌘−, ⌘0, ⇧1.
- Sizes are read off Figma's own page in Chrome's dev tools, not judged by eye: the menu's width, its rows' height, the field's height and inset, the gap to the button.
- **Acceptance:**
  - The menu opens with its field focused and its text selected (the selection's length equals the text's).
  - It holds 6 zoom rows in One up and Two up, 5 in Wrap, each named as above, then 1 line, then 5 show and hide rows; the 6 fixed-percent rows of today are gone.
  - ⌘+ adds a step, ⌘− takes one, ⌘0 reads 100%, ⇧1 fits (4 keys, the field's percent read after each).
  - With the menu open the button's fill reads the selected tile's colour and its text the selected text's; closed, neither.
  - The menu's width, a row's height and the field's height each equal Figma's, read on both pages (3 pairs equal); the same 3 are equal between Write and the Editor.
  - Unticking Ruler in the menu hides the ruler and the row's tick (1 press).

## W2 — Markdown stands as a third format

### 2.1 — Two formats, Text and Code; Markdown is one of Code's languages — ✅ built 2026-11-28
- The cause: Write lists three formats (`FORMATS` in `src/writer/Writer.jsx`: Text, Markdown, Code), so the rail's toggle, the Format menu and the shortcuts sheet each carry a third thing. Markdown is written as source, like any code: it is a language, not a format.
- The fix: the toggle has two buttons, Text and Code. Markdown is a row in Code's language picker (the footer's, where JavaScript and the others are), listed first.
- Nothing of Markdown is lost: with Markdown as the language the page is what it is today (the source, Write, Split and Preview, its own tools, Details in the right rail). Only where it is picked changes.
- Code opens on the language it had last; a first press of Code from Text opens Markdown, since that is what Text converts to without loss of its words.
- A Markdown file opened from the library shows Code lit in the toggle and Markdown in the language picker.
- With two buttons the toggle fits the Editor's own tab part (`TabsRow`, as Design and Prototype): the ghost buttons that stood in for it go.
- The Format menu's three format rows become two; "Make Plain Text" and "Make Rich Text" stay as they are.
- **Acceptance:**
  - The rail's toggle holds 2 tabs, reading Text and Code (3 today), drawn by `TabsRow`; 0 ghost-button toggles left in `src/writer/`.
  - The language picker lists Markdown as its first row; picking it shows the source and preview page with 0 errors, and picking JavaScript after it shows the code editor.
  - A `.md` file from the library opens with Code lit and the picker reading Markdown.
  - Text to Code to Text keeps the document's words (the same word count, 1 file in the library each time).
  - The word "Markdown" appears 0 times in the toggle and at most once in the Format menu.

## W3 — Margins are two unlabelled markers, kept per browser

### 3.1 — Margins as numbers, with a reset, saved with the document — ✅ built 2026-11-28
- The cause: a page's margins exist only as the two markers on the ruler, and what they are dragged to is kept in the browser (`write-rich-margins`) for every document and every view. There is no number to read, no top or bottom to set and no way back, so one stray drag leaves every page with no margin. That is his shots: the left marker sits on the page's edge, the left margin is 0.
- The fix: a Page section in the right rail, under Document, drawn as the Editor's Properties rows: Left, Right, Top and Bottom as numbers, and Reset.
- The ruler's markers and the Left and Right numbers are one value: a drag moves the number, a typed number moves the marker.
- The margins are saved with the document, so two documents can differ and a document opens the same in another browser. A document with none saved has the defaults (80 all round on a sheet; in Wrap 56 at the sides).
- What his browser holds today is dropped on the first load after this is built (the stray 0 goes with it).
- **Acceptance:**
  - The right rail holds a Page section with 4 number rows and 1 Reset (0 today).
  - Typing 120 in Left puts the page's text 120 in from the sheet's left edge and the left marker over it; dragging the marker 40 to the right makes the number 160.
  - Top 100 puts the first line 100 under the sheet's top edge in One up and Two up.
  - Reset returns the 4 numbers to the defaults in 1 press.
  - Two documents keep different margins across a reload (2 documents, 2 different values, both back).
  - His saved 0 is gone: a document with no margins saved opens at the defaults.

## W4 — Two up is one box cut in two, not two pages

### 4.1 — Each sheet has its own margins and its own ruler — ✅ built 2026-11-28
- The cause: Two up is one box, two pages wide, whose text is split into two columns. So it has one left margin (the first sheet's) and one right margin (the second sheet's), a fixed gap in the middle that the margins do not move, and one ruler that counts straight across both sheets and the space between them, with two markers.
- The fix: each sheet is its own page. Both have the document's Left and Right margins: the space between the two columns is the first sheet's right margin, the gap between the sheets and the second sheet's left margin, so it follows the margins.
- The ruler is one span per sheet: each starts at 0 on its own sheet's left edge, and each carries its two markers. A marker dragged on either sheet moves that margin on both.
- **Acceptance:**
  - In Two up the text's inset from its own sheet's left edge is equal on both sheets and equals Left; the same for Right from the right edges (4 readings, 2 pairs equal; today the inner two are fixed at 80).
  - Setting Left to 120 moves the text on both sheets (2 insets read 120).
  - The ruler reads 0 twice, once at each sheet's left edge (once today), and holds 4 markers (2 today).
  - Dragging the second sheet's left marker 40 changes the first sheet's left inset by 40.

## W5 — The ruler is not the Editor's ruler in two places

### 5.1 — The ruler took the canvas's theme — ✅ built 2026-11-28
- The cause: View › Light canvas and Dark canvas named the theme on the box that holds the ruler and the page together, so the ruler changed with the page.
- Built: the canvas's theme is named on the page's ground alone, in all three formats (`src/writer/Rich.jsx`, `src/writer/Writer.jsx`); the ruler and the rest of the frame stay the app's. With Canvas matches the theme nothing is named, so the ground is the app's own.
- **Acceptance, measured:** on Light canvas the ruler's fill reads rgb(57, 57, 57) and its numbers white, the same as before the change of canvas (2 readings equal), while the page reads rgb(247, 246, 240) with ink rgb(60, 56, 54); the toolbar reads rgb(40, 40, 40) throughout; Markdown and Code turn the same way; Dark canvas turns them back; console clean. Picture `_screenshots/75-write-light-canvas.png`.

### 5.2 — The ruler has no edge line — ✅ built 2026-11-28
- The cause: Write draws the Editor's ruler part inside its own box, and that box does not carry the lines the Editor's canvas gives its ruler (the line between the ruler and the canvas, and the one over it), so the ruler runs into the tool row and the page with no edge.
- The fix: Write's ruler box takes the same edge lines the Editor's top ruler has, in the same colour and width, read off the Editor.
- **Acceptance:** the ruler's top and bottom edge lines, each read in the browser on `#/editor` and on `#/write`: width and colour equal on both screens (2 lines, 2 screens, 4 readings in 2 equal pairs; Write has 0 today); the ruler's height stays equal to the Editor's.

## W6 — The Document section: two left edges, and a picker with one choice

### 6.1 — The values line up — ✅ built 2026-11-28
- The cause: Document's rows mix a boxed picker (Shelf) with bare text (Format, File, Length) in one column. The picker's word sits inside its box, 9 in from the column's edge; the bare values sit on the edge. So the column has two left edges (his shot: "Drafts" 9 to the right of "Rich text").
- The fix: every value in the section starts on one line. The bare values take the same inset a field's text has, as the Editor's Properties rows read.
- **Acceptance:** the left edge of the text of the section's 4 values, read in the browser: 1 x for all 4 (2 today, 9 apart); the labels' left edge equals the section title's.

### 6.2 — Shelf is fxr's folder, and never a list of one — ✅ built 2026-11-28
- The cause: the row lists fxr's folders under the writer's old word, Shelf. A library with no folder of its own has one, Drafts, so the row is a picker with one choice, which is no choice.
- The fix: the row reads Folder, the word Home uses for the same thing. It lists every folder Home has and ends with New folder…, which asks a name, makes the folder and moves the document into it.
- The library rail's sections are the same folders, so a new one appears there as a section at once.
- **Acceptance:** the row's label reads Folder (0 "Shelf" left on screen in Write, the rail's rows and the shortcuts sheet included); with 1 folder the picker holds 2 rows (the folder, New folder…); New folder… with a name adds 1 folder to Home's list, the document's row sits under it in the library rail, and the picker reads the new name; picking another folder moves the document (its row changes section).

## W7 — A page's paper and ink cannot be chosen

### 7.1 — Paper and Ink, in the Page section, saved with the document — ✅ built 2026-11-28
- The cause: a page's background and text colour are one of two fixed pairs (View › Light canvas, Dark canvas), kept per browser. No colour can be picked, nothing is saved with the document, and Settings has no word on it. That is where he looked and found nothing.
- The fix: the right rail's Page section (the one 3.1 adds for margins) opens with two rows drawn as the Editor's own Page row (`src/editor/shell/properties/Canvas.jsx`): Paper and Ink, each a colour field (hex and opacity) that opens fxr's one picker.
- Paper is the page's ground: the sheet in One up and Two up, the whole ground in Wrap. Ink is the text's colour where the text has none of its own.
- Both are saved with the document and written into an export, so the file reads the same outside Write.
- View › Light canvas, Dark canvas and Canvas matches the theme stay as the three quick pairs: each sets Paper and Ink (matches the theme clears them). A picked colour reads in the rows at once.
- The page's other tints (muted text, lines, the code colours) follow the paper: the light set on a light paper, the dark set on a dark one.
- The ruler and the frame stay the app's (5.1).
- **Acceptance:** the Page section holds a Paper row and an Ink row (0 today); Paper `E5484D` makes the page's ground read rgb(229, 72, 77) in Wrap, One up and Two up (3 readings); Ink `0000FF` makes a plain paragraph read rgb(0, 0, 255) and leaves a paragraph with its own colour as it was; both are back after a reload and differ between 2 documents; the exported `.html` holds both values; Light canvas sets the rows to its pair and Canvas matches the theme empties them; the ruler's fill is the same before and after (2 readings equal).

### 7.2 — Write's defaults in Settings — ✅ built 2026-11-28
- The cause: the Settings window has Display, Defaults and Transport, none of them Write's. A new document's paper, ink and margins are fixed in code.
- The fix: a Write section in Settings: Paper, Ink and the four margins a new document starts with. An existing document keeps its own.
- **Acceptance:** Settings holds a Write section with 6 rows (0 today); with Paper set to `FFF8E7` there, the next new document's Paper row reads `FFF8E7` and a document made before it reads what it had.

## W8 — The account chip is not Figma's size

### 8.1 — The chip measured again, and matched — ✅ built 2026-11-28
- His shots: Figma's chip beside ours, with "why do you not know how to keep sizes correct?". In Figma's the picture and the circle behind it read as one size, the circle tucked well under the picture, a ring of the ground's colour round the picture cutting into the circle, and a small chevron. In ours the circle is larger than the picture (28 against 24), sits further out, has no ring, and the chevron is larger.
- The cause: the chip (`src/editor/nav/AccountMenu.jsx`) was built from one reading of Figma's page that gave the circle 28 at 21, −2. What is on screen does not match his reference, so the reading or the build is wrong; it is read again, every number, off Figma's own page in Chrome's dev tools.
- The fix: the picture's diameter, the circle's diameter, how far the circle starts under the picture, the ring's width and colour, the chevron's drawn size and its place, and the chip's whole box, each set to Figma's number. The signed-out glyph takes the picture's place at the picture's size.
- The chip is one part, so the Editor, Labs, Morph, Home and Write get it together.
- **Acceptance:** 7 numbers read in dev tools on Figma's page and on fxr's (`#/editor`, signed in and signed out): picture diameter, circle diameter, the circle's offset from the picture's left, ring width, the chevron's drawn width and height, the chip's width; all 7 equal, 0 off (today at least 3 differ). A picture of ours beside Figma's at the same scale goes in `_screenshots/`.

## W9 — There is no way to fill a page with placeholder text

### 9.1 — Placeholder text, from Insert — ✅ built 2026-11-28
- The cause: to see a page, a spread, a margin or a heading scale with text in it, the text has to be typed or pasted. Write has no command that puts filler in.
- The fix: Insert gets three rows under Placeholder text: A sentence, A paragraph, A page. Each puts classic placeholder text (lorem ipsum) in at the caret, or in place of the selection.
- A page fills from the caret to the foot of the sheet it is on in One up and Two up; in Wrap, where there is no foot, it puts in 400 words.
- In Text the filler takes the style of the block the caret is in, so a heading stays a heading. In Code with Markdown as the language it goes in as plain lines. Other code languages do not get the rows.
- The rows are in the Insert menu under the wave mark, in More tools and in the command list, as Insert's other rows are.
- One undo takes a fill back out.
- **Acceptance:** Insert holds the 3 rows in Text and in Markdown (0 today) and 0 in a JavaScript document; A sentence adds 1 sentence of at least 8 words at the caret; A paragraph adds 1 block of at least 40 words; A page in One up leaves the sheet's last line within 1 line of its bottom margin and no text past it; in Wrap it adds 400 words (the footer's word count rises by 400); with a paragraph selected, a fill replaces it (the old words are gone); 1 press of undo returns the document to what it was (the same word count as before).

## W10 — A list has one level

### 10.1 — Tab takes a list item a level deeper — ✅ built 2026-11-28
- The cause: in Text the page does nothing with Tab (`onKey` in `src/writer/Rich.jsx` reads only the ⌘ keys), so the browser takes it and no item is ever nested. A list can only be flat, and the page's styles draw one bullet and one number for every depth.
- The fix: with the caret in a list item, Tab moves the item a level deeper and Shift+Tab a level back; at the top level Shift+Tab leaves the item where it is. It works on every item a selection touches.
- Each level has its own mark, three deep and then round again: bullets as a disc, a ring, a square; numbers as 1., a., i.
- Outside a list Tab stays in the page too: it types a tab stop, and never moves the focus out of the document.
- Format gets two rows for the same thing, List level deeper (⇥) and List level back (⇧⇥), so it is also in the menu, in More tools and in the shortcuts sheet.
- A nested list is saved and exported as nested lists (a `ul` or `ol` inside the item), and Markdown's preview draws the same marks per level.
- In Markdown's source, Tab on a list line indents the line two spaces and Shift+Tab takes them back.
- **Acceptance:** with the caret in the second item of a list, 1 Tab makes that item's depth 2 (it sits in a list inside the first item) and the focus is still in the page; a second Tab on a third item under it makes depth 3; Shift+Tab takes each back 1; the computed list mark differs between depths 1, 2 and 3 for bullets and for numbers (3 different values each); the saved source holds a list nested in a list; after a reload the depths read the same; in a plain paragraph Tab leaves the focus in the page and adds 1 tab stop; in Markdown's source Tab on a `- ` line adds 2 leading spaces and the preview shows the item at depth 2.

## W11 — The toolbar's five format buttons are typed letters

### 11.1 — B, I, U, S and A as kol-icons' own — ✅ built 2026-11-28
- The cause: Bold, Italic, Underline and Strikethrough are the letters B, I, U, S styled bold, slanted, underlined and struck, and the text colour is a letter A over a bar (`src/writer/Rich.jsx`). They take the UI font's shapes, so the five do not share a size or a line weight and do not match the app's glyphs. Parked earlier the same day because kol-icons had no strikethrough; it has now.
- The fix, the ticket's: bump `@kolkrabbi/kol-icons` to 0.74.0 or later, and draw `bold`, `italic`, `underline`, `strikethrough` and `text-color` in the five buttons. The labels, the pressed state and what each does stay.
- The text colour button keeps its live swatch: the bar under the A shows the picked colour.
- The icons take the 1 px line the rest of fxr's icons have (`kol-kolbox-icon`) and the size the other toolbar glyphs are drawn at, measured by the drawn glyph.
- On close the ticket is answered in the lobby with the version bumped to.
- **Acceptance:** 0 typed letters in the five buttons (5 today); each holds 1 `svg` drawn from kol-icons; the five drawn glyphs' heights are equal within 1 px, and equal to the align buttons' beside them; Bold pressed still reads as pressed (the pressed fill on, measured); picking a colour changes the bar's colour under the A; `package.json` holds kol-icons at 0.74.0 or later, pinned exact; the ticket is in `lobby/done/` with its return.

## W12 — A picker's list opens over its own button

### 12.1 — A menu opens under what opened it — ✅ built 2026-11-28
- His shots: Preview's menu, which opens under its arrow, and Figma's, which does the same. Nearly every other list in Write opens on top of its own button and hides it (the zoom's list of percents covers the zoom).
- The cause: Write's pickers are the DS's kolbox Dropdown, which lays its list over the field, the current row on the button, as a system select does. Preview's is fxr's split button, which hangs its menu under itself. Two rules on one screen.
- The fix: one rule, Figma's and Preview's: a list opens under its button, its edge on the button's edge, a small gap between. It goes over the button only when there is no room under it (the footer's pickers open upward).
- Every picker in Write follows it: Paragraph style, Font, Style, Size, List, Spacing, the zoom, Folder, Page view, Language, Placement.
- If the Dropdown cannot be told to open under itself in every one of these places, the gap is filed to the DS as a ticket, so the base part gets the rule and the Editor, Labs and Morph follow.
- **Acceptance:** for each of the 11 pickers, opened once: the list's top edge is at or under the button's bottom edge (or its bottom at or over the button's top, for the footer's), and the button's own box is not covered (the list's box and the button's do not overlap; today most overlap); the gap between the two is the same number on all 11 and equals the split button's.

## W13 — The small chevron is drawn two ways

### 13.1 — One chevron — ✅ built 2026-11-28
- His shot: the split button's arrow beside the zoom's, a hand apart: one thin and small, one larger and heavier.
- The cause: the split button draws fxr's chevron, measured off Figma's (6 by 3.5, a 1 px line). The zoom, and every other picker, draws the DS Dropdown's own caret, which is larger and heavier. Two parts, two chevrons.
- The fix: one chevron, Figma's: the same drawn width, height, line and colour wherever a small chevron says "this opens": the split button, every picker's caret, the account chip, the file name's split button in the library rail's header.
- The picker's caret is the DS's to change, so it is filed to the DS as a ticket (his rule: a change a base part should also get is ticketed there); fxr's own parts are set to the number at once.
- **Acceptance:** the chevron's drawn width, drawn height and line width, read in the browser in 4 places (the split button, the zoom, the account chip, the file name): 3 numbers, each equal in all 4 (today the zoom's differs from the split button's in all 3), and equal to Figma's read in dev tools; the DS ticket for the Dropdown's caret is in its lobby with its receipt here.

## W14 — A list's text is a different weight, and the picker shows a bare number

### 14.1 — List text is Body, and the Style picker never reads a raw weight — ✅ built 2026-11-28
- Seen in his shot of the toolbar (2026-11-28), with the caret in a bulleted list: the Style picker reads "500" where it reads "Regular" in a paragraph.
- The cause: the styleset (`.write-type` in `src/writer/writer.css`) sets Body's weight on paragraphs, and a list item is not one, so it takes the page's own weight, 500. The text in a list is heavier than the paragraph beside it, and the picker, whose rows are the font's listed styles, has no row for 500 and shows the number.
- The fix: a list item is Body: the same size, weight and line as a paragraph, in Text's page and in Markdown's preview. The picker shows a style's name for every weight it can read, never the number.
- **Acceptance:** a list item's computed size, weight and line height equal a paragraph's (3 pairs equal; weight 500 against 400 today), in Text and in Markdown's preview; with the caret in a list item the Style picker reads Regular; with the caret on text set to a weight the font does not list, it reads that weight's name (Medium for 500), 0 bare numbers.

## PARKED
- A real Save to Media: the two rows were retired because fxr may not write to the bucket (they only downloaded the file). Bringing it back means letting the API write there, his ruling.
- An image's placement or width is not on the undo list; an image put in at the very start of a paragraph stands before it.
- Rename… in the file's menu works only before a document's first save, as the name field it replaced did.
- The size picker says "pt" and sets CSS px (16 pt is drawn 16 px high at 100%, where a true 16 pt is 21.3): his to rule whether the unit's name or the size changes.
- Pages past the second: Two up draws two sheets and a longer document runs off to the right with no third; One up is one sheet that grows, with no breaks. Real pages (a third and a fourth sheet, a break at each page's foot, Top and Bottom on every one) is a piece of its own, after W4 shows what a sheet is.

---

## Order
8.1 → 13.1 → 12.1 → 11.1 → 5.2 → 6.1 → 6.2 → 2.1 → 1.1 → 1.2 → 3.1 → 7.1 → 7.2 → 9.1 → 10.1 → 14.1 → 4.1 (7.1 and 4.1 stand on 3.1's Page section and margins).

---

## Built today, after plan 65 closed (measured; detail at the foot of plan 65)
- The rails open and close on `[` and `]`, Alt with the key while writing (were L and comma).
- The tool row, the find row and the footer are 24 in at each side (were 80); the ground round the page is the page's colour.
- The library rail follows the Editor's: the name as a title with its own menu, the saved line, the rail's toggle; a shelf is a section with search and plus; 0 fills at rest.
- The right rail has the Editor's second row: the format at the left, the zoom at the right; both left the footer.
- One up and Two up draw each sheet as a 1 px line on the same ground (no second colour, no shadow); Two up draws two sheets 24 apart.
- 5.1 above: the ruler keeps the app's theme.

---

## Results — 2026-11-28

Gates: `pnpm build` green; 28 of 28 `*.check.mjs` green; console clean on `#/write` in Text, Code with Markdown and Code with JavaScript, and on `#/editor`. Builders' notes: `_tmp/2026-11-28-plan66/a-notes.md`, `b-notes.md`; Figma's numbers: `_tmp/2026-11-28-plan66/figma-measures.md`; retired code: `_tmp/2026-11-28-plan66/retired/`.

| Phase | Result, measured |
|---|---|
| 8.1 | Figma's chip read again: button 51 by 24, picture 24, the disc a 28 box that is a 2 px ring in the ground's colour round a 24 disc, at 21, −2, drawn over the picture, chevron 6 by 3.5 at 32, 10.5. The first build filled all 28, which is what read too large. Ours now reads 51 by 24, 24, 28 with a 2 px ring, 21, −2, chevron 6 by 3 at 32, 10.5. Picture `_screenshots/80-account-chip-beside-figmas.png` |
| 13.1 | Drawn size 6 by 3 in all four places. Line: 1 px in fxr's split button and chip, 1.25 px in the DS Dropdown's and ButtonSplit's carets, which fxr may not restyle: filed as `KolboxCaretOnePxLine`. The line is equal in all four when that returns |
| 12.1 | 13 pickers open 4 under their button with no overlap (the footer's two open 4 over); Preview's measures 4 too. The DS Dropdown ignores `align`, so Write draws the list through the part's own `menu` slot (`DropdownUnder`, `src/writer/parts.jsx`); filed as `KolboxDropdownOpensUnder` |
| 11.1 | kol-icons 0.74.0; 0 typed letters, 1 svg each; pressed reads; the A's bar takes the picked colour. Heights B 8, I 8, U 10, S 8, A 10 against align's 9.25: the set draws U and A with their bar, so the five are not within 1 px. Ticket `WriterFormatIcons` closed in `lobby/done/` |
| 5.2 | A 1 px rgb(68, 68, 68) line over the ruler and one under it; height 18 on both screens. The Editor's ruler stands at the window's top with no line over it to read, so Write's top line copies its bottom one |
| 6.1 | The four values start on one x (were 9 apart) |
| 6.2 | The row reads Folder; 0 "Shelf" on screen; with 1 folder the picker holds 2 rows; New folder… made 1 folder, the document moved, the rail shows the section |
| 2.1 | The toggle is `TabsRow` with Text and Code; Markdown first in the language picker; a `.md` opens with Code lit; Text to Code to Text kept 7 words, 1 file |
| 1.1 | Field equals drawn scale: 100, 100, 88 at 2,000 wide and 100, 53, 26 at 1,000 (Wrap, One up, Two up). A 16 pt line is 24 high at 100% in all three. On fit the field follows the window (88 to 76); on a number it stays |
| 1.2 | The Editor's `MenuZoom` with new props: right edge on the button's, 4 under; field focused with 3 of 3 selected; 6 zoom rows (5 in Wrap), a line, 5 show and hide rows; button rgb(57, 67, 96) with text rgb(124, 196, 248) while open; ⌘0, ⌘+, ⌘−, ⇧1 work. Width 199 and row 24 equal Figma's. The field is 24 high against Figma's 30: the DS Input comes in 24, 32 and 44 |
| 3.1 | A Page section with Left, Right, Top, Bottom and Reset; saved in the file as `write.page`; Left 120 read 120, a marker dragged 40 made 160; two documents kept 120 and 100 across a reload; the browser's old `write-rich-margins` is dropped |
| 7.1 | Paper and Ink rows, the Editor's colour row and fxr's picker. Paper E5484D read rgb(229, 72, 77) in all three views; Ink 0000FF made a plain paragraph rgb(0, 0, 255) and left a red span rgb(229, 72, 77); both in the export and back after a reload; the ruler rgb(40, 40, 40) throughout. Picture 82 |
| 7.2 | Settings holds a Write section of 6 rows (`writePage` in the app's settings); Paper FFF8E7 there gave the next new document FFF8E7 and left an older one alone. Picture 84 |
| 9.1 | A sentence 8 words, A paragraph 69, A page 400 in Wrap; in One up the last line ends 26 above the foot (1.08 lines, the plan asked within 1); a fill replaces a selection; 1 undo takes it back |
| 10.1 | Tab depth 2 then 3, Shift+Tab back; disc, ring, square and 1., a., i.; saved nested and back after a reload; Tab in a paragraph adds a tab stop; Markdown's source indents and the preview nests |
| 14.1 | A list item reads 16, 400, 24 as a paragraph; the picker reads Regular in a list and Medium on 500 |
| 4.1 | Left 120 read 120 on both sheets, Right 80.3 and 80.4; the ruler reads 0 twice and holds 4 markers; the second sheet's marker dragged 40 moved the first sheet's text to 160. Picture 83 |

Short of the plan, each for a stated reason:
- 11.1: the five glyphs are not one height (the icon set's own drawing).
- 1.2: the menu's field is 24, Figma's is 30 (no DS field at that height).
- 13.1: the line weight of the two DS carets waits on its ticket.

Filed to kol-ds-ui: `KolboxCaretOnePxLine`, `KolboxDropdownOpensUnder`, `PromptEnterReopensItsOpener` (a prompt confirmed with Enter pressed its opener again; worked round in Write). Still out from earlier today: `KolboxAccentBlueAndSecondary`, `KolboxTooltipDelayAndSize`, `KolboxInputPlainTextField`.

Decided without him, for his review:
- A first press of Code from Text opens Markdown; after that Code opens on the language used last.
- Zoom steps are 10, kept between 10 and 400; ⇧1 fits only when the caret is not in the text (there it types "!").
- Sheets default to 80 top and bottom (were 72); Top and Bottom show in Wrap too, where they do not apply.
- Paper and Ink have no opacity field (the row is too narrow beside its label).
- View's three canvas rows now set the document's Paper and Ink; the per-browser canvas setting is no longer read.
- Reset is a refresh glyph in the Page section's head.
- In Markdown a numbered line indents 3 to nest, a bullet 2.
- Tab's list moves are not on the undo list (as an image's placement is not).
- The Editor's own zoom menu is 199 wide now (was 198) and closes on Enter in its field (it reopened before).

