# Plan — What is left, in one place

**Raised:** 2026-11-29, the user. Points verbatim: *"anything else parked or planned?"*, then *"remove stale and fold relevant to plan"*.
**Status:** BUILT — 2026-11-29, whole, under a goal loop: W1 to W5 and W7 to W10 (W4 answered, already built). Open: W6, PARKED for his drive. His eye owed on two things only a person can see: the Mac app's icon beside other apps, and the traffic lights clear of the Home tab. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the Editor is this repo's source (ARCHITECTURE §2); KOL packages pinned exact; plan 64's line between the DS and fxr (`src/ownership.check.mjs`); fxr's look holds (a ruling holds across later fixes); every media effect also ships as a generative preset; retire to `_local/retired/NNN-<what>/`, never delete; a file with a catalog doc updates the doc in the same change; a green build is not proof, `vite preview` is walked; no git.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, `pnpm checks`, `pnpm docs:check`), then Playwright on `vite preview` against the line and his words; motion on a recording, watched.

## What was swept, read 2026-11-29

Every phase still marked TALK or PARKED in plans 37 to 76, and the two plans still marked DRAFT, read against the code.

| Item | Where | Verdict |
|---|---|---|
| E8 line portrait, E7 eye-tile poster | 37 6.8, 6.9 | stale: parked a month with no return; Line Swell (plan 76) now covers line portraits from an image |
| UI typeface | 37 8.4 | stale: fxr's UI is on kolbox's Inter since plan 64/65 (Figma's look) |
| Text frames, Character and Paragraph | 37 8.11 | **folded: W4** (plan 38 was never written) |
| Loader to logo; its pace | 44 6.3, 45 2.2 | stale: the landing is `#/home/start` on every device (plan 64), the frames' premise is gone |
| Moiré controls | 53 1.6 | stale: Moiré is a Line Swell form with its own controls (plan 76) |
| Sign-in and Files window in the kolbox look | 56 2.2, 2.3 | stale headings: decided and built in plan 56 (`src/editor/app/WindowSignIn.jsx`; the Files window on KOL's `MediaLibrary`) |
| Dynamic and Brush strokes | 59 2.4 | stale: built in plan 61 W5 (`src/editor/ui/PopoverStroke.jsx`) |
| Pictures of the top; where Document goes | 65 2.1, 4.2 | stale headings: ruled at the plan's close (picture A; Document in the right rail) |
| Plan 47 | header DRAFT | stale header: all four phases built 2026-10-31 |
| Plan 64 | header DRAFT, 10 phases unmarked | **folded: W3** |
| Fonts window edges, New folder prompt, folder header icon | 67 2.1 to 2.3 | **folded: W2** |
| The 119 app findings | 75 3.1 | **folded: W1** |
| The Write and Home audit | 75 3.2 | **folded: W2** |
| The zip to another drive | 75 4.5 | **folded: W6**, still his ruling |
| What plan 76 left | 76 results | **folded: W5** |

## W1 — The app loses and misleads work

The cause, as far as it is known: 119 findings written by the docs writers (`.kol/llm-context/audit/2026-11-29-app-findings.md`), never sorted. Two were fixed by plan 75 (the export bake).

### 1.1 — The findings sorted by cause — ✅ built 2026-11-29 (phases 1.2 to 1.34 in `77-w1-findings.md`, all built)
- Each of the 119 gets a cause, written beside it; findings that share a cause become one phase in this W, ordered by what loses work first (file opens in the wrong screen, Library downloads that will not reopen, examples pushed to the account, places that never sync, System mode lost on reload).
- Dead code that nothing mounts (the audit's list) is one phase: retired, and the docs that cite it updated.
- **Acceptance:** 119 of 119 carry a cause and a phase number, or "fixed by plan 75"; the phases are written into this W with their own acceptance lines before any is built.

## W2 — Write's windows and Home have no one edge

The cause: Write's windows and Home's folder header were each built from parts that carry their own insets and inks, with nothing setting one edge or one ink for all of them (plan 67 2.1's reading).

### 2.1 — The Fonts window on one edge — ✅ built 2026-11-29
- As plan 67 2.1 wrote it: one inset for the window (the DS window's own); the title, field, heads, rows' text, sample and caption on one left x; the field, Style rows and Done on one right x; the category in the window's type, muted.
- **Acceptance:** 1 left x for the 6 named edges, 1 right x for the 3; the Style head on its rows' text; typed text 8 or more inside the field; the category's family equals the family name's; picking a family and style and pressing Done still sets them.

### 2.2 — The New folder prompt — ✅ measured 2026-11-29; the type is the DS's, ticketed (KolboxPromptFieldText)
- The placeholder in the prompt's own type, not mono; the prompt measured against the Editor's own prompt (his shots 85 and 86 left with the emptied trash; both are re-shot for the audit).
- **Acceptance:** the placeholder's family equals the title's; the prompt's padding, field height and button row equal the Editor's prompt, each within 1 px.

### 2.3 — The folder header's icon — ✅ built 2026-11-29; solid folder ticketed (FolderSolidIcon)
- His words: *"folder icon should take color and change folder icon"*, *"why is it so opacity low, much more then sidebar? ink-roles?"*, *"do we have a solid version?"*. The icon takes the folder's colour, opens a colour picker, and wears the sidebar icons' ink; a solid folder from kol-icons if the set has one, else ticketed to kol-ds-ui.
- **Acceptance:** the icon's colour equals the folder's; picking a colour changes the folder (seen in the sidebar too); the icon's ink role equals the sidebar's; a solid folder drawn, or the ticket filed and named here.

### 2.4 — The rest of the audit — ✅ built 2026-11-29 (`77-w2-audit.md`)
- Every Write window (Fonts, Find, Media, Page, the prompts) and Home's places read against one edge and the ink roles, the way 2.1 reads the Fonts window; each finding written here as its own phase before it is built.
- **Acceptance:** every window named above has a row in a table here with its edges measured; each mismatch is a phase with its own line.

## W3 — Plan 64 says DRAFT over work that was built

The cause: plan 64 was built across later sessions (plans 65 and 66, the ownership check) and its phases were never marked or seen on screen.

### 3.1 — Plan 64 read against its own lines — ✅ built 2026-11-29
- Each of its 10 phases is checked against its acceptance line on `vite preview`; built ones are marked with their numbers, unbuilt ones become phases here.
- **Acceptance:** 10 of 10 phases in plan 64 carry ✅ with a measured number, or a pointer to a phase in this plan; plan 64's status says which.

## W4 — Text frames, Character and Paragraph — answered 2026-11-29: built already, on Figma's model

- Read 2026-11-29: point text and frame text are the resizing row's Auto width, and Fixed size or Auto height (`src/editor/shell/Properties.jsx` 997); Character is the Typography section (family, weight, size, line height, letter spacing) and Paragraph is in Type settings (paragraph spacing, paragraph indent, hanging punctuation and lists; `src/editor/shell/properties/Typography.jsx`). Figma's model, which fxr follows, has no separate Character and Paragraph panels, so none are added (his rule: fxr's look holds).
- **Acceptance:** walked once on `vite preview` (3.1's walk): Auto width grows with its words, Fixed size wraps inside its box, Auto height grows down; paragraph spacing and indent change the drawing.

## W5 — What plan 76 left

### 5.1 — Line Swell's handles over an effect row — ✅ built 2026-11-29
- The drag handles (solid cut, its turn, pinch's pole, the gradient's stops) are in Labs only; on the Editor canvas a Line Swell row has none.
- **Acceptance:** each handle drawn over a selected layer's Line Swell row; a drag writes the row's control, one undo step, the value equal to the release point.

### 5.2 — kol-shell is a dependency nothing imports — ✅ built 2026-11-29
- 0 imports from `@kolkrabbi/kol-shell` in `src/`; what still reads it (CSS `@source` lines) is checked, and the dependency leaves `package.json` if nothing does.
- **Acceptance:** 0 references to kol-shell in `src/` and the CSS, or each remaining one named with why; build and walk green after.

### 5.3 — A photo-source mark export walked — ✅ built 2026-11-29
- **Acceptance:** a mark exported from a layer whose source is a photo matches the canvas's path, point for point within 0.01 px.

## W7 — The phone's landing shows the desk

Raised 2026-11-29, his, with a shot from the home-screen app: *"did fxr loose its mobile app look in 'save to homescreen' when it took kolbox?"*

The cause: the home-screen app opens on the landing (`#/home/start`, his ruling 2026-11-28, kept), and every card in its carousel is a still of the DESK screen (`APPS` in `src/editor/mobile/screens/AppCarousel.jsx`, `public/previews/apps/*.png`, shot at desk size). On a phone the landing pictures an app the phone never shows; the phone's own screens (Recents and its tab bar) appear only after a card is tapped.

### 7.1 — A phone's cards picture the phone — ✅ built 2026-11-29
- Each app gets a phone still, shot at 390 by 844 from the screen that card opens on a phone (Home: Recents with the tab bar; File: the Designs list; the rest as they draw under 768), into `public/previews/apps/phone/`; the carousel takes those when not `desk`, the desk stills when `desk`. A package script reshoots both sets, so they follow the app.
- Monitor and Write, with no still today, get one each in both sets.
- **Acceptance:** at 390 by 844 in standalone display mode (Playwright `display-mode: standalone`), 9 of 9 cards load a phone still, each 390 by 844 at source and matching its screen (the card's still and a fresh shot of the screen differ by under 2 % of pixels); at 1440 the 9 cards load the desk stills; tapping Home opens Recents with the tab bar, 0 console errors.

## W8 — The Mac app's icon stands smaller than every other app

Raised 2026-11-29, his, with three shots (Dock, Applications grid, list): *"im 90% sure the fxr logo in .app is smaller then others"*.

The cause: `src-tauri/icons/` was made from a full-bleed square (the tile to every edge, read 2026-11-29: tile 512 of 512, corners opaque). macOS lays every app icon on its grid, the tile 824 in a 1024 canvas, and shrinks an icon that is not on it.

### 8.1 — The icon on Apple's grid — ✅ built 2026-11-29; his eye on the installed app owed
- `pnpm mac:icon` (`scripts/mac-icon.mjs`): the DS's `fxr-app-icon.svg` (tile and mark, unchanged) placed as an 824 tile with corners 185.4 at 100 in on a transparent 1024, then `tauri icon` makes every size. The old set is in `_local/retired/084-mac-icon-full-bleed/`.
- **Acceptance:** every PNG in the set and the `icon.icns` 1024 have the tile at 0.805 of the canvas and transparent corners; the built `FXR.app` carries it; in the Dock and Finder the tile measures the same as an Apple app's beside it (his eye, once he installs the build).

## W9 — Tooltips stand over the names they should leave readable

Raised 2026-11-29, his: *"arent we overloading labels when i cant read the menu because of annoying labels are in the way? ... its not a one off, its consistently in the way of me reading ui names and titles"*.

The cause: a tooltip is put on any control, so it opens on controls that already show their name as words, and it opens (or stays) while a menu or popover is open over the same place. 89 `Tooltip`s in `src/` and native `title` attributes in about 36 files, read 2026-11-29.

### 9.1 — One rule for a tooltip — ✅ built 2026-11-29; tips beside an open menu ticketed (TooltipUnderOpenLayer)
- A tooltip only on a control that shows no name of its own (an icon alone); a control whose words are on it, a row with a label, a menu item, a tab with text, a title: none, its `aria-label` stays.
- No tooltip while any menu, popover, dropdown or window opened from the same place is open, and a tooltip under the pointer closes the moment one opens; none on a trigger whose menu is open.
- No native `title` tooltip on a control that already has a kolbox `Tooltip` or a visible name (two tips for one thing).
- **Acceptance:** a script lists every `Tooltip` and `title=` in `src/` with its trigger: 0 on a trigger with visible text (a `*.check.mjs` reads it); walked on the Editor, Labs, Home, Write: open each menu under the wave mark, the Create menu, a Dropdown and a split button's menu with the pointer resting on its trigger 2 s, and 0 tooltips are in the DOM while it is open; an icon-only tile still shows its tip at 1 s.

## W10 — fxr opens one file at a time

Raised 2026-11-29, his, with a shot of Figma's window: *"we need tabs in the app, at some point to deal with, this plan or next. just noting it"*.

What his shot shows (Figma, desktop app): one row along the top of the window, right of the traffic lights: a Home tab (the house, icon only), then one tab per open file (the file's kind glyph, its name), the active tab lifted and carrying its ×, a + at the end, and at the far right a tabs button that opens a panel: "Search tabs" (⇧⌘Y), Tabs in this window, Recently closed (⇧⌘T reopens).

The cause: fxr's screens are addressed one at a time (`#/…` in `src/editor/KolboxView.jsx`); a second file replaces the first, so nothing holds the set of open files or what was closed.

### 10.1 — The set of open files — ✅ built 2026-11-29
- A store of open tabs (Home, then each opened file with its screen and id) and recently closed, kept per window across a reload; opening a file adds or focuses its tab, closing the active one focuses its neighbour; ⌘W closes the tab, ⇧⌘T reopens the last closed, ⌃Tab and ⌃⇧Tab move along.
- **Acceptance:** open 4 files of 3 kinds from Home: 5 tabs (Home + 4) in open order; reload: the same 5, the same active; close the active: its right neighbour (or left at the end) is active; ⇧⌘T: it is back in its place; switching tabs restores each file's screen and its view (zoom, selection) within 1 frame of what it was.

### 10.2 — The strip — ✅ built 2026-11-29
- Figma's strip as his shot draws it, on fxr's kolbox parts and inks: 40 high, Home tab icon only, a file tab with the kind glyph and the name, the active tab on the panel colour with its ×, others × on hover, a + that opens Home's Create; tabs shrink to fit, the name cut with an ellipsis. On a desk only: the phone keeps its own tab bar.
- In the Mac app the strip sits in the title bar beside the traffic lights (Tauri's overlay title bar), dragging the window by its empty space; on the web it is the top row.
- **Acceptance:** at 1440 the strip is 40 high on every screen, the rest of the layout below it unchanged in width; 12 tabs fit without wrapping; the active tab's ×, every other tab's × only on hover; in the built Mac app the strip's top is the window's top and the traffic lights do not overlap the Home tab; at 390, 0 strips.

### 10.3 — Search tabs — ✅ built 2026-11-29
- The tabs button at the strip's right opens the panel of his shot: a search field (⇧⌘Y), Tabs in this window, Recently closed with ⇧⌘T on its first row; typing filters both lists; Enter opens.
- **Acceptance:** ⇧⌘Y opens the panel with the field focused; typing three letters of a file's name leaves only matches; Enter on a closed one reopens it as a tab; Escape closes the panel.

## W6 — Zipped to another drive — ✅ done by him 2026-12-02 (plan 75 4.5): `_local/retired/` archived off this disk, emptied here

## Results

### W2 — 2026-11-29 (a builder; walked on `vite preview` at 1600, dark and light)
- 2.1: the 6 left edges from 3 x (16, 22, 24) to 1 (16); the 3 right edges end 16 in; Style head on its rows (840 = 840); typed text 30 in (the DS search field with its glyph); the category in Inter; Noto Serif Bold and Done set on the selection.
- 2.2: Write's prompt equals the Editor's to 0 px (480 by 120, field 24 high, 448 wide). The mono placeholder is the DS prompt's own `Input` without `text`; fixing it from fxr would restyle a DS part, so it is filed: `KolboxPromptFieldText` to kol-ds-ui.
- 2.3: the header glyph in the sidebar's ink (was 64 %); on his own folders it opens fxr's colour picker, `#E5484D` turned the header and the sidebar row `rgb(229, 72, 77)`, stored on the folder (`setFolderColor` in `src/editor/files/places.js`). kol-icons 0.74.1 has no solid folder: `FolderSolidIcon` filed to kol-ds-ui.
- 2.4: the audit table in `77-w2-audit.md`; Paragraph spacing window brought to 16 on both sides; Insert an image, Find, Page and Home already on one edge. Left for his ruling: Paragraph spacing's labels at 14 where the window is 11 (from Figma frame 243:216).
- Decided for review: the one edge is 16 (where the title stands); the colour button is a bare glyph named "Folder colour"; with no colour picked the picker opens on the current ink. Folder cards and list rows in All folders now take the folder's colour too (lead, after the builder: `iconColor` from `src/editor/pages/Home.jsx` through `src/editor/ui/FileCard.jsx` and `src/editor/layout/Table.jsx`; walked: card and row `rgb(229, 72, 77)`, files unchanged at `rgb(178, 178, 178)`).

### W7 — 2026-11-29 (a builder)
- `AppCarousel.jsx`: each app has a phone still (`public/previews/apps/phone/`, 390 by 844, Home on Recents with the tab bar, File on Designs), drawn whole in the card's box; a desk keeps the desk stills, reshot at 1200 by 1200 by the same script (old set in `_local/retired/080-desk-app-stills/`). `pnpm stills` reshoots both from a running preview, dark, the 14 examples seeded, the clock frozen so a screen gives the same picture.
- Measured at 390 by 844: 9 of 9 cards load a phone still, each 390 by 844, 0.00 % off a fresh shot of its screen (unfrozen, the Randomiser was 19.6 %); at 1440, 9 of 9 desk stills; Home opens Recents with the tab bar; 0 console errors.
- Not met as written: Chrome ignored the `display-mode: standalone` emulation. Nothing in `src/` or kol-theme reads display-mode, so a home-screen launch draws the same screens; the walk at 390 stands for it.
- Seen while shooting: on a phone, Labs opens with its picker over the transport. Read by the lead: it is `LabsStartPicker` (`src/editor/app/LabsStartPicker.jsx`), the phone's quick-select modal over a dim, his ruling 2026-11-18, the icon at both ends by design. Not a defect.

### W8 — 2026-11-29 (lead)
- `pnpm mac:icon` (`scripts/mac-icon.mjs`, no new dependency: `tauri icon` reads the SVG): the tile at 0.805 of the canvas with transparent corners in `icon.png` (512) and `128x128@2x.png` (256), and in the `.icns` read back with `iconutil`. `pnpm mac:build` (cargo needs `~/.cargo/bin` on PATH in an agent's shell) bundled it: `FXR.app`'s `icon.icns` equals the new set byte for byte. Doc: `docs/operations/06-the-mac-app/INDEX.md`. To see it: drag the new `src-tauri/target/release/bundle/macos/FXR.app` over the one in Applications (macOS may keep the old icon cached until the Dock restarts).

### 2.2 and 2.3, returned — 2026-11-29 (lead)
- Both tickets came back the same day: kol-icons 0.75.0 (`folder-solid`), kol-component 0.390.0 and kol-theme 0.236.0 (the prompt's field takes `text`), pinned. Walked: Write's New folder prompt field Inter 11 (was mono); a coloured folder draws the solid folder in its colour on the header, sidebar, card and list row; an uncoloured one keeps the outline.

### W3, W4, W5 — 2026-11-29 (a builder)
- 3.1: plan 64's 11 phases marked ✅ with read numbers (strip 49 wide, one space lit on 10 of 10 screens; left rail 240 to 300 held over a reload; 8 handles each move their own sides by 10; zoom fit 63 %, width 84 %, selection 545 %; Library 671 rows); status rewritten. Not measurable: its "0 px against the before picture" lines (the pictures left with `_local/tmp/054-plan64`). Not walked, named on each phase: drag onto a folder, BezierPathEditor, StepList, ParamBindDot, Morph's step picker, colour modes, files window, roll scopes, ramp, lights, field map, Repeat and Type windows. 1.1 and 1.2 marked against his later rulings (the strip's selected space is the filled `#394360` tile).
- W4: Auto width 507 to 771 with its words; Fixed size wraps to 3 lines at 300, H held 51; Auto height 152 to 303; paragraph spacing 40 adds 40; paragraph indent 30 moves the first line 30.
- 5.1: `LineSwellHandles.jsx` takes a `target`, portalled over the canvas from `Properties.jsx` while a row's settings are open; every drag writes the row, one undo restores it; handles land within 0.49 px of the release. A rotated layer's handles sit off the turned drawing (`ponytail:` comment).
- 5.2: kol-shell's only readers were five Tailwind `@source` lines and a Vite optimizer exclusion; without them the CSS is identical (6529 of 6529 rules); removed from `package.json`. Docs: repo map, sources, gates.
- 5.3: a Relief mark from a photo layer, 1122 of 1122 points within 0.0069 px; `lineSwell.photoMark.check.mjs` covers the 3 image forms.

### W9 — 2026-11-29 (a builder; the middot and the ticket by the lead)
- `src/tooltips.check.mjs` reads every `Tooltip`, its local wrappers and every `title=` with Vite's JSX parser, and fails on a tip over words (4 planted, 4 caught). Before: 96 Tooltips, 18 over words; 30 native tips, 6 over words. After: 78 (62 icon, 6 reasons, 10 unjudged, 0 over words); 22 native (0 over words).
- A trigger with its menu open passes `disabled={open}` to its Tooltip (SplitButton, RailSwitcher, Randomiser, Home's View options, the account chip, ParamBindDot, the writer's More tools), in place of the hand-written empty label. Walked on Editor, Labs, Home, Write: 0 tips on all 51 menus with the pointer resting 2 s; leaving and coming back to an open trigger 3 tips before, 0 after; an icon tile's tip at 900 to 950 ms.
- Not reachable from fxr: an icon button OUTSIDE an open menu still opens its tip beside it (23 of 26 menus), mostly KOL's own tips. Filed: `TooltipUnderOpenLayer` to kol-ds-ui.
- Decided for review: tips that give a dimmed control's reason, readouts (pose slots, zoom 100 %) and a long name cut short keep their tip; key hints that lived only in tips are gone from sight ("press F to hide", the writer's keys).
- The ParamBindDot tip read "Bound · <mode>": now "Bound to <mode>" (no middots).

### W9, returned — 2026-11-29 (lead)
- `TooltipUnderOpenLayer` came back the same day: kol-component 0.392.0, kol-theme 0.238.0 pinned; KOL's Tooltip stays shut while a later layer is open or its trigger is `aria-expanded`. fxr's `disabled={open}` stopgaps removed. Walked on Home: Create open, 1.5 s on View options: 0 tips (was the case the user hit); View options open, on itself and on a rail tile: 0; nothing open, a rail tile: 1.

### W1 — 2026-11-29 (three builders in turn; the table and every phase in `77-w1-findings.md`)
- 119 findings plus 3 seen on the way (122 rows): 87 fixed (H4's colour by W2), 33 not a defect (each with why), 2 fixed by plan 75, 0 open. 33 phases by cause (1.2 to 1.34), each with its acceptance written before it was built.
- What lost work: a Labs or Randomiser file opened in the Editor (one open path, `openFile.js`, 8 of 8 kinds); examples pushed to the account (`sample`, tags, notes kept); Library downloads that would not reopen (one portable `.kol.json`); folders, Trash, stars and settings that never left the browser (on the account, the newer side wins); System mode lost on reload.
- Write's own (MW1, MW3 to MW8): Version history, the title following the first heading, ⌘K links, Code's Check, `![[ ]]` embeds, Text to Markdown, Wrap's Top and Bottom; walked.
- Two breaks the walk found and fixed: Camera drag on a picture fill, the phone's Device button; then a keyed effect setting's track in the dock, the phone file view's clipped pill and wrong colour, one name rule for stills and loops.
- 0 middots in `src/` (91 lines), guarded by `src/middots.check.mjs` (the drawn ones listed). Dead code retired to `_local/retired/080-w1-dead-code/`; kol-dashboards removed (nothing read it).
- Decided for review (full list in the findings file): Settings' Theme row gone (fxr's colours are kolbox only); three effects renamed so no two share a name; Sentence case gone from the Text menu (one list of Case rows); the title is the first heading while there is one.
- The gates doc's check table rebuilt from the files: 49, counted by folder.

### W10 — 2026-11-29 (a builder, sent back once for three gaps)
- 10.1: the store in `src/editor/tabs/tabs.js` (`tabs.check.mjs`); every address through it. 4 files of 3 kinds give Home + 4 in order; a reload keeps all 5 and the lit one; closing lights the right neighbour (left at the end); ⇧⌘T reopens in place; ⌃Tab steps. Zoom and selection come back (selection at frame 4, 177 ms, once the file loads). Unsaved state in Labs, Morph and the Randomiser is kept per file for the window and survives a switch and a reload, 3 of 3 (not saved on leave: their Save makes a new file). One hook, `useSaveOnLeave`, for the Editor, Type and the Tuner. Every open path (Files, File › Open file…, Home's Open file…, search) makes or lights exactly one tab, 4 of 4. Views come back: Write 200 % and scroll 300, Type's zoom and pan, Monitor's pan (the Tuner has none).
- 10.2: `src/editor/tabs/TabsDocument.jsx`; 40 high at the top on every screen (lead's final sweep: 12 screens, 0 console errors, no page scroll), 13 tabs on one row, × on the lit tab and on hover; 0 strips at 390. Mac app: overlay title bar, traffic lights at 14, 20, the window dragged by the strip; self-report on 11 of 11 screens: strip top 0, 40 high, Home tab from 80.
- 10.3: ⇧⌘Y opens Search tabs with the field focused; "flo" leaves Flow study under Recently closed; Enter reopens it; Escape closes.
- Not met: ⌘W, ⇧⌘T and ⌃Tab belong to the browser on the web (they work in the Mac app); the traffic lights' clearance is read off the config, not seen; no drag to reorder.
- Decided for review: an address with no file is the Home tab's; a bare `#/write` makes an "Untitled" tab; a closed tab keeps its unsaved state, so ⇧⌘T brings the edits back; the strip on the ground colour, the lit tab on the panel colour, no border.

### Close — 2026-11-29 (lead)
- Gates on the final tree: `pnpm build` green, `pnpm checks` 49 files green, `pnpm docs:check` 131 docs green. Final sweep of the built bundle at 1600 and 390 over 12 screens: 0 console errors.
- KOL pins: kol-component 0.392.0, kol-theme 0.238.0, kol-icons 0.75.0; kol-shell and kol-dashboards removed. Three tickets filed to kol-ds-ui this plan (KolboxPromptFieldText, FolderSolidIcon, TooltipUnderOpenLayer), all returned and taken the same day.
- The built `FXR.app` carries the W8 icon and the W10 strip: `src-tauri/target/release/bundle/macos/FXR.app`.
