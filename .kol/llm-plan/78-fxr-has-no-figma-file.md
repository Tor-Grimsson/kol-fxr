# Plan — fxr has no Figma file

**Raised:** 2026-11-29, the user. Points verbatim: *"ok can we get fxr in figma? plan it and i make a file for you"*.
**Status:** BUILT — 2026-11-29, W0 to W2, under a goal loop. Open, none of it buildable here: his rulings on four audit items (below), his click on the thumbnail, and kol-ds-ui's `LibraryKolboxBehindCode` (the library's kolbox masters behind the code). W3 Code Connect PARKED. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** the kol-figma protocol whole (`~/.claude/skills/kol-figma/SKILL.md` and its `LAW.md`): the code is the only source, values flow code to Figma, measured never drawn by eye; Figma work runs on kol-figma-agents in the background, the lead only briefs; screens are instances of a slotted layout master, chrome never placed by hand; no wrapper frames, clip content on every screen, no unnamed or spacer frames; dark first on a #1E1E1E canvas; the Cover is `❖ library--util`'s Cover instance; doc frames from `❖ library--util`; never publish (his click); fonts per the protocol's §4. And fxr's own line (plan 64, `src/ownership.check.mjs`): a part fxr takes from KOL is an instance from `❖ library--kol-ds-ui`, a part fxr owns is a master in fxr's file, never in the KOL library.
**How a phase closes:** a measurable acceptance line first; the protocol's `scripts/audit.js` green on the file; every master and screen measured against `vite preview` of the built bundle (key boxes within ±4 px, from the DOM); a side by side of the live route and the Figma screen at the same size, read by the agent.

## What there is, read 2026-11-29

| | |
|---|---|
| fxr in Figma | Nothing of fxr's own. `editor--kol-ds-ui` (MjcVTXxsOUjCeZ419Bk5J5) holds the editor, Labs, Randomiser and Morph as the KOL design-editor drew them before fxr took its shape back (plan 64): out of date, and not this repo's |
| What fxr owns | Its frame and nav: the tab strip (`src/editor/tabs/TabsDocument.jsx`), the icon strip (`RailSwitcher.jsx`), the rails (`src/editor/nav/Rail.jsx`), `NavRow`, `TileButton`, `SplitButton`, the transport and dock, Home and Library's grid, cards and table (`CatalogGrid`, `FileCard`, `Table`, `SectionText`), the inspector parts, the phone kit (`src/editor/mobile/`) |
| What fxr takes from KOL | The base list in `src/ownership.check.mjs`: Button, Dropdown, Input, Slider, Tooltip, Menu, the colour parts and the rest; these exist as masters in `❖ library--kol-ds-ui` |
| fxr's own colours | Figma's blue as the accent and its selected tile (`src/editor/kolbox.css`, `--kol-accent-primary` overridden, `--fxr-accent-selected`, `--fxr-accent-on-selected`); everything else is kolbox's |
| Screens | 12 desk routes (Home, Library, Media, Editor, Labs, Morph, Randomiser, Output, Monitor, Write, Type, Tuner), the landing, the phone's screens and tabs, and the overlays (main menu, Search tabs, Export, Settings, sign in, the Labs picker) |

## W0 — The file

### 0.1 — He makes it, the agent sets it up — ✅ built 2026-11-29; the thumbnail is his click (the plugin API refuses it)
- His file: `fxr--kol`, https://www.figma.com/design/uaSKxmR49yOgWg9c3fTwpi/fxr--kol (his name holds); the agent adds its row to kol-ds-ui's `docs/operations/10-figma/01-file-setup.md` (a ticket to kol-ds-ui if that doc is theirs to edit) and to this repo's operations docs.
- Pages, few and numbered: `Cover`, `---`, `➤　Parts` with `　　↳　01　Frame` (strip, rails, tabs, dock, tiles) and `　　↳　02　Panels` (inspector, Home and Library parts, phone kit), `➤　Screens` with `　　↳　01　Home and Library`, `02　Editor`, `03　Labs, Morph, Randomiser`, `04　Monitor`, `05　Write`, `06　Type and Tuner`, `07　Phone`, then `---` and `_trash`.
- `❖ library--kol-ds-ui` and `❖ library--util` switched on; the Cover instance filled and set as the thumbnail; a local `fxr` variable collection for fxr's own colours only (the blue and the selected tile, Light and Dark), every other colour bound to the library's `color`.
- **Acceptance:** the file's page list equals the list above; the Cover is a library-util instance and the thumbnail; the `fxr` collection holds exactly fxr's own colours (4 in each mode) and 0 that the library already has; the audit runs green on the empty file.

