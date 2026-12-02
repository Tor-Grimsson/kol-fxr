# Plan — Write, after plan 66

**Raised:** 2026-11-28, the user, looking at Write after plan 66 closed. Points verbatim: on the ground round a sheet, *"padding 24px AND margin SUMS to more above then on the sides?"*, *"this must be accidental?"*; on the Fonts window, with a shot: *"this needs some aligning?"*, then *"it could also just go in a big audit, and we move on?"*.
**Status:** CLOSED — 2026-11-28. Built: 1.1 (24 round a sheet). 2.1 (the Fonts window's alignment) is parked on his word for the big audit of Write's windows; its findings and fix stand below for that audit.
**Shape:** W › phase › list.
**Laws carried:** follow the Editor's parts and numbers (his, 2026-11-28); base parts from the DS, the shape is fxr's; never restyle a DS part from outside; one ground colour in Write, a sheet is a line; no fill at rest; sizes are measured, never judged by eye; user-facing text verbatim; retire to `_tmp/`, never delete.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, every `*.check.mjs`), then Playwright against the line and his words.

## W1 — The ground round a sheet

### 1.1 — 24 on every side — ✅ built 2026-11-28
- The cause: a sheet carried 16 of its own margin over and under it, on top of the ground's 24 (`my-4` on the page in One up and Two up, `src/writer/Rich.jsx`). So it stood 40 from the ruler and 24 from the sides.
- Built: the sheet's own margin is gone; the ground's 24 is the whole gap.
- **Acceptance, measured at 2,000 wide:** the sheet's top is 24 under the ruler in One up and Two up (was 40); in Two up on fit its left and right are 24 from the ground's edges (3 readings of 24); Wrap unchanged at 24, 24, 24.

## W2 — The Fonts window has four left edges

### 2.1 — One edge down the window, and two columns that match — PARKED: for the big audit of Write's windows and alignment (his, 2026-11-28: "it could also just go in a big audit, and we move on?") — FOLDED into plan 77 2.1
- His shot of the Fonts window (Format › Fonts…). What it shows, left to right: the title "Fonts" and the two lists' row boxes start at one x; the rows' text 12 further in; the search field, the two column heads and the sample line 16 in; and the text typed in the search field starts on the field's very edge, with no inset. Four left edges in one window.
- The two columns do not match either: the Family list's rows stop short of the divider, the Style list's rows run out to the window's edge; the Style head sits 4 off its rows' text; the category beside a family name ("Sans Serif") is in mono where everything else in the window is not.
- At the foot, the sample and its line sit on the field's edge while Done sits on another line from the window's right edge.
- The cause: the window (`FontChooser` in `src/writer/Rich.jsx`) was put together from parts each carrying its own inset (the DS window's title, a full-width field, list rows with their own padding, bare text), with nothing setting one edge for all of them.
- The fix: one inset for the window, the DS window's own (where its title stands). On it, down the left: the title, the search field's box, the two heads, the rows' TEXT (a row's hover fill may run wider, its words do not), the sample and its line. The right edge mirrors it: the field's box, the Style column's rows and Done end on one x.
- The search field is the DS's search field with its glyph, so its text has an inset, as the library's Filter has.
- The two columns are built the same: head over rows, the rows' words under the head's first letter, each column's rows ending the same distance from its own right edge; the divider between them stands in the middle of the gap.
- The category beside a family name takes the window's own type, in the muted ink.
- **Acceptance:** read in the browser with the window open: the left edge of the title, the search field's box, the Family head, a Family row's text, the sample line and its caption: 1 x for all 6 (4 different today); the Style head's left edge equals a Style row's text's (4 apart today); the right edge of the field's box, of a Style row's box and of Done: 1 x for all 3; the text typed in the search field starts at least 8 inside the field's box (0 today); the category's font family equals the family name's (mono today); 0 console errors; picking a family and a style and pressing Done still sets them on the selection.

### 2.2 — The New folder prompt — PARKED: for the big audit of Write's windows and alignment (his, 2026-11-28, with a shot) — FOLDED into plan 77 2.2
- His shot: `_screenshots/85-write-new-folder-prompt.png`, the prompt from the Folder picker's New folder… (`askPrompt` in `src/writer/Writer.jsx`).
- What it shows: the field's placeholder "Folder name" is in mono while the title and the buttons are not, as the Fonts window's category is (2.1). The rest is read in the audit, measured, against the Editor's own prompt.

### 2.3 — The folder header's icon — PARKED: for the big audit (his, 2026-11-28, with a shot) — FOLDED into plan 77 2.3
- His shot: `_screenshots/86-home-folder-header-icon.png`, Home with a folder open ("bingo").
- His words: *"folder icon [next to bingo] should take color and change folder icon"*; *"also why is it so opacity low, much more then sidebar? ink-roles?"*; *"also do we have a solid version?"*
- For the audit: the icon beside the folder's name takes the folder's colour and changes it (a picker from the icon); its ink is read against the sidebar's icons and the ink roles; whether the icon set has a solid folder.
