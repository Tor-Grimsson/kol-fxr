---
title: App findings from the docs rewrite, 2026-11-29
type: audit
status: active
updated: 2026-11-29
description: What the writers of plan 74 found wrong or odd in the app while checking every doc against the code and the running app. Nothing here is fixed.
tags:
  - project/kol-fxr
  - domain/documentation
---

# App findings from the docs rewrite, 2026-11-29

Plan 74 had every doc written from the code and the running app. Doing that, the writers ran into things in the app that are broken, dead or misleading. They wrote the docs to say what the app does, and listed what they found. This is those lists, section by section, as they wrote them: 119 items. None is fixed. Each names its file.

Read first, the ones that lose or mislead work:
- A Labs or Randomiser file opened from Home opens in the Editor, not in the screen that made it (`src/editor/pages/Home.jsx`, `open()`).
- A card downloaded from the Library cannot be opened again with Open file ("Not a KOL file"); the same for a Monitor patch from the Library.
- Home's 14 example files lose their `sample` mark on reload, so the next sign-in pushes them to the account (`LibraryProvider.jsx`, `validatePreset`).
- Folders, Trash and stars never leave the browser (`kolbox.places.v1`): on a second browser every file lands in Drafts.
- Mode "System" does not survive a reload: it opens Dark on a light OS.
- The Export window's video bake never seeks clips, and its stills ignore full resolution when Preview resolution is on half.
- Write keeps versions but has no Version history window; nor do Type and the Tuner.
- On a phone the Mirror tab is clipped at 390 wide, and the tab bar covers the foot of six screens.
- Code that nothing mounts sits in `src/`: `EffectsPanel.jsx`, `LoopPicker.jsx`, `LoopFields.jsx`, `LayerStackView.jsx`, `params/AutoControls.jsx`, `params/ModulationEditor.jsx`, `params/TransportBar.jsx`, `PopoverEffects` (mounted, never opened), `src/editor/mode.js`, `src/index.lib.css`, `src/kolbox.lib.css`, and the unused `@kolkrabbi/kol-dashboards`.

## The frame and construction

From `_tmp/2026-11-29-plan74/notes/w41.md`.

1. Mode "System" does not survive a reload: THEME_BOOT_SCRIPT stamps only light or dark, and index.html carries data-theme="dark", so a reload with System saved opens Dark even on a light OS (read live: kol-theme=system, OS light, reload gave dark). Documented as it is in 07.
2. Cmd+K's Pages list is Home, Library, Editor, Labs, Randomiser, Morph, Dev, Media, Sign in, Settings: no Monitor, Write, Type or Tuner, and the File screen reads "Editor". The wave mark's Chromes submenu likewise lists 6 and omits Media, Monitor, Write, Type, Tuner.
3. Option + digit covers 6 screens and Settings; Media, Monitor, Write, Type, Tuner have none.
4. The keymap holds a `randomiser` view (11 rows) that nothing asks for; the Randomiser's S sheet shows the 8 `home` rows. The Tuner's Cmd+K window is mounted with mode "home", so its Shortcuts group lists those 8 while its own S sheet lists its own keys.
5. `data-mark` means two things: the wave mark's button and the construction marks' kind. Counting [data-mark] on a whole screen counts the button.
6. A path like /library/media (not in OLD_PATHS) is not rewritten: it loads at that path with the hash picking the screen.
7. The Settings window's Theme row offers kolcore, minimal and folio; the app's roles are only kolbox's.
8. Near the end the dev server did not mount #/dev/construction in a fresh context (empty body after 90 s, other writers loading); the proof page's counts are therefore read from its source, not from the page.
9. The Editor's right rail Prototype tab is drawn greyed and cannot be pressed (by design in RightRailTop).

## Home and Library

From `_tmp/2026-11-29-plan74/notes/w42.md`.

