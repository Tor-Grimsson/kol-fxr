# Plan 77 W1 — the 119 app findings, sorted by cause

**Raised:** 2026-11-29, plan 77 W1 (the lead's brief). Points verbatim: `.kol/llm-context/audit/2026-11-29-app-findings.md`, 119 items.
**Status:** BUILT — 2026-11-29. 119 of 119 carry a state: 83 fixed (5 of them fixed in part, the rest of each not a defect or W2's), 33 not a defect, 2 fixed by plan 75, 1 built by W2 (H4's folder colour, 2.3). Three more from the plan 64 builder (A1 to A3): 3 of 3 fixed. The rows left between builders (MW1, MW3 to MW8, O2) closed in 1.7 and 1.24 to 1.29; the phases that rested on checks walked on `vite preview` (second walk, below).
**Shape:** W › phase › list (phases 1.2 to 1.22, one per cause).
**Laws carried:** plan 77's (the Editor is this repo's source; KOL pinned exact; plan 64's line, `src/ownership.check.mjs`; fxr's look holds; retire to `_local/retired/NNN-<what>/`, never delete; a doc changes with its code; `vite preview` is walked; no git).
**How a phase closes:** acceptance line written first, `pnpm build`, `pnpm checks`, `pnpm docs:check` green, then Playwright on `vite preview` (port 5331; the account walk on a second bundle built with a fake Worker address, port 5332). Scratch and shots: `_local/tmp/084-w1-walk/`.

## 1.1 — The findings sorted by cause

Ids are the audit's sections in order: F the frame (9), H Home and Library (7), E the Editor (7), MW Monitor and Write (12), T Type (10), U the Tuner (7), P the phone (8; P1 and P2 are one finding written as two bullets), G generative (9), X effects (12), M motion and type layers (11), EX export and media (8), FA files and accounts (11), O operations (8). 119 in all. "Read today" means read against the code after plans 75 and 76.

