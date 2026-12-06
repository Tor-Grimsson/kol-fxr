# Plan — Home is the file system: no strip, its header a menu; one list of ASCII characters; the docs on KOL components; a names and icons page

**Raised:** 2026-12-03, the user, on the live `fxr.kolkrabbi.io` (Home, Recents) beside Figma's home. Points verbatim: *"isnt the left most rail redundnat in home?"*, *"no I mean you wouldnt just open 'typelab' you'd create a typelab file which would go in the file system right? the rail makes sense in the actual editor view for quck access to f.e. files and settings, but this is figma home"* (Figma's home: no strip, its workspace name a menu at the head of the rail), *"also it has this we skipped this? why?"* (Figma's workspace menu: plan, account, community, Settings, Log out), *"what im getting at is that this is so many buttons and icons, many things could just fold into f.e. this spot if we call it 'home' - keeping sign in still at the bottom as is now?"* (Home's rail head), *"yes I think so wrap to /p"* (to: drop the strip on Home, Home a dropdown holding what is not a file, new files from Create only, account at the foot, the strip kept inside a file). Then *"then how are we treating f.e. effects that are used in editor and in labs ? cross product, different usage? are they loading from the same source? f.e. ascii form labs v.s. effects in editor? is it the same thing?"*, *"sure"* (to: the vector ASCII reads its character sets from the effect's list), *"add to /p"*. Then *"is docs using kol-ds components?"* (on `fxr.kolkrabbi.io/docs/`), *"yes add to /p"* (to: rebuild its controls from kol-component). Then *"also can this docs hold a page that sets identity for each feature? mainly which icons are used, names that are used and main features.. frequent lingo used to describe xyz of those features?"*, *"wrap to /p"* (to: one page in Shared, each feature's name, icon and address read from `spaces.js`, its main features, its lingo and the words not used).
**Status:** BUILT — 2026-12-03. Open: his word on the Home menu (1.2) and the Names and icons wording (4.1).
**Shape:** W › phase › list.
**Laws carried:** Figma's home is the reference (a file system with one menu at its head, no screen switcher). One list of screens: `src/editor/nav/spaces.js` (plan 77 1.8) stays the source; the menu reads it, nothing copied. A file is made with Create, never by opening a screen bare. Account and Sign in stay at the rail's foot (his word). KOL first: the menu is the DS Menu the main menu uses. Nothing deleted: every screen stays reachable.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900 and 390 by 844.

## What there is, read 2026-12-03

| | |
|---|---|
| The strip | RailSwitcher, fed by `SPACES` (`src/editor/nav/spaces.js`): Home, File, Media, Library, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner, Settings at the foot. Drawn on every screen, Home included |
| Home's rail | Head "Home"; Search; Recents, Designs, Motion, Patches, Documents, Type, Tuner (file kinds), Drafts, All folders, Trash; Starred; account at the foot |
| Create | New file, motion, patch, document, type project, tuned form; New folder, Open file, From a Glyphs package folder |

## W1 — Home is a file system

### 1.1 — No strip on Home
- On Home (desk) the strip is not drawn; Home's rail starts at the window's left edge. Every other screen keeps the strip as it is.
- **Acceptance:** at 1440, on `/` signed in, 0 RailSwitcher; on `#/editor`, `#/type` and `#/write` the strip draws as before; the phone's layout unchanged at 390; 0 console errors.
- **Results, 2026-12-03:** built (`src/editor/KolboxView.jsx`). Playwright at 1440: 0 strips on `/`, 1 on `#/labs`; the phone at 390 unchanged (its own Home); 0 console errors. Pictures `_local/tmp/045-working-pictures/044` (Labs) and `045` (Home).

### 1.2 — Home's head is a menu
- The rail's head "Home" becomes a dropdown, as Figma's workspace name: the screens that are not a file kind (Media, Library, Labs, Morph, Randomiser, Monitor), read from `SPACES`; then Docs; then Settings. The words and order inside are drawn for his pick (TALK) before they are built.
- **Acceptance:** his word on the menu; then the head opens a menu whose screen rows equal `SPACES` less Home and the file kinds, each row opens its screen, Settings opens Settings, Docs opens `/docs`; 0 console errors.
- **Results, 2026-12-03:** built as a PROPOSAL for his pick (`src/editor/ui/HomeRail.jsx`, rows in `src/editor/pages/Home.jsx`). The title is a ghost button with a chevron; its menu: Media, Library, Labs, Morph, Randomiser, Monitor (from `SPACES` less Home, File, Write, Type, Tuner); Docs, Landing; Settings… `⌘,`. Labs from it opens `#/labs`. Landing added beside Docs: the strip's main menu held it and Home would otherwise lose it.

