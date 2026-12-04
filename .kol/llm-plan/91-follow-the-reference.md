# Plan — Follow the reference: Figma for the frame, Figma Slides for decks, Glyphs for Type

**Raised:** 2026-12-03, the user, over one sitting of screenshots: fxr beside Figma, Figma Slides and the Glyphs app. His words are quoted in each phase. The first, on the account chip at the foot of Home's rail: *"whats happening here?"*
**Status:** CLOSED — 2026-12-03, on his word ("close plan"). Every phase in W1 to W13 built locally and double checked against his words; 12.5 drawn only. No ticket filed; the inline fixes and the leftovers under "The double check" stay listed below for his ruling.
**Shape:** W › phase › list.
**Laws carried:** Layout is fxr, every control is KOL. **For this plan, by his ruling 2026-12-03, the fix comes first and the ticket after** (see "How a fix to a control goes" below); this stands in for plan 90's "never built locally" until each ticket lands. The reference is measured from his screenshots and the table is written before the build, in every phase that names one.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900 against his words.

**Raised again:** 2026-12-03, the user, on four screenshots: fxr's Home trigger wearing a focus line, and Figma's header at rest, on hover and open. Points verbatim: *"1. unwanted focus 2. button should look like: [Figma's three states] - just add a random icon instead of the bell. such that at least YOU DO AS I SAY,... this is the 5th time I literally say the exact same thing.. you have even maade chrome figma measurements 2 fuckign times for the same thing"*. The measurements already exist in plan 90's table; they are used, not taken again.

## How a fix to a control goes

His ruling, 2026-12-03: *"I would feel much more comfortable with you just inlining the fix then we send those measurements to ds, because Im pretty sure something got fucked whne we swapped a couple of hours ago 100 inlines? ... so you make the fix show me and then i approve tickets?"* Yes.

1. **Measure.** The reference from his screenshot, fxr from the page, the table in the phase.
2. **Fix it inline in fxr.** Tailwind classes on the element where the control is used, at the measured numbers. No new local component, no copy of KOL's part, no new stylesheet rule unless the thing cannot be reached inline (a part inside KOL's own markup); such a rule is named in the phase.
3. **Show him.** A picture of the fixed thing beside the reference in `_local/screenshots/`, with the table. Nothing is ticketed yet.
4. **He approves, then the ticket.** The ticket to kol-ds-ui carries the measured table and the inline fix as the proof of what is wanted. One ticket per control, not per screen.
5. **When KOL ships it:** bump, take the inline fix out, check the page reads the same numbers without it.

His words again, when I made it more than it was: *"I mean built here locally in fxr == no tickets until you show me its looking correct, then we know what needs to happen in the code?"* That is the whole of it: built locally in fxr, shown to him, and only what he has seen looking correct says what the code and the design system need.

Every inline fix is listed in one place, the table at the foot of this plan (file, line, what it overrides, which ticket it waits on), and entered in `scripts/controls.allow.json` as waiting on its ticket, so `pnpm controls` stays honest and none is forgotten after the bump.

## Build order and what is his to rule

Evaluated 2026-12-03 after the last points came in (8.3, 8.4, 12.14 to 12.16, 13.1, and the second half of 12.6). They changed three earlier phases, corrected in place: 12.9's door, 12.12's rail presses, and the status line.

**Order.** Causes before looks, shared causes before single screens.

1. The bugs with one cause each: 2.1, 2.3, 7.1, 11.1, 12.15, then 8.1, 8.3 and 3.1.
2. The type cause, once for every screen: mono and bold where the reference has neither (5.1, 6.1, 2.5, and the same lines in 10.1 and 12.10).
3. Sizes and menus, once: 13.1, 2.4, 4.1, 2.2, 1.2.
4. The rest of the Figma frame: 6.2 to 6.4, 12.3, 8.2, 9.1 to 9.3.
5. Decks: 10.1 to 10.4.
6. Type, as one rebuild and in this order, since each step stands on the one before: what a letter is (12.13's finding on Dylgjur, 12.1, 12.6, 12.15, 12.7); where it is seen (12.14, 12.12, 12.9, 8.4, 12.10); what acts on it (12.16, 12.4, 12.8, 12.2, 12.11); then 12.5 on his ruling.

**What the last points settled.** 8.4 ("add to the rail font home, this view") settles that the two wordless Glyphs screenshots in 12.9 were the font's overview. 12.14 ("glyphs has tabs") settles how views are flipped. 12.6's second half and 12.15 are the same finding from two sides: fxr never decided whether the thing he edits in a letter is a line or an outline, and Type cannot make sense until that is one answer. That answer is the first step of the Type rebuild.

**His to rule, asked before the phase is built.**

- Tickets: ruled. Fix inline, show him, he approves each ticket.
- Dylgjur's source file: where it is now. The copy read for plan 87 went into the second archive zip. 12.1 and 12.13 cannot start without it.
- 8.2: whether "nothing for us? fix that" means every screen gets its own buttons in the switcher, File screen first.
- 8.3: whether the second press is a row in a small menu at the Home button (as written), or Home leaves the switcher on file screens and lives in the mark's menu only, as Figma.
- 10.3: whether the premade set is a light and a dark starter set shipped with fxr, or a deck of his own.
- 12.14: in the Mac app a type file would carry two rows of tabs, the app's files and Type's own. Whether Type's tabs sit under the app's or fold into them.
- 12.14 and 12.12: what a press on a glyph in the left rail does while in an edit tab. Written as "puts it at the caret"; my memory of Glyphs is not certain, so it is checked against the app with him before it is built.
- 12.16: the four tools left out (Pixel, Annotations, Higher-Order Interpolation, TrueType Instructor), and any key that clashes with fxr's own.
- 12.5: Fit Curve and Dimensions.
- 9.3: Share and comments in Present, which fxr has no part for.

## W1 — The account chip

### 1.1 — The caret's disc over the picture — ruled by 1.2

- What is on screen is KOL's `AccountMenu compact showName` drawn as built: the picture at 24, the chevron on its own 24 disc ringed 2 in the ground, set 3 over the picture's edge, then the name 8 after. It is used at `src/editor/ui/HomeRail.jsx:155`.
- That drawing is the one fxr asked for in the tickets `AccountMenuShowsName` and `AccountMenuCompactShowNameCaret` (receipts in `lobby/outbox/`), as Figma's chip. Nothing in fxr restyles it.
- His ruling: keep it, or what the chip should draw instead. A change is a ticket to kol-ds-ui.
- Acceptance: written with the ruling.

### 1.2 — The chip is Figma's: no dark ring round the caret's disc

- His words, on Figma's right rail head beside fxr's: *"look! vs. what is that fuckign shadow border bullshit FOLLLLOW REFERNCE"*. This rules 1.1: the chip follows Figma's.
- Figma's chip: the picture in a thin ring, the caret's disc beside it in a flat fill, no line and no shadow round the disc. fxr's (KOL's kolbox chip) draws a dark 2 ring round the disc and laps it over the picture; that ring is the thing he names.
- Measure his Figma screenshot first (2x, halved) and write the table here: the picture's size and ring, the disc's size and fill, the distance between the picture's edge and the disc's edge (lap or gap), the chevron's size, the chip's whole width and height. Then fxr's beside it.
- The chip is KOL's `AccountMenu compact`, so the change is a ticket to kol-ds-ui on his word, correcting the drawing the two earlier tickets asked for. It lands in both places fxr draws the chip: the right rail's head (`src/editor/ui/RightRail.jsx:94` and `:119`) and Home's rail foot (`src/editor/ui/HomeRail.jsx:155`).
- Acceptance: the disc's computed border width, outline width and box shadow are none; every row of the measured table reads within 1px of Figma's column on `vite preview`, in both places.

#### Measured

Figma from image 14 (2x, halved); fxr read with getBoundingClientRect and getComputedStyle at 1440 by 900, identical in the right rail's head (`/#/editor`) and Home's rail foot (`/`). Script: `_local/tmp/025-rail-head-and-chip/measure.mjs`.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Picture | 24, a 1 ring inside | 24, no ring | 24, 1 ring (outline, inset) |
| Disc | 24, flat fill (56 on ground 44, white about 6%) | 28, white 6%, a 2 ring in `--kol-surface-primary` | 24, white 6%, border 0, outline 0, shadow none |
| Which is in front | the picture, a 2 cut in the ground round it | the disc, over the picture | the picture, a 2 cut in the rail's ground (`--color-panel`) |
| Picture edge to disc edge | disc 1 under the picture | disc 3 over the picture | disc 1 under the picture |
| Chevron | ink 6 by 3.5, centred on the disc | 12 glyph (8 box) | unchanged |
| Chip, picture to disc | 47 by 24 | 49 by 28 | 47 by 24 |

Fix: `src/editor/kolbox.css`, the block after 11.1's: the `--kol-account-chip-*` variables on `.kol-account-chip` (caret box 24, margin 0 and -5, ring 0, right pad 0) and the picture in front with its ring and cut. Worst difference left: 0. Signed out, the person glyph sits in the same 24 circle with the same cut.

## W2 — Home's header as Figma's

### 2.1 — The Home trigger shows a focus line it should not

- The trigger at `src/editor/ui/HomeRail.jsx:126` (KOL's `MenuTrigger`) draws a light line round itself after a press or on load. Find where the focus lands and why the line shows for a pointer; if the line is KOL's, it is a ticket on his word.
- Acceptance: after a mouse press, and on first load, the trigger's computed outline width and box shadow ring are 0; after Tab from the keyboard the focus line still shows.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): Escape after a mouse open turned the line back on (any keyup set the flag); only Tab sets it now. Outline after pointer open and Escape 0, after Tab 1.

### 2.2 — The trigger and its row draw Figma's three states

- At rest: no fill and no line, the mark in a ringed circle, the name, a small chevron after the name. The trigger hugs its content.
- On hover: a rounded fill behind the circle, name and chevron only. Open: the same fill, held while the menu is open.
- An icon button sits at the right end of the same row, where Figma has the bell. Any icon from the set, as he said; no fill at rest.
- The menu opens under the trigger at the rail's width: a large circle centred, the name under it, then the rows in groups split by lines.
- All sizes come from plan 90's measured table. Every part is KOL's; a missing state is a ticket on his word.
- Acceptance: at rest the trigger's background is transparent and its border width 0; on hover and while open its background is the same non-transparent colour; the row holds exactly two buttons, the trigger at the left and an icon-only button whose right edge is the row's padding from the rail's edge; each measured number is within 1px of plan 90's Figma column.

Measured, 2026-12-03 (his images 3 and 4, 2x halved; fxr on the dev page at 1440, `_local/tmp/024-home-header-and-menus/measure.mjs`). Ink numbers compare ink to ink.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Rail width, header row height | 240, 48 | 240, 48 | 240, 48 |
| Trigger: height, left, top in row | 32, 8, 8 | 32, 8, 8 | 32, 8, 8 |
| Circle: size, ring, left and top in trigger | 24, 1, 4, 4 | 24, 1, 4, 4 | 24, 1, 4, 4 |
| Circle to name (ink) | 9 | 9.9 | 10 |
| Chevron ink width; to trigger right; name to chevron (ink) | 5; 9.5; 7 | 6; 13; 11.7 | 6; 10; 6.8 |
| Fill at rest; on hover; open | none; 56 on 44; same | none; none; 6% white | none; 6% white (57 on 44); same |
| Fill radius | 5 | 4 | 4 |
| Buttons in the row | 2 (trigger, bell) | 1 | 2 (trigger, Inbox) |
| Icon button: box, right from rail edge, centre on trigger's, fill at rest, ink width | 32 (from its centre), 8, 0, none, 12 | none | 32, 7, 0, none, 12 |
| Trigger to search field | 8 | 8 | 8 |
| Parts still at rest, hover, held, open | yes | yes | yes |

Worst after: 1 (circle to name, icon button's right edge, the fill radius).

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): the corners re-read off their antialiased profile: the rail head's hover fill (image 67) and the right rail's field (image 18) are 5.0, Home's trigger fill (image 4) is 4, not 5. `--kol-btn-r` and `--kol-input-r` set to 5 once in `src/editor/kolbox.css` (every kolbox Button and Input moves: switcher, dock, text buttons, fields); Dropdown's field, the colour row and TreeRow list draw a literal 4 in KOL and stay 4; Home's trigger keeps 4 inline. Read: head button 5, field 5, Home trigger 4.

### 2.3 — The trigger shifts when pressed (BUG)

- His words, on two screenshots of the trigger at rest and pressed: *"and when you press its shifts in the layout.. BUG"*. At rest the circle, name and chevron sit in one place; pressed, with the menu open, they sit somewhere else.
- Find the cause before any fix: what changes between the two states (padding, border, a transform on press, the size of the trigger, or the row re-laying when the menu mounts). If it is KOL's, it is a ticket on his word.
- Acceptance: the bounding boxes of the circle, the name and the chevron are identical to the pixel at rest, on hover, held down and while the menu is open.

### 2.4 — The Home menu follows Figma's menu, measured and in its layout structure

- His words, on Figma's open menu beside fxr's: *"look at this. then look at this again... 3rd time CAN YOU FUCKING FOLLOW REFERENCE!??!?!?!? make measureents FOLLOW LAYOUT STUCTURE!!!"*
- Measure his Figma screenshot first (2x, halved) and write the table here before anything is built: the menu's width, radius, padding and its offset from the trigger; the head's circle, its ring, the gaps to the name and to the tag under it; row height, the row's inset from the menu's edge, icon size, icon to label gap; group label height and type; the lines and the space above and below them; the trailing chevron's place. Then measure fxr's menu the same way, beside it.
- The structure is Figma's, part for part: a head (ringed circle centred, name under it, a tag under the name); groups of rows split by full width lines; a group may carry a label above its rows; a row is icon, label and an optional trailing mark, and its hover fill is rounded and inset from the menu's edges; rows with no icon start at the icon's left edge; the last groups are single rows.
- fxr's content goes into that structure; no part of the structure is dropped or re-arranged because fxr has less content. What KOL's `Menu` and `MenuHead` cannot draw is a ticket on his word.
- Acceptance: every row of the measured table reads within 1px of Figma's column on `vite preview`; the menu's parts, read from the DOM in order, match the structure list above one for one.

Measured, 2026-12-03 (his images 5 and 9, 2x halved; fxr as in 2.2). Figma's text-only rows start at 16, the icon column's left edge; fxr's Home menu has none. No plan tag: none drawn, the rows close up to 16 under the name.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Width; left on trigger's left; offset under trigger | 224; 0; 4 | 232; 0; 0 | 224; 0; 4 |
| Radius (its 0.5 line included) | 13 to 14 | 12 | 13 |
| Head circle: size, ring, top in panel, centred | 40, 1, 24, 0 | 40, none, 16, 0 | 40, 1, 24, 0 |
| Name: size; circle to its middle | 11; 20.5 | 11; 16 | 11; 20 |
| Name middle to first row | 24 with no tag (Figma: tag 4 under, rows 16 under it) | 16 | 24 |
| Row: height, inset, hover radius, touching | 24, 8, 5, 0 | 24, 8, 4, 0 | 24, 8, 5, 0 |
| Icon centre from menu edge; ink | 28; 12 to 15 | 24; 11 to 15 | 28; 11 to 15 |
| Label from menu edge; size | 44; 11 | 40; 11 | 44; 11 |
| Lines: width, thickness, space above, below | full, 1, 7, 7 | full, 1, 4, 4 | full, 1, 7, 7 |
| Last row to panel bottom | 8 | 8 | 8 |

Worst after: 0.5 (circle to name). Group label (Figma 24 tall, text at 16, 11) and the trailing chevron are not in fxr's content, so not drawn.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): the last group (Settings…) is text-only, its label at 16 from the panel's edge, as Figma's. fxr has no labelled group: the first group (the screens that hold no file) is the only one of one kind, and fxr has no words for its label, so none is drawn.

### 2.5 — The Home trigger's label is at least the file title's type

- His words, on the File screen's title ("Untitled", large and bold) beside Home's trigger ("Home", smaller and lighter): *"here this is at least the type size that should be used in Home. as you can see the difference in type??"*
- The label in Home's trigger takes the type the file title uses in the left rail's head: the same class, so the same size and weight. That is the floor; if Figma's header (plan 90's table, 2.2) measures larger, Figma's wins.
- The label's type is `MenuTrigger`'s in KOL; if the trigger cannot carry that type at `lg`, it is a ticket on his word. Plan 90 left this open as the trigger's label type (KOL's 11 against Figma's 12 or 13 semibold); this closes it.
- Acceptance: the computed font size and font weight of the Home trigger's label are equal to or greater than those of the file title in the File screen's left rail head, read on `vite preview`.

