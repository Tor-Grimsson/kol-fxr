# Plan — Figma follows the code after plan 91

**Raised:** 2026-12-03, the user, straight after plan 91 closed. Points verbatim: *"so what about figma, does it match code?"*, then, on the answer that nothing in Figma was touched: *"wrap that to /p"*.
**Status:** CLOSED — 2026-12-04, on his word. 1.1, 1.2, 2.1 and 2.2 built in `fxr--kol`. Left as written below: 3.1 (waits on tickets) and the law rulings under 2.1 and 2.2.
**Shape:** W › phase › list.
**Laws carried:** Figma is drawn from the live code, measured, never by eye (the KOL Figma protocol, `/kol-figma`). All Figma work runs through the Figma builder, in the background. Layout is fxr, every control is KOL. Nothing of plan 91's inline fixes goes into the KOL library until he has approved that fix's ticket.
**How a phase closes:** measurable acceptance line first; the frame's numbers read back from Figma and compared with the same numbers read from `vite preview` at 1440 by 900; a picture of the Figma frame beside the built screen in `_local/screenshots/`.

## What is known and what is not

- Plan 91 changed code only. No Figma file was opened, read or written during it, so every Figma frame of the screens it touched is behind the code.
- Not known: which Figma file holds fxr's screens, which of plan 91's screens have a frame there at all, and how far each is behind. Nothing below assumes an answer; 1.1 finds it.
- What plan 91 changed, screen by screen, is in `.kol/llm-plan/91-follow-the-reference.md` under Results and "The double check".

## W1 — Find what Figma holds

### 1.1 — The file and the frames — BUILT 2026-12-03

- Cause: Figma was not part of how plan 91's phases closed, so nothing recorded which frames a code change left behind.
- Find the Figma file or files that hold fxr's screens (the repo's context, the KOL library's pages, his recent files). If none is found, he is asked for the link; no file is made in its place.
- List every frame that draws one of plan 91's screens or parts: Home (header, Home menu, Create menu, the rail's foot), the File screen (switcher, left rail head, Pages and Layers, right rail, play menu, Preview, Present), the deck screen (slides rail, stage, notes, right rail, the New slide window), Type (tabs, left bar in both states, the Font tab, the edit view, info boxes, the dock, Layers, Transformations, Stroke).
- A screen with no frame is listed as missing, not drawn here.
- Acceptance: a table in this phase with one row per part: the Figma frame's name and node, or "none"; no row left blank.

