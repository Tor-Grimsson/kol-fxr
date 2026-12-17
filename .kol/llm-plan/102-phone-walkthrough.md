# Plan — the phone, walked as a user

**Raised:** 2026-12-17, his message with four pictures (`/Users/kolkrabbi/Downloads/fxr mobile-2/IMG_3293–3296.PNG`). Points verbatim:
- P1 *"since we took on workbox, the navigation has been super hard to reach, I think its because we load everything to the bottom and nothing is folded away"*
- P2 *"the viewer becomes tiny at the top and all the controls are mismanaged"*
- P3 IMG_3293 *"doesnt use top at all"*; IMG_3294 *"tiny menu"*; IMG_3295 *"another invisible menu"*; IMG_3296 *"labs open and its a joke - it doesnt use the bottom or the top"*
- P4 *"a home in docs dedicated to ui navigation from the perspecitve of a user, how does he reach abc. and work the controls. do the controls offer easy solution or are they in the way or even wokring. and can you see what your making?"*
- P5 *"I also think you can error test this yourself and map out the issues"*

- P6, 2026-12-17, on IMG_3296 again: *"my critisism was also about the controls, not just the view"*, *"terrible transport window , terrible buttons and controls, everything is in the way and nothing works. literally like a fucking 'i' for info that has no point"*, *"labs acutally worked fine befor kolbox"*
- P7, same message: *"a big consernt is also the bottom its clipping, and top not used. I want the entire view to work. as im using 'saved to home screen' version for full screen priviledge"*

**Status:** W1, W2 and 3.1 to 3.5, 3.7 and 3.8 built 2026-12-17; measured in Chrome at 390 by 844 and 428 by 926 (framed, mouse, not touch). Open: 3.6 only (his iPhone, from the home-screen app, re-added once). W3's KOL parts are built here by his ruling; ticketing back waits for his word.
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2 (the DS owns every part fxr draws) is set aside for this plan by his ruling 2026-12-17: *"ds is busy, I think you should just disconnect and fix the thing here, delete your tickets and then send them after its ficxed upsteream ticket"*. fxr's phone parts are a deliberate fork; when they go to kol-ds-ui is his call. Rail, never sheet or drawer. Docs pass `pnpm docs:check` and follow `docs/_framework` (numbered sections, frontmatter).
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording.

---

## W1 — The walk (P5)

### 1.1 — A scripted phone walk — ✅ built 2026-12-17
- Playwright at 390×844 and 430×932, touch on, dark: from the bare address, every journey a user takes (list in 2.1), one tap at a time, a picture per step to `_local/tmp/NNN-phone-walk/`.
- Each step records: what is on screen, the stage's share of the height, where each control sits against the bar and the screen's edges, the row height of every menu, its contrast against what is under it, and whether a tap did anything.
- The server is the task's own, killed by its PID when the walk ends.

**Acceptance:** every journey in 2.1 has a row per step with those five numbers; a step that did nothing or could not be reached is marked so.

