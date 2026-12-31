# Plan: paint opacity, a quiet lobby, and the twelve unseen parts

**Raised:** 2026-12-31, his word, from a kol-ds-ui session. Points verbatim: "jesus can you ever move forward fuckin g /p plan to fix those bgus". The bugs: a layer's first fill, its stroke and the page have no opacity field in their row while their paint is a picture, a gradient or a pattern.
**Status:** BUILT 2026-12-31. W1 and W2.1, 2.2 are kol-fxr's; W2.3 and W3 are kol-ds-ui's.
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2 (the row is KOL's `RailPaintField`, the drawing is fxr's engine). A control is never live and dead: a row gets the field only where the engine draws it.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording.

Read in the code today: `PaintField` takes `opacity` and `onOpacity` since this afternoon, and a row in a fill or stroke list passes them (`Sections.jsx` 70). Three places do not, each for its own cause.

## W1: The three rows

### 1.1: The stroke's row passes what the engine already draws

- A stroke with a paint is drawn by `strokeCarrier` (`src/editor/compose/layerModel.js` 274), which already multiplies `strokeOpacity` in. Only the row leaves it out.
- `Properties.jsx` 1136 passes `opacity` and `onOpacity` as the colour stroke row under it does (`strokeOpacity`).
- Acceptance: with a gradient stroke and the field set to 50, the stroke's layer on the stage has `opacity` 0.5 and the exported SVG's stroke group has it too.

### 1.2: A first fill's paint keeps its own opacity

- Cause: the first fill's paint is drawn in four places and none takes an opacity: `PaintFillWrap` (`LayerRenderer.jsx` 176), the frame's ground (784), the picture or generator layer of a fill (`fillVehicle`, `layerModel.js` 315) and the export (`build.js` 151 to 190).
- The paint keeps `opacity` on itself (`fill.opacity`, 1 when unset), as it keeps `hidden`. `fillOpacity` is the colour's and is not read for a paint: a shape drawn with the 20% grey and then given a picture would fade to 20% in every old file.
- Each of the four multiplies it into the paint alone, so the stroke over it stays whole. A paint moved between the first fill and the list carries it (`paintOrder.js`, `promoteFill`).
- `Properties.jsx` 1079 passes `opacity` and `onOpacity`.
- Text keeps its row without the field: its paint shows through the letters of the layer itself, so an opacity there would fade its stroke too.
- Acceptance: on a rect with a gradient fill, a picture fill and a pattern fill in turn, the field at 50 gives the paint's element `opacity` 0.5 on the stage and in the exported SVG, and the layer's stroke stays at 1.

### 1.3: The page's paint has an opacity

- Cause: the page's paint is a CSS background on the canvas wrapper (`CanvasArea.jsx` 316 and 2089), and a background has no opacity of its own. A page colour carries its alpha in its hex; a paint has nowhere to keep one.
- The paint keeps `opacity` on itself (`pagePaint.opacity`, 1 when unset, so old files draw as they did) and is drawn on its own box under the stage, over the page colour.
- `properties/Canvas.jsx` 93 passes `opacity` and `onOpacity`.
- Acceptance: with a gradient on the page and the field at 50, the paint's box has `opacity` 0.5 and the page colour shows under it; a file saved before this opens with the box at 1.

## W2: The lobby holds nothing that is noise

His word, 2026-12-31: "and clear lobby so nothing is noise". Two inboxes hold three tickets that can close today; all three are read against their files.

### 2.1: `OwnUiStillInFxr` closes (kol-fxr inbox)