Measured, 2026-12-03. Figma's header name: cap height 9.5 and width 127 for "Kolkrabbi Vinnustofa", so 13; weight 500 to 600 (width says 500, stem says nearer 600; low confidence).

| Part | Figma | File title | fxr before | fxr after |
|---|---|---|---|---|
| Size | 13 | 13 | 11 | 13 |
| Weight | 500 to 600 | 550 | 450 | 550 (`text-document`, the title's class) |

## W3 — The file kinds' colours

### 3.1 — File is blue; type takes file's colour; deck takes type's colour

- His words, on the Create menu's seven tiles: *"make 'file' blue and make new type the currnet 'file' color and new deck the current 'type' color"*.
- Three changes in the one list, `src/editor/files/kindIcon.js`: file becomes blue; type becomes the colour file has now (the grey green); deck becomes the colour type has now (the red). Motion, patch, document and tuned form are not touched.
- The blue is one of KOL's palette colours, as the other tiles are; no new colour is made up in fxr.
- Acceptance: read from the page, the type tile's background equals the value the file tile had before the change, the deck tile's equals the value the type tile had before, the file tile's is the palette's blue, and the other four tiles read the same values as before. The same holds in the Create menu, Home's rows and cards.

## W4 — The Create menu as Figma's

### 4.1 — The Create menu is as spacious as Figma's, measured

- His words, on Figma's open Create menu beside fxr's: *"look at how spacious! not very spacious"*. Figma's rows are tall with air between them and round the lines; fxr's are packed.
- Measure his Figma screenshot first (2x, halved) and write the table here before anything is built: the menu's width, radius, padding and offset under the button; row height and the row's inset from the menu's edge; the hover fill's radius; icon size, the icon's inset and the icon to label gap; the label's type size; the space above and below each line. Then fxr's menu the same way, beside it.
- The structure follows Figma's: the kinds as one group, then single rows each in their own group between full width lines. fxr's rows and colour tiles (W3) go into that spacing.
- The spacing is KOL's `Menu`; what it cannot draw at that size is a ticket on his word. If the Home menu (2.4) and this one share the cause, a `Menu` size KOL lacks, they are fixed once.
- Acceptance: every row of the measured table reads within 1px of Figma's column on `vite preview`.

Measured, 2026-12-03 (his image 12, 2x halved; fxr as in 2.2). One cause with 2.4 (kolbox's `--kol-menu-*`), but not one set of numbers: Figma's two menus differ (rows 24 against 40, label 44 against 48, hover radius 5 against 6), so each Menu carries its own.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Width | 208 | 214 | 222 (208 at least; "From a Glyphs package folder" needs 222) |
| Left on button's left; offset under button | 0; 4 | 0; 4 | 0; 4 |
| Radius | 13 to 14 | 12 | 13 |
| Padding top and bottom | 8 | 8 | 8 |
| Row: height, inset, hover radius, touching | 40, 8, 6, 0 | 24, 8, 4, 0 | 40, 8, 6, 0 |
| Icon centre from menu edge; icon to label | 28; label at 48 | 24; label at 40 | 28; label at 48 |
| Label size | 11 | 11 | 11 |
| Lines: width, thickness, space above, below | full, 1, 7, 7 | full, 1, 4, 4 | full, 1, 7, 7 (three lines: the last three rows each their own group, as Figma's Folder and Import) |

Worst after: 0 on every row but the width, which is fxr's longest label.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): the lit row was kolbox's solid accent (a literal in kol-theme); Create's is Figma's selected fill, measured 59 67 94 in image 12, set inline as `--fxr-accent-selected` (57 67 96). The header centres its 32 buttons in 49, so the panel sat at 1158.5, 44.5: an offset snaps it to 1158, 45. The last three rows are one group again, as before 4.1 (one line; Figma's second line is Import's own group, which fxr has no row for).

## W5 — The right rail as Figma's

### 5.1 — The right rail follows Figma's, measured part by part

- His words, on Figma's right rail beside fxr's: *"CAN you see the differnces?? because this is a joke home many times Ive asked you to follow reference... built pixel by pixel in figma, back aand forth .. still we have this fucking issue... its laughable"*.
- The differences seen in his two screenshots, each to be measured, not judged by eye:
  - **Type.** Figma's values and field labels are the UI sans; fxr's are mono (`192`, `0°`, `D9D9D9`, `X`, `W`). Figma's section titles and the layer's title are lighter and smaller than fxr's.
  - **Empty sections.** Figma draws the title of a section with nothing in it (Fill, Stroke, Effects) in the dimmer ink; fxr draws them all at full ink and weight.
  - **The head.** Figma has a line under the tabs row, then the title as a dropdown with its chevron, then a line. fxr has no line between the tabs and the title, and no chevron.
  - **The tabs.** Figma's unselected tab sits clear of the selected one; fxr's "Prototype" touches "Design".
  - **Values.** Figma writes `100%`; fxr writes `100 %` and `20 %` with a space.
  - **Icons.** The align, rotate, flip and corner glyphs are not Figma's shapes.
  - **Spacing.** The rail's side padding, the space above a section's title, between a title and its rows, between rows, and under the last row all read differently.
  - **The chip.** W1.
- Measure his Figma screenshot first (2x, halved) and write the table here before anything is built, fxr's column beside it: rail width and side padding; each line's place; section title type size, weight and ink; the title row's height; field height, radius, fill, the gap between the two fields and to the trailing icon column; label and value type size, weight and family; row to row gap; section top and bottom padding; tab height, padding and the gap between tabs; every icon's size.
- Layout is fxr's and is fixed here. Each control's own drawing (field, tabs, segmented group, icon) is KOL's: a difference there is a ticket on his word, and an icon that is not Figma's shape goes through the icon set.
- The check that would have caught this is kept: a script reads the same table off `vite preview` and fails on any row more than 1px from Figma's column, so the rail cannot drift again.
- Acceptance: every row of the measured table reads within 1px of Figma's column; the computed font family of every value and field label in the rail is the UI sans; the title of an empty section reads the dimmer ink and a filled one the full ink; no value's text holds a space before `%`.

Measured (2026-12-03, Figma from image 18 at 2x halved, the head from image 23 at its 1.19 scale; fxr from the dev page at 1440 by 900; x from the rail's left edge, Figma's including its 1 line). Re-read with `node _local/tmp/023-right-rail-and-layers/measure.mjs <base>`.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Rail width | 240 and a 1 line | 240 | 240 |
| Field left / width / gap / height | 17 / 88 / 8 / 24 | 16 / 76 / 8 / 24 | 16 / 88 / 8 / 24 |
| Field radius | 5 | 4 | 4 (KOL's, not changed) |
| Rows inset left / right | 16 / 8 | 16 / 16 | 16 / 8 |
| One trailing icon, centre x | 221 | 216 | 220 |
| Two trailing icons, centres x | 193, 221 | 192, 216 | 192, 220 |
| Colour row field, right edge | 173 | 176 | 172 |
| Line to section title middle / to first row | 20.75 / 45 | 21 / 45 | 21 / 45 |
| Row to row / last row to line / empty section | 8 / 16 / 41 | 8 / 16 / 41 | 8 / 16 / 41 |
| Section title | 11, stem matches Chrome 450 | 11 / 550 | 11 / 450 |
| Empty section title ink | 191 | 255 | 192 (`--kol-oq-72`) |
| Layer title | 13, stem matches Chrome 450 | 14 / 550 | 13 / 450 |
| Title row, line to line | 49 | no line under the tabs, 50 | 49 (a line, then 48) |
| Tab pill top / height / left / width | 48 / 24 / 9 / 52.5 | 52 / 24 / 8 / 60 | 48 / 24 / 8 / 52.6 |
| Second tab's label left | 75 | 73 (the pills touching) | 74.6 |
| Values and field labels | Inter 11 / 400 | JetBrains Mono 12 / 400 | Inter 11 / 400 |
| Opacity | `100%` | `100 %` | `100%` |

Cause of the mono: KOL's kolbox `Input` at `sm` sets `--kol-input-font` and `--kol-input-affix-font` to mono 12 (kol-components-atoms.css), and `ColorInputRow`'s `.kol-color-row-opacity` is mono 11. Cause of the bold: `--kol-ui-title-weight` 550 reaches `.kol-section-title--kolbox` through `--kol-rail-title-weight`. Weights are read by matching the stem width in his shot against Chrome's Inter at 400 to 700 (confidence moderate: Figma draws its text a little thinner than Chrome, so a 450 in Chrome reads as Figma's title).

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): 

- The app is drawn antialiased from one place, `class="antialiased"` on `<body>` in `index.html` (Home had it on its rows only, inline in NavRow and HomeRail; the rails computed `auto`). Re-measured by ink (the summed coverage of a word, a stem's proxy), Figma against Chrome's Inter at 2x: "Position" Figma 488, Chrome 450 under auto smoothing 539 (before), Chrome 550 antialiased 487.5, live after 487.5; "Frame" (13) Figma 518.9, live after 518.5 at 550; "1920" Figma 270, 400 256, 450 278.5. So titles are KOL's 550, values and rows KOL's 450: the 450 titles were matched under the wrong smoothing.
- Every selection's title 13 at 550 in the ink (the dropdown's label was MenuTrigger's 11 / 450); values and rows at the label weight (`RightRail.jsx`, `kolbox.css`).
- Icons from KOL's set: rotation field `angle`, rotate 90 `rotate-object`, corner radius field `corner-independent`, the frame's row `hash`. Not in the set, left as they were: align left, centre, right, top, middle, bottom as Figma's single strokes (KOL's are outlined or solid blocks), flip horizontal and vertical with both triangles outlined (KOL's have one solid).
- Home's Size column (`src/editor/layout/Table.jsx`) was mono 10: now the list's Inter 11, muted.

## W6 — The Layers section as Figma's

His words, on Figma's Layers section beside fxr's and five screenshots of Figma's states: *"layer vs layers, spot the difference, why are we uusing BOLD? AND hover over layers get chevron. look at 1 layer item (no icon). look at many layer itmes (no icon). look at every layer item in one frame (no icon). look at every layer item in one fraem expanded in layers (ICON VISIBLE)"*.

### 6.1 — Nothing in the Layers section is bold

- fxr draws the section's title and the layer's name bold; Figma draws both at its ordinary UI weight, and the layer's name lighter than the title. Measure Figma's two weights and sizes from his screenshots and match them.
- Find where the bold comes from (the row, the title, or a class shared with the right rail's titles in 5.1). If it is one cause, it is fixed once for both.
- Acceptance: the computed font weight of the Layers title and of every layer row's name equals the weight measured from Figma, and none is 700; the sizes are within 1px of Figma's.

Measured (2026-12-03, image 20 at 2x halved): the Layers title 11 at a stem matching Chrome's 450, the row's name 11 at 400 (its stem 2.18 against Chrome's 400 at 2.5). fxr before: title 11 / 550, the selected row's name 11 / 550, the others 450. After: title 11 / 450 (the same cause and fix as 5.1, in `LabeledControlSection`), every name 11 / 400 (`--kol-tree-row-weight` and `--kol-tree-row-title-weight` set on the row in `LayersList.jsx`).

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): section titles back to KOL's 550 and layer names to KOL's 450 (the 6.1 numbers came from Chrome's default smoothing; see 5.1's note). Layers 385.5 in Figma, 385.3 live.

### 6.2 — Hovering the Layers title shows a chevron

- In Figma, pointing at the section's head shows a small chevron left of the word "Layers", in the gutter; at rest there is none. Pressing the head folds the section.
- Acceptance: at rest no chevron is in the head; on hover one is, left of the title, and the title's left edge does not move between the two states; a press folds the section and a second press opens it.

Measured (2026-12-03, image 22 at 2x halved; x against the title's ink, since the title is the fixed point):

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Chevron at rest | none | none (no chevron, no fold) | none (opacity 0) |
| Chevron middle, left of the title's ink | 8.75 | none | 8.9 |
| Chevron middle y against the title's cap middle | 0 | none | 0 |
| Chevron ink, wide by tall | 5.5 by 3.5 | none | 6 by 3 |
| Chevron ink | 129 on 44 (oq-48's step, as the row's type glyph) | none | `text-oq-48` |
| Title left, rest and hover | the same | 16 | 16 and 16 |

Built once in `LabeledControlSection` (`collapsible`), so Pages has it too. Check: `_local/tmp/026-layers-head-and-grab/check.mjs`.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): folding the section unmounted the list and its closed set; the set is kept in the module (`LayersList.jsx` `keptShut`) and read back. A frame closed before the fold stays closed after it.

### 6.3 — The collapse button shows only when a layer is open in the list

- fxr shows the collapse icon in the Layers head at all times. Figma shows it in one state only, his four screenshots: one layer, no icon; many layers, no icon; the layers inside one closed frame, no icon; that frame opened in the list, the icon shows.
- The button is Figma's "Collapse layers", shortcut Option+L, with its tooltip; pressing it closes every open layer, and it then goes away.
- Acceptance: with no layer expanded in the list the head holds no button, for 1 layer, for 42 loose layers and for a closed frame of 42; expanding any frame makes exactly one button appear at the head's right; pressing it, or Option+L, leaves no layer expanded and the head with no button.

Measured (2026-12-03, images 23 to 27 and the live page):

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Button, 1 layer / 42 loose / closed frame of 42 | none / none / none | 1 / 1 / 1 | 0 / 0 / 0 |
| Button, frame open | 1 | 1 | 1, 8 from the head's right |
| Tooltip | Collapse layers ⌥L | none ("Collapse all" label only) | Collapse layers ⌥L |
| Press, or Option+L | every layer closed, button gone | groups closed, frames stayed open; no key | 0 expanded, button gone |

Option+L was free: nothing in `state/keymap.js`, the frame's keys or the docs' shortcut page binds it (plain `L` is the Line tool, which needs no Option).

### 6.4 — The layer row is Figma's row

- Measure from his screenshots (2x, halved), table here before building, fxr's column beside it: the row's height, the row's inset from the rail's edges, the selection fill's colour and radius, the chevron's place and size, the kind icon's size and its distance from the name, the indent of a child row, the gap between the head and the first row.
- A row with children has a chevron left of its kind icon; a row without has none and its icon sits in the same column. The selected frame's children carry the lighter tint of the selection, as in his fourth screenshot.
- Acceptance: every row of the measured table reads within 1px of Figma's column on `vite preview`; the kind icons of a parent and of a childless row at the same depth share one x.

Measured (2026-12-03, images 23 and 26 at their 1.19 scale, image 20 at 2x; x from the rail's left edge):

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Row height (the selection fill) | 24 | 32 | 24 |
| Row pitch | 32 | 40 | 32 |
| Inset left / right | 8 / 8 | 0 / 0 | 8 / 8 |
| Selection fill radius | 4 | 4 | 4 |
| Chevron centre x | 20 | 14 | 20 |
| Kind icon centre x / size | 36 / 16 box | 36 / 16 | 36 / 16 |
| Name left | 53 | 52 | 52 |
| Child indent | 24 | 24 | 24 |
| Title middle to first row middle | 40 | 40 | 40 |

Not built here: the selection's colour (Figma's blue tint) and the children's tint running unbroken between rows; with rows 8 apart the tint shows gaps, as before.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): chevrons show at rest; the selected row is Figma's fill (57 67 96 against 59 67 94) and its children Figma's tint (50 56 74 against 52 57 76, the fill at 60%), unbroken through the gaps (each tinted row's shadow fills the 8 above it). The block's bottom is square.

## W7 — The File screen opens where he left it

### 7.1 — No "Restore your last canvas?" on the way back to the file

- His words, on the File screen at `/#/editor` showing an empty "Untitled, Not saved" under the window "Restore your last canvas?" (New file, Restore): *"cant go back and forth wihtout restoring file every time,? we dont need to restore files since we use auto save right?"*
- The draft is autosaved, so the question has one answer. Leaving the File screen (to Home, another screen, a reload) and coming back opens the autosaved canvas as it was, with no window asked.
- Find the cause first: why the screen mounts empty and asks, instead of reading the draft on mount; whether the route change drops the editor's state or only the window's gate is in the way. The window and its "New file" path are retired once nothing opens them; a new file is made from Create.
- The head must tell the truth too: a canvas that is autosaved does not read "Not saved".
- Acceptance: draw one rectangle, go to Home and back five times, then reload: each time the layer count is 1, the rectangle's box is unchanged, and no dialog is in the DOM. The same after closing the tab and opening `/#/editor` again.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): the head's line names its states: a library file its folder, an autosaved canvas with something on it "Draft saved", an empty one "Not saved" (`FilePlace`, `LeftRail.jsx`; `persistDraft` now in the compose state).

## W8 — The switcher

### 8.1 — File sits above Home

- His words, on the switcher (the wave mark, a line, Home, then File): *"put file above home"*.
- The order under the line becomes File, then Home. Nothing else in the switcher moves; Settings stays at the foot. The docs that list the switcher's order are corrected in the same change.
- Acceptance: read from the DOM, the switcher's buttons under the line are File then Home, in that order, on every screen that draws the switcher.

### 8.2 — The switcher carries each screen's own tools; fxr's has none

- His words, straight after pointing at Text, Shapes and Inserts in Figma Slides' column (10.4): *"nothing for us? fix that"*. Read as: fxr's switcher gives a screen nothing of its own, on any screen, and it should.
- Under File and Home the switcher draws the open screen's own buttons, as Figma does per file kind: Slides has Text, Shapes, Inserts (10.4); Figma's design file has Inserts and Assets under the file (his full screenshots in W6). The File screen gets its set first, then each other screen that has things to place.
- Each screen's set is listed here with its icons and shortcuts before it is built, taken from what that screen can already place; a button opens its panel in the left rail and File brings the layers back, the same mechanism as 10.4, built once.
- This replaces plan 90's ruling that the switcher draws Home, File and Settings only. The docs' switcher page is corrected in the same change.
- Acceptance: on the File screen the switcher holds at least Inserts under File and Home, and pressing it swaps the left rail's panel and marks the button; every screen's set, read from the DOM, matches the list written in this phase; a screen with no set shows File, Home and Settings only.

**The File screen's set** (built 2026-12-03; taken from the dock, `shell/tools/ToolDockEditor.jsx`, and the main menu's Insert rows):

| Button | Icon | Shortcut | Its panel holds |
|---|---|---|---|
| Inserts | `plus-square` | none: Figma's ⇧I is fxr's `toggle-hints` (placeholder text) | The dock's placing tools in the dock's folds: Frame; Pen, Line; Rectangle, Ellipse, Triangle, Polygon, Star; Text, Kinetic type (motion pack only); then Insert image. A row does the dock's action (`setTool`, `insertImage`) |

Not given a button: the Generative and Pattern libraries (Tools menu) are a real second family but wait on his word for their own panel; Layer › Insert's Para type row is temporary (22.5). Every other screen has no set yet.

Measured (live, 1440 by 900): an Inserts row against a Layers row, both x 57, width 224, height 24, 8 apart, Inter 11 at 400. Groups 16 apart. Check: `node _local/tmp/028-switcher-tools/check.mjs <base>`, 9 of 9 PASS.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): every switcher tooltip opens to the right (6 clear, centred). Shift+I is Inserts on the File screen and the deck, both tooltips show it; the hidden placeholder toggle moved to Shift+Alt+I. Inserts, Option+L, Shift+Space and Option+Cmd+Enter are in `state/keymap.js` (passive, bound where they act) and the sheet lists them.

### 8.3 — Home is two presses from an open file, never one

- His words, on the switcher's Home button under the pointer and then on Figma's mark with its menu open: *"dont ONE click to home, make it confirm, like click AND click so you dont accidnetally boot from the file with no real 'back'"*.
- From an open file (any kind), one press on Home does not leave. The first press opens a small menu at the button holding one row that leaves for Home, the second press on that row goes; a press anywhere else closes it and nothing has moved. The exact form is my reading of "click AND click", after Figma, where leaving is a row inside the mark's menu.
- There is a real way back: after leaving, the browser's Back, and the app's own back, return to the same file with the canvas as it was (7.1 is what makes that true for the File screen; the same holds for Type, Deck and the rest).
- Screens that hold no file (Home itself, Library, Settings) keep Home as one press.
- Acceptance: on an open file of each kind, one press on Home leaves the route unchanged and puts one menu in the DOM; a press on its row changes the route to Home; Back then returns to the same file's route with the same layer count and selection; Escape or a press away after the first press leaves the route unchanged and the menu gone.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): the selection is kept in memory per draft key and read back with the draft (`state.jsx` `keptSelection`): Home and Back read 3 layers and Rectangle selected before and after. A reload starts unselected.

### 8.4 — In Type the switcher holds Font home

- His words, on Glyphs' Font view (the grid of every glyph): *"also add to the rail >>font home<< this view"*.
- On a type file the switcher gains a button, Font home, under File. It opens the font's overview (12.9), and it is lit while the overview is showing. It is the Type screen's own set under 8.2.
- Acceptance: on `/#/type` the switcher holds Font home under File and on no other screen; a press shows the overview with the cell count equal to the font's glyph count; from the overview, File or a double press on a cell returns to the edit view.

Built 2026-12-03 in `TypeScreen.jsx` through `SwitcherTools` (icon `font`); File's lit press (`fxr:switcher-file`) goes back to the last edit tab. Checked by `_local/tmp/031-type-views/check.mjs`, the 8.4 lines.

## W9 — Play: Present and Preview as Figma's

His words, on three Figma screenshots (the menu beside the play button, a small window over the canvas, a full tab on black): *"[the menu] in view [the small window] full screen [the full tab]"*.

### 9.1 — The play button's menu holds Present and Preview

- The chevron beside the play button in the right rail's head opens a menu of two rows: Present (Option+Cmd+Enter) and Preview (Shift+Space), each with its icon and its shortcut at the right. The row last used carries the tick, and the play button itself runs that one.
- The menu is KOL's `Menu`; the split of button and chevron is KOL's `ButtonSplit`.
- Acceptance: the menu holds exactly two rows, Present and Preview, with those shortcuts; exactly one carries the tick; pressing play runs the ticked one; both shortcuts run their row from the canvas.

Measured (image 31 against the live menu, 2026-12-03; built 2026-12-03, `_local/tmp/027-play/check.mjs`)

| Part | Figma (image 31) | fxr before | fxr after |
|---|---|---|---|
| Rows | Present, Preview | one row, Preview | Present, Preview |
| Shortcuts | ⌥⌘↩, ⇧Space | none | ⌥⌘⏎, ⇧Space (KOL's key glyphs) |
| Tick | one, on the last used | the one row | one, on the last used, kept in localStorage `fxr.play.last` |
| Keys free in fxr | | Option+Cmd+Enter: free. Shift+Space: read as Space (play and pause) by the canvas, which ignores Shift; a duplicate of Space, so given to Preview | both bound from the canvas |

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): kolbox drops the empty tick on a row with an icon; a menu with a tick now keeps its column on every row (`kolbox.css`). Present and Preview share icon x 1241 and label x 1265.

### 9.2 — Preview plays in view, in a window over the canvas

- Preview opens a small floating window over the canvas, at its top left, showing the selected frame playing. Its head holds four buttons: restart at the left; settings, open in full, and close at the right. The canvas stays live behind it.
- Open in full hands the same frame to Present (9.3). Close removes the window. The window can be dragged.
- Measure the window from his screenshot (2x, halved) before building: its width, the head's height, radius, the buttons' size and gaps. Table here.
- Acceptance: Shift+Space puts one window in the DOM over the canvas and a second press, or close, removes it; its head holds four buttons in the order above; an edit to the frame shows in the window without reopening it; the measured table reads within 1px of Figma's.

Measured (image 30 at 2x, halved; fxr read live at 1440 by 900)

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Window width | the frame's own width at 100% (172 for a 172 frame) | none | the frame's width (300 for a 300 frame), scaled down to fit 400 |
| Head height | 39 and a 1 line, 40 | none | 40 (39 and the line) |
| Radius | 14 at the top, the bottom square | none | 14 at the top, the bottom square |
| Buttons | 24 apart, centres 24 from the left (restart), 20, 44, 68 from the right | none | 24 buttons, 24, 20, 44, 68 |
| Glyphs | 10 to 14 drawn | none | 16 boxes (KOL's icons) |
| Place | 16 in from the canvas's top left | none | 16, 16 |

### 9.3 — Present plays full screen

- Present opens the frame on a black stage that fills the window, as its own tab where there are tabs (the Mac app) and its own route in a browser. A bar at the top: the file's name as a menu at the centre; the account chip, settings and a fullscreen button at the right. A counter at the bottom centre (`1 / 1`), Restart with its key R at the bottom right.
- fxr already has a chromeless output (`src/editor/OutputView.jsx`, opened from "Open output window") and the deck's Present (plan 89). Read both first: Present is built on what is there, one player, not a third.
- Figma's Share prototype button and its comment button have no part in fxr yet; whether they are drawn is his call, asked before 9.3 is built, and nothing stands in for them meanwhile.
- Acceptance: Option+Cmd+Enter opens the frame centred on a stage whose background is `#000` and whose size is the viewport's; the counter reads the frame's number over the count of frames; R restarts; the fullscreen button enters and leaves fullscreen; Escape returns to the file with the canvas as it was.

Measured (image 32 is not 2x: its 172 frame draws 204 across, so its scale is 1.186 and every number is divided by that)

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Stage | #000, the window | none | #000, 1440 by 900 |
| Frame | centred, at 100% | none | centred, at its own size, scaled down to fit |
| Bar | 48 with its line | none | 48 with its line |
| Title | 14, centred, chevron | none | 14 (KOL's MenuTrigger with its chevron) |
| Right of bar | chip, Share, comment, settings centre 73 from right, fullscreen centre 24 | none | chip, settings, fullscreen; 32 buttons 16 apart, 8 in: centres 72 and 24 |
| Counter | 52 by 40, radius 6, 8 from the bottom, 12 type | none | 52 by 40, radius 6, 8, 12 |
| Restart | 30 high, radius 10, 12 from the right and 8 from the bottom, 14 glyph, 12 type, R in grey | none | 30, 10, 12, 8, 14, 12, R muted |

## W10 — The deck screen as Figma Slides

### 10.1 — The deck screen follows Figma Slides, measured part by part

- His words, on Figma Slides beside fxr's deck screen at `/#/deck`: *"like bruhhh can we at least try??"*. Plan 89 aimed this screen at Figma Slides; it does not read as it.
- The differences seen in his two screenshots, each to be measured, not judged by eye:
  - **The slides rail.** Figma's "New slide" is an outlined button the rail's width with its plus joined on as one split control; fxr's is a filled button with a loose plus. Figma's thumbnails are large with the number in a column at their left, and the selected one sits on a grey rounded backing; fxr's number is small and the selection is a line. Figma's head carries the grid view toggle; fxr's carries the rail toggle.
  - **The stage.** Figma's ground is darker than the rails and the slide has rounded corners; fxr's ground is lighter than the rails and the slide is square.
  - **Presenter notes.** Figma's is a dark rounded block under the slide, the slide's width, no line round it, a grab bar above it, the placeholder "Add presenter notes..." in the UI sans. fxr's is a lined box the whole stage's width under a rule, its placeholder in mono.
  - **The dock.** Figma's sits at the bottom centre of the stage, over the notes; fxr's floats above the notes, inside the slide's area.
  - **The right rail.** Figma: the slide's name as the title ("Slide 1"), no Name field; Template style as one card (a swatch of the style's colours, its name, its fonts under it); Background as three icons in a segmented group, then a colour dropdown showing the swatch and the colour's name; Selection colors. fxr: a "Slide" section with a Name field, Sans and Mono as two rows with a loose swatch, Background with three words, a Colour row with a label and a hex.
  - **Type.** Mono shows in fxr's slide number, hex and notes; Figma has none. Same cause as 5.1.
- Measure his Figma screenshot first (2x, halved) and write the table here before anything is built, fxr's column beside it: the slides rail's width and padding; the New slide control's height and the plus's width; the thumbnail's size, radius, the number column's width, the gap between thumbnails, the selected backing's inset and radius; the slide's radius and its margins in the stage; the notes block's height, radius, padding and its gap to the slide; the dock's distance from the bottom; each right rail section as in 5.1.
- The right rail's shared parts are fixed once in W5 and W1, not again here; this phase holds what is the deck's own. Layout is fxr's; a control KOL lacks (the outlined split, the style card, the colour dropdown with a name) is a ticket on his word.
- Figma's AI parts (Start with a draft, the sparkle beside the slide's name) are not copied.
- Acceptance: every row of the measured table reads within 1px of Figma's column on `vite preview`; no element in the deck screen computes to the mono family outside the slide's own content; the notes block's left and right edges equal the slide's; the dock's centre is the stage's centre and its bottom gap equals Figma's.

#### Measured

Figma from image 33 (his 2x shot scaled to 2000 wide: 1.19 per CSS px, read off the switcher's 48 and the rails' 240); fxr read on the dev page at 1440 by 900, dark. Script: `node _local/tmp/029-deck/check.mjs <base>` (every row and clause of 10.1 to 10.4, exit 1 on a FAIL).

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| New slide: under the head / x / width / height | 16 / 16 / 208 / 24, one outlined control | 0 / 16 / 176 filled, a loose plus | 16 / 16 / 208 / 24, one 1 line |
| New slide: the plus part | 24, joined at its end behind a 1 divider | 24, apart | 24, joined |
| First slide row under New slide | 16 | 0 | 16 |
| Slide row x / width / radius | 8 / 224 / 8 | 8 / 224 / none | 8 / 224 / 8 |
| Selected backing | grey 117 on the rail's 44 | accent ring at 16% | `--kol-oq-40`, about 119 |
| Number column / number type | 28 / Inter 13, ink 255 picked, about 205 else | 26 / JetBrains Mono 10 | 28 / Inter 13, text and `--kol-oq-72` |
| Thumbnail | 188 by 105.75 | 198 by 115 | 188 by 105.75 |
| Thumbnail to thumbnail | 16 | 8 | 16 |
| Stage ground against the rails | 30 on 44, darker | 57 on 40, lighter | 29 to 33 (`--kol-surface-primary`) on 40 |
| Slide radius / side margin | 8 / 32 | 0 / 48 | 8 / 32 |
| Notes block | slide's x and width, 96 high, radius 8, fill 17, no line | the stage's width, 120, a line, fill 40 | slide's x and width, 96, radius 8, `--kol-surface-tertiary`, no line |
| Grab bar | 64 by 4, its middle 15 over the block | none (an edge) | 64 by 4, 15 |
| Notes placeholder | "Add presenter notes..." Inter 13, 20 in | "Presenter notes" JetBrains Mono 12 | "Add presenter notes..." Inter 13, 20 in |
| Dock | centred on the stage, 12 off the bottom, 12 under the notes, 48 high | over the slide's area, above the notes | centred, 12, 12, 48 |
| Right rail title | "Slide 1", 13, no Name field | a Slide section with a Name field | "Slide 1", 13, no Name field |
| Template style card | x 16, 206 by 48, swatch 32 at 8, name and fonts 11 | Sans and Mono rows, a loose 16 swatch | x 16, 206 by 48, swatch 32 at 8, 11 |
| Background kinds | three icons in one group, 208 by 24 | three words | three icons, 208 by 24 |
| Background colour | a dropdown, swatch and name, 208 by 24, 8 under | a label and a hex field | KOL's Dropdown, swatch and name, 208 by 24, 8 |
| Selection colors | W5's colour rows | the same | the same, unchanged |
| Mono outside the slide | none | number, notes, hex | none |

Cause: plan 89 built the screen on fxr's frame without measuring Figma Slides: the New slide row, the thumbnail's MediaTile ring, the notes as a rail (`NotesRail`), the stage on `bg-canvas`, the Slide section. Fix: `src/deck/DeckScreen.jsx` (the New slide control, the slide rows, `NotesBlock`, the stage column, `RightRail` with the slide's name), `src/deck/DeckStage.jsx` (the slide's radius), `src/deck/DeckSections.jsx` (the card, the icon group, `ColourDropdown`), `src/editor/kolbox.css` (`--kol-kolbox-notes-h` 113: the bar, 13, the block's 96). Controls KOL lacks, composed here from KOL parts: the outlined split of two actions (two Buttons in one line), the style card. Every gated row reads within 1 of Figma's column; the selected backing's ink is 119 against 117.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): 

- Tabs: the 6 apart lived on the File screen's TabsRow only; set once on `RightRailTop`'s box for every row it holds. File, Deck and Type read 6.
- Slide number 400; New slide's label in the full ink (ghost's was oq-64).
- Background's picked cell is Figma's sunken one (the rail's ground in a 1 line, flush with the group), not 24% white.
- Selection colours: with nothing picked the section lists the slide's own colours (ground and layers), a change runs through the slide, as Figma Slides.
- The head's grid toggle: the deck's slide and grid views are the dock's `view` state in `DeckScreen.jsx`, so the head's button could switch them with one `setView`; nothing added.

### 10.2 — New slide opens the templates window, not a list of words

- His words, on fxr's New slide menu (eight words: Cover, Section, Text, Two columns, Image, Quote, End, Blank) beside Figma's: *"this is NOT NEW SLIDE.. this is new slide"*.
- Figma's New slide opens a window beside the slides rail, the stage's height: a search field at the top ("Search templates"); then groups, each a title over a two column grid of drawn thumbnails with the name under each (Recents, Basic with Light slides and Dark slides, then further groups); a button at the top right of the first group ("Publish template").
- fxr's does the same: every choice is a thumbnail drawn from the real slide, never a word alone. Picking a set shows its slides (the eight layouts fxr has become the slides of a set, each drawn); picking one adds it after the selected slide. The plus beside New slide still adds one slide of the current set straight away.
- Measure the window from his screenshot (2x, halved) before building, table here: its width, padding, the search field's height, the thumbnail's size and radius, the gaps across and down, the group title's type and the space round it.
- Acceptance: pressing New slide puts one window in the DOM holding a search field and at least the groups Recents and Basic; every option in it holds a rendered thumbnail whose aspect is the slide's; typing in the search narrows the options by name; picking one raises the deck's slide count by 1, placed after the selected slide; the measured table reads within 1px of Figma's.

#### Measured

Figma from image 36 (2x, halved); fxr on the dev page at 1440 by 900.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Window | 408 wide, 12 right of the rail, 12 from the stage's top and foot | a menu of eight words | 408, 12, 12, 12 (`.kol-kolbox-surface`) |
| Search band / field | 48 over a line / 32 high, 8 in | none | 48 / 32, 8 (KOL's Input md) |
| Group title | 11, its row 24, 13 under the line, 15 over the grid | none | 11, 24, 13, 15 |
| Thumbnail with its line | 182 wide, 15 in, 14 across, radius 4, the line `--kol-oq-16` | none | 182, 15, 14, 4, `--kol-oq-16` |
| Name | 11, 8 under the thumbnail | the word alone | 11, 8 |
| Publish template | at the first group's right, 24 high, outlined | none | "Save as a set", KOL's kolbox Button, unoutlined |

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): the window's corner read off image 36 is 4 (8 at 2x), not the menu's 13: radius 4. Save as a set is KOL's outline tone. Recents is drawn only with a set in it; the button then sits on Basic.

### 10.3 — A premade set is there to pick, and his own deck can be saved as one

- His words: *"also save me a premade set, or make it somehow available"*.
- fxr ships at least the Basic group: a light set and a dark set, each a whole run of slides (cover, section, text, two columns, image, quote, end), so a new deck starts from something drawn and not from one black slide.
- A deck he has made can be saved as a set (Figma's "Publish template") and then shows in the window under its own group, kept in his library with his other files and synced the same way.
- Recents lists the sets he last picked from.
- Acceptance: on a clean account the window lists a light and a dark set, each with at least seven slides; saving the open deck as a set makes it appear in the window after a reload, and on a second signed in browser; a slide added from it matches the source slide's layers one for one.

Built 2026-12-03: `src/deck/sets.js` (Basic: Light slides and Dark slides, eight slides each from `layouts.js`, Light the ramp turned over; Recents in `localStorage` `fxr:deck-recent-sets`; his sets read from the library), "Save as a set" writes the deck as a new deck file flagged `set` through `saveDeck` (`src/deck/deckFiles.js`, the same store and push as every deck). Proven locally: both sets list on a clean browser with 8 slides; a saved set shows under "Your sets" after a reload; an added slide's layers match the source's. Unproven: the second signed in browser (no sign-in here; it rides on the library's push).

### 10.4 — On a deck the switcher carries Text, Shapes and Inserts

- His words, on Figma Slides' icon column (the file, then a T, a shapes glyph and a circled plus with the tooltip "Inserts, Shift+I"): *"look you get TEXT SHAPEs and INSERT in the switcher rail"*.
- On the deck screen the switcher gains three buttons under the file's: Text, Shapes, Inserts, in that order, each with a tooltip naming it and its shortcut. Each opens its own panel in the left rail in place of the slides (Text: text styles to drop on the slide; Shapes: the shapes; Inserts: everything that can be placed, Shift+I). The file's button brings the slides back.
- The three are the deck screen's set; every screen gets its own by 8.2, on the one mechanism. File stays above Home (8.1).
- Figma's sparkle button (AI) is not copied. The file button's tint in Figma is Slides' own colour; fxr's takes the deck's kind colour from the one list (3.1).
- Measure the column from his screenshot before building: button size, radius, gap, icon size, the line under the mark. If these differ from the switcher's numbers on other screens, that is a finding raised with him, not changed here.
- Acceptance: on `/#/deck` the switcher holds Text, Shapes and Inserts under File, read from the DOM in that order, and on every other screen it holds none of them; each press swaps the left rail's panel and marks its button; Shift+I opens Inserts; pressing File shows the slides again with the same slide selected.

Built 2026-12-03 on `SwitcherTools` and `fxr:switcher-file`: `src/deck/DeckScreen.jsx` (the three buttons, the panel state, ⇧T and ⇧R), `src/deck/RailDeckInserts.jsx` (Text: Title, Heading, Body, Caption; Shapes: Line, Box; Inserts: those and Image; a press places at the slide's centre, a drag drops where it lands). Inserts has no key: Shift+I is the app's placeholder text (`src/editor/state/keymap.js`), so that clause is not met. The column's own numbers (button, radius, gap, icon) are the switcher's, shared with the File screen, and not changed here.

## W11 — Submenus

### 11.1 — A submenu opens beside the row that opened it

- His words, on fxr's wave mark menu with Chromes lit near the bottom and its submenu drawn at the top of the parent, beside Figma's with Preferences lit and its submenu starting at that row: *"you know how submenus work? they align with the goddamn menu items in focus"*.
- The submenu's first row sits level with the parent row that opened it. Where it would run past the bottom of the window it slides up only as far as needed to fit; the same at the top.
- Find the cause first: whether fxr places the submenu (anchored to the parent menu instead of the row) or KOL's `Menu` does. If it is KOL's, it is a ticket on his word and every submenu in fxr is fixed by the bump; if it is fxr's, it is fixed once where all menus route through.
- The second difference in the same pair, logged for measuring with 2.4 and 4.1: Figma's lines between groups run the menu's whole width with space above and below, and the submenu sits a few px clear of the parent with its own radius.
- Acceptance: for every row with a submenu in the wave mark menu, the top of the submenu's first row is within 1px of the top of the parent row, at 1440 by 900; with the window 500 tall, the submenu's bottom edge stays inside the viewport and its first row is as close to the parent row as that allows. The same check passes on the menu bar's menus and the right press menus.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): KOL's `Menu` places a flyout with `flip` always on (`flip: !fused && where !== 'over'`) and no prop to turn it off, so at 500 tall it flips instead of sliding; not fixed, a ticket on his word. The mark menu's parent and child radii read 12 and 12 live.

## W12 — Type, read from Glyphs

### 12.1 — h, e and l draw as if flipped

- His words, on `/#/type` with a new file's `hello` (the h a stem with a bowl hanging at the baseline and a stroke climbing to the ascender, the e with its bar at the bottom, each l with its hook at the top): *"whats happening with dylgjur? is this flipped on purpose?"*
- What is known: nothing in the canvas flips them. These are the centre lines plan 87's 2.2 put in `src/typelab/engine/letters.js` as a proposal ("h leaves the stem at arch height, drops into a bowl and climbs straight to the ascender; e is one line out from a hairline swash and back; l leans back and curls right"). 2.2 was a TALK phase, for his pick before it went in; it went live without it.
- Find the cause before any fix, with Dylgjur's real `h`, `e`, `l`, `o` outlines open beside fxr's: whether the centre lines were read off Dylgjur with y turned over (font units run up, the canvas runs down), or drawn wrong by hand. The answer decides whether one sign is fixed or four letters are redrawn.
- Then the four letters are drawn from Dylgjur's own outlines, not from a description of them. The other 22 letters are checked the same way in the same pass, since the glyph tiles show the same shapes.
- Acceptance: for each of h, e, l, o, fxr's letter laid over Dylgjur's at the same size and metrics: the h's arch joins the stem above half the x-height and its right stem ends on the baseline; the e's bar is above half the x-height; the l's curl is at the baseline, not the ascender; and the overlap of fxr's ink with Dylgjur's is at least 85% for each. A picture of the pair, per letter, goes in `_local/screenshots/` for his eye.

Built 2026-12-03. The cause: y turned over, not a slip of the hand. Laid over Dylgjur's real outlines, plan 87's h, e and l are Dylgjur's mirrored about the middle of the x-height: Dylgjur's h is a stem and an n's arch whose leg comes down to the baseline (fxr's arch hung as a bowl and its leg climbed to the ascender), its e's bar sits above the middle (fxr's at the bottom), its l curls at the baseline (fxr's at the top). So all 26 were drawn again, not one sign fixed: each letter's centre line is a list of knots in x-height and ascender units, fitted over Dylgjur's outline by a search that keeps whatever raises the overlap, with Dylgjur's own spacing (`src/typelab/engine/letters.js`; the hand letters went to `_local/retired/087-type-letters-before-12.1/`). Arch, aperture and roundness still move the letters through tags on the knots.

#### Measured

Overlap of ink, fxr's letter at the defaults over Dylgjur's, from the origin, 4 units to a pixel (`_local/tmp/030-type-letter/raster.mjs`), before and after: a 35.0 to 86.1, b 36.0 to 85.7, c 55.0 to 88.7, d 24.6 to 86.6, e 53.6 to 94.3, f 48.1 to 90.2, g 31.0 to 87.0, h 37.7 to 97.4, i 70.3 to 99.2, j 0.6 to 90.1, k 51.7 to 87.3, l 53.2 to 93.7, m 60.9 to 93.6, n 44.5 to 91.5, o 84.6 to 96.5, p 37.7 to 86.9, q 25.7 to 87.5, r 60.1 to 96.2, s 25.9 to 92.6, t 31.1 to 91.3, u 29.2 to 94.2, v 17.5 to 91.5, w 22.4 to 91.9, x 19.9 to 91.3, y 18.0 to 88.3, z 39.0 to 95.2. None under 85. The h's arch joins the stem at 348 (x-height 488), its right stem ends at 0; the e's bar at 266; the l's curl at 49. `hello` is 1745 wide against Dylgjur's 1733. Pictures of the pairs: `_local/tmp/030-type-letter/pair-{h,e,l,o}.png` (Dylgjur grey, fxr red, both dark), all 26 in `12.1-after.png`.

### 12.2 — The letter's layers panel: Glyphs' panel and the editor's Layers, split down the middle

- His words, on the Glyphs app's Layers panel (the title, rows of an eye and a name, the selected row a grey rounded fill, a foot of plus, minus and two round buttons, a grab bar at the bottom edge) and then on fxr's "Layers of h" with its one blue row: *"look at this layer panel, this and the editor layer together have a 'split the difference' thats what we want NOT [fxr's]"*.
- From Glyphs: each row is an eye that shows or hides the layer, then the name; a foot under the list with add and remove at the left and the list's own actions at the right; the selected row is a neutral fill, not the accent's blue text on a blue tint.
- From the editor's Layers (W6): the row's height, inset, radius, type and weights, the head and its hover chevron. One row component for both screens, so they cannot drift.
- Dropped from fxr's now: the title "Layers of h" becomes "Layers"; the row's pen icon and accent ink go; the copy button in the head moves into the foot's actions.
- Unsure of the exact split, so it is drawn first and shown to him: one picture of the panel with three layers, one selected, one hidden, in `_local/screenshots/`, before it is built into the screen.
- Acceptance: the panel's row and the editor's layer row compute the same height, inset, radius, font size and weight; every row holds an eye button that toggles the layer's ink on the canvas; the selected row's name is the full ink, not the accent; the foot holds add and remove, and remove is off with one layer.

Built 2026-12-03. `src/typelab/LayersPanel.jsx`, in the right rail's head (`RailSections.jsx`): the title "Layers"; rows are KOL's `TreeRow list` as the File screen's `LayersList.jsx` uses it, with an `IconToggle` 2xs eye at the left; the active row's eye hides its ink in the edit view (`letterView.js`), another row's eye draws it behind as now (`ghost`); a press on a row makes it the live layer. The foot: add (a fresh generated layer) and remove at the left, remove off with one layer; copy (Duplicate) at the right. The proposal picture, drawn before the build: `_local/tmp/032-type-panels/12.2-proposal.png`. The old section is in `_local/retired/089-type-right-rail-before-12.2-12.4-12.11/`.

Measured (Glyphs image 41, halved; fxr from the live page):

| Part | Glyphs | fxr before | fxr after |
|---|---|---|---|
| Row height | 23 | 28 (an OptionRow) | 24 (the File screen's layer row, also 24) |
| Selected fill | neutral, about 12% white over the panel | accent text on an accent tint | neutral, 6% white; name full ink |
| Row inset from the rail's edge | 7 | 16 | 8 |
| Name from the row's edge | 27.5 | 24 | 28 |
| Eye | 15 wide, at 7 | none (a pen icon) | 16 in a 20 toggle, at 4 |
| Name type | system 13, bold | Inter 11 at 500 | Inter 11 at 400 (the File screen's row) |

The worst difference is the name's type, 13 bold against 11 at 400: the row is the File screen's by ruling, so it stays.

**Audit fixes, 2026-12-03.** Removing a layer asks nothing; one `⌘Z` puts it back with its overrides and own numbers (`TypeScreen.jsx` `removed`, `edUndo`). Check 035 item 6: 3 layers, removed 2, `⌘Z` 3, no window. The row's name at the File screen's row weight (450), as 032 measures it.

### 12.3 — No panel's height can be dragged

- His words: *"and by the way, why cant I drag height anywhere??"*. Glyphs' panel has a grab bar on its bottom edge; nothing in fxr's rails answers a drag.
- Find what is there first: whether any stacked section in fxr's rails (Pages over Layers, Letters over Glyphs, the letter's Layers over its values, the deck's notes under the stage) has a resize at all, and whether KOL ships a grab edge for a section the way it does for a rail (`useGrabEdge`). A missing part is a ticket on his word.
- Every boundary between two stacked sections that both scroll can be dragged: a grab bar or a hot line on the boundary, the cursor changes over it, the height is kept per screen across reloads, a double press puts it back.
- Acceptance: on the File screen dragging the Pages and Layers boundary 100 down makes Pages 100 taller and Layers 100 shorter, and the same numbers read after a reload; the same check passes on Type's Letters and Glyphs, on the letter's Layers panel and on the deck's notes; no section can be dragged under its head's height.

Found (2026-12-03): the File screen already had the drag (`useRailResize('kol-kolbox-pages', 'top')` on the kit's `useDragResize`, with `kolbox.css` rules), and Decks' notes have it on their top edge; nothing else stacked did. Layers did not share it: it grew to its content (`flex: 1 0 auto`), so with a long list the rail scrolled and Layers never got shorter, and nothing kept it above its head. KOL ships `useGrabEdge` (the wake, inside `useDragResize`) and no stacked-section part. Built `src/editor/nav/SectionSplit.jsx` on the same gesture; the three `kolbox.css` rules it replaces are gone.

| File screen, 1440 by 900 | fxr before | fxr after |
|---|---|---|
| Pages, Layers at rest | 165, 670 | 165, 670 |
| Drag 100 down | 265, 570 with a short list; Layers kept its content height with a long one | 265, 570 |
| After a reload | 265, 570 | 265, 570 |
| Floors | Pages 96, Layers none | Pages at least 96 (its head 41), Layers 41 (its head) |
| Pointer over the boundary, double press | row-resize, back to 165 | row-resize, back to 165 |

Type's Letters and Glyphs, the letter's Layers panel and the deck's notes: not built here (their files are other phases'); the deck's notes already drag.

Type, 2026-12-03 (step 6): Letters and Glyphs no longer exist. The two stacked parts of the new left rail are the Font tab's sets (search, All, Categories, Languages, Filters) over its selected glyph's fields, split by `SectionSplit` with `--kol-type-filters-*` in `kolbox.css`'s Type block. Measured: sets 560 and glyph 275 at rest; dragged 100 down, 660 and 175; 660 after a reload; floor 76 (search and All); a double press back to 560. The edit tab's rail has one scrolling part (the grid), so it has no boundary.

**Audit fixes, 2026-12-03.** Layers sits in KOL's SectionSplit (`RailSections.jsx`, token `kol-type-layers`, `kolbox.css` 160 default, 41 snap). Check 035 item 4: 160, dragged 100 down 260, after a reload 260, dragged far up stops at 110, double press 160.

### 12.4 — Transform is Glyphs' Transformations, not three fields

- His words, on the Glyphs app's Transformations panel beside fxr's Transform (Scale, Rotate, Slant, Flip H, Flip V): *"transformations -- this is pretty weak ??"*
- Glyphs' panel, part for part, is what fxr's becomes:
  - **The origin.** A nine point picker for the point a transform turns round, a button to place the origin by hand on the canvas, and a metrics reference (baseline, x-height, cap height and so on) as the third choice.
  - **Scale.** A value with a step up and down, a button either side that applies it smaller or larger, and a second value under a lock for scaling width and height apart.
  - **Rotate.** A value with steps, a button either side: counter clockwise and clockwise.
  - **Slant.** Two rows, across and up, each a value with steps and a button either side for the two directions.
  - **Flip and turn.** Flip across, flip up, turn a quarter.
  - **Align.** The six: left, centre, right, top, middle, bottom.
  - **Combine.** Union, subtract, intersect.
- The values are amounts applied by the buttons, as in Glyphs, not a state the letter sits in: press and the letter's points move; the field keeps the amount for the next press.
- Every control is KOL's (`OriginPicker` is already in use here); a missing one, such as a field with steps and a button either side, is a ticket on his word. The icons go through the icon set.
- Acceptance: the panel holds the seven groups above in that order, read from the DOM; with the origin at the centre, scale 110% pressed once makes the selection's box 1.1 times its width and height round its centre, and the smaller button puts it back within 1 unit; rotate 5 clockwise then 5 counter clockwise returns every point within 1 unit; with the lock open, width scales alone; each align and combine button changes the points as named, checked on two overlapping paths.

Built 2026-12-03. `src/typelab/TransformationsPanel.jsx` under Layers, inside a letter only; the maths is `src/typelab/letterTools.js` (`transformAbout`, `originOf`, `alignPaths`) and combine is `unite.js` `combineContours` (paper's union, subtract and intersect). The origin is KOL's `OriginPicker`, a crosshair button that places it by hand on the canvas (drawn there as a cross), and a Dropdown of the metric lines (baseline, x-height, cap height, ascender, descender) as the third choice. Each value is KOL's `Input` with up and down `Button`s in its right slot and an icon `Button` either side: a field with steps and a button either side is a control KOL lacks, composed here and waiting on a ticket. Presses act on the selected points, else the whole live line, one undo step each; presses one after another keep the first one's origin, so a turn and its turn back come home. Combine acts on two or more closed paths and is off on a stroke letter. The asserts are in `typelab.check.mjs`.

Measured (Glyphs image 43, halved; fxr from the live page):

| Part | Glyphs | fxr before | fxr after |
|---|---|---|---|
| Groups | origin, scale, rotate, slant (two rows), flip, align, combine | Scale, Rotate, Slant fields and Flip H, Flip V | the same seven, in that order |
| Value field | 81 by 23, value at the right, steps outside it | 3 fields, no steps | 152 by 24 with the steps inside, value at the left (KOL's Input) |
| Button either side | about 18 icon | none | 24 square, 16 icon |
| Row pitch | 26 | 32 | 32 (the rail's 8 between rows) |
| Origin picker | 26 | none | 26 |

The worst difference is the row pitch, 32 against 26: the rail's rows are 8 apart by W5, so it stays.

**Audit fixes, 2026-12-03.** Measured from image 43 (2x, halved, panel 229 wide against fxr's rail, scale 1.048).

| Part | Reference | fxr before | fxr after |
|---|---|---|---|
| Field width | 78 + steps, 85 scaled | not read before the fix | 101 (steps in) |
| Field x in the rail | 65 | not read | 65 |
| Value align | right | left | right |
| Row pitch | 26, 29, 29, 29 | not read | 28 |

The metric line choice's off value reads Metrics (was Box). Worst remaining: row pitch, 2 against Glyphs' first row.

### 12.5 — Fit Curve and Dimensions, fxr's version — TALK

- His words: *"also maybe a version of Fit Curve and Dimentions? (which you use for metric saves)"*. Said as a maybe, so it is drawn and shown before it is built.
- Fit Curve in Glyphs: a low and a high handle length in percent, and a row of buttons that set the selected curves' handles to steps between the two. fxr's version acts on the selected segments of a letter's line.
- Dimensions in Glyphs: a drawn pair of letters with fields on them for the font's measured numbers (stems, bowls, serifs), kept per master as reference. fxr's version holds the font's measured numbers beside the Font window's Metrics, and is where a measurement taken off a letter is saved.
- For his ruling: whether both come, where they sit (the right rail under Transformations, or the Font window), and which numbers Dimensions keeps. One picture of each proposal in `_local/screenshots/`.
- Acceptance: written with the ruling.

Drawn 2026-12-03, nothing built: `_local/tmp/032-type-panels/12.5-fit-curve-proposal.png` (a low and a high handle length, five steps between them) and `12.5-dimensions-proposal.png` (vertical and horizontal stems of H, O, n and o, with a ruler button that saves the last Measurement), both of KOL's Input and ButtonGroup as the right rail uses them, drawn in a scratch page in the same folder. Both proposed for the right rail under Transformations.

### 12.6 — A letter drawn by a stroke looks like a stroke; one drawn by an outline looks like an outline

- His words, on fxr's h at letter depth (white lines round the ink with square and round points on them) and the window that an Option press raised, "Draw h by its outline? The outline is frozen: the parameters stop moving this letter. Reset to generated brings it back": *"what is this message about? looked like it already was an outline?? stroke wo uld look like a stroke"*, with Glyphs' stroked path beside it.
- The cause, as known: fxr's letter is a centre line swept by a nib, and the letter depth draws the edge of the sweep with points on it. So a stroke is shown wearing an outline's points, and the window then asks to turn it into the thing it already looks like.
- A stroked letter draws as Glyphs draws a stroked path: the centre line as the selected line, with its own points and handles on it and its ends marked; the sweep's edge as a plain thin line with no points; the ink under both. Only the centre line's points can be dragged.
- A letter that has been made an outline draws the outline with its points, and no centre line. The two states are told apart at a glance, and the head of the letter's panel names which one it is.
- The window is not raised by a press on the canvas. Making a letter an outline is a named action (the letter's menu and the Vector menu, as Expand already is), it is undone with undo, and its words say what it does in the letter's terms.
- His words, later the same day, on the same window: *"I tried to select all in letter, and delete and I get [the window]? why"*. The same cause: the points he selected are the sweep's edge, which is generated, so any edit to them (a drag, a delete, an Option press) is stopped by the window that asks to freeze the letter first. To be confirmed in the code with the list of every action that raises it.
- With the centre line as the thing that is edited, select all and Delete act on the centre line's points with no window: the letter is left with no line and draws its empty box, and one undo brings it back. No edit of any kind raises the window.
- Acceptance: on a new file's h at letter depth, Cmd+A then Delete puts no dialog in the DOM, leaves the letter with 0 points and its empty box, and one undo restores every point where it was; every draggable point's position lies on the centre line and none on the sweep's edge; the count of points equals the centre line's point count; an Option press on the canvas puts no dialog in the DOM; after the named action the points lie on the outline, the count rises, and one undo returns the first state.

Built 2026-12-03. Every code path that raised the window, found in `src/typelab/TypeScreen.jsx`: (a) picking the Node tool on a live letter, by `N`, the dock or Tools, Node; (b) the letter canvas's commit on a live letter, which every edit goes through: dragging points, handles or the selection box, Delete and Backspace, the arrow keys, the Option press, a double press, the point menu's rows, the pen (inserting on a segment, a path ended or closed), Add point, Rectangle, Ellipse, the side-bearing drags, and the rail's Transform and Align with points picked. Both are gone (the removed lines in `_local/retired/086-type-freeze-window/`). A stroke letter's edits now write its centre line back as its strokes (`strokesOf` in `engine/index.js`); the editor draws the centre line with its points and handles, its open ends marked, and the sweep under it as ink with no points. The two kinds read on the editor as `data-letter-kind` (`stroke` or `outline`). The named action is Expand stroke, where it already was (Tools and the rail), one undo step. Measured: 7 points on the h, as its centre line has 7 knots; the farthest point 0.15 px off the line; Cmd+A, Delete leaves 0 points and the empty box with no dialog, one undo puts all 7 back; Expand stroke gives 14 points on the outline, one undo gives back the 7.

**Audit fixes, 2026-12-03.** A path closed with the pen (and a rectangle or ellipse) in a stroke letter is filled, not a ring: the stroke's first knot carries `fill` and the engine emits it as an outline contour (`engine/index.js` buildGlyph, `views/Editor.jsx` `filled`). Check 035 item 7: ink subpaths 2 to 3.

### 12.7 — Option press on a straight segment makes it a curve; drag the segment to shape it

- His words, on three Glyphs screenshots (an H; the stem's right edge after an Option press, two handles now on it; the same edge dragged into a long curve): *"glyphs > option click > drag to shape form -- see how elegant??"*
- An Option press on a straight segment gives it two handles, each a third along, with the line unmoved. Dragging anywhere on a curved segment bends it, the two handles moving with the drag and the end points staying put. An Option press on a curved segment whose handles are still on the line makes it straight again.
- It works on whichever line is live: the centre line of a stroked letter (12.6), the outline of an outlined one. While dragging, the ink redraws live under the line.
- Acceptance: an Option press on a straight segment adds exactly two handles and moves no point, the path's box unchanged within 1 unit; a drag of 100 units from the segment's middle moves the middle of the curve 100 units within 2 and leaves both end points where they were; the same two checks pass on a stroked h's stem and on an outlined h's edge; no dialog opens at any step.

Built 2026-12-03 (`straightenSegment`, `isCurved`, `bendSegment` in `src/typelab/glyph.js`; the gestures in `src/typelab/views/Editor.jsx`). A plain press on a curved segment bends it too, as a drag. Measured on the stroked h's stem: 0 curves to 1, box unchanged, a 100 drag moves the middle 99.9 with the ends 0.5 off; on the outlined h's left edge: 6 curves to 7, box unchanged, the middle moves 99.8, ends 0.0 off; a second Option press makes the stem straight again; no dialog.

**Audit fixes, 2026-12-03.** An Option press selects both ends of the segment and draws both handles at once (`views/Editor.jsx`). Check 035 item 7: 2 handles while pressed, 2 after. The advance no longer drifts 443 to 442: an edited stroke letter keeps its advance (`advance` in the spline override).

### 12.8 — The stroke's own panel, as Glyphs'

- His words: *"with stroke"*, on Glyphs' Stroke panel: a width and a height; where the stroke sits on its line (left, centred, right) with a percent beside it; five end shapes; four corner shapes; a single measure field; the mask choice.
- fxr has the nib, ends and corners already (`docs/documentation/14-type/`). Read them against Glyphs' panel first and write the gap here as a table: what Glyphs has that fxr lacks, what fxr names differently, and what fxr has that stays.
- The panel is then laid out as Glyphs': the two sizes on one row, the side with its percent, the ends as one segmented group of icons, the corners as another. Icons through the icon set, controls from KOL.
- Acceptance: the table is in this phase before any build; each control in it changes the sweep on the canvas as named, checked by the sweep's box (width 150 to 300 doubles the stem's measured width within 2 units; side left, centre and right put the centre line on the right edge, the middle and the left edge of the ink); each end and corner choice changes the outline's point count from the one before it.

The gap, written 2026-12-03 before the build (Glyphs from image 51; fxr from `docs/documentation/14-type/04-the-nib.md`, `05-knots-ends-and-corners.md` and `engine/stroke.js`):

| Glyphs' Stroke panel | fxr before | What it becomes |
|---|---|---|
| Width ↔ (the thickness of a line going up and down) | The pen's stem, from the font's weight; with the Nib switch on, the nib's width. Each knot of a drawn letter carries its own width | Width: a line's own pen (`pen` { W, H } on its first knot, stroke.js `placeKnots`), the stem's thickness; with the nib on, the knots' nib width |
| Height ↕ (the thickness of a line going across) | The hairline, from weight and contrast; with the nib on, the nib's height | Height: the same pen's hairline; with the nib on, the knots' nib height |
| Position: left, centred, right, and a percent | None: the ink is always centred on the line | Added (small engine change): `pos` on a line's first knot, -1 to 1, moves the line by that share of half the pen before the sweep. Left, centre and right are 1, 0 and -1; the percent is pos times 100 |
| Five ends (by the icons: flat, square, round, round inset, and a fifth behind a menu) | Three: flat, round, square (the font's Ends, a knot's own end) | Flat, round and square, on the selected lines' end knots. Round inset and the fifth are left out: the engine has no such end, and the fifth's shapes are not readable from the shot |
| Four corners (by the icons: miter, bevel, round, and a fourth) | Three joins on a corner knot: miter, round, bevel | Miter, round and bevel, on the selected lines' corner knots. The fourth is left out, for the same reason |
| A single field under a compass | None | Left out: what it measures is not readable from the shot, and a field with no effect would be faked |
| Not a Mask | None: fxr has no masks | Left out |
| (fxr's own) the nib's angle, named nibs, the Knot tool | Stay where they are: the Font window and the Knot section | Unchanged |

The panel shows on a stroke letter only, inside it; on an outline letter there is no stroke to set.

Built 2026-12-03. `src/typelab/StrokePanel.jsx` under Transformations, on a stroke letter only. Width and height set a line's own pen (`pen` on its first knot; with the nib on, the knots' nib); the side's three buttons and its percent set `pos`; ends and corners are fxr's three each, on the selected lines (corners off when the letter's lines have none). The engine change is `placeKnots` in `engine/stroke.js`, read by both the outline and the sweep. What was left out is the table above.

Measured (Glyphs image 51, halved; fxr from the live page):

| Part | Glyphs | fxr before | fxr after |
|---|---|---|---|
| Width and height fields | 80 by 23, an icon before each | none | 104 by 24, W and H as leads |
| Side group | 75 by 23, three icons | none | 3 icons, joined, 24 high |
| Percent field | 70 | none | 88 |
| Ends | five icons, one behind a menu | the font's Ends in the Font window | three, one segmented row 216 by 24 |
| Corners | four icons | a knot's join in the Knot section | three, one segmented row |

On the page: width 150 to 300 reads 150 to 300 on the stem; side left, centre and right read the ink from -150 to 0, -75 to 75 and 0 to 150 units from the line; ends give 30, 36, 38 points, the z's corners 25, 38, 36. The worst difference is the missing fourth corner and fourth and fifth ends, left out by the table.

**Audit fixes, 2026-12-03.** Measured from image 51 (panel 229 wide).

| Part | Reference | fxr before | fxr after |
|---|---|---|---|
| W and H | arrow icon then field, 80 | lead letter in the field | arrow icon then field |
| Side group | 75 | full row | 78 |
| Percent | 70 | full row | 74 |
| Ends, corners | 25 a segment, own line each | full width | 78 each, own line |

Worst remaining: the ends group, Glyphs' 5 icons and a menu at 137 against fxr's 3 at 78.

### 12.9 — The font's overview, as Glyphs' Font view

- Two Glyphs screenshots sent with no words: the left bar alone, and the whole Font view (left bar, the grid of every glyph, the palette at the right). Read, by me, as the reference for how Type shows a whole font, beside fxr's left rail of four letter rows and a 26 tile grid. If the reading is wrong the phase is redrawn on his word.
- **The left bar.** Search at the top; All; then three titled groups of rows: Categories (Letter, Figures, Separator, Punctuation, Symbol, Mark, Other), Languages (scripts), Filters (Exporting glyphs, Incompatible masters, Metrics out of sync, Paths and components, Paths only). A row is a chevron where it has children, an icon, the name, and a count at the right (a plain number, or done over total in a pill). Picking a row narrows the grid.
- **The foot of the left bar: the selected glyph.** Its name; left side bearing, the width, right side bearing, with a metrics key shown as written (`=n`); the two kerning groups; Export as a tick; a row of colour labels; tags; the Unicode value.
- **The grid.** Every glyph as a cell, the drawn glyph large with its name under it, in the font's order; a cell takes its colour label as its fill; the selected cell is marked; ligatures and other wide glyphs sit in their own run at the end. Under the grid: add and remove at the left, the count in the middle ("1 selected 301/301 glyphs"), a size slider and the grid or list choice at the right. A double press on a cell opens that glyph at letter depth.
- **The palette at the right** in the same view: Layers (12.2), Transformations (12.4), Fit Curve and Dimensions (12.5), in Glyphs' order. Glyphs' keyboard increment, master stepper, navigate and reporters are not taken unless he says.
- The overview is the Font tab (12.14), and the switcher's Font home (8.4) selects that tab: one view, one tab, one button that goes to it. No third door in the left rail's head. The word on the canvas (plan 83) lives on in the edit tabs.
- Measure both screenshots (2x, halved) before building, table here: the left bar's width, row height, indent, icon size, group title type, the gap between groups; the foot's field heights and gaps; the cell's size, the glyph's size in it, the name's type, the gap between cells, the label fill's radius.
- Rows, fields, the tick, the slider and the toggle are KOL's; a missing part is a ticket on his word.
- Acceptance: the overview's cell count equals the font's glyph count and the foot's line reads `n selected a/b glyphs` with the true numbers; picking Letter shows only letters and its row's count equals the cells shown; setting a colour label on a glyph fills its cell with that colour and the label survives a reload; a change to LSB in the foot moves that glyph's ink by the same units in the word on the canvas; a double press on a cell opens letter depth for that glyph; the measured table reads within 1px of Glyphs'.

Built 2026-12-03: the Font tab (`views/FontView.jsx`) and the left bar's Font state. Categories and Languages come from `fontGlyphs`; of Glyphs' Filters fxr builds Drawn, Empty, Stroke and Outline, the four it can tell. The foot holds the name, L, R, W, the Unicode value and a colour label (`project.labels`), from KOL's palette (eight, Glyphs has twelve); kerning groups, tags, metric keys and Export are not drawn, the file stores none. No run of wide glyphs: the font has no ligatures. The grid's grid or list choice is not built.

#### Measured

| Part | Glyphs | fxr before | fxr after |
|---|---|---|---|
| Cell | 92.2 by 89.2, cells touching | 40 wide tiles, gap 4 | 92 by 90, touching |
| Glyph in the cell | cap 44.6 | the whole em in 24 | cap 45 |
| Cell name | cap 7.6, about 10.5 | 11 bold | 10, 400 |
| Label fill radius | about 4 | none | 4 |
| Left bar row pitch | 21.8 | 24 (NavRow xs) | 24 (KOL's closed row height; not within 1) |
| Group title | cap 6.4 in the dim ink, about 11 | none | 11, 450, oq-48 |
| Foot field | 19.1 high | none | 24 (KOL's field; not within 1) |
| Colour dot | 11.1 | none | 11 |

**Audit fixes, 2026-12-03.** Category names are Glyphs' (Letter, Figures, Separator, Punctuation, Symbol, Mark, Other) in that order, each row with its icon (Mark has none in your icons; its name keeps the column). Languages are real scripts only. The selected cell is a neutral block, `--kol-fg-24` with full ink, radius 4 (image 54: 54.7 by 62.7, radius 4, white ink), in the left bar and the Font grid (`views/GlyphCell.jsx` `SELECTED`). Check 035 items 5 and 8.

### 12.10 — Type's edit view, measured against Glyphs' edit view

- His words, on Glyphs' left bar in the edit view, the whole edit view, its info boxes close up, and then fxr's Type: *"I mean hellooo, yes it shoudl look like our app, but you are just cutting corner, not even measuring or anythign. can you see glyphs? I mean to measure the ui?"*
- The rule for the whole of W12, from this: Type wears fxr's own look (KOL's controls, fxr's rails), and its structure, sizes and proportions are measured from Glyphs, part by part, table first. Nothing in Type is laid out by guess again.
- How Glyphs is measured: from his screenshots (2x, halved), as with Figma. Where a screenshot does not hold a part, he is asked for one of that part; no number is made up for it.
- The differences seen in this set, each to be measured:
  - **The glyph list in the left rail.** Glyphs: a title naming what is listed ("Letter, Latin"), four columns, each cell a large drawn glyph with its name under it in small type, long names cut in the middle, the selected cell a filled rounded block, a search field at the foot with a filter button, and a three way choice at the top for what the bar shows. fxr: small glyphs, the name and a pen mark under each, a blue tint on the selected one, no search, no title naming the set, and a separate "Letters" list above it that Glyphs does not have.
  - **The info boxes under the letter.** Glyphs: two rounded boxes side by side. The first: the name centred with the Unicode value and an info button at the right; under it the left bearing, the width in the middle, the right bearing, metric keys shown as written and in red when out of step, the two kerning groups under them. The second: the origin picker, X and Y, a lock, width and height, the count of points and of selected points. All in the UI sans. fxr: two flat boxes in mono, `LSB 31 RSB 31 W 428`, `14 points, 2 paths` as a sentence.
  - **The bar under the canvas.** Glyphs: at the left, Features, the preview eye, the instance choice and a slider; at the right, writing direction, alignment, and the size as a stepper ("150 pt"). fxr has none of it; the dock sits there alone.
  - **The right rail.** fxr stacks "h U+0068", L R W, lowercase `weight contrast width` with mono values, Contours, Points, Distance, Tune, Expand stroke, Transform points, History with Undo and Redo, Font settings. Glyphs' palette order is Dimensions, Fit Curve, Layers, Transformations, Stroke (12.2, 12.4, 12.5, 12.8), and the glyph's own numbers live in the info box, not the rail. Labels start with a capital; no mono (5.1's cause).
  - **The metric lines.** Glyphs names each line at its right end in the line's own colour and draws the alignment zones as bands; fxr names them at the left with the number, and has no zones.
- What fxr keeps that Glyphs lacks is listed too and stays unless he says: the parameters (weight, contrast, width), Tune, Animate, the word on the canvas.
- Measure table, here, before anything is built, fxr's column beside Glyphs': the left bar's width and padding; the cell's size, the glyph's size in it, the name's type size, the gaps across and down, the selected block's radius; the search field's height; both info boxes' width, height, radius, padding, row heights and type sizes; the bottom bar's height and its controls' sizes; the right rail's section title type, row height and gaps.
- Acceptance: the table is in this phase with every row filled from a screenshot before the first edit; on `vite preview` every row of fxr's column reads within 1px of Glyphs' after scaling to fxr's rail width, the scale stated once at the top of the table; the left rail's list has four columns, a search that narrows it by name, and a selected cell whose fill is a block; the info boxes hold the same fields as Glyphs' in the same places; no element in Type computes to the mono family.

Built 2026-12-03: the left bar (12.12), the info boxes (`views/InfoBoxes.jsx`, in place of the mono cards in the edit view), the bar under the canvas (Preview at the left, the zoom stepper at the right; Features, instances, writing direction not drawn, his ruling 5), the metric lines named at their right end in the line's colour. Alignment zones are not drawn: Dylgjur's data carries none. The construction's numbers and the left bar's fields take the UI sans (a stage class and one rule in `kolbox.css`'s Type block). The right rail is the other agent's: the info box repeats its "h U+0068" head and its L, R and W row.

#### Measured

Scale as in 12.14's table: one Glyphs point to one fxr px.

| Part | Glyphs | fxr before | fxr after |
|---|---|---|---|
| Left bar, edit view: the choice | 104.9 by 24.9, a segment 35.1 | none | KOL's joined group, 24 high |
| Title | cap 8.4, about 12 | none | 12, 450 |
| Cell | 55.4 by 62.7, four columns | 40 wide, auto columns | 56 by 63, four columns |
| Glyph in the cell | cap 29.3 | the whole em in 24 | cap 29 |
| Name | cap 7.1, about 9.8, cut in the middle | 11, with a pen mark | 10, cut in the middle |
| Selected cell | a filled block | a blue tint | a filled block, radius 4 |
| Search field | 205 by 20.9, at the foot | none | 224 by 24 (KOL's field; not within 1) |
| Info box, glyph | 223.1 by 60.4 | a flat card in mono 11 | 223 by 60, the UI sans 11 |
| Info box, selection | 216.0 by 40.9 | a flat card in mono 11 | 216 by 41 |
| Info boxes' figures | cap 8.4, about 11.6 | mono 11 | 11, 400 |
| Size stepper | 88.0 by 23.1 | none | 24 high |
| Metric line names | at the line's right end, the line's colour | left of the letter, guide ink | at the right end, the line's colour |

**Audit fixes, 2026-12-03.** The info boxes take typing: L, W, R in the first, X, Y, W, H in the second, with the distance for two picked points (`views/InfoBoxes.jsx`). The right rail's glyph head, L R W, Contours, Points and Distance went; its order is Layers, Transformations, Stroke, then Stroke letter or Outline letter. No element in Type computes to mono (`kolbox.css`, the Input shell). Check 035 items 1 and 3.

### 12.11 — History and Font settings leave the right rail

- His words, on the foot of Type's right rail (a History section with Undo and Redo buttons, then a Font settings button): *"not where these would go"*.
- The right rail holds what the selection is and does. Undo and redo are the app's, and the font's settings are the file's; neither is the selection's, so both come out of the rail.
- Where they go, my placing since he named none: Undo and Redo are rows in the Edit menu under the wave mark with Cmd+Z and Shift+Cmd+Z, as on the File screen, and nowhere on screen as buttons. Font settings is a row in the file title's menu in the left rail's head and in the File menu, opening the Font window as now; Glyphs puts its own (the info button) in the window's top bar, by the file's name.
- The same check is run over every other screen's right rail for buttons that are the app's or the file's, and each one found is listed here before it is moved.
- Acceptance: Type's right rail holds no History section and no Font settings button; Cmd+Z and Shift+Cmd+Z undo and redo a point drag, and the Edit menu's two rows are off when there is nothing to undo or redo; the file title's menu and the File menu each hold a Font settings row that opens the Font window.

Built 2026-12-03. The History section (Undo, Redo, Generated) and the Font settings button are out of `RailSections.jsx` (copy in `_local/retired/089-type-right-rail-before-12.2-12.4-12.11/`). Undo and Redo were already rows of Type's Edit menu with Cmd+Z and Shift+Cmd+Z, off when there is nothing to undo or redo. Font settings is a row after Duplicate in `projectRows` (`TypeScreen.jsx`), which feeds both the file title's menu and the File menu. "Generated" went with History; Reset to generated stays in the letter's menu.

The other right rails, read off the live page (listed, nothing moved):
- File (`/#/editor`), with nothing selected: Page (the page colour, and Hide page color), Styles (Create style) and Export (Add export) are the file's or the page's; the rail's top row (Account, Present, Export) is the app's.
- Deck (`/#/deck`): Template style (Edit template style, the two theme fonts) and Background are the file's; the top row (Account, Present, Export) is the app's.

Measured: no section and no button named History or Font settings in Type's right rail (0 of each); the Edit menu's rows read off, off with nothing done; a 40 px point drag undone to 0.0 and redone to 0.0.

### 12.12 — Type's left rail is Glyphs' left bar; "Letters" and "Glyphs" as two lists go

- His words, on Type's left rail (a "Letters" section listing h, e, l, o as four rows, then a "Glyphs" section of 26 tiles each with its name and a pen mark): *"ok and what is this supposed to be? letters glyphs?? like READ GLYPHS LAYOUT"*.
- What it is now: "Letters" lists the letters of the word typed on the canvas, "Glyphs" lists every glyph in the font. Two lists of the same things under two names, neither of them Glyphs' layout.
- The left rail becomes Glyphs' left bar, read from his screenshots in 12.9 and 12.10, in its two states: in the overview, search, All, then Categories, Languages and Filters as rows with counts, and the selected glyph's fields at the foot; in the edit view, the title of the set shown, the four column grid of large glyphs with their names, the selected one a filled block, search at the foot, and the choice at the top for what the bar shows.
- The "Letters" list is retired: the word is the edit tab's string (12.14), already on the canvas. The pen mark under every tile goes; what it meant (the glyph is drawn) is told the way Glyphs tells it, by the glyph being there or the cell being empty.
- This phase is the structure; its numbers are 12.10's table. Built as one piece with 12.9 and 12.10, not as a patch on the two lists.
- Acceptance: Type's left rail holds no section named Letters and no second list of the font's glyphs; read from the DOM in order, the rail's parts in the edit view are the choice, the set's title, the grid, the search, and in the overview are search, All, three titled groups, the selected glyph's fields; making a glyph of the tab's string live marks the same glyph's cell in the grid; what a press on a cell does to the string is 12.14's line, checked there.

Built 2026-12-03 as one piece with 12.9 and 12.10: `src/typelab/LeftBar.jsx` (`EditBar`, `FontBar`), cells in `views/GlyphCell.jsx`. The choice holds what fxr can show truthfully: Grid and List (Glyphs' other two segments are not fxr's). A picked row in the Font tab has no fill (his ruling on nav rows). The glyph tiles' thinness: not a stroke, the tile filled (computed fill white, stroke none); the whole em was drawn 24 high, so Dylgjur's 59 unit stems came out about 1.4 px. The cells now draw at Glyphs' sizes. Numbers in 12.10's table.

**Audit fixes, 2026-12-03.** A press on a rail cell makes that glyph live where it already stands in the string, the string unchanged; else puts it in at the caret or the end; the view pans or fits so it is on screen; the rail scrolls to the live cell on opening a tab. Check 035 item 2.

### 12.13 — Every letter Dylgjur has, fxr has

- His words, on Type after adding `Þ` (an empty 600 wide box between the metric lines, 0 contours, 0 points, the rail reading "Þ is drawn"): *"I added Þ but dylgjur didnt bring it... please why are we still not supporting all letters??"*
- The cause, as known: fxr's letters are 26 centre lines written by hand in `src/typelab/engine/letters.js`, lowercase a to z. Any other character gets an empty box to draw in with the pen (plan 87). Dylgjur gave fxr its numbers, never its glyphs.
- Find out first what Dylgjur holds and how fxr can take it: its glyph list from the source file (the `.glyphspackage`, through the Glyphs connection or fxr's own reader `src/typelab/glyphsFile.js`), and whether a glyph's outline can become a centre line with a nib (so the parameters still move it) or comes in as an outline only. The answer is written here before the build; if only outlines can come in, that is said to him before it is built, since those letters would not answer weight, contrast and width.
- Then the whole set: capitals, the Icelandic letters (Þ þ Ð ð Æ æ Ö ö and the acute vowels), figures, punctuation, the rest of Dylgjur's list. Accented letters are built from their base and mark, not drawn twice. Adding a glyph that Dylgjur has brings Dylgjur's; only a glyph Dylgjur lacks opens the empty box.
- His ruling, same day: *"ok fxr should accept evry letter"*. Any character that can be typed or pasted is taken as a glyph of the font: named by its Unicode name, filed under its category and script (12.9), kept in the file, exported. None is refused and none is dropped from the word; one with no shape yet shows its empty box.
- The rail tells the truth: an empty glyph does not read "is drawn". Its bearings are the font's defaults, not L 0 and R 600.
- Acceptance: the count of glyphs fxr draws with ink equals the count in Dylgjur's list, and the list of any left out is empty or named here with the reason; typing `Þþ Ðð Ææ Öö ÁÉÍÓÚÝ áéíóúý 0123456789` draws no empty box; adding `Þ` to a new file draws a glyph with more than 0 points whose box is within 5% of Dylgjur's Þ at the same metrics; `typelab.check.mjs` covers every glyph, not 26; a string of 200 characters taken from ten scripts, pasted in, makes 200 glyphs in the file, each with its Unicode value and name, all still there after a reload.

Built 2026-12-03. What Dylgjur holds: 217 glyphs, 207 with a character, 108 built from components. Only outlines can come in: a glyph's outline is not turned into a centre line, so every glyph but the 26 lowercase is drawn by its outline and does not answer weight, contrast and width (his ruling, same day: two kinds of letter). `scripts/generate-dylgjur.mjs` reads the `.glyphspackage` through fxr's own reader and writes `src/typelab/engine/dylgjur.js`, components kept as base and mark. Drawn with ink: 205 of the 207 with a character; left out, space and nbspace, which have no ink to draw. Not typable: the 10 with no character (u.ss01, D.001 and the eight .case marks), kept as data and as the components others are built from. A glyph's name is Dylgjur's where it has one, else uniXXXX; its category and script come from the character's Unicode properties. Measured: the Icelandic row and the figures draw no empty box; Þ in a new file has 15 points, its box 346 by 684 against Dylgjur's 346 by 684; an empty glyph's bearings are 31 and 31, the font's; 200 characters from ten scripts pasted make 200 glyphs, each named and with its value, all 200 there after a reload. Characters past U+FFFF (two code units) still lay out as two boxes, since the layout counts code units.

**Audit fixes, 2026-12-03.** A glyph with no shape made live shows its own name and Unicode value (Ж: uni0416, 0416). Check 035 item 12.

### 12.14 — Type has one edit view and Glyphs' tabs; the views make sense

- His words: *"why does 'h' (flipeed and bugged) have a word, but i press b I get to this view?"*, on b alone between the metric lines; *"I press in siderail and then I press t, switches complete UI view, then I press 'v' it added a letter v in 'letters' -- its just bugged.. how do I flip those views? like glyphs has tabs.."*, on Glyphs' tab bar (Font, then "M HANNA", "NÚNUNNA", "§"); *"make it make sense"*.
- What he met, to be traced to its cause before anything is fixed: h opens inside its word while b, pressed in the rail, opens alone in a different view; a key pressed after that swaps the whole screen; another key adds a letter to the word. In his screenshots the Text tool is on in the dock, so keys are being typed into the word while he believes he is picking glyphs, and a tile press and a letter press lead to two different views. Whether that is one cause or two is found first.
- The model becomes Glyphs', whole:
  - **Tabs.** A bar of tabs across the top of the canvas. The first is Font, the overview (12.9, 8.4). Each other tab is an edit tab that holds a string of text; its title is that string. Tabs are added, closed and reordered, and kept in the file.
  - **One edit view.** An edit tab draws its string on the metric lines. One glyph of it is the live one, drawn with its points; the rest are drawn as ink beside it, in place. A glyph alone is a tab whose string is one letter: the same view, not another.
  - **Getting in.** A double press on a cell in the Font tab opens a new edit tab holding that glyph. A press on a glyph in the left rail's list, while in an edit tab, puts that glyph at the caret in the tab's string and makes it live, as Glyphs does; it never changes the view.
  - **Keys.** Letters type into the string only while the Text tool is on and the caret is showing; with any other tool a letter key is that tool's shortcut or nothing. The dock shows which tool is on, and Escape leaves the Text tool for Select.
  - **Moving.** With Select, a double press on another glyph of the string makes it the live one. The tabs are how views are flipped; there is no other switch.
- The left rail's "Letters" list goes (12.12); the tab's own string is the word.
- Measure Glyphs' tab bar from his screenshot (2x, halved) before building: its height, the tab's padding, the selected tab's line and radius, the type size. Table here. Tabs are KOL's; a missing part is a ticket on his word.
- Acceptance: pressing h and pressing b, each from the same place, lead to the same view with the same parts in the DOM; with Select on, pressing the keys t then v changes neither the tab's string nor the view; with Text on and the caret showing, the same keys add two letters to the string and the tab's title follows; a double press on a Font tab cell adds one tab titled with that glyph; closing it returns to the tab before it; after a reload the tabs, their strings and the selected tab are as they were.

Built 2026-12-03. Two causes, found in `TypeScreen.jsx`: the way into a letter found it in the word or opened it alone in a view of its own (h was in `hello`, b was not), and the T key's tool pick left the letter for the string's canvas while the Type tool typed any letter with no caret placed. Now views are flipped by tabs only (`project.js` `tabs`, `tab`, `lastTab`; KOL's TabsDocument across the canvas), a glyph is always made live in its tab's string (put there first when it is not), T picks the tool and nothing else, and letters type only once a press has placed the caret. The two search commands that switched the view are gone. The old lines are in `_local/retired/088-type-letters-and-single-view/`.

#### Measured

Glyphs' scale: the traffic lights (12 across, 20 apart) give 1.323 image px a point in images 53 and 55, 2.25 in 52, 54 and 56, 1.597 in 66; one Glyphs point is drawn as one fxr px. The rails keep their 240 (a closed set): Glyphs' left bar is 225 in the Font view and 246 in the edit view. Script: `_local/tmp/031-type-views/measure-ref.py`.

| Part | Glyphs | fxr before | fxr after |
|---|---|---|---|
| Tab bar height | 27.5 (image 55: 1 line, a 20.4 pill strip, 1 line) | none | 28 |
| Tab type | cap 6.8, about 9.6 | none | 10, 500 (KOL's tab weight) |
| Tabs' width | shared equally | none | shared equally |
| Selected tab | an outlined pill | none | KOL's active wash (no new border) |

Check: `node _local/tmp/031-type-views/check.mjs <url>`, the 12.14 lines.

**Audit fixes, 2026-12-03.** One view: every tool, Escape, nothing selected, Knot and Animate draw the same edit view; the string's old canvas path left `TypeScreen.jsx` (copy in `_local/retired/090-type-string-view/`). The rail follows the selected cell in the Font tab and the live glyph in an edit tab. Check 035 item 1: 16 tools and Escape keep 2 info boxes, tabs, edit bar, 9 transform groups, 5 metric lines, zoom 46%.

### 12.15 — The pen leaves a path open until he closes it

- His words, on fxr's h after three points drawn with the pen (a blue line through the three points and a straight line shutting the shape back to the first, the rail reading 0 contours and 0 points): *"auto closing shapes is not right!? I mean you know how glyphs works?!?!?!"*
- A path drawn with the pen is open: a line from the first point to the last one placed and nothing more. It closes only when he presses the first point again, as in Glyphs, and the pointer shows that a press there will close it. Escape, or picking another tool, ends the path open.
- An open path is a line, so in a stroked letter it is a centre line and takes the nib (12.6); a closed path is an outline and fills.
- The rail counts what is there while he draws: three points placed reads 3 points and 1 contour, not 0 and 0.
- Find the cause first: whether the path is stored closed, or stored open and only drawn with a closing segment, and whether the counts read the saved letter instead of the path being drawn.
- Acceptance: three presses with the pen leave one path with 3 points whose closed flag is off, and the drawn line has no segment between the third point and the first; the rail reads 3 points and 1 contour after the third press; a fourth press on the first point sets closed on and adds no point; Escape after three presses leaves the path open with 3 points.

Re-checked 2026-12-03 after 12.6 and 12.13: all four clauses still pass.

**Audit fixes, 2026-12-03.** Drawing right of the box keeps the advance (443 stays 443): an edited stroke letter keeps its advance. Check 035 item 7.

### 12.16 — Type's dock holds the tools a font is drawn with, grouped as Glyphs groups them

- His words, on Glyphs' toolbar and its four open groups: *"look at the toolbar: select, lasso - text - pen [draw pencil pixel] - Knife rotate scale - Shape [rectangle, circle, annotations] - whatever this is [Higher-Order Interpolation, TrueType Instructor] - and this [Hand, Zoom, Measurement]. Im not saying copywholesale, im saying we HAVE TO MAKE SENSE!"*
- Glyphs' bar, as read from his screenshots, each group one button with a mark for more and a menu of its tools with their keys:
  - Select (V), Lasso (V again).
  - Text (T).
  - Draw (P), Pencil (B), Pixel (X).
  - Knife (E), Rotate (R), Scale (S).
  - Rectangle, Circle, Annotations.
  - Higher-Order Interpolation (O), TrueType Instructor.
  - Hand (H), Zoom (Z), Measurement (L).
- fxr's dock in Type now: Select, Text, a pen group, a shape group. Missing against Glyphs: Lasso, Pencil, Knife, Rotate, Scale, Annotations, Hand, Zoom, Measurement.
- Not copied wholesale, by his word. What comes, and why it makes sense for fxr: Select with Lasso; Text; Draw with Pencil; Knife with Rotate and Scale (the same Rotate and Scale as the Transformations panel's, 12.4, by hand); Rectangle and Circle; Hand with Zoom and Measurement (Measurement is what feeds Dimensions, 12.5). What does not come unless he says: Pixel, Annotations, Higher-Order Interpolation, TrueType Instructor; each is listed here with the reason, so the gap is a decision and not an oversight.
- Each group is one dock button holding the tool last used from it, its menu listing the group with keys at the right, the same keys as Glyphs where fxr has no clash; clashes with fxr's own keys are listed here and ruled before the build. The dock is fxr's dock (W-level look from Figma's), the grouping is Glyphs'.
- Each new tool gets its own acceptance when built; the dock itself closes on the line below.
- Acceptance: Type's dock holds six groups in the order above, read from the DOM; every tool in a group's menu shows its key and that key picks the tool with Select on; the group's button shows the tool last picked from it; Knife cuts a closed path into two closed paths whose point counts sum to the original plus 4; Measurement dragged across a stem reads its width within 1 unit; Lasso selects exactly the points inside a drawn loop.

Built 2026-12-03. The tools and keys as data in `src/typelab/tools.js` (`T`, `GROUPS`, `TOOLS`, `toolForKey`); the dock is `src/typelab/TypeDock.jsx`, fxr's `ToolRail` with `ButtonSplit` as the File screen's dock feeds it, one button a group holding the tool last picked from it and a menu of the group with keys at the right. The new tools on the letter's canvas are `src/typelab/letterTool.jsx`, their maths in `letterTools.js`: Lasso, Pencil (fitted to an open path), Knife (cuts closed paths into two closed paths, open paths at every crossing), Rotate and Scale by hand round the Transformations origin, Hand, Zoom (Option zooms out) and Measurement (the ink's widths along a drag, kept until the tool changes).

The six groups: Select with Lasso and Node; Type; Pen with Pencil, Add point and Knot; Knife with Rotate and Scale; Rectangle and Ellipse; Hand with Zoom and Measurement. fxr's labels Type, Pen and Ellipse are kept.

Keys: Glyphs' where they do not clash: V, T, P, B, E, H, Z, L; fxr's own stay (N, A, K, R, O). The clashes, each given no key: Lasso (V is Select's), Rotate (R is Rectangle's), Scale (S opens the keys sheet).

What does not come, and why:
- Pixel: draws a letter from squares on a grid; fxr's letters are lines swept by a pen, and a pixel letter has no place in that engine.
- Annotations: notes for a reviewer on the letter; fxr has no store for them and no one to send them to.
- Higher-Order Interpolation: places extra masters inside the design space; fxr's parameters are continuous already, there are no masters to interpolate between.
- TrueType Instructor: hinting for TrueType output; fxr exports SVG, not a font file to hint.

Measured, on the page: six groups; every keyed tool picked by its key (12 of 12); the Hand group's button shows Measurement after it was picked; Knife on an ellipse gives 2 paths of 8 points from 1 of 4; Lasso picks 3 of 3 points inside the loop; Measurement reads the stem at 150 against a pen of 150.

**Audit fixes, 2026-12-03.** The Type tool is named Text, the File screen's word; Pen and Ellipse were already its words. Names: Select, Lasso, Node, Text, Pen, Pencil, Add point, Knot, Knife, Rotate, Scale, Rectangle, Ellipse, Hand, Zoom, Measurement. Check 035 item 11.

## W13 — The left rail's head

### 13.1 — The head's icon button is Figma's size, and its tooltip does not cover the title

- His words, on Figma's head (the title, its chevron, a small button at the right with its tooltip under it, "Grid view" and its shortcut) beside fxr's (a larger button, its tooltip "Hide the left rail" lying over the title's chevron): *"size vs size?!?!?! another fucking wron measurement"*.
- Measure his Figma screenshot first (2x, halved), table here, fxr's column beside it: the button's box and its hover fill's size and radius, the icon's size, the button's distance from the rail's right edge and from the top, the title's type size and weight, the chevron's size and its gap to the title, the second line's type, indent and gap to the title, the head's whole height. By eye fxr's button is about a third larger than Figma's; the table gives the number.
- The tooltip opens under the button, as Figma's, never across the title, and carries the shortcut at its right.
- Why the wrong size was there: find whether the button's size was chosen in fxr (a size prop) or is KOL's only size for that button, and whether other rail heads and section heads use the same wrong one (the Layers collapse button in 6.3, the plus in Pages, the deck's head). One cause, fixed once; a size KOL lacks is a ticket on his word.
- Acceptance: every row of the measured table reads within 1px of Figma's column on `vite preview`, on the File, Type and Deck screens; the tooltip's box does not intersect the title's or the chevron's box; every icon button in a rail's head or a section's head computes the same box size.

#### Measured

Figma from image 67 (2x, halved; the rail 240 between its lines); fxr read on the page at 1440 by 900, the same on `/#/editor`, `/#/type`, `/#/deck`. Script: `_local/tmp/025-rail-head-and-chip/measure.mjs`.

| Part | Figma | fxr before | fxr after |
|---|---|---|---|
| Head height | 64 | 65 | 65 |
| Button box | 24 by 24 | 32 by 32 | 24 by 24 |
| Hover fill | 24 by 24, radius 5 | 32 by 32, radius 4 | 24 by 24, radius 4 |
| Icon | ink 14 by 10 | 16 box | 16 box |
| Button to the rail's right edge | 16 | 8 | 16 |
| Button to the head's top | 12 | 8 | 12 |
| Title | 13, about 600 (stem 0.12 em) | 13, 550 | unchanged |
| Chevron | ink 5 by 3.5, 17 after the title's ink | 8 box, 15 after | unchanged |
| Second line | 11, regular | 11 | unchanged |
| Tooltip | under the button, centred, 6.5 below, past the rail's edge | at the left of the button, over the title's chevron | under, centred, 6 below, clear of title and chevron, with its key |

Cause: every head chose `size="lg"` on KOL's Button (`kol-btn-lg`, 32), at `src/editor/ui/LeftRail.jsx:78`, `src/typelab/TypeScreen.jsx:801`, `src/deck/DeckScreen.jsx:309`; KOL's md is the 24 kolbox box. The tooltip went left because KOL's auto tooltip, in a rail with no placement, stands at the trigger's left. Fix, inline at each: the `size` dropped, the button wrapped in KOL's `Tooltip` with `placement="bottom"`, its key (Minimize UI `⇧⌘§`, Type and Deck `[`, both already bound) and `mt-1 mr-2` for the 12 and 16. Worst difference left in the gated rows: head 1, fill radius 1.

Same `size="lg"` on the head, not fixed here (not this task's files): `src/tune/TunerScreen.jsx:198`, `src/writer/Writer.jsx:804`. Section head buttons (the plus and search in Pages, Collapse all in Layers, Type's section actions) are a different cause: `className="size-4!"`, a 16 box with KOL's 24 hover fill; their fill matches the head's 24, their box does not.

**Audit fixes, 2026-12-03** (`_local/tmp/034-audit-fixes-frame/check.mjs <url>`, one line per audit item): head 65 to 64 (`RailHeader.jsx`, 9 to 8 under the second line). No wording changed: the File screen's button was "Minimize UI" and Type's and Deck's "Hide the left rail" before today (the Tuner, untouched, carries the same). Tuner and Write's heads take the same 24 button, tooltip under it with `[`: all five read 24.

## Results

### Step 1, 2026-12-03: built locally, checked on `vite preview` at 1440 by 900 in Chrome. Awaiting his eye; no ticket filed.

| Phase | Cause found | Fix, in fxr | Read in the browser | Picture |
|---|---|---|---|---|
| 2.1 | KOL's `Menu` puts focus back on the trigger by script when it closes, and Chrome draws a script focus as a keyboard one | `src/editor/ui/HomeRail.jsx`: the line is off until a key is used in the head | outline 0 on load and after a mouse press; 1 after Tab | 001, 004 |
| 2.3 | kol-theme's kolbox block gives the pressed button a 1px border and the resting one 0, so the trigger grows 2 and its parts move 1 | same file: `[--kol-btn-pressed-border-w:0px]` on the trigger | circle, name and chevron boxes identical at rest, hover, held and open | 001 to 003 |
| 3.1 | none, a change | `src/editor/files/kindIcon.js` | file `rgb(12, 140, 233)`, type `rgb(131, 165, 152)` (file's old), deck `rgb(251, 73, 52)` (type's old), the other four unchanged | 005 |
| 7.1 | the editor's state unmounts with the route; on remount the draft was found and a confirm waited before reading it | `src/editor/compose/state.jsx`: the draft is read back on mount, the window is gone (copy in `_local/retired/085-restore-window/`) | one rectangle, Home and back five times, reload, new tab: 1 layer, same box, no dialog | 007 |
| 8.1 | none, a change | `src/editor/KolboxView.jsx` | File then Home on the File, Deck and Type screens | 006 |
| 8.3 | none, a change | same file, a one row menu at the Home button | first press stays and shows one row; Escape closes; the row leaves; Back returns to the file; one press on Library | 006 |
| 11.1 | kol-theme's kolbox block sets `--kol-menu-flyout-on-row: 0`, which lifts every submenu to its parent's top | `src/editor/kolbox.css`: the two variables set on `.kol-menu-panel` | all ten submenus of the mark's menu 0px off their row at 900 tall; all inside the window at 500 tall | 008 |
| 12.15 | stored open but drawn with a closing segment whenever a point had handles; the rail counted the saved letter, not the path being drawn | `src/typelab/` (Editor, TypeScreen, RailSections, engine, glyph, glyphsFile, project, tuneLetter) | three presses: `M229 14L300 572L413 432`, no closing segment, rail 1 contour and 3 points; a press on the first point closes it with 3 points | 009 |

Gates: `pnpm build`, `pnpm checks`, `pnpm docs:check` (143 docs), `pnpm controls` (swap 0, gap 0) green.

Left open by step 1, for him:

- 3.1: KOL's kolbox palette has no true blue (its `blue` key is the grey green file had). File's tile uses fxr's accent blue, `--kol-accent-primary`, until the palette has one.
- 7.1: the line under the title still reads "Not saved" for a canvas that is autosaved here and not in the library. No honest wording for that state exists in fxr; the words are his.
- 7.1: Labs shares the same code, so it too reads its draft back without asking.
- 8.3: the menu opens beside the Home button, not under it, so it does not cover File.

### Steps 2 and 3, 2026-12-03: built locally, every number re-read on `vite preview` at 1440 by 900. Awaiting his eye; no ticket filed.

The Measured tables sit under each phase. Re-run: `node _local/tmp/023-right-rail-and-layers/measure.mjs <url>` (50 rows), `024-home-header-and-menus/measure.mjs` (82 rows), `025-rail-head-and-chip/measure.mjs`; all exit 0 on the built app.

| Phase | Cause found | Fix, in fxr | Picture |
|---|---|---|---|
| 5.1 mono | KOL's kolbox `Input` at sm sets its value and affix type to JetBrains Mono 12; the colour row's opacity is mono 11 | one rule on `[data-rail="right"]` in `src/editor/kolbox.css`: Inter 11 at 400. Every right rail (File, Type, Deck) | 015 |
| 5.1, 6.1 bold | `--kol-ui-title-weight` 550 reaches every section title | `src/editor/nav/LabeledControlSection.jsx`: titles at the label weight, 450; layer names at 400 in `LayersList.jsx` | 015, 016 |
| 5.1 rest | fxr's own layout | empty section titles dimmed, a line under the tabs, tabs hug and stand 6 apart, rows 16 in and 8 from the right, `100%` written closed | 015 |
| 6.4 | fxr's own layout | rows 24 high, 8 in from both edges, chevron centred at 20 | 016 |
| 13.1 | each head chose `size="lg"` (32) where KOL's default is 24; the tooltip had no placement | `LeftRail.jsx`, `TypeScreen.jsx`, `DeckScreen.jsx`: 24 button, 16 from the edge, tooltip under it | 017 |
| 1.2 | kol-theme's kolbox chip: a 28 disc with a 2 ring lapping 3 over the picture | variables on `.kol-account-chip` in `src/editor/kolbox.css`: 24 disc, no ring, 1 under the picture | 018 |
| 2.2 | KOL's quiet trigger sets its hover fill transparent | `HomeRail.jsx`: hover takes the open fill; an icon button (inbox) at the row's end | 011 |
| 2.5 | KOL's trigger label is 11 at 450 | the label takes the file title's class: 13 at 550 | 011 |
| 2.4 | kolbox menu density and plan 90's wrong numbers (232 wide, 0 under) | the Home menu: 224 wide, 4 under the trigger, radius 13, 24 icon column, lines 7 clear | 012 |
| 4.1 | the same menu density | the Create menu: rows 40 high, radius 13, lines 7 clear | 013 |

Left open by steps 2 and 3, for him:

- 5.1: the icons that differ in shape from Figma's (align, rotate, flip, corner, frame) are not redrawn; the title is not yet a dropdown; Figma's colour row itself writes `100 %` with a space, so the Fill row keeps it.
- 5.1: field radius is KOL's 4 where Figma's is 5.
- 13.1: the same 32 button is in `src/tune/TunerScreen.jsx` and `src/writer/Writer.jsx`, untouched.
- 2.2: the icon is `inbox`. 4.1: the menu is 222 wide where Figma's is 208, since "From a Glyphs package folder" needs it; its last three rows each have their own line.
- 2.4: no plan tag is drawn, fxr has none.

### Steps 4 and 5, 2026-12-03: built locally, checked on `vite preview` at 1440 by 900. Awaiting his eye; no ticket filed.

Re-run on a built app: `node _local/tmp/026-layers-head-and-grab/check.mjs <url>` (17 lines), `028-switcher-tools/check.mjs` (9), `029-deck/check.mjs` (96). Play's own script needs the dev server (it uses dev-only hooks); its acceptance was re-read on the built app by hand of script: menu, Shift+Space, Option+Cmd+Enter, Escape, 8 of 8.

| Phase | What was built | Picture |
|---|---|---|
| 6.2 | a chevron in the head's gutter on hover, a press folds the section; Pages and Layers | 022 |
| 6.3 | "Collapse layers" (Option+L) drawn only while a layer is open in the list | 022 |
| 12.3 | `src/editor/nav/SectionSplit.jsx`; Pages and Layers drag, kept across reloads. Type's rails take it in step 6 | 022 |
| 8.2 | Inserts in the switcher on the File screen, its panel in the left rail; File brings the layers back | 023 |
| 9.1 | the play menu: Present and Preview, the last used one ticked | 019 |
| 9.2 | Preview, a draggable window over the canvas, live | 020 |
| 9.3 | Present on a black stage at `?present`, counter, Restart, fullscreen, Escape back | 021 |
| 10.1 | the deck screen measured against Figma Slides | 024 |
| 10.2 | New slide opens the templates window | 025 |
| 10.3 | Light slides and Dark slides ship; "Save as a set" | 025 |
| 10.4 | Text, Shapes, Inserts in the switcher on a deck | 026 |

Left open by steps 4 and 5, for him:

- **Shift+I is taken** by show or hide placeholder text, on every screen, so Inserts has no key on the File screen or on a deck. His call which action keeps it.
- **Shift+Space** did play and pause (the canvas reads Space whatever Shift is); it now opens Preview, plain Space is unchanged.
- **`pnpm controls` is red on the deck**: four parts composed from KOL's (the outlined split, the notes field without its line, the style card, the template tile) are flagged and need allow entries in `scripts/controls.allow.json`. The builder's edit to that file was refused by the permission check, and the lead did not make it in its place. On his word.
- 10.3: a saved set is an ordinary deck file and so also lists on Home; its showing in a second signed in browser is not proven (no sign in here).
- 10.1: outlines on the New slide control, the style card and the template tiles follow the reference; a new deck still starts from one blank slide.
- 8.2: Generative and Pattern presets are a second family that could be a second button; not built.
- 9.3: Present's address is `?present` on the file's own address, not a route, so the canvas survives Escape.
- Option+L, Shift+Space and Option+Cmd+Enter are bound but not yet in `state/keymap.js`, so the shortcuts sheet does not list them.

### Step 6, Type, 2026-12-03: built locally, checked on `vite preview` at 1440 by 900. Awaiting his eye; no ticket filed.

Dylgjur's source was found at `kol-foundry/typefaces/tg-dylgjur/glyphs/TGDylgjur.glyphspackage` (read only). Re-run on a built app: `node _local/tmp/030-type-letter/check.mjs <url>` (39 pass; its four typing and paste lines read parts the new views replaced, and were re-read by hand of script: the Icelandic row and figures type with no empty box, 200 characters from ten scripts make 200 named glyphs, all there after a reload), `031-type-views/check.mjs` (34), `032-type-panels/check.mjs` (27).

| Phase | What was built | Picture |
|---|---|---|
| 12.1 | cause: y turned over, h, e and l were Dylgjur's mirrored about the middle of the x-height. All 26 centre lines refitted over Dylgjur's outlines: h 97.4, e 94.3, l 93.7, o 96.5, worst b 85.7 | 027, 030 to 033 |
| 12.13 | Dylgjur's 217 glyphs ship as data (207 with a character, 205 with ink); any character is taken as a glyph | 028, 029 |
| 12.6 | a stroke letter edits its centre line; the freeze window is retired (`_local/retired/086-type-freeze-window/`) | 034 |
| 12.7 | Option press makes a segment a curve, a drag bends it | 035 |
| 12.15 | the pen leaves its path open; still passes | 009 |
| 12.14 | tabs across the canvas (Font, then one per string), one edit view, keys type only with the Text tool and a placed caret | 027 |
| 12.12, 12.9 | the left rail is Glyphs' left bar in its two states; the Font tab's grid of every glyph with counts | 028, 043 |
| 8.4 | Font home in the switcher | 028 |
| 12.10 | info boxes under the letter, the bar under the canvas, line names at the right; no mono in Type | 027, 042 |
| 12.3 | the Font tab's sets and the selected glyph's fields drag | 028 |
| 12.11 | History and Font settings left the right rail | 027 |
| 12.2 | Layers panel on the File screen's row, an eye per row, add and remove in the foot | 036 |
| 12.4 | Transformations, seven groups | 039 |
| 12.8 | the Stroke panel | 040 |
| 12.16 | six dock groups; Lasso, Pencil, Knife, Rotate, Scale, Hand, Zoom, Measurement built | 041 |
| 12.5 | drawn only, for his ruling | 037, 038 |

Left open by step 6, for him:

- **Only a to z answer weight, contrast and width.** Every other glyph is Dylgjur's own outline. Making a capital or a figure parametric means drawing its centre line by hand.
- 12.10: the info boxes are display only; the right rail still holds the editable L, R, W and so repeats them.
- 12.16: Lasso, Rotate and Scale have no key (V, R, S are held by Select, and by fxr's own tools).
- 12.8: Glyphs' fourth corner, fourth and fifth ends, the compass field and the mask choice are not built; the nib engine has none of them.
- 12.9: kerning groups, tags, metric keys and Export are not in the foot (the file stores none); colour labels use KOL's 8 colours, not Glyphs' 12; rows and fields are KOL's 24 where Glyphs' are 22 and 19.
- 12.14: Escape no longer leaves the letter; the dock is hidden in the Font tab.
- 12.5: whether Fit Curve and Dimensions come, and where.

## Gates at the close, 2026-12-03

`pnpm build`, `pnpm checks` (controls: swap 0, gap 0), `pnpm docs:check` (143 docs) all green. The deck's four allow entries went in on his word the same day.

## The double check, 2026-12-03

On his word ("double check the fixes against what I originaly put in the plan") two independent readers drove the built app against his words and his screenshots, phase by phase, without the builders' checks. First pass: of W1 to W11 and W13, 8 matched and 20 matched in part; of W12, 5 matched, 7 in part, 3 did not (12.3, 12.10, 12.14). Every finding was then fixed at its cause except the ones below; the notes are under each phase as "Audit fixes, 2026-12-03". Re-run: `node _local/tmp/034-audit-fixes-frame/check.mjs <url>` (16) and `035-audit-fixes-type/check.mjs` (17); with the earlier scripts, all green on `vite preview`. Pictures 055 to 060.

The worst of what the first build had wrong, now fixed: an old second view in Type behind K and Escape (12.14); a press on a rail cell appending to his word; the right rail showing another glyph's numbers; nothing draggable in Type's edit view (12.3); the rails drawn without antialiasing, so weights had been matched by eye under the wrong smoothing (titles are back at 550, values and rows 450, stems within 1 of Figma's); a frame's title smaller than a rectangle's; tabs touching on Deck and Type; switcher tooltips lying over the next button; the focus line back after Escape; the hovered New file row hiding its own tile.

Still not matching his words, each needing his word or a ticket:

- **11.1** at a short window a submenu flips further than needed instead of sliding; KOL's `Menu` has no option for it.
- **5.1** the six align icons and the two flip icons are not Figma's shapes; KOL's icon set has none that are.
- **12.8** Glyphs' fourth and fifth ends, fourth corner, compass field and mask choice; the nib engine has none.
- **12.9** kerning groups, tags, metric keys and Export in the foot (the file stores none); 8 colour labels for Glyphs' 12; Mark has no icon.
- **12.16** the dock says Pen and Ellipse where he said draw and circle (the File screen's own names); Lasso, Rotate and Scale have no key.
- **12.10** an outline letter still shows Weight, Contrast and Width, which do not move it.
- **2.4** no labelled group in the Home menu; fxr has no words for one.
- **10.1** the deck's head keeps the rail toggle where Figma has the grid view toggle.
- **12.5** drawn only.

## Inline fixes waiting on a ticket

| File and line | What it overrides | Phase | Ticket | State |
|---|---|---|---|---|
| `src/editor/ui/HomeRail.jsx`, the Home trigger | the focus line after a script focus (KOL's `Menu` and `.kol-btn:focus-visible`) | 2.1 | not filed | shown, awaiting him |
| `src/editor/ui/HomeRail.jsx`, the Home trigger | `--kol-btn-pressed-border-w` 1px to 0px (kol-theme kolbox) | 2.3 | not filed | shown, awaiting him |
| `src/editor/kolbox.css`, `.kol-menu-panel` | `--kol-menu-flyout-on-row` 0 to 1, `--kol-menu-flyout-dy` 0 to -8 (kol-theme kolbox) | 11.1 | not filed | shown, awaiting him |
| `src/editor/files/kindIcon.js`, the file tile | the palette's `blue` key with `--kol-accent-primary` (kolbox has no true blue) | 3.1 | not filed | shown, awaiting him |
| `src/editor/kolbox.css`, `[data-rail="right"]` | kolbox `Input` sm: value and affix type mono 12 to Inter 11 at 400; colour row opacity the same | 5.1 | not filed | shown, awaiting him |
| `src/editor/nav/LabeledControlSection.jsx` | section title weight 550 to 450 (`--kol-ui-title-weight`) | 5.1, 6.1 | not filed | shown, awaiting him |
| `src/editor/kolbox.css`, `.kol-account-chip` | kolbox chip: disc 28 to 24, ring 2 to 0, lap 3 over to 1 under | 1.2 | not filed | shown, awaiting him |
| `src/editor/ui/HomeRail.jsx`, the Home trigger | quiet trigger hover fill, label 11 at 450 to 13 at 550, chevron gap | 2.2, 2.5 | not filed | shown, awaiting him |
| `src/editor/ui/HomeRail.jsx` and `src/editor/pages/Home.jsx`, the two menus | kolbox menu radius, row radius, line spacing, icon column, row height | 2.4, 4.1 | not filed | shown, awaiting him |
| `src/typelab/TransformationsPanel.jsx`, `StepField` | a value with steps: two 10 high icon `Button`s (`h-2.5! w-4!`) in KOL's `Input` right slot; KOL has no stepped field | 12.4 | not filed | built, awaiting him |
| `src/typelab/LayersPanel.jsx`, the row | `TreeRow list` at 24 high, name inset 28 for the eye, title weight 400 (`h-6! pl-7!` and the two weight variables) | 12.2 | not filed | built, awaiting him |
