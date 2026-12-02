# Plan — Plan 77 W2's audit: Write's windows and Home's places, measured

**Raised:** 2026-11-29, plan 77 2.4 (the rest of the audit). His words carried from plan 67 2.1 to 2.3: *"this needs some aligning?"*, *"it could also just go in a big audit, and we move on?"*, *"folder icon should take color and change folder icon"*, *"why is it so opacity low, much more then sidebar? ink-roles?"*, *"do we have a solid version?"*.
**Status:** BUILT — 2026-11-29: the table below measured on `vite preview` at 1600 by 1000, dark, and the one mismatch built (A1). Open: A2 owed to kol-ds-ui; A3 is TALK.
**Shape:** W › phase › list.
**Laws carried:** plan 77's (no git; retire, never delete; a doc changes with its code; `vite preview` walked); follow the Editor's parts and numbers; never restyle a DS part from outside; user-facing words verbatim.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, `pnpm checks`, `pnpm docs:check`), then Playwright on `vite preview` against the line.

## The measurement table

Edges are measured from the window's own left and right sides (Home's from its page area, right of the rail). "Text" is where the words start; "box" is a control's box. Scratch and pictures: `_local/tmp/007-plan77-w2/`.

| Place | Left edge(s) before | Right edge(s) before | Ink and type | After |
|---|---|---|---|---|
| Fonts window (`FontChooser`, `src/writer/Rich.jsx`) | 3: title 16, field box, Family head, sample, caption 24, rows' text 22 | 2: field and Done 24, Style rows 8 | category in mono; Style head 2 off its rows' text | 1 left (16), 1 right (16), Style head on its rows' text, category in the window's sans (plan 77 2.1) |
| Paragraph spacing window (`SpacingDialog`, same file) | 2: title 16, row labels 24 | 2: steppers 24, Apply 33 | labels 14 / sans, Before and After muted; numbers mono, as every number field in fxr | 1 left (16), 1 right (16): A1 |
| Insert an image window (`src/writer/Media.jsx`) | 1: tabs box, field box, tiles 16 | 1: find row text and tiles 16 | field text sans; note and count muted | conforms, unchanged |
| Find bar (`FindBar`, `src/writer/EditorChrome.jsx`) | a bar, not a window: 24 on both sides, as the page | 24 | count muted; glyph in the ink | conforms to its own rule (24 as the page), unchanged |
| Page section (right rail, Write) | rail's 16: labels 16, fields 100 | 16 | labels muted, the Editor's Properties rows | conforms, unchanged |
| New folder prompt (Write's Folder, `askPrompt`) | title, field box 16 | buttons 16 | placeholder mono | equals the Editor's prompt (Save as, New folder) to 0 px: window 480 by 120, field 16 in, 24 high, 448 wide, buttons 24 high at y 80. Placeholder: A2 |
| Home, top bar and title row | 32: breadcrumb, glyph; table's Name 33 | 32: top actions, title-row actions, rows | the folder glyph was `text-muted` (oq-64), the rail's icons the full ink | glyph in the rail's ink (plan 77 2.3) |

## W1 — What the audit found

### A1 — The Paragraph spacing window has two left edges and two right ones — ✅ built 2026-11-29
- The cause: the window's rows, rule and button row carried Figma frame 243:216's own insets (24, and 33 for the buttons) where the window's title stands at 16; the same cause as the Fonts window's (plan 77 2.1).
- Built: rows, the rule and the button row on the window's 16 at both sides; each stepper ends on the right edge.
- **Acceptance:** the title and every row label on 1 left x; every stepper's right and Apply's right on 1 right x, 16 from the window's edge. **Measured:** left 16 for all 6 words, right 16 for the 6 steppers and Apply (was 24 and 24, 33).

### A2 — The prompt's placeholder is in mono — owed to kol-ds-ui
- The cause: the prompt is kol-component's `ModalPrompt` (`ModalProvider variant="kolbox"`, `molecules/Modal.jsx`), whose field is a kolbox `Input` without `text`, so it takes the kolbox field's mono. Every prompt in fxr draws it (the Editor's too), and fxr cannot pass the prop; restyling it from fxr would restyle a DS part from outside.
- The fix is the DS's: the prompt's `Input` (and the form's) carry `text`, as fxr's own words fields do (the library's Filter, the Fonts search).
- **Acceptance:** the placeholder's font family equals the title's in Write's New folder prompt and the Editor's, after the DS bump.

### A3 — The Paragraph spacing window's labels are 14 where the window's type is 11 — TALK
- Its labels are `text-sm` (14 / 22), carried from Figma frame 243:216; the Fonts window, the prompts and the rails write at 11 / 16 (`text-row`). The audit read edges and inks, so the size waits for his word.
- **Acceptance (if ruled):** every label in the window at the font size of a Fonts window row.