- Double click on a Labs or Randomiser file on Home opens #/editor (open() defaults to #/editor); only Create's New motion opens #/labs. Header comment claims each opens in the screen that made it. Checked live.
- Library Download writes {name,...spec} with no envelope; Open file rejects it ("Not a KOL file"). Monitor patch downloads likewise.
- Library card Date and Size are synthetic (ship date minus days, 640+97n bytes).
- No folder colour exists in code (the brief listed it). Folders cannot nest; the rail has no folder rows, only Drafts and Trash take drags.
- Folders, Trash, stars are local only (kolbox.places.v1, not read by libraryApi/mergeRemote).
- Home tags and notes are session-only.
- Header comments in Home.jsx are stale in places (Share and View options are live).

## The Editor

From `_tmp/2026-11-29-plan74/notes/w43.md`.

- LayerMenu.jsx tests layer.type 'photo', 'pattern', 'loop', 'kinetic' for Crop image, Replace image, Pattern parameters, Parameters; a model 3 file holds none of them, so those rows never show on an image or pattern fill.
- Editor.jsx iconFor and TYPE_ICONS still map photo, pattern, loop, kinetic, background: dead in model 3.
- CanvasArea.jsx handles `tool-pattern` and addLayer('pattern') for the `pattern` tool, which has no dock cell and no keymap entry.
- keymap.js label for tool-orbit reads "Grab / orbit (Settings › Canvas › Grab in Labs)", a Labs-era label shown in the editor.
- state.jsx ALL_LAYER_TYPES offers 9 types but the Layer menu's Insert shows only Misc (INSERT_TYPES in MenuBar.jsx).
- Prototype tab in the right rail is greyed and does nothing.
- The Path section (Open, Closed) comes from the path's parameters, not from a section of its own.

## Monitor and Write

From `_tmp/2026-11-29-plan74/notes/w44.md`.

1. Write keeps versions (`keepVersion` before each save) but has no Version history window: `openVersions` and `VersionsHost` are used only by the Editor (`MenuBar.jsx`) and Monitor (`PatchAutosave.jsx`). Versions pile up unreachable.
2. Library download of a Monitor card writes `{ name, mode, patch: { data } }` as `<name>.json` (`Library.jsx:185`); Open file then says "Not a KOL file" because `readPortable` wants top level `rows` or `connections` (`portable.js:50`) or a `page`. Home's own download (portable `.kol.json`) round trips.
3. A Write document's title is fixed at its first save (`fxrClient.save` keeps `write.title`); a Text document first saved with no heading stays "Untitled" even once it has an h1, and Rename… is disabled after the first save.
4. `⌘K` is printed on Text's Insert › Link… row and in the Markdown shortcuts list, but on a Text page it does nothing (`Rich.jsx` `onKey` has no `k`).
5. Code's Check and the footer's problem counts never find anything: `CodeEditor` calls `client().check?.()` and `fxrClient` has no `check`.
6. Markdown `![[name.png]]` embeds (listed in the shortcuts sheet) never resolve: `INDEXES.bucket.folders` is `[]` in `fxrClient.js`.
7. Text to Code (Markdown) joins paragraphs with one newline and drops heading marks (`toPlain`), so the Markdown preview shows two paragraphs as one.
8. In Wrap the Page section shows Top 80 and Bottom 80 but the page ignores them (`py-8`).
9. Home's Create › New document makes a Markdown document; `#/write` and the library rail's plus make a Text one.
10. Monitor's registry `controls` lists are incomplete as a jack list (Radial and LineGen describe CV inputs but list none), so the doc does not count jacks. Clock lists 1 output entry for its 8 outputs `d1 to d8`.
11. The Library MONITOR cards carry made up dates (`2026-10-14` down by one a day, by index), as the other shipped tabs do.
12. One run of mine saw a second document appear after making the first line Heading 1 right after the first save; three later runs did not reproduce it (Vite reload on a new library file is the likely cause). Noted, not claimed in the docs.

## Type

From `_tmp/2026-11-29-plan74/notes/w45.md`.