**Built 2026-12-03.** The file is `fxr--kol` (uaSKxmR49yOgWg9c3fTwpi). Every screen is a `KolboxView` instance (fxr's master, `↳ 01 Frame`, set 14:926) whose `layout=editor` variant draws the Mac app's `TabsDocument` strip (40) over the body; the website draws no strip (`KolboxView.jsx`, Tauri only), so 1.2 compares the body under it, Figma y minus 40. Searched: both parts pages and all seven screen pages; no deck, Preview, Present or play menu frame anywhere.

| Screen | Part (plan 91) | Figma frame and node |
|---|---|---|
| Home | header (Home trigger and its row) | `Home` 57:9625, its `KolboxView` 49:1074, `Rail` Header slot |
| Home | Home menu | `Home, main menu` 49:2224, `Menu kolbox` 49:3047 (drawn as the old mark's main menu) |
| Home | Create menu | `Home, Create` 49:3454, `Menu kolbox` 49:4277 |
| Home | the rail's foot | `Home` 57:9625, `RailAccount` in the Rail's Footer slot |
| File | switcher | `Editor` 57:10465, `RailSwitcher` in 55:4554 |
| File | left rail head | `Editor` 57:10465, `RailHeader` in the left `Rail` |
| File | Pages and Layers | `Editor` 57:10465, two `LabeledControlSection` in the left `Rail` Body |
| File | right rail | `Editor` 57:10465, `RightRailTop` and three `LabeledControlSection` in the right `Rail` |
| File | play menu | `File, Play menu` 246:3938 in section `File, play` 246:3937 (Editor page) |
| File | Preview | `File, Preview` 246:4469 in `File, play` |
| File | Present | `File, Present` 246:4931 in `File, play` |
| Deck | slides rail | `Deck` 246:1973 in section `Deck` 246:1972 (Editor page): DeckNewSlide 242:8609, DeckSlideList 250:344 |
| Deck | stage | `Deck` 246:1973: DeckStage 246:13 |
| Deck | notes | `Deck` 246:1973: NotesBlock 242:8638 |
| Deck | right rail | `Deck` 246:1973: RightRailTitle 246:10, TemplateStyleCard 242:8689 |
| Deck | New slide window | `Deck, New slide` 246:3829: WindowNewSlide 245:139 |
| Type | tabs | none (the `Type` screen 52:12, in section 52:11, has no tabs) |
| Type | left bar, edit state | `Type` 52:12, left `Rail` (drawn as the old Letters and Glyphs lists) |
| Type | left bar, Font tab state | none |
| Type | the Font tab | none |
| Type | edit view | `Type` 52:12, `TypeCanvas` in the Stage slot |
| Type | info boxes | none |
| Type | dock | `Type` 52:12, `ToolRail` in the Toolbar slot |
| Type | Layers | none |
| Type | Transformations | none |
| Type | Stroke | none |

Missing, not drawn here (2.2 is his ruling): the deck screen whole, Type's Font tab and its left bar, play menu, Preview, Present.

### 1.2 — The difference, measured — BUILT 2026-12-03

- For each frame found, read its numbers from Figma and the same numbers from the built app, and write both beside each other: sizes, insets, radii, type size and weight, colours, the parts present.
- Plan 91's Measured tables already hold the code's side for most parts; they are re-read on the built app, not copied.
- Acceptance: for every frame in 1.1's table, a table of its parts with a Figma column, a code column and the difference; every row over 1px, and every part present in one and missing in the other, marked.

**Built 2026-12-03, before the redraw.** Code read on `pnpm build` then `vite preview` at 1440 by 900, dark (`_local/tmp/036-figma-follows-code/measure.mjs` and `dump.mjs`, output in `code.json`). Figma read by script from the frames' absolute boxes, y minus the 40 of the Mac strip (1.1). x, y, w, h in px from the screen's top left. **Over** marks a layout row more than 1px off; **one side** marks a part drawn on one side only; **ticket** marks a row that comes from one of plan 91's inline fixes to a KOL control (its foot table), left as the library has it.

Home, frame `Home` 57:9625 (header and foot), `Home, main menu` 49:2224, `Home, Create` 49:3454:

| Part | Figma | Code | Difference | Mark |
|---|---|---|---|---|
| switcher | 49 wide, 11 spaces | none (Home has no switcher, plan 88 1.1) | Figma only | one side |
| left rail x, w | 49, 240 | 0, 240 | x 49 | over |
| header h | 48 | 48 | 0 | |
| header content | `RailHeader`, title "Home" 11/550 | menu trigger: avatar 24 at 12,12, "Home", chevron; 96 wide, 32 high at 8,8 | the trigger and its avatar | one side |
| header label type | 11/550 | 13/550 | 2px size | ticket (2.5) |
| inbox button | none | 32 at 200,8 | code only | one side |
| search field | 8,48 in the rail, 223x32 | 8,48, 224x32 | 1 | |
| nav row pitch, label x | 32, 44 | 32, 44 | 0 | |
| Decks row | none | 7th row, at 320 | code only | one side |
| Trash label y | 384 | 416 | 32 (the Decks row) | over |
| foot h, chip | 48, chip 51x24 at 12 | 48, chip 47x24 at 12 | 4 w | ticket (1.2) |
| Home menu, what opens it | the switcher's mark | the Home trigger | different anchor | one side |
| Home menu x, y under trigger | 8, 44 | 8, 44 (4 under the trigger) | 0 | |
| Home menu w, radius | 196, 12 | 224, 13 | 28 w, 1 r | ticket (2.4) |
| Home menu head (avatar and name) | none | 224x108 | code only | one side |
| Home menu rows | Home, Actions, Landing, Chromes, Media, Sign in, Settings | Media, Library, Labs, Morph, Randomiser, Monitor, a line, Docs, Landing, a line, Settings | the rows | one side |
| Home menu row h, radius | 24, 6 | 24, 5 | 1 r | ticket (2.4) |
| Create menu x, y | 1158, 45 | 1158, 45 | 0 | |
| Create menu w, radius | 214, 12 | 222, 13 | 8 w, 1 r | ticket (4.1) |
| Create menu row h | 24 | 40 | 16 | ticket (4.1) |
| Create menu "New deck" row | none | 7th row | code only | one side |
| Create menu kind icons | plain icons 24 | the kind tiles 16, coloured (plan 91 3.1) | icon and colour | one side |

File, frame `Editor` 57:10465:

| Part | Figma | Code | Difference | Mark |
|---|---|---|---|---|
| switcher w | 49 | 49 | 0 | |
| switcher mark | 32 at 8,8 | 32 at 8,8 | 0 | |
| switcher rows | 11 spaces from y 57 | File, Home, Inserts from y 56 | 8 rows; y 1 | one side |
| switcher foot | Settings at 816 (860 body) | Settings at 856 (900) | 0 from the foot | |
| left rail head h | 65 | 64 | 1 | |
| head title, subtitle y | 13, 40 | 13, 41 | 1 | |
| head panel button | 32 at 248,8 | 24 at 249,12 | 8 size, 4 y | over |
| Pages header | 65 to 106, title 78 | 65 to 105, title 77 | 1 | |
| Pages add button | 24 at 256,74 | 24 at 257,73 | 1 | |
| Layers title y | 119 | 118 | 1 | |
| right rail x, w | 1200, 240 | 1200, 240 | 0 | |
| right top h | 88 | 80 | 8 | over |
| right top tabs track | 1205,48, 128x32 | 1204,44, 134x32 | 4 y, 6 w | over |
| right top actions (play, Export) | 1318,8, 114x32 | 1327,8, 106x32 | 9 x, 8 w | over |
| account chip | 51x24 at 1213,12 | 47x24 at 1212,12 | 4 w | ticket (1.2) |
| Page title y | 101 | 93 | 8 (the top) | over |
| Styles title y | 186 | 178 | 8 | over |
| Export title y | 227 | 239 | 12 (Styles is 61 high in code, 41 in Figma) | over |
| section title type | 11/550 | 11/550 | 0 | |
| dock | 431x48, 8 tools from 537 | the same 8, from 537 | 0 | |
| dock bottom gap | 20 | 20 | 0 | |
| play menu, Preview, Present | none | built (plan 91 9.1 to 9.3) | no frame | no frame |

Added 2026-12-03 from his second look at File (the rows above missed them):

| Part | Figma | Code | Difference | Mark |
|---|---|---|---|---|
| strip over the screen | a 36 high strip on Home and File | none | 36 | over |
| dock tools | two rules, a tool set not the code's | Select (menu), Frame, Pen (menu), Rect (menu), Text (menu), Hand (menu), a rule, Image, Crop | the tools | one side |
| rail toggle and plus glyphs | 24 | 16 | 8 | over |
| layer row icons, Page grid glyph | not the code's icons | the code's `kindIcon` and circles-grid | icons | one side |
| Home inbox glyph, top bar glyphs | 24 | 16 inbox, 20 settings and star | 8, 4 | over |

Type, `Type` 52:12 (the frame draws Type before plan 91 W12):

| Part | Figma | Code | Difference | Mark |
|---|---|---|---|---|
| switcher rows | 11 spaces | File, Home, Font home (`T`) | rows | one side |
| left rail head | title "Untitled 1" dropdown, "Not saved yet" | the file's split button 94x24 at 59,12, "Saved just now" with a tick | parts | one side |
| head panel button | 32 at 248,8 | 24 at 249,12 | 8 size | over |
| left bar | Letters list, Glyphs list (`Letters`, `Glyphs` titles) | the bar's choice (grid or list, 85x24 at 127,72), "All", a 4 column grid of glyph cells 56x63, search at the foot | the whole bar | one side |
| tabs | none | `TabsDocument` 911x28 over the canvas: Font, then one tab per string | code only | one side |
| edit view | the word in a plain canvas | ruler, metric lines with names at the right, the letter's points | parts | one side |
| info boxes | none | letter box 223x60 at 533,768, selection box 216x41 at 758,787, radius 8 | code only | one side |
| bar under the canvas | none | Preview 24 at 319,868, size stepper 88x24 at 1100,868 | code only | one side |
| dock | 4 tools (select, text, pen, shape) 202x48 | 6 groups (select, text, pen, knife, rectangle, hand), 13 buttons from 586 | parts | one side |
| right top | tabs Design, Animate | the same | 0 | |
| right sections | Metrics, Shape, Spacing (sliders) | Layers 88 to 197, Transformations 248 to 575, Stroke 575 to 756, Stroke letter 756 on | all four | one side |
| Layers | none | `TreeRow` "Version 1" with an eye, add, remove and duplicate | code only | one side |
| Transformations | none | seven groups, 327 high | code only | one side |
| Stroke | none | size, side, ends, corners, 181 high | code only | one side |

## W2 — Bring the screens' frames in step

### 2.1 — fxr's own layout — BUILT 2026-12-03 (two law rulings wait on him, see the foot of the table)

- Every difference from 1.2 that is fxr's layout (what sits where, sizes of fxr's own boxes, new parts such as the tabs in Type, the Font tab, the templates window, Inserts in the switcher) is redrawn in the screen's frame from the code's numbers.
- Controls in those frames stay instances of the KOL library's masters; no master is detached to make a number fit.
- Acceptance: after the redraw, 1.2's table re-read shows no row over 1px among the layout rows, and no part missing on either side.

**After the redraw, 2026-12-03.** Re-read by script in `fxr--kol` on the same boxes. Retired layers sit on `_trash` with a `_` prefix. Pictures, Figma left and the built app right: `_local/tmp/045-working-pictures/061` to `065`.

| Frame | Redrawn (node) | After: Figma against code | Mark |
|---|---|---|---|
| Home 57:9625, 49:2224, 49:3454 | switcher hidden in the KolboxView instances 49:1074, 49:2225, 49:3455: rail at 0, 240 wide | 0 | |
| | head: `MenuTrigger` lg with avatar, "Home", chevron in the RailHeader Title slot (197:16244 and its two copies) | 8,3 133x42 against 8,8 96x32 | ticket (the Home trigger) |
| | inbox: `Button kolbox` ghost iconOnly, inbox glyph, in Actions | 24 at 207,12 against 32 at 200,8 | limit: the library's kolbox Button has no lg size |
| | Decks `NavRow` 197:9526 in the `HomeRailNav` master 83:12498 | rows at 90 to 410, all 0 | |
| Home menu 49:3047 | `MenuHead` 197:16739 "Home"; rows Media, Library, Labs, Morph, Randomiser, Monitor, line, Docs, Landing, line, Settings… | head 76 against 108; w 196 against 224 | ticket (2.4) |
| Create menu 49:4277 | "New deck" row 197:16987 | y 45, 0; density, w, radius | ticket (4.1) |
| File 57:10465 | switcher File, Home, Inserts in KolboxView 55:4554 | rows at 57, 97, 137 against 56, 96, 136 | |
| | head panel button: `Button kolbox` ghost iconOnly 196:1299 | 24 at 248,12 against 249,12 | |
| | right top: `RightRailTop` master 79:2159 Row slot fixed 32 | top 80 against 80; Page title 93, Styles title 178, both 0 | |
| | tabs track | 1205,44 128x32 against 1204,44 134x32 | control-internal width, ticket |
| | actions (play, Export) | 1318 115 wide against 1327 106 | ticket (1.2, the account chip beside it) |
| | Styles section open, its empty Rows slot hidden | 57 high against 61, Export at 222 against 226 | limit: an empty slot keeps 24 and an instance cannot lower it |
| | strip removed; dock: `ToolRail` rule 5 off, tools as the code | 0 | |
| | rail toggle, Pages plus, fold, Page grid, two right rail plus: glyphs 16; toggle glyph panel-left | 0 | |
| | layer row icons and the Page grid glyph set to the code's | the Logo row keeps polygon | limit: the library has no `shapes` icon |
| | layer rows: `LayersRow` 71:4528 set to 24 high (plan 91 6.4: fill 24, pitch 32 with the list gap 8) | names at 159, 191, 223, 255 against 158, 190, 222, 254 | 1 |
| | layer row type and icon ink | 12 at full ink against 11 and the dim ink | ticket (plan 91 6.4, `TreeRow list` type and weight) |
| | Layers fold chevron hidden at rest (`chevron` off); the code shows it on hover | none against none | 0 |
| Home screens (7) | strip removed; inbox 16; top bar settings and star 20 | 0 | |
| Type 52:12 | switcher File, Home, Font, with File lit as the built app opens Type (the Font tab screen the same); head panel button 197:18390, panel-left 16 | 0 | |
| | dock's pressed tool: `TypeDock` master's pressed tile bound to fxr `accent/primary` and `accent/on-primary`, as File's dock | blue 12,140,233 against the same | 0 |
| | "Expand stroke" at the rail's foot | cut by the screen at Width, where the app's rail ends at 900 | 0 |
| | new masters in section `Type screen parts` 210:9137 on Panels: GlyphCell, LabelDot, TypeLeftBar (font true and false), TypeTabs 210:9168, TypeStage, LetterBox, SelectionBox, TypeDock, CanvasZoom, TypeFontView 224:7704, TypeLayers 227:8257, TypeTransformations 227:8423, TypeStroke 227:9045, TypeLetter 227:9318 | | |
| | tabs | 289,0 911x28 against the same | 0 |
| | left bar choice | 126,73 86x24 against 127,72 85x24 | 1 |
| | info boxes | letter 533,768 223x60, selection 758,787 216x41, both as code | 0 |
| | size stepper | 1100,868 88x24 as code | 0 |
| | dock of 6 groups | 578,840 333x48, buttons from 586 | 0 |
| | right sections: Layers, Transformations, Stroke, Stroke letter titles | 101, 261, 588, 769 against the same | 0 |
| | Layers row: eye, "Version 1" | 1213,135 and 1237,137 against 1212,135 and 1236,137 | 1 |
| | edit view: the Dylgjur outlines, metric lines and names, the letter's points | drawn | |
| | ruler | none | limit: Figma draws no ruler |
| | step fields, origin picker, effect row | the library's Input number, OriginPicker at its smallest, no field Button | ticket (Input bare, OriginPicker xs) |
| Type, Font tab 231:3072 (new section `Type, Font tab` 231:14158) | one screen per state, as the file draws Home: left bar font true, Font tab lit, `TypeFontView` grid, right rail Layers and Stroke letter, no dock | layout 0 | |
| | the inactive tab shows its close, the label swatches are squares | control-internal | ticket (TabsDocumentTab, the swatch) |
| Deck, play menu, Preview, Present | none | none | drawn in 2.2 |

Audit on every touched root (210:9137, 24:111, 52:12, 231:3072, 57:10465, 57:9625): 220 instances, 0 unlinked, 0 renamed, page setup rows clean. Five errors wait on his ruling, each where the code is the source: `raw-label` on SelectionBox X and Y (the code is a Key span beside the number, `src/typelab/views/InfoBoxes.jsx`), and `list-no-gap` on the three TypeLeftBar lists (the code is `flex flex-col` with no gap, `src/typelab/LeftBar.jsx`). Laws 5 and 16 say otherwise; copying the code wins until he rules. Invalid assets on Frame, Panels and _trash: 191 components, 0 unused properties, 0 corrupt names. Nesting by key: 189 checked, 189 passed. Pictures: `_local/tmp/045-working-pictures/064` (File), `065` (Type), `066` (Type, Font tab). Closing pass 2026-12-04: the three `list-no-gap` errors are settled: the code follows plan 91's measured reference (Glyphs' left bar rows touch). `raw-label` X and Y stay: the library LabeledControl cannot reach the measured row (its control slot is at least 24 high against 16, its label is 10 Medium against 11 Regular), so SelectionBox keeps the text beside the Input.

