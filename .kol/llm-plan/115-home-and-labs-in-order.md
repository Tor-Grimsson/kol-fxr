# Plan — Home and Labs in order

**Raised:** 2026-12-21, his walk of Home, Library and Labs. Points verbatim: § Points at the end; pictures in `_local/tmp/071-plan115-his-pictures/`.
**Status:** closed 2026-12-21, every phase built on its acceptance line; one look in light and dark at the close (Home, Library, Labs). KOL source edits ride the link, unpublished until his yes.
**Shape:** W › phase › list.
**Laws carried:** KOL parts are fixed in kol-ds-ui's source through the link, unpublished until his yes. fxr owns engines only. Never delete: out of the tree means `_local/retired/`. Rail, never panel. His copy stays verbatim.
**How a phase closes:** on its measurable acceptance line. One browser look when the plan closes, light and dark.

## W1 — KOL fixes, in kol-ds-ui's source

### 1.1 — Search field stays put (P1) — ✅ built 2026-12-21
- The popover lies 8 left of the field, which is 8 from the screen edge; PopoverPanel's 4 screen margin pushed it right, and the field with it.
- Fixed in kol-ds-ui source (`packages/component/src/utilities/Popover.jsx`): `over` may touch the screen's left edge. fxr reads it through the link; unpublished.
- Measured at 1440 by 900, light and dark: field 8, 48, 32 high, glyph 20, 56, text 44 closed and open; the field widens to the right only.
- Acceptance: the field's input box measures the same x, y, width and height (±0 px) closed and open, light and dark.


### 1.2 — Rail head at full ink; hover adds only a ground (P2) — ✅ built 2026-12-21
- kol-theme `kol-components-organisms.css`: `[data-home-head]` buttons take `--kol-fg-emphasis` at rest and hovered; the trigger's hover ground through `--kol-btn-tone-bg` (menu triggers force it with !important). Measured: 255 rest and hover dark, 0 light; hover ground 66 dark, 238 light.
- Home trigger and theme button: full ink at rest, hover is a background.
- Acceptance: text and icons have opacity 1 and one colour at rest and hovered; only the background changes.

### 1.3 — A colour picker opens at its field (P16) — ✅ built 2026-12-21
- Two causes in kol-component: ColorInputRow anchored the picker to the rail's edge, not the field; PopoverLayer shrank a beside-window to 160 near the screen bottom instead of moving it up. Now anchored at `[data-fill-row]`, and the window moves up to fit, shrinking only past the screen's height.
- Measured in Labs' Halftone: gap 8 px to the field, window 458 high whole (was 160, 108 px off).
- Acceptance: the picker's edge is within 8 px of its field, in the right rail and in the effect window.

### 1.4 — The effect window shows every row (P14) — ✅ built 2026-12-21
- Cause: KOL's PopoverEffect capped its window at 480 (`max-h-120`) and scrolled the rest. The cap is gone; with 1.3's fix the window moves up to fit and scrolls only past the screen's height.
- Measured in the Editor at 1440 by 900: Halftone Dither's window 528 high, no scroll, every row shown.
- Find the cause first (fxr's size or KOL's window), fix it where it lives.
- Acceptance: at 900 high every row is reachable and none is cut at an edge.

## W2 — Home: places and kinds