- Its three terms are met: the count is `docs/documentation/00-overview/03-ui-fxr-still-draws.md`, every "KOL has it" row is swapped (plans 122 to 125 and today's swaps), and what KOL lacked was ticketed and has come back.
- The entry moves to `lobby/done/` with its resolution; W1 here is the one thing still fxr's, and the resolution names it.
- Acceptance: `lobby/inbox/` does not hold the file, and the ledger's row is closed with this plan cited.

### 2.2: `AccountServerIsShared` is written and closes (kol-fxr inbox, from kol-vdr)

- Docs only. `docs/operations/01-services/INDEX.md` names the apps that use `kol-fxr-api` and the four routes they rely on, with the answers as a contract.
- `docs/operations/03-accounts-rollout/INDEX.md` says one email and password is for every app, a session is per app, and invites are made in fxr only.
- Acceptance: both boxes of the ticket's definition of done are true in the two files, `pnpm docs:check` passes, and the inbox does not hold the file.

### 2.3: `OneAccountForEveryApp` is written and closes (kol-ds-ui inbox, from kol-vdr)

- Docs only, in kol-ds-ui: `docs/documentation/04-compositions/31-sign-in.md` loses "Each app still owns its passwords and sessions on its own server" but for the locked apps, and gains the server side: accounts are `kol-fxr-api`'s, reached over a service binding, with kol-vdr as the example.
- Acceptance: both boxes of the ticket's definition of done are true in the file, and kol-ds-ui's inbox does not hold the file.

### 2.4: Each ledger's open rows are true

- Every row in the two ledgers that is not closed is read against its file, and a row whose work is done is closed with its version.
- Acceptance: in both `lobby/INDEX.md`, the count of open rows equals the count of files in `inbox/` plus the tickets that wait at another repo.

## W3: The twelve parts nobody has seen are KOL's to log and show (kol-ds-ui)

His word, 2026-12-31: "you are supposed to keep a log of this, its fucking DS CO<MPONETS and go to showcase and figma, SO YOUR JOB!!". Cause: a part built in KOL and not seen running was written only in the app's session log, so kol-ds-ui held no list of it. The twelve, by KOL part:

| From | KOL part and state | Where fxr uses it |
|---|---|---|
| today | `OptionRow as="button"` with `icon` and `trailing` | Labs start picker |
| today | `PointReadout` | values over a finger on the phone stage |
| today | `OverlayMark label` | a handle's name in Tune |
| today | `Tooltip asChild` on a `label` | the logo board |
| today | `RailTweaks line={false}` | the Tune popover in Type |
| before | `LabeledControl readout` | the read-out rows |
| before | `LabeledControl sentence` | the Locks row |
| before | `RowPickGroup` | the Reference row |
| before | `RowPickGroup` round a picked row | a picked Export row |
| before | `LightPad` | the glass filter's light angle |
| before | `Input` holding an applied text style | the text style field |
| before | `FieldError` | the clip export error |

### 3.1: kol-ds-ui keeps the list

- `.kol/llm-context/showcase-owed.md` gains a section "Built, not seen running" with the twelve rows above, each with its release and the app place that uses it.
- The rule goes into kol-ds-ui's `AGENT-CONTEXT.md`: a part that ships unseen gets its row there in the same release, whichever repo's session built it.
- `.kol/llm-context/figma-owed.md` gains `ConstructionFrameLine anchor` (kol-component 0.492.0); the other eleven are checked against it and a missing one is added.
- Acceptance: the section holds 12 rows, and each of the twelve part names is found in `figma-owed.md` or in `figma/sync-verdicts.json`.

### 3.2: Each of the twelve has an example in the showcase and is seen there

- One example for each state, on the part's own page (`option-row`, `tooltip`, `rail-tweaks`, `labeled-control`, `light-pad`, `input`, `selection-overlay` and the rest); `PointReadout`, `RowPickGroup` and `FieldError` get a page where they have none.
- Each is opened once in the showcase, dark under Kolbox, when the plan closes.
- Acceptance: 12 examples exist, each renders with 0 console errors, and its row leaves "Built, not seen running".

### 3.3: The five of today are seen in fxr

- The start picker, the finger values, the handle name, the logo tooltip and the Tune popover are each reached in fxr's own screens, with a file or a phone size that shows them.
- A part that cannot be reached (the start picker "may be dead code", fxr's log of 2026-12-31) is said so in the list, with the reason, and is not counted as seen.
- Acceptance: each of the five rows reads "seen in fxr" with its picture in `_local/tmp/`, or "not reachable" with the reason.

## W4: A second scan of the UI fxr still writes itself

His word, 2026-12-31: "then is nothing in fxr still inline? sorry I mean add to plan another scan". Cause it answers: the count of plan 123 read the code and not the running app, so some of its 84 rows were things nobody sees, and five KOL releases have landed since. Nobody can say today that nothing is left.

### 4.1: The scan, read against the running app

- Read all of `src/` for UI fxr draws by hand: class strings that set padding, corners, borders or type sizes, `style` with a size or a colour, a bare `button`, `input`, `label` or SVG `text`, and every rule left in `src/editor/kolbox.css`, `src/editor/styles/kol-editor.css`, `src/editor/phone/phone.css` and `src/kolbox.lib.css`.
- Each hit gets one verdict: engine (stays fxr's), fills a slot KOL gives (not a gap), KOL has it (swap), KOL lacks it. A hit is opened on screen before it is called a part.
- The result is a new dated table at the top of `docs/documentation/00-overview/03-ui-fxr-still-draws.md`; the old rows stay below it.
- Acceptance: every hit has a verdict (0 rows without one), every row marked "KOL has it" or "KOL lacks it" names the screen it was seen on, and the table gives the four counts.

### 4.2: Swap what KOL has: ✅ built 2026-12-31, after his word "swap what we definitely have yes" (first parked on "dont start any fix audit finds just tell me what comes up")

- Each "KOL has it" row is swapped to KOL's part at its defaults, and fxr's own drawing goes to `_local/retired/`.
- Acceptance: 0 rows read "KOL has it" and not swapped; fxr's screens load with 0 console errors.

### 4.3: What KOL lacks: TALK

- The rows KOL lacks are put to him as one list, each with a suggestion (a new part, a prop on an old one, or stays fxr's with the reason). His rule from plan 123: nothing is built in KOL from this until he has seen the thing and said yes.
- Acceptance: each row carries his answer.

## Waiting

- The Figma masters for these parts: the list is `kol-ds-ui/.kol/llm-context/figma-owed.md`, and drawing starts on his word.

- `FigmaLibraryRebuildLostParts` stays in kol-ds-ui's inbox: Figma work starts on his word.
- Labs' Picture row and its tone gradient row hold no opacity: a picture's address and the colours a value runs through. No field is wanted there unless he says so.

## Closed 2026-12-31

- W1 built and seen in the editor: a gradient, a pattern and a picture fill draw at 0.5 with the stroke at 1; the stroke row's cell writes `strokeOpacity`; the page paint draws in a box at 0.5 under everything (`-z-10`, the wrapper isolated only while it draws) and is not there at 1. The export was read in `build.js`, not opened.
- W2 built: both inboxes worked, 60 stale rows under Filed elsewhere marked closed, two returned receipts filed in kol-ds-ui's history.
- W3: 3.1 and 3.2 built (the list is in kol-ds-ui `.kol/llm-context/showcase-owed.md`; eleven pages opened in dark Kolbox, no errors). 3.3 not reached: the start picker, the finger values, the handle name, the logo tooltip and the Tune popover each need a file or a gesture the look did not set up; they stay "no" in that list.
- W4: 4.1 built (the table in `docs/documentation/00-overview/03-ui-fxr-still-draws.md`). 4.2 built later the same day on his word; the first agent's half-done files stay in `_local/tmp/218-scan-swaps-as-stopped/`. 4.3 is the table's 29 rows.