Last pass, re-run 2026-12-04 on 57:10465, 52:12, 231:3072, 210:9137 and 71:4528: 214 instances, 0 unlinked, 0 renamed, the same five errors: list-no-gap on three left bar lists settled (the code follows plan 91's measured reference), raw-label X and Y left (LabeledControl cannot reach 16 high, 11 Regular) and nothing new. Invalid assets on Frame, Panels and _trash: 191 components, 0 unused, 0 corrupt. Nesting by key: 190 checked, 190 passed. The Font tab screen lights File and the T together, as the built app does.

### 2.2 — Screens with no frame — BUILT 2026-12-04

- His ruling: "get it done entire plan". Drawn in `fxr--kol` on the Editor page, one screen per state, 1440 by 900, in two new sections beside Screens: `Deck` 246:1972 and `File, play` 246:3937. fxr's own boxes are new masters in `Deck and play parts` 242:8590 on Panels.
- Acceptance: each screen measured from the built app (`_local/tmp/036-figma-follows-code/w22/*.txt`) and drawn from library instances and those masters; every difference left is a ticket or limit row below.

Measured, built app at 1440 by 900 (screen px):

| Part | Built |
|---|---|
| New slide split | 65,80 208x24, 1px kolbox line, r5; plus 248,81 24x22 behind a 1x22 rule; chevron 8 |
| slide row | tile 57,120 224x122 r8, number 57,128 28x16 13/400, thumbnail 85,128 188x106; list px 8 pb 16 |
| right rail top | bar 48, tab row 32 (TabsRow md, tabs at y 52), 8 under it; "Slide 1" 13/550 at 1216,105 |
| Template style | h3 1216,150; tune 16 in 24 at 1408,146; card 1216,182 |
| Background | track 1216,291 208x24 fg-06 r4; picked cell panel r4; glyphs 16 |
| play menu | 1201,44 175x64 r12; tick 12 at 1219; glyphs 16 at 1241; labels 11/450 at 1265; keys 11/450 |
| Preview | window 305,16 320x440 r14 14 0 0; head 40; four 24 buttons, glyph 16; output 305,56 320x400 white, poster drawn at 320 |
| Present | black 1440x900; bar 0,0 1440x48 panel; slide 360,0 720x900 over the bar and the counter; account 1289,12 47x24; settings 1352,8 and fullscreen 1400,8, 32 with 16 glyphs; Restart 1323,862 105x30 r10 panel, glyph 14, 12 type, "R" 12/450 muted |

After, Figma against built (pictures `_local/tmp/045-working-pictures/067` to `071`, Figma left):

| Item | After | Left |
|---|---|---|
| 1 New slide split | DeckNewSlide now pads 16 round an outlined Split 208x24; at 65,81 | chevron 12 against built 8: law 9 |
| 2 slide tile | DeckSlideList px 8 pb 16; DeckSlideRow pads 8 8 8 0; tile at 57,121, thumbnail at 85 | 1 |
| 3 right rail 7 higher | cause: RightRailTop's 8 under a handed row (`RightRail.jsx` pb-2) missing; set on the deck screens' RightRailTop, top now 88, "Template style" at 150 | tabs and zoom at y 52 as built (4 above the tab row). x: tabs 1205 against 1208, zoom 1374 against 1383: waits on ticket, the library TabsRow md and Dropdown kolbox are 3 narrower inside and 9 wider (58 against 49) than the code's; title text 2 high |
| 4 Background choice | first segment pressed as the library draws it (fill override removed), all three glyphs swapped to 16 IconLoaders | waits on ticket: kolbox joined ButtonGroup draws its pressed cell in the accent, and its pressed variant does not take the glyph property (swapped by hand) |
| 5 tune glyph | a 16 IconLoader with settings-sliders, at 1412,150 as built | 0 |
| 6 tile thumbnails | Deck name, Date, Title, Subtitle drawn from `layouts.js` and `slideDoc.js` at 180/1920: Title 22.5 Inter Extra Bold, upper, tracking -3.5 %, line 0.84 at 9,56; chrome mono upper 6 % | 0 |
| 7 play menu | Preview row on the checked variant with its tick hidden, so both glyphs sit at 1241; glyphs 16 | waits on ticket: MenuRow kolbox sets label and keys 12/400, built 11/450 |
| 8 Preview stage | PosterOutput 250:348 (wordmark and tagline from `starters.js`) drawn into the output at 320 | tagline at the built y 330, box 139 high (two lines at 0.95), set in PosterOutput so Preview and Present both follow: 0 |
| 9 Preview head glyphs | the four head glyphs swapped from resized 24 glyphs (1.5 stroke kept, so heavier) to 16 IconLoaders, centred in each 24 button | glyph ink: the code draws them muted, the library Button kolbox at full ink: waits on ticket |
| 10 top bar play | back to play | 0 |
| 11 Present stacking | order bar, counter, slide (PosterOutput at 360,0), Restart; the slide covers the bar's middle and the counter as built | 0 |
| 12 Present chrome | AccountMenu as the rail's (the library compact one retired to `_trash`); settings and fullscreen swapped to 16 IconLoaders in their 32 buttons; Restart glyph 14 at 1333; the bar's title and chevron lie under the slide, as built, and no T chip is drawn | AccountMenu 51 against 47 (4); Restart has no "R": waits on ticket (Button has no trailing key slot) |

Audit, 2026-12-04, on 242:8590, 246:1972 and 246:3937 (Frame and Panels counted as master pages): 38 instances, 0 unlinked, 0 renamed, section style clean on all three. `row-selected-filled` on DeckSlideRow selected=true, oq/40 as `DeckScreen.jsx` draws it, where law 16 says fg/12: settled, the code follows plan 91's measured reference (Figma Slides' selected slide backing, the grey 117). Closing pass re-run: 38 instances, that one settled error, nothing else. Invalid assets on Panels and Editor: 185 components, 0 unused, 0 corrupt. Nesting by key: 32 checked, 32 passed (a rectangle named `Rule` in DeckNewSlide renamed `divider`). Pictures 067 to 071 retaken after the fixes.