### 2.1 — The places list (P3) — ✅ built 2026-12-21
- `pages/Home.jsx`: PLACES are Recents, Drafts, Filetypes, All folders, User, Trash (Settings stays, it opens the window). Filetypes is every file with the Type filter; User is every file outside Drafts. The kind views stay reachable by `#/home?place=<kind>`.
- Sync is unchanged: every file still syncs when signed in; Drafts kept off the account is a later step.
- Recents, Drafts (this device, unsaved), Filetypes (every kind as a filter), All folders (folders only), User (the account's synced files), Trash. The nine kind rows go.
- Acceptance: the rail lists exactly those six, in that order.

### 2.2 — Trash empties after 30 days (P3) — ✅ built 2026-12-21
- `files/places.js` `expiredTrash()`; Home deletes those files when it opens. Checked: a file trashed 31 days ago gone, one 29 days ago kept.
- Acceptance: a file trashed 31 days ago is gone on load; one trashed 29 days ago is not.

### 2.3 — The kinds: one LYR, one Labs (P4, P5, P8) — ✅ built 2026-12-21
- Create: Design, Labs, Document, Deck, Type; More: New patch, New FX, New LYR. "New from Generate" and "New from Tune" left Create, the main menu's Chromes and Labs' File menu (the Editor's in-file "New from Generate" stays: a tool inside the file).
- `files/kindIcon.js`: randomiser and morph tiles are Labs' (keyframe, purple); LYR orange. `files/openFile.js`: randomiser and morph files open in Labs (UrlIntents loads the morph in any chrome). Home's Type filter lists them as Labs.
- Create has one LYR row; Generate and Tune are reached inside LYR. LYR gets its own colour.
- Motion becomes Labs: one kind, one place under Filetypes, one Create row. Morph is a function inside a Labs file; Randomiser is Labs on the phone.
- Acceptance: Create has one LYR and one Labs row; no two kinds share icon and colour; old Randomiser and Morph files open as Labs files.

## W3 — Library

### 3.1 — Library files act like Home's (P6, P7) — ✅ built 2026-12-21
- kol-shell: CatalogHome's selection moved unchanged into `CatalogListing.jsx`; CatalogHome and CatalogLibrary both draw it (`selected`, `onSelect`, `onDelete`). CatalogFile's actions sit beside the name.
- fxr `pages/Library.jsx`: selection, star (places store), the menu Rename, Settings, Duplicate, Star, Delete (no Move to: a shipped file lives in no folder; Duplicate makes it yours).
- Checked: Cmd-click picks 2 in grid and list, the star turns yellow, the file page's Open and Duplicate at y 95 of 900; Home still selects a Shift range of 4.
- Library draws Home's rows and cards. On a file's page, Open and Duplicate sit beside the title.
- Acceptance: on every tab a click selects, the star toggles, the menu matches Home's; at 1440 by 900 Open and Duplicate show with no scroll.

## W4 — Labs wears the Editor's chrome

The cause behind P9 to P13, P15, P18 and P19: `pages/Labs.jsx` builds its own rails, dock and tabs; the Editor's are KOL's EditorShell with fxr's LeftRail, RightRailTop and ToolDock.

### 4.1 — One chrome (P9, P10, P13, P15, P18, P19) — ✅ built 2026-12-21
- Left rail: the Editor's (`ui/layerRows.js` holds the Layers rows both draw), the name, its place (a saved file's folder, a link to `#/home?place=<id>`), Pages, Layers. The catalog rows left it.
- Right rail: `RightRailTop zoom play`, the same seven parts as the Editor's (Account, Present, Play options, Export, Design, Prototype, Zoom); the head reads Effects or Generative with the kind; Theme, Invert, Palette, Rolls, the roll buttons and the Roll tab left the desk (the seed stays).
- Foot: kol-shell's Transport alone, then the dice (`labs/Transport.jsx` LabsDice in KOL's ToolRail): a press rolls settings, the arrow lists Roll settings, preset, category, type, each scope and Reset; checked, a roll changes the values.
- Color Modes: Tools in Labs' menus opens it (checked); the Editor and LYR (an Editor file) have it. FX (his yes 2026-12-21): Tools › Color Modes colours the selected effect's colour fields, a dither's palette colours included (`src/fx/ColorModesFx.jsx`); checked, Apply to layer turned the dither's black and white to the palette's.
- Left rail: the file head (name, real folder, click goes there), then Pages and Layers only. "From a picture" and "Color" rows go.
- Right rail: the Editor's top row, then Effects with its effect rows. Theme, Palette, Rolls and the Roll tab go.
- Dock: kol-shell's Transport, nothing added inside it. Toolbar: a dice ToolSplit, its arrow lists the parts to roll.
- Color Modes opens from File, Tool, Color in every fxr file.
- Acceptance: Labs' left rail has two sections; its right-rail top row matches the Editor's part for part; its dock is Transport alone; the toolbar has the dice split and each menu row rolls its part; Color Modes opens from the menu in Editor, Labs, FX and LYR.

