# Plan — Decks: slides as an fxr file kind

**Raised:** 2026-12-03, the user. Points verbatim: *"ok I was thinking about pulling in one more app, the slides/presentations app? something that was started here: https://www.figma.com/design/265LaCcBZ2rPxdtWr2fEn2/◇ kol-ds-ui--presentation … I think its in kol-ds-ui code? scope that?"*, then on a Figma Slides deck he made for a client: *"we could take aim from slides, heres a deck I made for a client a few years ago"*, *"dont need to copy it, just for reference"*, *"wrap to /p"*. My proposal before it (source into fxr as a file kind, chrome rebuilt on fxr's frame) stood unanswered; this plan carries it.
**Status:** BUILT — 2026-12-03. Open: his word on 4.1 (the starter layouts, `_local/tmp/045-working-pictures/074-plan89-starter-layouts.png`).
**Shape:** W › phase › list.
**Laws carried:** Figma Slides is the reference for where things live (his deck shown in it); the client deck is reference only: no client name, logo, words or colours in fxr. kol-deck's Olina layouts and Voyager sample are client material: not carried in. The editor's way (ARCHITECTURE §2): editor work is source here; kol-deck's source is copied into `src/deck/`, and kol-ds-ui's package stays as it is (nothing deleted there). KOL first: fxr's frame, rails and rows, as Type and Write. A deck is a file: made with Create, kept in Home's files.
**How a phase closes:** measurable acceptance line first; `pnpm build`, `pnpm checks`, `pnpm docs:check` green; Playwright on `vite preview` at 1440 by 900 (390 by 844 where a phase names the phone).

## What there is, read 2026-12-03

| | |
|---|---|
| kol-deck | `kol-ds-ui/packages/deck/`, `@kolkrabbi/kol-deck` 0.4.1, about 2,200 lines: `slideDoc.js` (a slide is a 1920 by 1080 stage with text, image and rule layers; a deck `{ slides: [{ id, doc }] }`; its own note: "kol-fxr's compose editor cut to what a deck needs"), `DeckEditor`, `SlideStage`, `SlideInspector`, `SlideRenderer`, `SlideThumb`, `Decks` and `DecksCatalog`, `DeckSettings`, `DeckFile`, `useDeckHistory`, `snap.js`, `layerOps.js`, `webFonts.js`, `slideExport.js` (PNG, PDF via `pdf-lib`, PPTX via `pptxgenjs`, `.deck.json`) |
| Its app | `kol-ds-ui/apps/presentation-hub` (AppHub around kol-deck); `apps/presentation`, named in its README, is gone |
| Its Figma | file `265LaCcBZ2rPxdtWr2fEn2`: 7 desk screens (blank deck, deck list, a deck open, File window, Deck settings, Add slide with 15 layouts, Present) and 4 hub screens, one on the phone; drawn as boxes and text, not KOL components: a picture, not a spec |
| His reference | Figma Slides: the slides listed down the left rail, numbered, with sections that fold; New slide (a menu) and a plus over them; the slide on the canvas; presenter notes under it; the right rail with Design and Animate and the zoom, then Slide, Template style (its fonts and colours), Background (solid, gradient, image; a colour), Selection colours; the dock with Select, shapes, Text, comment, components, and the slide and grid views |

## W1 — A deck is a file

### 1.1 — The model and its exports come in
- kol-deck's model, renderer, history, snap, layer ops, web fonts and exports copied into `src/deck/`, with their check scripts; React and KOL imports set to fxr's own.
- **Acceptance:** `src/deck/` builds; a check script makes a deck of 3 slides, exports PNG, PDF, PPTX and `.deck.json`, and reads the JSON back to the same deck.
- **Results, 2026-12-03:** 8 files copied into `src/deck/` from kol-deck 0.4.1, each with a head comment naming its source; client names taken out of their comments, no code changed; no KOL import to repoint. `pdf-lib` 1.17.1 and `pptxgenjs` 4.0.1 pinned exact (kol-ds-ui's lock). `node src/deck/deck.check.mjs`: 3 slides, `.deck.json` round-trips deep-equal, 3 SVGs at 1920 by 1080, PPTX of 3 slide parts (56,570 bytes). PNG and PDF need a canvas, so proved in Chrome on the source (Playwright): PNG 1920 by 1080 with the PNG signature, PDF of 3 pages read back by pdf-lib. `pnpm -s build`, `pnpm -s checks` (52 check files) and `pnpm -s docs:check` (134 docs) green.

### 1.2 — Decks in Home
- A new file kind: Create › New deck makes one; Home's rail gains a Decks place that lists them (its icon from the one list of screens); a deck opens at `#/deck/<id>`; `SPACES` gains Deck.
- **Acceptance:** Create › New deck adds a file to Recents and opens it at `#/deck/<id>`; Decks lists only decks; the deck survives a reload; Home's file rows show its kind's icon.
- **Results, 2026-12-03:** at 1440 on `vite preview`: Create › New deck opened `#/deck/<id>`, the file stored as `mode: 'deck'` with 1 slide and a cover; slide 1 drawn fitted at 1295 by 728 (16:9); after a reload the same address drew it again; Recents listed it with the presentation glyph; Decks listed 1 row, kinds `deck` only; 0 console errors. Deck tile in `SPACES` (`presentation`), Decks place after Tuner, `/deck` in Home's FILE_SCREENS, the library keeps `deck`, the one door opens `#/deck/<id>` (openFile check 9 of 9). `src/deck/DeckScreen.jsx` is the placeholder (slide 1 in EditorShell, autosave a second after a change). Docs: `docs/documentation/19-decks/` and the lists in frame, overview, Home, Create and a file. Shots `_local/tmp/045-working-pictures/075` to `079`.

## W2 — The screen, aimed at Figma Slides, on fxr's frame

### 2.1 — The slides rail
- The left rail: the deck's name as the project split button (as Type's), then New slide (a menu of the starter layouts) and a plus, then the slides as numbered thumbnails; a section folds the slides under it; drag to reorder; the slide on screen lit.
- **Acceptance:** at 1440, a deck of 8 slides lists 8 numbered thumbnails; a drag moves slide 3 to 1 and the numbers follow; a section folds and unfolds its slides; New slide adds one after the slide on screen.
- **Results, 2026-12-03:** at 1440 on `vite preview`, a seeded deck of the 8 starter layouts: 8 thumbnails numbered 1 to 8; a drag of slide 3 onto slide 1 stored slide 3 first, numbers still 1 to 8; Add section on slide 4 drew its head, a press folded the rail to 3 thumbnails and back to 8; New slide › Quote on slide 2 stored 9 slides with the quote at 3 (5 layers), ringed on screen. 0 console errors. Model: `section` on the slide that starts it, `name` and `notes` on the slide, `fonts` on the deck (`deckFiles.js`, `deckOps.js`, `deckOps.check.mjs`). New slide lists `layouts.js` only, so Blank shows once. Shots `_local/tmp/045-working-pictures/080`.

### 2.2 — The stage and the dock
- The slide drawn at the canvas's centre, fitted; the dock with Select, shapes, Text, image, and the slide and grid views (grid: every slide as a tile); the zoom menu as Type's.
- **Acceptance:** Text on the dock then a press on the slide adds a text layer there; the grid view draws one tile per slide and a press on one opens it; Zoom to fit fills the stage.
- **Results, 2026-12-03:** Text, a press at the slide's centre: one text layer, centred at 960 by 540, typed "Hello deck" on the slide; grid view drew 9 tiles for 9 slides, a press on tile 5 opened slide 5; Zoom to 200% drew the slide 3840 wide, Zoom to fit 815 wide in a room 815 wide (48 round, 64 more for the dock). Editing is kol-deck's SlideStage (pick, Shift-pick, move with snap, resize, rotate, nudge, delete, duplicate, copy, paste, undo) on fxr's SelectionOverlay, in `DeckStage.jsx`. Shots `081`, `082`.

### 2.3 — The right rail
- Design and Animate tabs and the zoom (Animate PARKED, see 2.5). In Design: the slide (its name), Template style (the deck's two fonts and its colours, edited in a window), Background (solid, gradient or image, and its colour), Selection colours (every colour the picked layers use, each editable); a picked layer adds its own section (text: font, size, weight, tracking, line height, case, align; image: fit; rule: colour, stroke).
- **Acceptance:** changing Background's colour redraws the slide and its thumbnail; changing a Selection colour changes it on every picked layer; Template style's fonts change every text layer that uses the deck's fonts.
- **Results, 2026-12-03:** Background colour 3355AA: stage and thumbnail both rgb(51, 85, 170); two of three grey-400 texts picked, Selection colour FF3366: both picked changed, the third kept grey-400; Template style › Sans to Fraunces: 14 text layers Fraunces, 0 left on sans, 25 mono untouched, `fonts` stored. Animate dimmed (2.5 PARKED). `DeckSections.jsx`. Shots `083` to `085`, light theme `088`.

### 2.4 — Presenter notes
- A rail under the stage holds the slide's notes, its edge dragged as the other rails'; notes are kept with the slide and shown in Present.
- **Acceptance:** notes typed on slide 2 are on slide 2 after a reload and draw in Present's notes view; the rail resizes and keeps its size.
- **Results, 2026-12-03:** notes typed on slide 2 read back on slide 2 after a reload and drew in Present's notes view (N); Escape left Present. The rail dragged from 120 to 204 high and was 204 after the reload (`--kol-kolbox-notes-*` in kolbox.css, `useRailResize` side `bottom`). Shots `086`, `087`. Gates: `pnpm -s build`, `pnpm -s checks`, `pnpm -s docs:check` (139 docs) green; docs `19-decks/03` to `06`.

### 2.5 — Animate — PARKED: slide transitions and builds wait until the deck works.

## W3 — Present and export

### 3.1 — Present
- Present opens the deck full screen from the slide on screen; arrows, Space and a click step; Escape leaves; a notes view on a second window or the same one.
- **Acceptance:** Present from slide 3 draws slide 3 full screen; Right Arrow draws 4; Escape returns to the editor on 4.
- **Results, 2026-12-03:** `src/deck/Present.jsx` built, not yet wired into the screen (DeckScreen is the other agent's), so proved on a harness page outside src (`_local/tmp/019-plan89-w3/harness.html`, built with the app on `vite preview` 4798, Playwright at 1440): opened from a click on slide 3, the root went full screen (Fullscreen API true) and drew "Slide 3" fitted at 1440 by 810; Right Arrow drew "Slide 4"; N showed the notes view (slide 4 smaller, `04 / 05`, its notes, slide 5 next); End 4, Home 0, a click 1, Left Arrow 0; Escape on slide 4 called `onExit(3)` once (0-based) and left full screen. Notes view on the same window only, no second window. Shots `_local/screenshots/090` to `092`.

### 3.2 — Export
- The project menu's Export: PNG (the slide or all), PDF, PPTX, `.deck.json`; Open file reads `.deck.json` back.
- **Acceptance:** each export downloads a file of its kind; a PPTX of 3 slides opens with 3 slides (read back by a check script); a `.deck.json` opened from Home's Create › Open file draws the same deck.
- **Results, 2026-12-03:** `src/deck/exportRows.js` gives the project menu's five rows (not yet in the menu, the screen agent wires them). On the harness each row downloaded its kind: PNG this slide (`Harness-deck-03.png`, PNG signature), PNG all slides (5 PNGs, one download each: no zip library is a dependency, pptxgenjs's own jszip is not added), PDF (`%PDF`), PPTX (zip, 5 slide parts read back), deck file (`.deck.json`, kol-deck's `kind: 'kol.deck'` shape). `deck.check.mjs` extended: PPTX of 3 slides reads back 3, the five row labels, the deck name made safe, a `.deck.json` read back by Open file's parser (`deckFromFile`) to the same deck. Open file: `readPortable` hands a `kol.deck` file to `deckFromFile` and `fileSpec`; in the app on preview, Create › Open file of the downloaded `.deck.json` opened `#/deck/<id>`, stored `mode: 'deck'`, name kept, slides identical, "Slide 1" drawn. Home.jsx unchanged. Shot `_local/screenshots/093`. Doc `docs/documentation/19-decks/02-present-and-export.md`. `pnpm -s build`, `pnpm -s checks`, `pnpm -s docs:check` (135 docs) green.

## W4 — fxr's own starting points

### 4.1 — Starter layouts — TALK
- fxr's own layouts in place of kol-deck's client set (cover, section, text, two columns, image, quote, end, blank, as a first list), in fxr's fonts and colours, drawn for his pick before they are built.
- **Acceptance:** his word on the set; then New slide lists exactly that set and each adds its slide.
- **Results, 2026-12-03:** a PROPOSAL waiting on his word, not wired anywhere. `src/deck/layouts.js` holds the 8 (Cover, Section, Text, Two columns, Image, Quote, End, Blank) on one grid (margin 96 all round, 12 columns of 100 with 48 gutters), in the deck's sans and mono voices and the grey ramp only; `src/deck/layouts.check.mjs` green (8 layouts, unique slugs, all 34 layers on the stage, every colour a ramp token). Contact sheet: `_local/tmp/045-working-pictures/074-plan89-starter-layouts.png`.

- **Results, 2026-12-03 (joining W2 and W3):** a gradient or picture ground now exports: `slideToSvg` draws it (PNG, PDF, the file's cover), and the PPTX takes the picture as its ground and a gradient as its first colour (pptxgenjs has no gradient ground).

## Parked at the milestone, 2026-12-03
- **4.5 Labels — TALK:** the labels written without him: the slide menu's Duplicate slide, Delete slide, Add section, Remove section; "Section" as a new section's name; "Presenter notes" as the placeholder.
- **4.6 Pictures — PARKED:** pictures are kept in the file as data URLs, up to 1920 wide; a deck of many could outgrow local storage. Move them to the media store when a deck first hits the ceiling.
- **4.7 PPTX gradient — PARKED:** pptxgenjs has no gradient ground, so a PPTX takes a gradient as its first colour.
- **4.8 Phone search — PARKED:** the phone search's Designs filter (`ScreenSearch.jsx`) still lists decks; phone code is frozen until plan 81.

## Order
1.1 → 1.2 → 2.1 → 2.2 → 2.3 → 2.4 → 3.1 → 3.2; 4.1 (his) before New slide's menu is final. Docs: a new `docs/documentation/` folder for Decks (its screen, slides, the rails, Present, export), Home's places and Create rows, the app strip's list of screens, all in the same change.