## W1 — fxr's own parts have no masters

### 1.1 — The frame's parts — ✅ built 2026-11-29 (the transport fixed to 559 against 558.3 in the fix pass); two audit hits for his ruling
- Masters on `01　Frame`, measured from the live app at 1440 by 900, dark and light: the tab (lit, rest, hover with ×), the tab strip, the icon strip and its space row (lit, rest), the rail and its header, `NavRow`, `TileButton` (rest, active, filled), `SplitButton` (rest, open), the transport and the tool dock. Base parts inside them are library instances.
- **Acceptance:** every part named above is a component (set) whose properties are its code props; each one's boxes, padding, gap, radius and colours equal the DOM's within ±4 px and bound to a variable in both modes (0 raw colours); its layer tree matches the DOM element for element (0 wrapper frames, by the audit).

### 1.2 — The panels' parts — ✅ built 2026-11-29; for his ruling: `list-no-gap` on Table's rows (his ruling, as RailSwitcher)
- Masters on `02　Panels`: the inspector section and its rows, Home and Library's card, table row, grid and section header, the phone kit's parts (`src/editor/mobile/`), each from its live render.
- **Acceptance:** as 1.1, for every part in the list.

### 1.3 — The layout master with slots — ✅ built 2026-11-29; the phone TabBar slot filled in 1.2
- fxr's shell as one slotted master: the tab strip, the icon strip, the left rail, the canvas, the right rail and the dock as slots; variants for rails open, rails hidden and the phone. Measured from `src/editor/shell/frame/EditorShell.jsx` and `KolboxView.jsx`.
- **Acceptance:** every screen in W2 can be made from this master with content in its slots only; its variants' region boxes equal the live layout's at 1440 by 900 and 390 by 844 within ±4 px.

## W2 — The screens

### 2.1 — Every desk route — ✅ built 2026-11-29
- One screen per route, an instance of the layout master with the route's content in its slots, at 1440 by 900, fixed and clipped (the Figma law: one viewport, content past the fold scrolls inside), dark, with the 14 example files as content (the same seeded set `pnpm stills` uses); each overlay its own screen beside its route.
- **Acceptance:** 12 routes and the landing drawn, 13 of 13; each screen's key boxes within ±4 px of the DOM; 0 master sample text on a screen; a side by side per screen read and passed.

### 2.2 — The phone — ✅ built 2026-11-29
- The phone's screens and tabs at 390 by 844 on `07　Phone`, from the phone variant.
- **Acceptance:** every phone screen named in `docs/documentation/17-phone/01-screens-and-tabs.md` drawn; boxes within ±4 px; the landing's cards carry the phone stills.

## W3 — Code Connect — PARKED: fxr's parts are its own and change often; after W1 and W2 stand, on his word

## Not in this plan
- `editor--kol-ds-ui`: the old design-editor screens stay as they are; retiring or reusing that file is his call.

## Results