### 4.2 — A page is Effects or Generative (P10, P11) — ✅ built 2026-12-21
- The right rail's head is a two-chip switch, Effects or Generative: the page's one layer is a picture or a generative piece, never both. Effects makes an empty picture, so the source card asks; Generative opens Flow. Under Effects, a picker lists the catalog's effect kinds, each a submenu of its effects (the left rail's catalog moved here).
- The source card: From the app (the app's own pictures, `app/sampleMedia.js` APP_PICTURES; kol-component EffectSourceCard `onApp`), From library (the media bucket), Upload; Camera stays. The switcher's picture button above Settings (KolboxView LABS_FOOT) opens the same card.
- Checked: Effects, From the app, Circle, then Halftone Dither draws the circle in halftone; the picture button brings the same five rows back; Generative leaves one layer, Obstacle flow.
- Choosing Effects asks for the picture: the app, the media bucket or an upload. An image icon above Settings in the left rail asks again.
- Acceptance: a page can't be both; both ways in open the same three-option choice.

### 4.3 — Layers set the frame and the picture's fill (P12) — ✅ built 2026-12-21
- Labs' rail has a Frame section: Ratio (the page's aspect), and on a picture Fill (Fit, Fill, Stretch) and Focus (KOL's OriginPicker). The focus is `layer.focus`, read in one place (`compose/build.js` mediaBox, focusOf): the stage's object-position, the effect chain's fitted source and the SVG export follow it. Labs' effect body drops its old Fit row (the Editor's keeps it).
- Checked: a 1600×900 picture in a 4:5 frame, Fill, Focus left middle: its red left edge sits on the frame's left edge, plain and under Halftone Dither.
- Frame ratio, fill (fit, fill, stretch), focus point through KOL's OriginPicker.
- Acceptance: a 16:9 picture in a 4:5 frame can sit with its left edge on the frame's left edge.

## W5 — KOL's fills everywhere

### 5.1 — Linear, radial, angular, mesh, freeform (P17) — ✅ built 2026-12-21
- Fill pickers (KOL PickerFill through fxr's PopoverPaint) offer Linear, Radial, Angular, Diamond, Mesh and Freeform (`compose/gradient.js` GRADIENT_KINDS; Diamond kept, files carry it). A mesh's and a freeform's points live on the fill; `compose/gradientRaster.js` draws them with KOL's drawMesh and drawFreeform for the stage and the export.
- The canvas's controls are KOL's ObjectControlGradient in the layer's box (`compose/CanvasGradient.jsx`); `GradientHandles.jsx` is in `_local/retired/136-gradient-handles/`.
- Checked in the Editor: a rectangle's fill lists the six kinds; Linear shows its two handles, Mesh nine points, Freeform four; with the picker closed the layer paints the freeform.
- Every fill field uses kol-component's PickerFill; `src/editor/compose/GradientHandles.jsx` goes to `_local/retired/`.
- Acceptance: every fill field in fxr offers the five kinds; `GradientHandles.jsx` is out of `src/`.

## Build order

W1, then W2, W3, W4, W5. W4.1 is the big one; 4.2 and 4.3 sit on it.

## Points

His words, 2026-12-21 (pictures by number in `_local/tmp/071-plan115-his-pictures/`):

- P1 (5 to 9): "search icon here should always be full opacity, then you press and the modal appears around the search, but search input does not move 1 pixel, understand? but we have it wrong IT MOVED a bunch of pixels... can we do something about this?"
- P2 (10 to 14): "also look text full opacity, icon full opacity, then hover. But we have not full opacity, no hover, full opacity on hover, BUT it should alaready be full opacity hover only hover background."
- P3 (15): "this is too much for 'type' or whatever. 1. Recent, 2. Draft and draft is a differnt place then user space, 3. here we shuld say 'Filetypes' which would show all filetypes. then 4. would be 'All folders' and just show flolders no files. then 5. 'Other types' if any that wouldnt open in fxr? like werid code file dunno, then 6. User 7. Trash (which should empty on 30days)? and no more file sorting there."
- P4 (16): "this should not exist, only LYR would be a new file and it sholud get an icon from kol-icons and a unique color. generate and tune are features not filetypes."
- P5 (17, 22 to 25): "New Patch I guess is Monitor? new fx is then ? dunno? Motion would be Morph?" and "this would go away. and you would just generate in f.e. LYR or FXr?"
- P6 (19 to 21): "library is filled with lab files? but I cant select or star or do anythign with these files." "nothing in library can be selected? or they can acutally be right clicked."
- P7 (26, 27): "if i doule click on labs i get slug tiny scroll and buttons belo"
- P8 (18): "But where is Labs/Randomiser File? I forget labs is here bc. its not easy to find." "I personally see labs as a fixed frame tool like LYR, but more experimental."
- P9 (30 to 32): "the left sidebar is also a mess - this needs to move into fxr layout so first name of document and location, it says draft but its not true? and even if it was it should hover state and clicking takes you there."
- P10 (33): "then Pages and Layers is the only things in the left Rail ... I say Pages get the role of mutually exclusive Effects OR Generative, if Effects then it asks where image comes from app, media bucket or upload"
- P11 (35): "from picture we dont need, it gets prompted on 'effects' click, but if you want to chagne then you would get image icon above settings in left rail for 'media', you would always ahve th excluse option from effect /generate."
- P12 (37): "Below that normally has layers, and I think that works. you would also set frame ratio, image fill type f.e. this is abour 4:5 ratio but image is 16:9 and it just goes center middle, but the focus of the image is on left, but I cant select that, layers should have some options there?"
- P13 (29, 40 to 42): "in lans the right sidebar is a mess" "this is standard right top panel below the divider we can start organising I would say 'Effects' with the effect type that was selected, like i have halftone dither."
- P14 (43, 44): "but this is broken here as well."
- P15 (34): "Color is a tool not a feature AND sholud be available to every fxr file type from file/tool/color"
- P16 (39): "Color should never open like this, its not allowed."
- P17: "also did fxr not take the gradient tools i made yesterday? it was linear, radial, angular, mesh and freeform? lab would laso get that along with every tool in fxr."
- P18 (38): "I made a better transport yesterday it should be in DS or im not sure? I know where i built it. maybe it wasnt exported?"
- P19 (45): "effect motion roll only really have effect/motion relevant. ROLL I think should take dice icon in Toolbar? ... I was thinking we use ToolSplit and on click we get the randomise options?"