### 1.3 — Files are made, not opened bare
- From Home a file kind is made with Create (its rows as now); the file kinds in the rail filter the files, they do not open a screen.
- **Acceptance:** each file-kind row in Home's rail lists only that kind and the address stays on Home; Create's six rows each make a file that shows in Recents.
- **Results, 2026-12-03:** already so; held. The Type row lists type files and the address stays the plain one; Create untouched.

### 1.4 — Account at the foot
- The account and Sign in stay at the rail's foot as now; nothing of the account moves into the head menu.
- **Acceptance:** signed out, Sign in is at the rail's foot; signed in, the account is there; the head menu holds 0 account rows.
- **Results, 2026-12-03:** held: the account chip at the foot, 0 account rows in the head menu.

## W2 — One list of ASCII characters

Read 2026-12-03: the media effects are one source, `src/filters/` (FILTERS), used by the Editor through `src/packs/effects.js` and by Labs through `src/editor/labs/catalog.js` (Labs puts the same effect on a photo layer). ASCII exists three ways: the effect on an image (`src/filters/fxAscii.js`, 8 character sets in `CHARSETS`), the looping field without an image (`src/loops/flow/asciiField.js`, reads `CHARSETS`), and the vector style (`src/generate/styles/ascii.js`, its own 5 in `RAMPS`: classic, blocks, dots, data, glyphs). Only classic matches; blocks differs (` .:░▒▓█` against ` ░▒▓█`).