| Id | Finding (short) | Cause | Phase | State |
|---|---|---|---|---|
| F1 | Mode System opens Dark after a reload | index.html's `data-theme="dark"` outlives a saved System | 1.6 | fixed |
| F2 | ⌘K Pages and the Chromes submenu list 6 screens; File reads Editor | screens listed by hand in four places | 1.8 | fixed |
| F3 | Option + digit covers 6 screens and Settings | 9 digits for 11 spaces; the order is shared with apps/kolbox | — | not a defect: 9 digits cannot cover 11 spaces and Settings; ⌘K's Pages now reaches every screen (decided for review) |
| F4 | Randomiser S sheet and the Tuner's ⌘K show Home's keys | the keymap's view word picked by a hand map | 1.8 | fixed |
| F5 | `data-mark` means the wave mark's button and a construction mark | — | — | not a defect: the button's attribute is kol-component's; nothing in fxr reads both, construction marks are read inside their svg |
| F6 | `/library/media` is not rewritten to its hash | OLD_PATHS matched whole paths only | 1.18 | fixed |
| F7 | Settings › Theme offers kolcore, minimal, folio | fxr's roles exist for kolbox only | 1.19 | fixed (decided for review) |
| F8 | #/dev/construction did not mount once on a loaded dev server | dev server load while 8 writers ran | — | not a defect: environment; Dev is dev-server only |
| F9 | The Prototype tab is greyed | by design in RightRailTop (Figma's tab drawn, prototyping not built) | — | not a defect |
| H1 | A Labs or Randomiser file opens in the Editor from Home | no one door from a file to its screen | 1.2 | fixed |
| H2 | A Library download will not reopen ("Not a KOL file") | two download writers | 1.4 | fixed |
| H3 | Library card Date and Size are made up | the hub's stand-in fields ported | 1.17 | fixed (decided for review) |
| H4 | No folder colour; folders cannot nest; no folder rows in the rail | colour: W2 2.3 builds it; nesting and rows: Figma's projects do not nest | — | fixed by W2 2.3 (colour, the solid folder, kol-icons 0.75.0); not a defect (nesting, rows) |
| H5 | Folders, Trash, stars are local only | the account holds only files | 1.5 | fixed |
| H6 | Home's tags and notes last a session | the library validator drops what a file carries | 1.3 | fixed |
| H7 | Home.jsx header comments stale (Share, View options) | words describing an older app | 1.15 | fixed |
| E1 | LayerMenu tests old layer types; Crop and Replace image never show | the menu reads the pre-model-3 types | 1.11 | fixed |
| E2 | `iconFor` and TYPE_ICONS map old types | — | — | not a defect: a lookup table; rows for types the Editor no longer makes cost nothing |
| E3 | `tool-pattern` and the pattern tool have no dock cell or key | — | — | not a defect: read today the Pattern tool is reached from ⌘K's Tools (ModalSearchHost) |
| E4 | tool-orbit's label says "Grab in Labs" in the Editor | words describing an older app | 1.15 | fixed (the Editor's Settings has Canvas › Grab) |
| E5 | 9 layer types, Insert shows Misc only | — | — | not a defect: each other type has its own door (its tool, a dropped image, the Effects menu), as INSERT_TYPES says |
| E6 | Prototype tab greyed | — | — | not a defect (F9) |
| E7 | The Path section comes from the path's parameters | — | — | not a defect: an implementation note, nothing on screen is wrong |
| MW1 | Write keeps versions but has no Version history window | Version history wired by two screens only | 1.7 | fixed |
| MW2 | A Library Monitor card download will not reopen | two download writers | 1.4 | fixed |
| MW3 | A Write title is fixed at its first save | the title written once | 1.25 | fixed (decided for review) |
| MW4 | ⌘K printed on Text's Insert › Link does nothing | a key printed and bound to nothing | 1.26 | fixed |
| MW5 | Code's Check never finds anything | a verb Folio's server answered, empty in fxr's client | 1.24 | fixed (decided for review) |
| MW6 | `![[name.png]]` embeds never resolve | as MW5 | 1.24 | fixed (decided for review) |
| MW7 | Text to Code joins paragraphs, drops heading marks | Text to Markdown went through plain text | 1.27 | fixed |
| MW8 | Wrap's Page Top and Bottom ignored | Wrap padded itself | 1.28 | fixed |
| MW9 | Home's New document is Markdown, #/write makes Text | Home's Create wrote another format | 1.20 | fixed |
| MW10 | Monitor's `controls` lists are not jack lists | — | — | not a defect: `controls` is the module's control list in the Monitor port, not its jacks |
| MW11 | Library Monitor cards carry made-up dates | the hub's stand-in fields | 1.17 | fixed |
| MW12 | A second document once appeared after Heading 1 | Vite reload on a dev server, never reproduced | — | not a defect |
| T1 | `101-type-string-dock.png` stale | replaced by the writer | — | not a defect (done) |
| T2 | Glyphs import drops glyphs silently | the importer told only when none came in | 1.12 | fixed |
| T3 | motion.js's six easings are never set | — | — | not a defect: no timeline has an easing control; linear is the honest default |
| T4 | A named nib cannot be deleted; a knot edit detaches it | delete missing; detaching is Figma's detached-style model | 1.12 | fixed (delete); not a defect (detach) |
| T5 | Randomise moves nib numbers with Nib off; Reset turns Nib off | Randomise ignored the switch; Reset is defaults | 1.12 | fixed (Randomise); not a defect (Reset) |
| T6 | The two Reset buttons are not undo steps; undo is not saved | resets bypassed history; undo across reload is Figma's too | 1.12 | fixed (undo steps); not a defect (saved undo) |
| T7 | Zoom menu shows ⇧1, the Editor's ⌘0 | the printed keys were bound to nothing | 1.12 | fixed (⌘+, ⌘−, ⇧1 now work; ⇧1 kept, Figma's) |
| T8 | accents.js, MarkSheet.jsx, analyse, figures, marks imported by nothing | dead code | 1.16 | fixed (retired) |
| T9 | motion.js's self-check comment names an old path | words | 1.12 | fixed |
| T10 | Code keeps typed edits as a draft; the recipe omits a knot's nib, end, join | parsing is plan 06's open item; the recipe skipped fields | 1.12 | fixed (recipe); not a defect (draft) |
| U1 | Nothing sets a Tune row's `amount`; Done writes 100 | — | — | not a defect: the field is the ported engine's, no screen asks for a partial tune (decided for review) |
| U2 | Generate has no Reset button | the store's reset was wired to one tab | 1.13 | fixed |
| U3 | System's `fill` does nothing; colours miss the board | a row with no reader; the board is the construction style (plan 73) | 1.13 | fixed (row removed); not a defect (board colours) |
| U4 | `tunerSpec` exported, not mounted | — | — | not a defect: the Tuner engine is a verbatim port with a parity check |
| U5 | The panel starts on golden, the engine on faithful | — | — | not a defect: TUNER_START, plan 73 4.1 |
| U6 | Replace… and a drop ignore a non-image silently | only Open file… said so | 1.13 | fixed |
| U7 | Row counts 32 and 33 | — | — | not a defect: a count |
| P1 | Mirror tab clipped at 390 (bar content 376 > 346) | tabs fixed at Figma's 91 | 1.9 | fixed |
| P2 | (P1's second bullet: last tab 392 vs bar 369) | as P1 | 1.9 | fixed |
| P3 | Hide comments and Device do nothing | Figma's controls drawn with no fxr verb | 1.9 | fixed (decided for review) |
| P4 | The file tip names a gesture that does nothing | as P3 | 1.9 | fixed |
| P5 | Search "Designs" lists Tuner files | a hand copy of Home's kinds | 1.9 | fixed |
| P6 | Monitor rack cut at the right | the dock's tools did not wrap; the rack pans like Figma's | 1.9 | fixed (dock) |
| P7 | The bar covers the foot of six screens | nothing reserved the bar's strip | 1.9 | fixed |
| P8 | ScreenFile back always pushes #/home | a hard-coded address | 1.9 | fixed |
| G1 | KolboxView's header says a phone opens the Randomiser | words | 1.15 | fixed |
| G2 | A Randomiser save is stored as labs | no one door from a file to its screen | 1.2 | fixed |
| G3 | Home `open(id, 'labs')` goes to #/editor | as G2 | 1.2 | fixed |
| G4 | Symbol grid is not in the Editor's Generate window | — | — | not a defect: the window is a port of fxr's window, which has no Symbol grid; Labs and the Randomiser carry it (decided for review) |
| G5 | Labs' Generate row lists the Line Swell vehicle | the picker read every style | 1.22 | fixed |
| G6 | The loop Generate tab draws no Seed field | the seed row was drawn on effect pages only | 1.22 | fixed |
| G7 | generators.js imports LoopPicker and LoopFields | dead code | 1.16 | fixed (retired) |
| G8 | keymap.js comments name labs/LabsParams.jsx | words | 1.15 | fixed |
| G9 | First load of #/morph took 60 s cold | dev server optimising | — | not a defect: environment |
| X1 | PopoverEffects mounted, never opened | dead code | 1.16 | fixed (retired) |
| X2 | Camera drag switch does nothing | the engine hosts never read `cameraDrag` | 1.10 | fixed |
| X3 | A Layer Effects binding never resolves | resolve read `filters` only | 1.10 | fixed |
| X4 | RangeRow ignores `animatable: false` | as X3 (binding rules split) | 1.10 | fixed |
| X5 | The effect card has no bind dot | as X3 | 1.10 | fixed |
| X6 | `labsModDots` written, read nowhere | two switches for the dots | 1.10 | fixed |
| X7 | effectHost stricter than the renderer for engine loops | the host rule read the layer, not what the renderer hands the chain | 1.10 | fixed (decided for review) |
| X8 | No GL engines for a picture in model 3 | as X7 | 1.10 | fixed (decided for review) |
| X9 | The rail can show an order the picture does not use | moveFilter ignored tiers | 1.10 | fixed |
| X10 | The pad Learn row shows a raw middot | the registry labels carried middots | 1.10 | fixed |
| X11 | Two Dither, two ASCII, two RGB Split | names | 1.10 | fixed (decided for review) |
| X12 | FunctionPlot, AutoControls, ModulationEditor, BindDot, EffectsPanel, LoopFields, TextPanel unmounted | dead code | 1.16 | fixed (retired) |
| M1 | The Text menu's Case rows and the rail's are two lists | two lists | 1.11 | fixed (decided for review) |
| M2 | A text layer's Parameters Style and Animation are empty | — | — | not a defect: an empty list draws nothing; text settings live in Typography, as Figma's |
| M3 | The motion pack exports TransportBar and TimelineDock nothing mounts | dead code | 1.16 | fixed (retired) |
| M4 | Window › Left rail › Transport only turns on | a one-way row | 1.11 | fixed |
| M5 | The dock's close does nothing while a track holds it up | the close ignored the pin | 1.11 | fixed (decided for review) |
| M6 | Dock heights from a KOL token not in src css | — | — | not a defect: the token is KOL's |
| M7 | A new text layer is 12, left, top; TEXT_DEFAULTS 96, centre | — | — | not a defect: Figma's new text is 12, left, top; the defaults serve saved specs |
| M8 | The Editor never reads Settings › Loop length at start | only Labs booted with it | 1.11 | fixed |
| M9 | keymap's Space row is id `pan` with the play label (and a middot) | words | 1.15 | fixed |
| M10 | The page reloaded under Playwright on the dev server | environment | — | not a defect |
| M11 | An `rm` was denied | the rule held | — | not a defect |
| EX1 | The Export window's video never seeks clips | — | — | fixed by plan 75 |
| EX2 | Export window stills ignore full resolution | — | — | fixed by plan 75 |
| EX3 | onExportSvg has no caller | dead code | 1.16 | fixed (retired) |
| EX4 | Choose image and Insert image store the raw file | image picks bypassed stillUpload | 1.14 | fixed |
| EX5 | The Editor has no camera door; trim and speed rows only in Labs | — | — | not a defect: the Editor's picture is a fill; clip rows are Labs' PHOTO_SCHEMA by design (decided for review) |
| EX6 | OutputView names a script that does not exist | words | 1.15 | fixed |
| EX7 | vite.config's comment says media.kolkrabbi.io | words | 1.15 | fixed |
| EX8 | Export loop names compose-loop-WxH-time, the Export window by frame | two names for one bake | 1.21 | fixed (decided for review) |
| FA1 | Home's examples lose `sample` on reload and go to the account | the library validator drops what a file carries | 1.3 | fixed |
| FA2 | `labsModDots` has no reader | as X6 | 1.10 | fixed |
| FA3 | Labs and Morph show the shorter Settings set | — | — | not a defect: the Editor's rows act on the Editor's canvas and show there only |
| FA4 | `kol-editor:mode` is dead | dead code | 1.16 | fixed (retired) |
| FA5 | No Version history in Write, Type, the Tuner | Version history wired by two screens only | 1.7 | fixed |
| FA6 | No user file has the kind `randomiser` | as G2 | 1.2 | fixed |
| FA7 | Places never leave the browser | the account holds only files | 1.5 | fixed |
| FA8 | Account `prefs` unused | as FA7 | 1.5 | fixed |
| FA9 | File window Save to file writes a `.json` with no media inlined | two download writers | 1.4 | fixed |
| FA10 | `kol.editor.pinchStrength` and `customPatch` read, never written | — | — | not a defect: pinchStrength is a hand-set calibration knob (CanvasView comment); customPatch is the verbatim Monitor port |
| FA11 | Settings never attached to the account | as FA7 | 1.5 | fixed |
| O1 | wrangler.toml, dev.mjs, .gitignore talk about ADMIN_PASSWORD | words | 1.15 | fixed (`api/.dev.vars` stays on disk, ignored, untouched) |
| O2 | `@kolkrabbi/kol-dashboards` devDependency, 0 imports | a dependency nothing imports | 1.29 | fixed |
| O3 | ownership.check lists kol-controls | — | — | not a defect: the entry excuses a comment in monitor's Fader.jsx that quotes the old import; noted beside the list |
| O4 | index.lib.css and kolbox.lib.css "nothing builds them" | — | — | not a defect: read today `core.jsx` imports index.lib.css and `main.jsx` kolbox.lib.css; the repo map now says so |
| O5 | "Vercel deploys main" not provable in the repo | — | — | not a defect: a Vercel setting |
| O6 | The old `api:migrate` fails on a second run | — | — | not a defect: a one-time migration, documented |
| O7 | Any account can mint invites; no admin tier | — | — | not a defect: documented design |
| O8 | The gates' walk is manual | — | — | not a defect: the walk is Playwright by hand, by the plan law |
| A1 | Type settings: "Standard / Cap height" and "Bullets / Numbers" overlap (plan 64 builder) | equal-share tabs narrower than their words | 1.23 | fixed |
| A2 | Library header: the LABS highlight overlaps RANDOMISER (plan 64 builder) | as A1 | 1.23 | fixed |
| A3 | CurveEditor.jsx, KeyframeEditor.jsx, params/FunctionPlot.jsx imported by nothing (plan 64 builder) | dead code | 1.16 | fixed (retired, with their two Part files; FunctionPlot was already) |

## 1.2 — One door from a file to its screen — ✅ built 2026-11-29
- `src/editor/files/openFile.js` is the one opener; Home and the search modal call it; a Randomiser save is `mode: 'randomiser'` (`useComposeFile.js`).
- **Acceptance:** 8 of 8 kinds open on their own screen (`openFile.check.mjs`); on preview a Labs, a Randomiser and an Editor file double-clicked on Home land on #/labs, #/randomiser, #/editor.
- **Measured:** check 8 of 8; walk `{"labs":"#/labs","randomiser":"#/randomiser","editor":"#/editor"}`.

## 1.3 — The library validator drops what a file carries — ✅ built 2026-11-29
- `validatePreset` keeps `sample`, `tags`, `note`; Home writes tags and the note into the file (`updateItem`), its session map gone.
- **Acceptance:** a stored example with tags and a note, reloaded on Home, keeps `sample: true`, its tags and note in storage.
- **Measured:** `{"sample":true,"tags":["red"],"note":"kept"}`.

## 1.4 — Two download writers — ✅ built 2026-11-29
- The Library's Download and the File window's Save to file write `portableFile` (`.kol.json`, media inside), as Home's does.
- **Acceptance:** a Labs card and a Monitor card downloaded from the Library carry `page: kol-design-editor`, version 1, and Home's Open file opens them on #/labs and #/monitor/<id>, 0 "Not a KOL file".
- **Measured:** labs `Circle morph.kol.json` → #/labs; monitor `init.kol.json` → #/monitor/imx24ogtf-1; 0 and 0 errors.

## 1.5 — The account holds only files — ✅ built 2026-11-29
- Places ride `prefs.places` (stamped `at`, newer side wins whole, `files/placesSync.js`); settings ride `prefs.settings` through the settings store `App.jsx` now attaches.
- **Acceptance:** a second browser signed in adopts the account's placeOf, stars and a setting; a Delete sends one PATCH carrying the trash; an account with neither takes this browser's places and settings; `placesSync.check.mjs` 5 of 5.
- **Measured:** placeOf `f-remote`, starred `["i-a"]`, defaultAspect `16:9`; 1 PATCH with `trashed.i-a`; empty account: places up, settings up; check 5 of 5.

## 1.6 — System lost on reload — ✅ built 2026-11-29
- A line after the theme boot in `index.html` drops `data-theme` for a saved System.
- **Acceptance:** with System saved and the OS light, a reload has no `data-theme` and a light body; the OS turned dark turns it dark.
- **Measured:** theme null, body rgb(247, 246, 240), then rgb(29, 32, 33).

## 1.7 — Version history wired by two screens only — ✅ built 2026-11-29 (Type, Tuner); Write ✅ built and all three walked 2026-11-29
- File › Version history… in Type's project menu and the Tuner's form menu, off until the file is saved. Write's is W2's.
- **Acceptance:** the row exists in both menus and opens `VersionsHost` on the file.
- **Measured:** built and read in code; not walked (a version needs two saves 5 minutes apart).
- **Write (MW1):** File › Version history… in Write's File menu (and the file name's menu), off until the first save, opening the same `VersionsHost`; Restore puts the version's text, format and page back and saves it.
- **Acceptance (all three, walked):** with 2 versions seeded in IndexedDB for a saved file, Version history… lists 2 rows in Type, the Tuner and Write; Restore on the older puts its content back (Type: the project's name, the Tuner: the form's name, Write: the page's text) and the stored file equals it.
- **Walked (2 versions seeded in IndexedDB at 10 and 60 minutes, then Restore on the older):** Type 2 rows, header and stored name `Old oldest`; Tuner 2 rows, header and stored name `Old oldest`; Write 2 rows, page `Version A old`, stored source `<p>Version A old</p>`; 0 console errors.

## 1.8 — Screens listed by hand in four places — ✅ built 2026-11-29
- `src/editor/nav/spaces.js` is the one list: the rail, ⌘K's Pages, the main menu's Chromes; the keymap's view word for the Randomiser; Type and the Tuner hand ⌘K their own keys.
- **Acceptance:** 3 of 3 lists read SPACES (`spaces.check.mjs`); ⌘K's Pages lists 11 of 11 spaces; the Randomiser's S sheet lists Reroll and Reset to defaults.
- **Measured:** 3 of 3; Pages tab Home, File, Media, Library, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner, Sign in, Settings; sheet true, true.

## 1.9 — The phone's bar and its dead verbs — ✅ built 2026-11-29
- Tabs share the bar; one rule in `kolbox.css` keeps every screen above the bar; the dock's tools wrap under 768; Hide comments and the tip removed, Device opens the output view; Designs excludes Tuner files; Back steps back.
- **Acceptance (390 × 844):** last tab right ≤ the bar's inner right; each of 6 screens' bottom ≤ the bar's top; Monitor's dock scrollWidth ≤ clientWidth.
- **Measured:** 362 ≤ 363; 740 ≤ 761 on Monitor, Write, Type, Tuner, Library, Media; 374 = 374.
- **Walked 2026-11-29 at 390 by 844 (touch):** a Tuner file shows in Recents and not in Designs (1, 0); a design opened from Designs, then Back, lands on `#/home/designs`; Device navigates to `/output?open=<id>` and the output draws the file. **Failed first, fixed:** the file view had lost `?open=` before it mounted (seen once in three runs), so Device opened an empty `/output`; the view now takes the loaded file's id when the address has none (`ScreenFile.jsx`).

## 1.10 — Effect binding and hosting — ✅ built 2026-11-29
- `resolve.js` scans `effects` too; RangeRow honours `animatable: false`; the card has a dot slot; Modulation dots is the M switch; effectHost reads what the renderer hands the chain; `inTierOrder` guards moveFilter; middots out of source labels; three effects renamed.
- **Acceptance:** `effectChain.check.mjs` 4 of 4 rules (a Layer Effects track 0 to 10 at t 0.5 resolves 5; tier order 3 cases; Camera drag 5 cases; effectHost 4 cases).
- **Measured:** 4 of 4.
- **Walked 2026-11-29:** the four Add effect lists 0 names twice in one list, Halftone Dither, Chromatic Aberration, ASCII Grid, Dither, ASCII, RGB Split 1 each, 0 middots; Blur's card 2 bind dots with M on, its Modulate list has no middot (`LFO, sine`); Blur's Radius bound to an LFO moves the picture while playing (two crops 400 ms apart differ), still when paused; Blur, Halftone Dither, Radial Blur: Radial Blur's Move up and Move down both off (a canvas stage above it); a picture fill offers 73 shader effects to a colour fill's 67, the 6 GL engines (Disco, Slitscan, Rutt-Etra, Trails, Lens, Distortion).
- **Failed on the walk, fixed:** Rutt-Etra's Camera drag on a picture fill did nothing (the drag moved the layer from 374,180 to 487,251). Two causes: the switch was not among the keys a layer hands the picture its chain draws on (`CHAIN_KEYS`, `src/editor/compose/layerModel.js`), and the engine canvas swallowed the press in React's capture phase, which stops the native event at the root, so the orbit controls on the canvas never had a pointerdown (0 counted), under the Orbit tool too. `cameraDrag` joins `CHAIN_KEYS`; the three engine canvases in `LayerRenderer.jsx` swallow the press as it bubbles. After: the layer stays at 374,180, the picture turns, cursor `grab`.

## 1.11 — Motion and text layers — ✅ built 2026-11-29
- Case rows from the rail's list; Transport a check row; the dock's close unpins; the Editor boots with Loop length; LayerMenu reads image fills.
- **Acceptance:** read in code; gates green.
- **Walked 2026-11-29:** the Text menu's Case rows `As typed, Upper case, Lower case, Title case, Small caps`, 5 for the rail's 5 tabs; Upper case from the menu lights the rail's `AG` and draws CASE WALK. The dock: Window › Timeline brings it up (1), a key at the head makes a track (`Rectangle / rotation`), the dock's close puts it away (0) though the track holds it, still 0 after another selection and a play, Window › Timeline brings it back (1). After a reload 0, but the file was never saved, so the session-only line is not measured on a stored file.

## 1.12 — Type — ✅ built 2026-11-29
- Skipped glyphs told once; Remove nib; Randomise leaves nib numbers with Nib off; resets are undo steps; ⌘+ ⌘− ⇧1 bound; the recipe writes a knot's nib, end, join.
- **Acceptance:** `typelab.check.mjs` (2 of 3 glyphs on a test font reported skipped; 0 of 50 rolls move nib numbers with the switch off).
- **Measured:** green.
- **Walked 2026-11-29 (the rail's zoom field):** 43 %, ⌘+ 51 %, ⌘− 43 %, ⌘− 36 %, ⇧1 43 % (fit).

## 1.13 — The Tuner — ✅ built 2026-11-29
- Generate's Reset; System's dead fill row out; Replace… and a drop say "Not an SVG or an image".
- **Acceptance:** on #/tune Generate has 1 Reset and no Fill row.
- **Measured:** 1 Reset, Fill row false.

## 1.14 — Image picks stored raw — ✅ built 2026-11-29
- Fill picker, Insert image, Replace image, the photo source and the Generate drop go through `stillToDataUrl` (2048 webp).
- **Acceptance:** 0 raw image reads in `src/editor` outside the exporters (`stillUpload.check.mjs`).
- **Measured:** 0; 10 files downscale.

## 1.15 — Words that describe another app — ✅ built 2026-11-29
- Home's and KolboxView's headers, keymap's comments, the Grab label, the Space row (id `play-pause`, no middot), OutputView's and vite.config's comments, the dead password notes.
- **Acceptance:** 0 hits for `LabsParams.jsx` in keymap.js, `Grab in Labs`, `id: 'pan'`, `generate-file-thumbs`, `media.kolkrabbi.io/:path` in vite.config, `ADMIN_PASSWORD is a secret`.
- **Measured:** 0 of each.

## 1.16 — Dead code nothing mounts — ✅ built 2026-11-29
- Retired to `_local/retired/080-w1-dead-code/`: CurveEditor, CurveEditorPart, KeyframeEditor, KeyframeEditorPart (A3), EffectsPanel, LoopPicker, LoopFields, TextPanel (its three live exports now `compose/inspectors/textParts.js`), params AutoControls, ModulationEditor, FunctionPlot, BindDot, TransportBar, TimelineDock shim, LayerStackView (BLEND_MODES now `compose/blendModes.js`), PopoverEffects, onExportSvg, mode.js's chooser half, typelab accents, analyse, figures, marks, MarkSheet, Settings' Theme row. Docs citing them updated.
- **Acceptance:** 0 broken relative imports; build, checks, docs:check green.
- **Measured:** 0; all three green.

## 1.17 — Shipped cards' made-up date and size — ✅ built 2026-11-29
- Date is the set's ship date on every card; size is the spec's JSON bytes.
- **Acceptance:** `files.js` has no per-place date or size formula. **Measured:** 0 (read in code).
- **Walked 2026-11-29:** one date, 2026-10-19, on every card of all 7 tabs (Editor 10, Labs 671, Randomiser 671, Morph 10, Monitor 41, Type 5, Tuner 24); distinct sizes 10 of 10, 283 of 671, 282 of 671, 7 of 10, 35 of 41, 3 of 5, 22 of 24 (no stepped formula).

## 1.18 — Old paths under a screen — ✅ built 2026-11-29
- **Acceptance:** `/library/labs` lands on `/#/library/labs`. **Measured:** path `/`, hash `#/library/labs`.

## 1.19 — Theme variants without fxr's roles — ✅ built 2026-11-29 (decided for review)
- **Acceptance:** Settings has no Theme row and `<html>` is kolbox with `folio` stored. **Measured:** Theme row false, Mode true, variant kolbox.

## 1.20 — New document in another format — ✅ built 2026-11-29
- **Acceptance:** Home's Create › New document stores `write.ext` html and opens #/write. **Measured:** html, #/write.

## 1.21 — Two names for one baked loop — ✅ built 2026-11-29 (decided for review)
- **Acceptance:** WindowBaking names the webm by its frame (`@2x`, `@3x` after it). **Measured:** read in code.
- **Walked 2026-11-29:** Labs, File › Export loop (webm) baked in 12 s to `Canvas.webm` (2.0 MB), the frame's name. `@2x` not baked. Labs' File › Export PNG still names its still `compose-1080x1350-<time>.png`, a second name for the same frame (not in EX8; left for review).

## 1.22 — Labs' generate rows — ✅ built 2026-11-29
- `LISTED_STYLES` (every style but Line Swell's vehicle) feeds Labs' rows; the loop tab draws Seed.
- **Acceptance:** #/labs on a loop shows 1 Seed field. **Measured:** 1.

## 1.23 — Tabs narrower than their words — ✅ built 2026-11-29
- A TabsRow shares a width set from outside equally among its tabs (KOL's `flex-1`); a word wider than its share runs under the lit neighbour. The Library's view strip lets each tab take its word's width (`flex-auto`); Type settings' Vertical trim and List style draw their tabs under the label, the full row wide (decided for review; kol-icons has no trim or numbered-list glyph for Figma's icon rows).
- **Acceptance:** every named tab's text plus 8 px fits its tab on the Library header and in Type settings.
- **Measured (on kol-component 0.390.0):** before RANDOMISER 74 in 76, Standard 48 in 40, Cap height 57 in 40, Numbers 48 in 39; after RANDOMISER 74 in 107, Standard 48 and Cap height 57 in 102, None, Bullets, Numbers in 67.

## 1.24 — Verbs Folio's server answered, left empty in fxr's client — ✅ built 2026-11-29
- MW5: `fxrClient` has no `check` (record's dev server linted for Folio). Code checks with its own language's parser when the client has none: every error node in the syntax tree is a problem.
- MW6: `![[name.png]]` looked in record's private index, `[]` in fxr. An embed is looked up in the Media bucket (the picker's first), listed the first time a document holds one; the page draws again when the list lands.
- **Acceptance:** a Code document in JSON holding `{"a": }` shows ⓧ 1 or more in the footer and Check opens the problem; `{"a": 1}` shows ⓧ 0. A Markdown preview of `![[<a file name in the Media listing>]]` draws 1 img whose src is that file's address; an unknown name draws 0 and stays as written.
- **Measured:** `{"a": }` ⓧ 1, Check opens the problems panel (1), `{"a": 1}` ⓧ 0. `![[kol-walk.png]]` (the Media list stubbed to one file) draws 1 img, `https://r2.kolkrabbi.io/walk/kol-walk.png`; `![[nothing-here.png]]` stays as written. The problems panel drew CodeMirror's light grey on the dark page: it takes the editor's surface, line and accent now (`CodeEditor.jsx` theme). Files: `src/writer/CodeEditor.jsx`, `Media.jsx`, `Writer.jsx`, `fxrClient.js`.

## 1.25 — A Write title written once — ✅ built 2026-11-29 (decided for review)
- MW3: `create` stores the title, `save` keeps the stored one. Each save carries the title the document has now (its first heading, else the name given with Rename…); Rename… is open after the first save while the document has no heading (the heading is its name).
- **Acceptance:** a Text document saved once with no heading, then given a Heading 1 "Essay", is stored with `write.title` and `name` "Essay" and its rail header reads `essay.html`; with no heading, Rename… is enabled after the save and "Notes" is stored.
- **Measured:** saved once `Untitled`; after Heading 1 `write.title` and `name` `Essay`, header `essay.html`; with no heading Rename… enabled, `Notes` stored as title and name. Files: `Writer.jsx` (title order, Rename…, save carries it), `fxrClient.js` (`save` takes `title`, returns the file's new address).

## 1.26 — A key printed and bound to nothing in Text — ✅ built 2026-11-29
- MW4: Text's Insert › Link… prints ⌘K and Rich's `onKey` has no `k`. ⌘K runs the row.
- **Acceptance:** on a Text page with a word selected, ⌘K and an answered "Link to" make 1 `<a href>` round it.
- **Measured:** 1 link, `https://kolkrabbi.io`. File: `Rich.jsx`.

## 1.27 — Text to Markdown goes through plain text — ✅ built 2026-11-29
- MW7: `toPlain` keeps words only. Text to Markdown writes Markdown: a heading its marks, paragraphs a blank line apart, list items `- ` or `1. `, bold, italic, code and links their marks; Text to another language stays plain text.
- **Acceptance:** a Text document of a Heading 1 "Title" and two paragraphs, turned to Code, has the source `# Title\n\nOne\n\nTwo\n`, and its preview draws 1 h1 and 2 p.
- **Measured:** source `"# Title\n\nOne\n\nTwo\n"`, preview 1 h1, 2 p. File: `Writer.jsx` (`toMd`).

## 1.28 — Wrap pads itself — ✅ built 2026-11-29
- MW8: Wrap draws `py-8` and the rail's Top and Bottom read a sheet's 80. Wrap takes Top and Bottom like a sheet, its own 32 when the document has none, so the rows read what is drawn.
- **Acceptance:** in Wrap with no margins set, Top reads 32 and the page's padding-top is 32 px (unchanged); Top 120 makes it 120 px, Bottom 90 makes padding-bottom 90 px.
- **Measured:** Top reads 32, padding 32 and 32 px; 120 and 90 px after. File: `Rich.jsx`.

## 1.29 — A dependency nothing imports — ✅ built 2026-11-29
- O2: `@kolkrabbi/kol-dashboards` 0.18.0, a devDependency, as 5.2's kol-shell was. Every reader checked (imports, CSS `@source`, `vite.config.js`, the checks); none, so `pnpm remove`.
- **Acceptance:** 0 references outside `package.json`, the lock and the docs that list it; after the removal 0 in `package.json`, `node_modules/@kolkrabbi/kol-dashboards` absent, build green.
- **Measured:** readers 0 (`src/` imports and CSS `@source`, `vite.config.js`, `scripts/`, `index.html`); `pnpm remove`: 0 in `package.json` and the lock, absent from `node_modules/@kolkrabbi/`, build green. Docs: repo map and sources rows dropped.

## 1.30 — An effect's own setting keyed, and no dock track — ✅ built 2026-11-29
- Seen on the 1.11 walk: a key on an effect's setting (Blur's Radius on Keyframes) is stored in `filters[i].params`, and the dock and `useTimelineUp` read only the layer's own keys (`collectTracks`, `tracksOf`), so no track shows and nothing holds the dock up. One reader of a layer's tracks (`layerTracks`, `params/resolve.js`) covers the layer's keys and its effects' and Layer Effects' settings, each with the patch that writes its keys back; the dock and `useTimelineUp` read it.
- **Acceptance:** Blur's Radius on Keyframes: the dock comes up (1) with a row for it; a key dragged on its lane moves in the stored binding (`filters[0].params.blurRadius.keys[i].t` changes) and the drawn value changes with the head; a node check: `layerTracks` finds 1 own, 1 effect and 1 Layer Effects track on a test layer and its patch writes each in place.
- **Measured:** Blur's Radius on Keyframes brings the dock up (0 to 1) with the clip `Rectangle / blurRadius`, 2 keys; a press on its lane makes 3; the middle key dragged from 50 % to 69.8 %, still 1 track (written in `filters[0].params`, not a new own key). `effectChain.check.mjs` rule 5: 3 tracks found, each patch in place. The drawn value with the head is not walked (all keys hold Radius 4); the resolve of a keyed effect setting is rule 1. Files: `params/resolve.js` (`layerTracks`), `params/Timeline.jsx`, `pages/Editor.jsx`, `shell/engine.js`.

## 1.31 — Middots as separators in words on screen — ✅ built 2026-11-29 (decided for review)
- His rule: no middots, ever, in UI text. The dock's track label `Rectangle · rotation` (the lead sanctioned the words' change), and every other string in `src/` that is drawn as a separator: 91 lines read with comments stripped. A separator becomes the dock's own slash where a layer and its setting are named (`Rectangle / rotation`), else a comma, as Params.jsx already shows engine labels. Characters drawn as pictures stay (ASCII ramps, the pixel font's glyph, a kinetic preset's set text), listed in the check.
- **Acceptance:** a check (added to `src/tooltips.check.mjs`'s run, or its own `middots.check.mjs`) reads every `src/` script with comments stripped and finds 0 middots outside the listed picture characters; 4 planted, 4 caught.
- **Measured:** 91 lines before, 0 after (`src/middots.check.mjs`, in `pnpm checks`); 4 of 4 planted caught. Track label `Rectangle / rotation`, the dock's tip and the wave row with a comma; every other separator a comma; Find's count `3 results,`; the Kuramoto summary's dot product `⋅`; Params' replacer reads `\u00b7`. Kept, as drawn characters: the ASCII ramps (fxAscii, generate presets and ascii style, scanline dots), the pixel font's `·` glyph, the kinetic presets' set text `KOLKRABBI · REYKJAVIK ·` and `SIGNAL · SIGNAL ·` (decided for review: type on a circle, a design's words).

## 1.32 — A still and a loop of one frame named two ways — ✅ built 2026-11-29
- Labs' and the Editor's Export PNG (and the Randomiser's Download, the same verb) name the still `compose-WxH-<time>.png`; the loop is named by its frame (1.21). One rule: both by the frame's name (`regionsOf(state, 'frame')`), the scale after it as `@2x`.
- **Acceptance:** on Labs, File › Export PNG and File › Export loop (webm) download `<frame>.png` and `<frame>.webm` with the same stem; 2 of 2.
- **Measured:** `Canvas.png`, `Canvas.webm`, 2 of 2. `onExportPng` names by `regionsOf(state, 'frame')` through `safeName` (`compose/useComposeFile.js`), so the Editor's Output window and the Randomiser's Download follow. Docs: export pipeline and output.

## 1.33 — The phone's file view: the pill off the edge, the colours off the file — ✅ built 2026-11-29
- The right-hand pill is placed at a fixed 308 from the left and runs past 390. It takes the page's inset from the right (the Back button's 20).
- Pattern tile draws pink in the file view, yellow in its output and on its card. Read: the file view draws frames on a stage of 0 by 0 (`size-0`), and the file's background layer covers its stage (`inset: 0`), so the yellow background had no box and the half-opaque pattern showed over the frame's white. The stage takes the canvas's size, as the desk's (`MobileCanvasContent.jsx`).
- **Acceptance:** at 390 by 844 the pill's right edge ≤ 370; a pixel sampled at the same place in the design in the file view and in `/output?open=<id>` differs by 2 or less per channel.
- **Measured:** pill's right edge 370 (was past 390). The mean of a 24 by 24 patch at the same place in the design (a pixel does not line up across the two scales): file view 235, 176, 52; output 236, 178, 52 (within 2). Files: `mobile/screens/ScreenFile.jsx` (`right-5`), `mobile/MobileCanvasContent.jsx`. Doc: phone screens.

## 1.34 — The two checks the walk left — ✅ built 2026-11-29
- `src/writer/toMd.check.mjs`: headings keep their marks, paragraphs stand a blank line apart, lists, bold, italic, code, links. `toMd` moves to its own module so node can run it (the DOM it walks given by a small stand-in, or `linkedom` if installed; else the check builds the nodes).
- `src/editor/compose/cameraDrag.check.mjs`: `cameraDrag` is in `CHAIN_KEYS` and reaches the first vehicle of a picture-filled shape; the engine canvases in `LayerRenderer.jsx` swallow the press on `onPointerDown`, not `onPointerDownCapture`.
- **Acceptance:** both run green and fail when their fix is undone (one undo each, tried).
- **Measured:** `toMd.check.mjs` 6 of 6 (a stand-in DOM in the check; `toMd` is `src/writer/toMd.js`, `mdOf`); joining blocks with one newline fails it. `cameraDrag.check.mjs` 3 of 3; `cameraDrag` out of `CHAIN_KEYS` fails it. Gates table in `docs/operations/04-gates/INDEX.md` has the three new files.

## Decided for review

F3 Option + digit unchanged; F7 the Theme row left; H3 one ship date and real sizes; ⌘K's Pages follow the rail (the Media row is the page, the Media window stays in the main menu); P3 Hide comments removed, Device opens output, P4 tip removed, tabs share the bar, Home's screens still scroll under it; X7 engine loops take canvas and pixi effects; X8 picture fills take GL engines; X11 Halftone Dither, Chromatic Aberration, ASCII Grid; the card's dot shows a bound value as its number; M5 the dock's close lasts the session; Modulation dots is M's switch everywhere; M1 Sentence left the Text menu; U1 amount stays 100; U3 fill row out; Generate's Reset at Randomise's foot; Remove nib's trash glyph; skipped glyphs told by a toast; Type's Zoom to fit stays ⇧1; G4 no Symbol grid in the Editor's window; EX5 no camera door in the Editor; EX8 the loop named by its frame; MW9 New document is Text; A1 Vertical trim and List style stacked under their labels. MW3 the title is the first heading while there is one, Rename… names a document with none; MW5 Code's check is its language's parser (syntax errors only); MW6 an embed looks in the Media store only; the phone's file view takes the loaded file's id when the address has lost `?open=`.