## W3 — The controls plan 91 fixed inline

### 3.1 — Library masters follow approved tickets only — PARKED: waits on his approval of each ticket

- Plan 91's foot lists the inline fixes to KOL's controls (the Home trigger, the menu density, the account chip, the right rail's field type, section title weight, button and field radius, the flyout's row, and the rest). Each becomes a library change only when its ticket is approved and KOL ships it; then the master is redrawn from KOL's published numbers, not from fxr's override.
- Until then the screen frames show the control as the library has it, and 1.2's table marks those rows "waits on ticket" so the gap is a known one.
- Acceptance: for each approved ticket, the master's numbers read from Figma equal the published control's numbers read from a page that uses it, within 1px; the rows marked "waits on ticket" in 1.2 fall to none as tickets land.

## Order

1.1, then 1.2, then 2.1, then 2.2. 3.1 ticket by ticket.

## Results

- 1.1 and 1.2 built: the frames are in `fxr--kol`, the difference is measured in 1.2's table.
- 2.1 built. Home, the Home menu, Create, File and Type follow the code within 1px; what is left is a ticket row or a Figma limit (the kolbox Button has no lg, an empty slot keeps 24, no ruler, no `shapes` icon).
- Type is drawn from new masters in `Type screen parts` on Panels, with the Font tab as its own screen. Two law rulings wait on him: the info boxes' X and Y labels, and the left bar lists with no gap, both as the code has them.
- The rails stay 240, as the code; law 6 says 264 and 360.
- 2.2 built: Deck, Deck with New slide, the play menu, Preview and Present are drawn in the sections `Deck` and `File, play`, from masters in `Deck and play parts` on Panels. Left: ticket rows (the Background pressed look, MenuRow type, Restart key, tab and zoom x, AccountMenu width) and DeckSlideRow's selected fill, settled as the code (plan 91's measured reference).