### 2.1 — The vector style reads the effect's character sets
- `CHARSETS` in `src/filters/fxAscii.js` is the one list. The vector style's three of its own (dots, data, glyphs) move into it under their names; the vector style's Ramp menu and `src/editor/generate/windows.js` read it; `RAMPS` goes. Blocks takes the vector style's ` .:░▒▓█` under the name `blocks-fine`, and a saved vector file's `rampPreset: 'blocks'` is read as `blocks-fine`, so it keeps drawing as it did; the effect's `blocks` is unchanged.
- **Acceptance:** 1 character-set list in `src/` (`grep` finds no second); the vector style's Ramp menu lists every entry of `CHARSETS`; the effect's and the field's menus gain dots, data, glyphs and blocks-fine; the 9 ASCII presets in `src/generate/presets.js` draw byte-identical SVG before and after (a check script); `ascii.check.mjs` reads `CHARSETS`; 0 console errors.
- **Results, 2026-12-03:** built. `CHARSETS` (`src/filters/fxAscii.js`) gains Blocks fine, Dots, Data, Glyphs (12 sets); `RAMPS` gone, 0 in `src/`; the vector style (`src/generate/styles/ascii.js`) and the Generate window (`src/editor/generate/windows.js`) read it, the effect and the field gain the four through the same list. The vector style's pick is now `charset`, as the effect's: a saved `rampPreset` is still read and its `blocks` reads as Blocks fine, because under one key a new pick of the effect's Blocks would have drawn Blocks fine (decided for review). `src/generate/ascii.check.mjs` reads `CHARSETS`: the 9 presets and a saved file on each of the 5 old ramp names hash byte-identical to SVG captured before the change, and the Ramp preset menu equals Custom plus all 12. Labs at 1440 and 390, 0 console errors (`_local/tmp/045-working-pictures/066`, `067`). Left: Scanline's glyph mark keeps its own 4 `CHARSETS` in `src/loops/scanline/engine.js` (marks without a blank, not ASCII ramps; not in this plan's three). The Generate window's Ramp presets now read the list's labels (was Standard, Blocks, Dense, Minimal).

## W3 — The docs reader on KOL components

Read 2026-12-03: `/docs` (plan 85) takes `kol-icons`, `kol-markdown` and the kol colour and font tokens (`src/docs/docs.css`), and 0 components from `kol-component`. The filter, the search field, the rail rows with their counts and chevrons, the top links, Open fxr, the cards and the outline are hand-built in `src/docs/Rails.jsx` and `src/docs/DocsPage.jsx`, carried over from Atlas's reader.

### 3.1 — Its controls are the app's
- The filter and the search are KOL `Input`; the left rail's rows `NavRow` with their counts; the rail's section heads and the outline's head `LabeledControlSection`'s; Open fxr a KOL `Button`; the top links the app's `TabsRow`. The markdown body (headings, prose, tables, code) stays styled by `docs.css`, which keeps only that.
- **Acceptance:** in `src/docs/`, 0 hand-built `<input>` and 0 hand-built `<button>` outside the markdown body; every route draws as before (the plan 85 link sweep: 119 docs, 0 broken links, 0 errors); `/` and ⌘K still focus the filter; the outline still follows the scroll; at 1440 and 390, 0 console errors.
- **Results, 2026-12-03:** built. `src/docs/Rails.jsx`: the filter and the search are KOL `Input` (md, the app's search field) with `Kbd` hints; the group heads and page rows fxr's `NavRow` with counts; section heads and the outline's head fxr's `LabeledControlSection`; the top links `TabsRow` (track, as Type's); Open fxr, Menu, the phone's search and Copy page KOL `Button`; the TocBar head a `NavRow`. `src/docs/DocsPage.jsx`'s front-page search is the same field. 0 `<input>`, 0 `<button>` in `src/docs/` but the code block's copy in the markdown body (`Blocks.jsx`). Sweep: 119 docs (120 with W4), 0 not found, 0 broken links, 0 errors; `/` and Ctrl K focus the filter; the outline moves from Effects catalog to Lighting (5) on scroll; a section tab goes to its first doc; at 390 0 px over the edge; 0 console errors at 1440 and 390. The open page's row has no accent bar now (NavRow's one state is hover, his ruling). Pictures: before `_local/tmp/045-working-pictures/068` to `073`, after `056` to `061`.

## W4 — Each feature's identity on one page

### 4.1 — Names and icons
- One doc in the docs' Shared section, "Names and icons": a block per feature (the screens in `SPACES`, and the File's parts: generative, effects, parameters, motion, type layers, export). Each block: its name, its icon and its address, drawn in the reader from `src/editor/nav/spaces.js` so they cannot drift; its main features in three to five lines; its lingo (each word and what it means: layer, patch, nib, knot, rail, preset …) and the words not used for it (sheet, panel, drawer for a rail; DS for KOL).
- **Acceptance:** the page lists every entry of `SPACES` with the same label and icon the app draws (a check script compares them); every feature block has a lingo table of at least 3 words; `pnpm docs:check` green; the page opens at `/docs/<its folder>/names-and-icons` with 0 console errors.
- **Results, 2026-12-03:** built. `docs/documentation/00-overview/02-names-and-icons.md`, at `/docs/overview/names-and-icons`: the words never used, then a block per screen of `SPACES` and per File part (Generative, Effects, Parameters and binding, Motion, Type layers, Export), each with three to five lines, a lingo table of 3 to 5 words and, where there is one, the words not used. A ```feature fence under each heading is drawn by the reader (`featureOf` in `src/docs/content.js`, `Blocks.jsx`) as the glyph, name, address and icon name from `SPACES`; a part takes its glyph from the docs' rail group (decided for review). `src/docs/names.check.mjs`: 11 screens and 6 parts, heading equal to the strip's label, lingo of 3 or more, every icon one of your icons (a planted label drift fails it). 17 identity lines drawn, each with its glyph; 0 console errors at 1440 and 390 (`_local/tmp/045-working-pictures/062`, `063`, `065`). `DS` sits in backticks in the never-used table, since the docs check retires the bare word.

## Order
1.2 (his) → 1.1 → 1.3 → 1.4. W2, W3 and W4 any time (W4 after W3, on its components). Docs: `docs/documentation/01-frame/01-app-strip-and-addresses.md` and `02-home-and-library/01-home.md` for W1; the effects and generative ASCII docs for W2, `docs/documentation/01-frame/01-app-strip-and-addresses.md`'s /docs note for W3, in the same change.