### W0, W1.1, W1.3 — 2026-11-29 (a kol-figma-agent)
- W0: the pages as listed; the Cover a library-util instance (Project, "fxr", "fxr--kol"); both libraries on; the local `fxr` collection, 4 colours in Dark and Light from `src/editor/kolbox.css`; the file's row in `docs/operations/01-services/INDEX.md`. The thumbnail: his click.
- W1.1 on `01　Frame` (2:4), measured at 1440 by 900, dark and light: Tab (home 40 by 40, file tab 240 by 40), TabsDocument 1440 by 40, RailSwitcherRow and RailSwitcher (49 wide; the first space +1 px), RailHeader (48 and 65), Rail (240, `kolbox/rail-w`), NavRow (224 by 28), TileButton 32, SplitButton 49 by 32, ToolRailSlot 32, ToolRail 431 by 48 against the Editor's dock; every fill bound to the library's `theme` or `fxr`. The transport (AppFloatNav) is 8 short: the library's kolbox Input has a fixed 16 leading slot.
- W1.3: KolboxView (14:926), slots Left, Stage, Toolbar, Timeline, Right, Page, Body, TabBar; variants editor and page at 1440 by 900, phone, phone dark, phone editor at 390 by 844; region boxes 0 px off the app.
- Library gaps, nothing redrawn, filed as `LibraryKolboxBehindCode` to kol-ds-ui: the kolbox Input's leading slot, IconLoader 8 and 22, `shadow/kolbox` unpublished, the kolbox `accent` variables still yellow.
- For his ruling (the audit takes an exemption only on his word): `list-no-gap` on RailSwitcher's spaces (the code's 40 rows touch, but each fill is the 32 tile inside, so no two fills touch), `sheet-wrapper` on AppFloatNav (it holds one ToolRail and draws nothing, LAW 15's preset clause).

### W1.2 — 2026-11-29 (a kol-figma-agent)
- `02　Panels` (2:5): the inspector's `LabeledControlSection` (85, 41 and 88 high against the app's), library LabeledControl and Dropdown instances inside; FileCard 246.8 by 198.7, TableHead, TableRow 48, Table, CatalogGrid (4 tracks of 246.75, gap 32), SectionText 64 (0 px off), CatalogPage 1391 by 860; 35 phone parts, MobileTabBar in KolboxView's phone slots at 21, 761, 348 by 62 (0 px off).
- 10 local `fxr/` text styles for type the library lacks; 0 unstyled text on both pages, 0 raw colours, 0 unlinked instances.
- Not drawable: pictures (covers, thumbnails) are boxes, the plugin cannot place images; `MobileCanvasContent` is the live renderer. Large phone text runs a little wide (Figma's Inter has no optical size).
- More library gaps (line colour, Dropdown 24 size, iconOnly box, LabeledControl label type, `accent/secondary`, IconLoader sizes, stale mobile copies) added to `LibraryKolboxBehindCode`.

### W2 — 2026-11-29 (two kol-figma-agents, pages split)
- 01 Home and Library (10 screens: Recents, main menu, Create, Search, Settings, Sign in, a folder open, Library, Media, the landing), 02 Editor (3: Editor with Poster draft, Export, Output), 03 Labs, Morph, Randomiser (3); 04 Monitor (1), 05 Write (5: Text, Code, Fonts, Paragraph spacing, Version history), 06 Type and Tuner (2), 07 Phone (10). 34 screens, each a KolboxView instance at 1440 by 900 or 390 by 844, dark, real content (covers as images cropped from the live app on 01 to 03; boxes where the plugin could not place one on 04 to 07). A side by side per screen in `_local/tmp/090-plan78-w21a/sbs/` and `091-plan78-w21b/fig/`.
- Not met yet: boxes past ±4 from fxr's own masters (the file tab's fixed width, FileCard's fixed cover, ToolRail's swappable slots and spacing, AppFloatNav behind the code and without its phone form, the section rows' inset, the search rows, the title row's margin) and five parts drawn as loose frames for want of a master (BrowserTopBar, the account row, the search rows, the layers and timeline dock, the landing carousel); a fix agent is on all of it. The rest waits on the library (`LibraryKolboxBehindCode`, extended twice).