### 1.2 — The findings, by cause — ✅ built 2026-12-17
- Group the walk's failures by what causes them, not by screen (the plan-shape rule): his read is one cause, *everything stacks at the bottom and nothing folds*, and the walk tests it.
- Each cause names the part (fxr's wiring or a KOL part) and the screens it hits.

**Acceptance:** every failure from 1.1 belongs to exactly one cause.

Result: five causes, `docs/documentation/20-navigation/04-findings.md`. The walk's script and pictures are in `_local/tmp/058-phone-walk/` (`walk-390.json`, `walk-430.json`).

## W2 — The docs home (P4)

### 2.1 — `docs/documentation/20-navigation/` — ✅ built 2026-12-17
- A new section: how a user reaches each thing, written as journeys. First set: open a file; start a motion in Labs and change it; reach Morph and the Randomiser; export; find Settings and sign in; get back Home from anywhere.
- Each journey: the taps in order, what you see at each, and three verdicts per step: can you reach it, does the control work, can you see what you are making. The walk's pictures go in `_assets/`.
- `17-phone` keeps the screen-by-screen reference and links here; its bar table (four tabs) is stale and is corrected in the same change.

**Acceptance:** every journey has a doc; `pnpm docs:check` passes; every step in a doc matches a step in 1.1.

## W3 — The fixes (ruled 2026-12-17)

One phase per cause in `04-findings.md`, then 3.6 (the real phone), 3.7 (the controls) and 3.8 (the whole screen).

**Nothing old is the model** (his, 2026-12-17: *"dont go backward"*, *"you have to make smart choices to get the job done"*). The phone is designed new, from what a hand holding it needs, and the calls are the agent's:
- **One job at a time.** Looking, tuning and choosing a piece are three states of one screen: the rail minimised, the rail at half, the catalog open. Nothing from another state is on screen.
- **The thumb gets what is used most.** Play, Roll, Undo and the settings are in the lower half; Export, More and the piece's name, used once in a while, are at the top.
- **The picture answers every touch.** While a slider is dragged the rest of the rail fades out and only that slider and its value stay, so the whole picture is in sight as it changes.
- **A control is there once, or not at all.** If it needs a keyboard, a hover or an explanation, it does not go on the phone.

**How it is judged:** each screen is used start to finish by touch and its pictures read by eye against these four, beside the numbers. A screen that passes its numbers and fails one of the four is not done. This plan takes over plan 81's W2 and W3.

### 3.1 — The stage is the background; the tools ride over it (cause 1, built in fxr) — ✅ built 2026-12-17
His points 2026-12-17: *"does it include some sort of option to swipe/drag these things smaller and bigger?"* and *"instead of viewer being scaled to aavailable space, that it is the background later? so you can always minimise the tools to go to that?"*; then *"the picture is just pinched and moved around, it shouldnt be a thing for UI to think about , just under and behind"*, and the bar hiding while the rail is open *"makes sense"*.
- fxr's own phone shell (`src/editor/phone/`), used by Labs and Morph under 768 in place of `EditorShell docked`'s phone branch: the stage fills the whole screen under everything and never resizes; the picture opens at the screen's full width from the top, and a double tap puts it back there.
- The tools are one bottom rail over the stage, dragged by its handle to three rests: minimised (the handle and the transport's one row), half, whole. A swipe down steps it smaller, up bigger; a fling goes to the end.
- The picture is never moved by the UI: it sits under and behind the rail. Two fingers zoom and move it; one finger moves it too, except where the piece takes the finger (Penrose, Grab, the on-canvas handles).
- One stage for the three screens, zoomed by transform as the Randomiser's is: Labs' lays the canvas out again on every pinch step.
- The stage leaves the bar's strip rule (`kolbox.css`, `[data-kolbox-screen]` at `100% - 104px` while the bar is drawn) and the Randomiser's `bottom: sheetH`; with either, the stage resizes when the rail moves.
- Minimised, the picture is the screen; the rail's rest is kept per screen.
- The bottom bar hides while the rail is at half or whole, and comes back when it is minimised.
- The top of the screen carries the piece: its name, preset steps, Export and More. The rail's head is the handle, one row of buttons and the tabs. What sits where is 3.7.
- The half rest is 45 % of the screen. A swipe down on the settings, when they are at their top, lowers the rail as the handle does.
- Morph's timeline opens in the rail in place of the settings, not as a band of its own.
- The Randomiser takes the same rail in place of `RandomiserScreens`' phone modal, so the phone has one way to fold tools and nothing rests as a full-screen overlay (this also retires 3.3's `z-60` wrapper).

**Acceptance:** at 390 by 844 the stage's box is the full screen at every rest, and neither the stage nor the picture's position changes when the rail moves; a pinch and a drag on the stage zoom and pan it; the bar is drawn only when the rail is minimised; minimised, the rail covers 120 or less above the bar; a drag on the handle reaches each of the three rests; the catalog is one tap from any rest; at half, 80 % or more of a 4:5 picture is in sight and five or more settings rows are; a drag holds 50 frames a second or more. Motion closes on a recording of the drag.

### 3.2 — Phone size for every menu and window (cause 2, built in fxr) — ✅ built 2026-12-17
- The small menus are one rule: the phone size in kol-theme and `kolbox.css` skips every page with a `[data-mobile-screen]`, so Home is left at desk size. fxr's rule covers it.
- Under 768, rules in `kolbox.css` give every menu, list and dropdown the 44 row and 16 type, on a surface lighter than the page.
- Export under 768 is one column, the rail's own width.
- The windows the walk never opened get the same pass: the colour picker, the media picker, Save as, File.

**Acceptance:** every menu row on the walk is 44 or more with type 16; Create's panel differs from the page; every field in Export and the four windows is whole at 390.

### 3.3 — Opening a place closes what was open (cause 3, fxr) — ✅ built 2026-12-17
- A More row or a bar item closes any open overlay before it opens its place.
- Labs opened empty shows the picker as the rail's content, not over the transport.

**Acceptance:** Settings opened from the Randomiser's More closes by Done; Labs empty has no overlay over a control.

Result: Settings on a phone sits one layer up (`ScreenSettings.jsx`, `z-60`); Done tapped and returned to `#/randomiser`. The Randomiser rail's resting modal and Labs' start picker go with 3.1's rail.

### 3.4 — File opens your files (cause 4, fxr) — ✅ built 2026-12-17
- The bar's File goes to the Designs list (`#/home/designs`) on a phone.

**Acceptance:** tapping File shows a list of files.

Result: `PhoneNav.jsx` points File at `#/home/designs`; tapped, the Designs list shows with File lit.

### 3.5 — Recents uses its top (cause 5, built in fxr) — ✅ built 2026-12-17
- The large title moves up into the avatar's row, by fxr's wrapper over `HomePhone`.

**Acceptance:** nothing but the title row sits above the first file, and the first file starts within 120 of the top.

### 3.6 — The real phone
- The walk was Chrome pretending to be a phone: no notch, no home bar, no keyboard. Each journey is walked again with those three counted.
- A field in the rail stays above the keyboard while it is typed in.
- The last look is his, on his iPhone, from the home-screen app.

**Acceptance:** with 47 at the top and 34 at the foot kept clear, no control sits under either; a focused field is above the keyboard; his walk of the journeys in 2.1 has no step he cannot do.

### 3.7 — Every control earns its place (P6) — ✅ built 2026-12-17 on Labs and Morph
The walk only asked whether a tap changed the screen; it never asked whether the control should be there, and it never dragged a slider. Labs' controls on a phone:

| Today | On the phone |
|---|---|
| Play and Pause, two buttons | One button, in the rail's head |
| Rewind, Stop, the clock | Gone; To start is a row in More |
| Loop and its length, two controls | One chip, "4 s"; tapped, the lengths and Off |
| Undo, Redo | In the rail's head |
| File, Preview with its arrow | Rows in More |
| Collapse navigation | Gone, the handle does it |
| Account chip | Gone, Home has it |
| Export | Top right |
| The title row, then Type, Category, Preset | One button at the top, "Flow, Charge lines"; tapped, the catalog opens at the piece you are on |
| Three pairs of arrows, 24 wide | One pair at the top, 44 wide, steps the preset |
| The "i" | Gone |
| Off and On as two tabs | A switch |
| Labels cut short ("Backgro…", "Ring col…") | The whole label; a slider has its label above and the full width |
| Roll by type, category, preset, settings and scope, at the foot | One Roll in the rail's head; what it rolls is set by a long press |
| "Press C, then drag to orbit" | A Grab button in the rail's head, only on a piece that has a camera; no keyboard hints on a phone |

- Morph and the Randomiser get the same table before they are touched.
- Nothing is cut on a desk.

**Acceptance:** on one lab of each kind (a generator, an effect, kinetic type, Line Swell, a Penrose), every control in every tab is tapped or dragged by touch and changes its value and the picture; none is under 44; no label is cut; no control appears twice; dragging a slider leaves only that slider over the picture; the screen at half rest has one row of buttons over the tabs.

### 3.8 — The whole screen, edge to edge (P7) — ✅ built 2026-12-17, the see-through status bar not tried
His IMG_3295 and *"its not in all views"*, *"so its not the phone"*: in the same app Home's files run to the bottom edge behind the bar, and Labs is cut. The faults are fxr's, screen by screen:
- **The foot of Labs, Morph and the Randomiser:** `kolbox.css` ends every screen but Home 104 above the edge to clear the bar. The rule goes; the rail runs to the glass and its settings scroll behind the bar, as Home's files do.
- **The top of Home and the other phone screens:** the page already starts under the status bar, and KOL's `MobileScreen` adds 47 more for a status bar that is not there. The 47 goes when the status bar is opaque; with 3.5 that is the empty band over Recents.
- **The status bar's colour:** `index.html` paints it #121215 whatever the screen, so Home has a black strip over a grey page. It takes the colour of the screen under it.
- **The picture under the clock** is the one part iOS decides: a see-through status bar left the page short at the foot on iOS 26 (WebKit 301108), so it was made opaque 2026-11-03. Tried on his phone on a test page after the three above; nothing waits for it.

**Acceptance:** in the home-screen app on his iPhone, every phone screen reaches the bottom edge and nothing is cut by a line above it; the status bar is the exact colour of the screen under it; no screen leaves an empty 47 at its top.

## Built — 2026-12-17

Measured in Chrome, the app framed at 390 by 844 and 428 by 926, by mouse and scripted pointer events (no touch emulation, no real iPhone).
- 3.1: `src/editor/phone/` (phone.js, PhoneRail.jsx, PhoneParts.jsx, phone.css). Labs: picture 374 by 467 from 60; rail 163 at the bottom rest with the bar shown, 380 at half (picture in sight to 464, 86 %), 792 whole; the bar gone at half and whole. Morph on the same rail, its timeline a tab. The Randomiser keeps KOL's panel: picture held at 428 by 535, the bar gone while live. Desk Labs checked unchanged at 1200 by 800.
- 3.3: an empty Labs opens the rail whole on the catalog; the name opens it on the current family, Flow lit; a pick closes it.
- 3.7: as the table, on Labs and Morph. Roll takes the body's rolls (settings first, a long press lists the rest). A dragged slider leaves only its row over the picture (data-focus, checked). The Randomiser's own panel was not re-cut: it is KOL's.
- 3.8: the 104 rule leaves Labs, Morph and the Randomiser; MobileScreen's 47 is now 8 (or the notch); the status bar is the hex of whatever is drawn at the screen's top (Labs #212121).
- 3.2: menus and windows over Home's screens at 44 and 16 (More checked); every KOL window one column under 768 (Export checked); Create's menu lifted off the page; Add step rows and search 44; the Randomiser's transport row 44; window fields 44 and all text fields 16; File and the colour picker had waited unseen (WindowPane anchors on the desk's left rail) and now sit at the foot on the phone screens (both checked, with Save as and the media picker).
- 3.5: Recents' title at the avatar's row.
- Docs: `20-navigation/` 01 to 04 rewritten for the new screens; docs:check ok.

## Not in this plan
- Write on a phone keeps its stacked screen until the rail has proved itself on Labs, Morph and the Randomiser.
- Monitor, Type, Tuner, Library and Media still say "Needs a window at least 768 wide", and a design opens view only.

## Where it logs
The session log.