- `_screenshots/101-type-string-dock.png` is stale (no Nib rows in Shape); replaced with a fresh capture. 114 not used (129 shows the same thing wider). 130, 137, 142 still match.
- Glyphs import drops every glyph without a character or an outline silently (26 of 54 on Tears.glyphs); only a file with none at all gives a message.
- `motion.js` defines six easings but nothing on the screen sets one; every key is linear.
- A named nib cannot be deleted. Editing a knot's own numbers detaches it from its named nib (no id kept).
- Randomise moves the three nib numbers while the Nib switch is off; Reset also turns the switch off and clears Ends.
- The Reset to spline and Reset to generated buttons are not undo steps (History's Generated is). Undo history is not saved.
- Zoom menu shows Zoom to fit as `⇧1`; the Editor's MenuZoom comment says its own key is `⌘0`.
- `accents.js` and `views/MarkSheet.jsx` are imported by nothing; `analyse.js`, `figures.js`, `marks.js` only by each other and accents.js.
- `motion.js`'s self-check comment names `src/lab/motion.js` (stale path); the check itself works.
- CodeEditor keeps typed edits as a draft, never parsed; the recipe omits a knot's own nib, end and join.

## The Tuner

From `_tmp/2026-11-29-plan74/notes/w46.md`.

- Nothing in the Editor or the Tuner sets a Tune row's `amount`; Done always writes 100.
- Generate has no Reset button (store.reset exists and works on both tabs; only TunerPanel wires it).
- System's `fill` setting does nothing in the app (only systemSeeds reads it, and the app passes fill 'ink'). `palette`, `ink`, `ground` colour only the cover, Preview and the rolls, not the board.
- `tunerSpec` (the canvas's simple board, 8 rows) is exported but not mounted; the panel's simple set is the 8 keys of SIMPLE out of tunerAdvancedSpec plus Show and Construction.
- The panel starts on preset golden; the spec's and the engine's default is faithful. Settings in four sections show the preset's value until moved.
- Replace... and a drop ignore a non-image silently; only Open file... says "Not an SVG or an image".
- The System panel has 32 rows (29 + From the library... + Show + Construction), the Tuner's advanced 33 (32 + Construction), because Show replaces the canvas's constructionAmount row.

## The phone

From `_tmp/2026-11-29-plan74/notes/w47.md`.

- Mirror tab clipped at 390 (bar content 376 > 346 inner.
- last tab right edge 392 vs bar 369).
- Hide comments and Device button have no handler.
- file tip names a gesture that does nothing.
- Search "Designs" excludes monitor/write/type but not tune (Tuner files appear).
- Monitor rack is cut at the right edge.
- bar covers foot of Write/Type/Tuner/Library/Media/Monitor.
- ScreenFile `back` pushes #/home regardless of origin.

## Generative, Labs, Randomiser, Morph

From `_tmp/2026-11-29-plan74/notes/w31.md`.

1. `src/editor/KolboxView.jsx` header comment says "a phone: the Randomiser" opens first; code opens `/home/start` (the landing) on every width. Doc says the code.
2. A Randomiser save is stored with `mode: 'labs'` (`useComposeFile.js` buildSpec); the `randomiser` kind exists only as a Library tab, a Home label and mark, and the shipped pool.
3. Home `open(id, 'labs')` without a hash goes to `#/editor` (Home.jsx L104); only New motion passes `#/labs`. Read from code, not run.
4. Symbol grid is not in `STYLE_IDS` (`src/editor/generate/windows.js`), so the Editor's Generate window cannot show it; Labs and the Randomiser can.
5. Labs' Generate row maps all of `STYLES`, which includes the Line Swell vehicle that `index.js` says is never listed. Read from code, not clicked.
6. The loop Generate tab never draws the Seed field (only effect pages do, Effect.jsx L57); `_rollSeed` is stored but cannot be replayed from that rail.
7. `src/packs/generators.js` still imports `LoopPicker` and `LoopFields` (unmounted).
8. `src/editor/state/keymap.js` comments name `labs/LabsParams.jsx`, which is gone.
9. First load of #/morph and #/randomiser on the dev server took over 60 s cold (boot curtain), then loaded.

## Effects, parameters and binding

From `_tmp/2026-11-29-plan74/notes/w32.md`.

1. `PopoverEffects` (the searchable "Shader effects" picker with tiles) is mounted in Properties.jsx but nothing opens it: `row.value === 'stages'` exists in the handler and no menu row has that value. The submenu is the only way.
2. The effect card's **Camera drag** switch (StageHead) writes `layer.cameraDrag`; EngineFilterLayer and EngineLoopFilterLayer never read it. They decide by the Orbit tool (C) plus `engine.params.orbit !== false`. The switch does nothing.
3. A bound param inside `layer.effects[i].params` (Layer Effects) is not resolved: `hasBindings` and `resolveLayer` read layer props and `filters[i].params` only. The Layer Effects window draws its rows with `ParamList`, which shows the bind dot, so a dot there can write a binding that is never resolved. Not run in the app, from the code.
4. `RangeRow` ignores `animatable: false`: every range row gets a bind dot (vector effect ranges are all `animatable: false`, but those rows are drawn by the card, which has no dots). The Modulate and Inputs lists do honour it.
5. The effect card (PopoverEffect) has no bind dot at all, so a shader effect's params can be bound only in Labs' Effect tab.
6. `labsModDots` (Settings hub, Defaults, Modulation dots) is written by WindowSettings.jsx L152 and read nowhere; the working switch is `toggleDots` / key M.
7. effectHost says an engine loop cannot host effects ("Engine loops can't host effects yet.") but LayerRenderer.jsx L245 to L250 gives an engine loop a chain (`EngineLoopLayer` with stages), and build.js comments say so. The menu is stricter than the renderer.
8. In layer model 3 a picture or loop is a rectangle with a fill (type shape), so effectHost.engineHost is false for it: the six GL engine effects are not offered in the Editor for a picture. They are offered for layers of type photo, loop or misc (Labs, old files). Worth a ruling.
9. moveFilter lets a Pixi stage sit above a Canvas-2D stage in the list; the renderer ignores list order across tiers, so the rail can show an order the picture does not use.
10. Registry labels carry a middot ("LFO (middot) sine"); the bind menu and Modulation card replace it with a comma, but the Learn row for a pad source (labs/Params.jsx) shows the raw label ("Pad (middot) Left stick X").
11. Two Dither entries: category Halftone holds `fx-halftone-dither` labelled Dither, category Dither holds `dither`; two ASCII (fx-ascii, filter-ascii) and two RGB Split (fx-chromatic, filter-rgb-split) in different categories.
12. `src/editor/params/FunctionPlot.jsx`, AutoControls, ModulationEditor, BindDot, and compose/inspectors/EffectsPanel, LoopFields, TextPanel panels are unmounted (EffectsPanel and LoopFields are still passed through the packs).

## Motion and type layers

From `_tmp/2026-11-29-plan74/notes/w33a.md`.

- Text menu Case rows are Aa, AA, aa, Aa. (original, upper, lower, sentence); the rail's Case row is As typed, Upper, Lower, Title, Small caps. Two lists (MenuBar.jsx L343 uses CASES from cuts.js).
- A text layer's Parameters Style and Animation are empty: TEXT_PARAMS_SCHEMA = TEXT_SCHEMA minus TEXT_TAB_KEYS removes every key (Parameters.jsx); only Generate (Apply saved spec, Flatten) can show.
- Dead copies still exported by the motion pack: packs/motion.js exposes TransportBar and TimelineDock from src/editor/params/ (nothing mounts them; params/TimelineDock.jsx is a one-line re-export of Timeline.jsx, used only for `useTimelineUp`).
- Window > Left rail > Transport only turns the bar on (MenuBar.jsx L429); no row turns it off except a workspace.
- The dock's panel button does nothing when the dock is up because a layer has a track and the pin is off (Editor.jsx L176).
- The dock heights come from the KOL token `--kol-kolbox-timeline-h`, not defined in src css; 200 and 480 are measured in the running app.
- A new text layer is size 12, left, top (state.jsx L499); TEXT_DEFAULTS (size 96, centre, middle) serves saved specs and the outline fallback.
- The Editor never reads Settings, Loop length at start (only Labs boots with it; the Settings row sets the clock when changed).
- keymap.js's Space row has id `pan` but carries the play/pause label.
- Playwright against the dev server: the page reloaded itself several times a minute (vite re-optimising while other writers worked); runs needed a "stable for 8 s" wait loop.
- I attempted an `rm` of my own scratch screenshots; the harness denied it, correctly (the repo rule is `_tmp/`, never rm). They stay.

## Export and media

From `_tmp/2026-11-29-plan74/notes/w33b.md`.

1. Export window Video (render.js regionVideo) never seeks clips; onExportWebm (useComposeFile.js:371 seekVideos) does. A clip holds one frame in the window's video bake.
2. Export window stills are not wrapped in atFullRes (only video is); with Settings Preview resolution on half, effected/engine layers snapshot at half. The compose hook wraps them.
3. onExportSvg has no caller in the UI.
4. Fill picker Choose image and Insert image store the raw file as a data URL (FileReader); only drop, Labs and the File window downscale to 2048 webp (stillUpload.js).
5. The Editor has no door for the camera (only Labs and Randomiser set srcType webcam); trim, speed, loop, muted rows show only in Labs (PHOTO_SCHEMA).
6. OutputView.jsx names scripts/generate-file-thumbs.mjs, which does not exist.
7. vite.config.js comment still says media.kolkrabbi.io; the code says r2.
8. Output window "Export loop" file is compose-loop-WxH-time.webm; the Export window names video by frame name.

## Files and accounts

From `_tmp/2026-11-29-plan74/notes/w34.md`.

1. Home's examples lose their `sample` mark on reload. `validatePreset` and `pickEnvelope` in `LibraryProvider.jsx` do not carry `sample`, so after a reload the next sign-in merge pushes the 14 examples to the account. Shipped files are safe because `shipped` is in the validator's list.
2. `labsModDots` has no reader: the Settings window writes it and nothing in `src/` reads it. In Labs the M key toggles `kol-editor-show-dots`.
3. Labs and Morph show the shorter Settings row set, not the Editor's rows.
4. `kol-editor:mode` is dead: `getMode` and `setMode` in `src/editor/mode.js` are reached only through exports nothing calls.
5. No Version history window in Write, Type or the Tuner. They record versions and sync them, but `openVersions` is called only from the Editor's `MenuBar.jsx` and Monitor's `PatchAutosave.jsx`.
6. No user file has the kind `randomiser`: `buildSpec` writes `labs` from the Randomiser, so the kind exists only on shipped cards.
7. Folders, which folder a file is in, Trash and stars never leave the browser. They live in `kolbox.places.v1` and the worker has no table for them. On a second browser every file lands in Drafts, and a file trashed on one device stays live on the account.
8. Account `prefs` are unused: the worker stores and merges the column, but no screen writes it.
9. The File window still has "Save to file" and "Load from file" (Window, Left rail, File), writing a `.json` with the same envelope and no media inlined.
10. `kol.editor.pinchStrength` and the session key `customPatch` are read but nothing writes them.
11. Settings are never attached to the account: `App.jsx` passes no `settingsStore`, although the module supports one.

## Operations

From `_tmp/2026-11-29-plan74/notes/w51.md`.

- api/wrangler.toml line 19, api/schema.sql header, scripts/dev.mjs header (line 4 "api/.dev.vars holds the password") and .gitignore still talk about ADMIN_PASSWORD or a Worker password that nothing reads. api/.dev.vars still exists on disk, inert.
- @kolkrabbi/kol-dashboards is a devDependency pinned 0.18.0 with 0 imports under src/.
- src/ownership.check.mjs BASE_PACKAGES lists kol-controls, which is not in package.json (monitor comments mention it as replaced by kol-hardware).
- src/index.lib.css and src/kolbox.lib.css remain from the library build; nothing builds them.
- "Vercel deploys main" is a Vercel project setting; nothing in the repo proves it (stated as such).
- The old `api:migrate` plain ALTER TABLE fails on a second run (documented).
- Any signed-in account can mint invites and list requests: no admin tier (documented).
- The 04-gates "walk" is manual; no script drives it.