### Loose frames, 06 Type and Tuner — 2026-11-29 (a kol-figma-agent)
- 60 loose frames to 0 on both screens; new masters in section "Type and Tuner" (82:1733) on 02 Panels: TypeCanvas and Board (911 by 860, captured from the live app), SystemRoll and SystemRolls (the 24 real rolls). Rows within 4 px; the walked audit 0 errors. Misses named to the library ticket (TabsRow's tab, icon sizes, accent).

### Loose frames, 07 Phone — 2026-11-29 (a kol-figma-agent)
- 23 loose frames to 0 on 10 screens; masters in section "Phone screens" (83:14563): HomePhone, ScreenSearch (place false and true), ScreenSettings, MobileCanvasContent; covers as images captured from the live app. Boxes within ±4 bar large Inter text; the walked audit 0 errors. Screens whose DOM has no element between the shell and the kit (Activity, Mirror, Log in, File, Landing) keep their parts straight in the Body slot, as the code has them. Sent back: AppFloatNav's phone Collapse row, the landing's crumb.

### Loose frames, 05 Write — 2026-11-29 (a kol-figma-agent)
- 82 loose frames to 0 on 5 screens; masters in section "Write" (83:16765): Rule, PageRuler, Rich, FontChooser, SpacingDialog, ToolRow, StatusBar, SourceLine, SourcePreview, VersionRow; the three window screens built from the Text screen's parts. Boxes within ±4; the walked audit 0 errors bar `list-no-gap` on the Fonts lists (his ruling). The stepper's label column takes 94 of left padding for the library's missing 170 label width (ticketed). Playbook entries merged into `playbook/2026-11-29-plan-78-fxr-figma.md`.

### 07 Phone, sent back — 2026-11-29
- AppFloatNav's phone variants (13:1507, desk untouched): 44 touch cells, the last group wraps, Collapse navigation on its own line; 374 by 160, every row within 1 px of the live dock; on Labs at 8, 250. New master `LandingCrumb` (85:12420) from `ScreenLanding.jsx` replaces the landing's three loose texts. Audit 0 errors, 0 loose frames.

### 04 Monitor — 2026-11-29 (a kol-figma-agent)
- Section "Monitor" (83:16237) on 02 Panels: ModuleFrame (1U and 3U as a `rack` variable collection's modes), ModuleHeader, KnobPanel, CvKnob, IconSelect, RackRail, RackRow, RackCase, RackViewport, PatchCableOverlay (one vector, as the code); all 22 module types on screen as masters from the live DOM; kol-hardware parts with no library master (LabeledJack, LED, FlipToggle, Fader, IconButton, Toggle) left as named empty slots, never drawn. The stage 0 px off the DOM; the old picture boxes in `_trash`. Sent back: the rails' rows (NavRow gains an icon toggle and a trailing slot, his master, cleared by the lead), rack rows 4 and 5 below the fold, one raw fill.

### Loose frames, 01 to 03 — 2026-11-29 (a kol-figma-agent)
- 0 loose frames on 16 screens; masters in three sections on 02 Panels: Home and Library (83:5609: HomeRailNav, LibraryFilters, LibraryMedia, FileCount, SignInForm, SignInFoot, WindowSettingsTabs, WindowSettingsPane, ScreenLanding), Editor (83:5640: CanvasRuler, CanvasView), Labs, Morph, Randomiser (83:5671: TreeRow, fxr's own as `src/editor/ui/TreeRow.jsx`, LabsPicker, LabsPickerGroup, RightRailTabs, RollEnd, LabsStage, MorphStage, Randomiser, TimelineZoom, TimelineClip). RightRailTop's row now draws the code's chips and hugs 48 with no row (Editor, Write, Type, Tuner, Labs, Morph checked). Boxes exact or within 3 bar the misses named to the library ticket.
- For his ruling: fxr's TreeRow lit row fills with `kolbox/field` as the code does, where LAW 16 asks for the fg-12 wash.

### 04 Monitor, finished — 2026-11-29
- NavRow untouched (an edit to the shared master was refused by the permission check; not routed round). fxr's own `RowAction` (90:8938), as `src/monitor/rack/RailModules.jsx` draws it, for the Library's 20 rows and the Patch table's 14, each within ±4, labels full ink on one line; `RailModulesTabs` (90:8954) and `RailModulesSearch` (90:8989) for the rail header. 47 module types, 48 placements, rows 4 and 5 and the tails past 1440 in, cut by the frame; the rack case 1716 by 1539.3 as the DOM; module boxes 0 px off. 0 loose frames, the walked audit 0 errors.

### Close — 2026-11-29 (lead)
- `fxr--kol`: 2 parts pages (01 Frame, 02 Panels with sections for Home and Library, Editor, Labs, Morph, Randomiser, Write, Type and Tuner, Monitor, Phone screens and the phone kit) and 7 screens pages, 34 screens, every screen a KolboxView instance at 1440 by 900 or 390 by 844, dark, real content; 0 loose frames on every page; the walked audit 0 errors bar the items for his ruling; every box within ±4 of the live DOM or named to a library item. Side by sides per screen in `_local/tmp/090` to `099-plan78-*`.
- For his ruling, one line each (the audit takes an exemption only on his word): `list-no-gap` where the code's rows touch (RailSwitcher's spaces, Table rows, Type's Glyphs and Letters lists, Write's Fonts lists); `sheet-wrapper` on AppFloatNav (it holds one ToolRail and draws nothing, LAW 15's preset clause); the lit row of fxr's TreeRow filled with `kolbox/field` as the code does, where LAW 16 asks for the fg-12 wash.
- His click: the file's thumbnail (the plugin API refuses it).
- kol-ds-ui owes `LibraryKolboxBehindCode` (filed and extended nine times this plan); `FigmaFileSetupFxrKol` came back closed. When the library ticket returns, its remainder is the misses named on each screen.
- One edit to the shared NavRow master was refused by the permission check; the agent built fxr's own `RowAction` instead, as the code has it.
