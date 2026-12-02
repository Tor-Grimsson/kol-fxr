# Plan — fxr owns the editor again

**Raised:** 2026-11-27, the user, after plan 55 put kolbox in through the package. Points verbatim: *"why do we need kol dsui for that? why wouldnt we just take ownership and do it here?"*, *"plan it"*. Earlier the same day: *"this repo will own editor"*, *"I think we should just disconnect content card also, so the editor owns its own cards?"*, *"editor should auto save file states like figma? and rather have version history"*, *"can we make it fill rather then this?"* (the cover art in Home's cards), *"this is incorrect sign in, still uses old components"*.
**Status:** built — 2026-11-27, every W, on the user's "you dont need anyting from me" (he ruled nothing; the TALK items were decided here).
**Results (2026-11-27):** W1: design-editor 0.49.1's source in `src/`, the package gone; every screen draws with 0 errors on dev and `vite preview`; `--kol-surface-primary` #1d2021. 2.1: Home's examples carry `sample: true` and never sync (`isShippedOp`, `mergeRemote`, a check case); the 14 copies in the live account soft-deleted (`deleted = 1`, rows `imwzl6kso-*`); an example edited and saved becomes the user's file and syncs. 2.2: the sign-in is a kolbox window (`kolbox/app/WindowSignIn.jsx`: Sign in, Create account from an invite, Request an invite, the old pages' words); `/signin`, `/join?invite=`, `/account` land on Home and open it; walked against a local account server: create, sign out, wrong password says so, sign in. Old AccountPages, HomeStage and index.css in `_tmp/2026-11-27-account-pages/`. 2.3: the old Files window is retired on every kolbox screen: Files…, ⌘O and "Show in Files" open Home, Save as is kolbox's window (Editor, Labs, Morph, Randomiser; one window each). W3: the list is `56-w3-parked-work-list.md` (7 bring back, 39 kolbox has it, 126 drop); brought back: Generate in Labs (catalog group, `kolbox/labs/Generate.jsx`, black ground since kolbox's Labs page is white) and in the Randomiser (Generate card, Preset, Style, Randomize all, Reset), plus the letter check's font path. W4: autosave 3 s after an edit on a saved file (no toast), versions in this browser's IndexedDB (one every 5 min, 30 a file), File › Version history… with Restore. W5: `kolbox/ui/FileCard.jsx`, the cover art fills. Also: `public/fonts/tg` was lower case while the code loads `/fonts/TG/` (a 404 on a case-sensitive host); now `public/fonts/TG/` with the two italics added, the old folder in `_tmp/2026-11-27-fonts/`.
**Shape:** W › phase › list.
**Laws carried:** ARCHITECTURE §2 holds again once W1 lands (the editor is this repo's source, no KOL tickets for editor work), KOL packages stay npm, pinned exact, the kolbox look stays: colours from `data-theme-variant`, never a second theme, retire to `_tmp/`, never delete, an unsettled look goes on a canvas for his pick before it is built ("unsure means artifact first"); his edited frame is the spec, after any change, walk it in a browser and in `vite preview`, a green build is not verification.
**How a phase closes:** measurable acceptance line first, gates green, then Playwright against his own words.

**Source facts (2026-11-27):** kol-ds-ui `packages/design-editor/src/` is at 0.49.1, 652 files. Two kolbox files reach the engine through an `@design-editor-src` alias (kol-ds-ui `apps/editor/vite.config.js`). The kolbox stylesheet `src/editor/kolbox/kolbox.css` carries 50 `@source` paths written for the package's folder. Home's 14 example files are written as real library files once (`editor/kolbox/home/samples.js`, flag `kol.editor.library.samples.v1`), which is why the sync uploaded them.

---

## W1 — The source comes home

### 1.1 — Copy the editor in, drop the package
- Copy kol-ds-ui `packages/design-editor/src/` at 0.49.1 into `src/` (engine, kolbox, packs, the entries). The plan 55 copy in `_tmp/2026-11-27-local-editor/` stays where it is; W3 picks from it.
- Point `@design-editor-src` at `src/` in `vite.config.js`, re-point kolbox.css's `@source` paths to this repo's `node_modules`, and load it under this app's own Tailwind root.
- `App.jsx`, `main.jsx`, the pages and DevCards import from `src/` instead of `@kolkrabbi/design-editor`; the package leaves `package.json`.
- Rewrite ARCHITECTURE §2's suspension note: §2 holds again.
- **Acceptance:** 0 imports of `@kolkrabbi/design-editor` in `src/`, and it is not in `package.json`; Home, Library, Editor, Labs, Morph and the Randomiser draw with 0 console errors on dev and `vite preview`; `--kol-surface-primary` on Home reads `#1d2021` (the kolbox value, as today); a ⌘S save still lands in the live account.

## W2 — The three fixes

### 2.1 — Example files never upload
- Home's examples are marked as examples when they are seeded, and the account sync skips anything marked.
- The 14 copies already in the live account: removing them is TALK (it writes to his real data); the proposal is a one-off delete of the 14 `imwzl6kso-*` rows after he says yes.
- **Acceptance:** a fresh browser that seeds the 14 examples, then signs in: 0 example ids reach the live database (count of `imwzl…` rows written in that session = 0); his own saves still sync.

### 2.2 — A sign-in in the kolbox look — TALK — STALE heading 2026-11-29 (plan 77): built, `src/editor/app/WindowSignIn.jsx`
- kolbox has no sign-in of its own; fxr's page is the old one. The look goes on a canvas first: a kolbox window over the editor (email, password, Sign in, "Don't have an account? Sign up"), built from the same parts the kolbox windows use. Built after his pick, as drawn.
- The `/signin`, `/join` routes and the old page retire to `_tmp/` once the window works; invite links (`/join?invite=…`) open the same window on its sign-up side.
- **Acceptance (after his pick):** Sign in from the account menu opens the window with 0 page loads; a correct login closes it and the menu shows his name; a wrong one shows the error in the window; 0 imports of the old AccountPages left.

### 2.3 — The Files window in the kolbox look — TALK — STALE heading 2026-11-29 (plan 77): decided in plan 56, the Files window on KOL's MediaLibrary
- The window in his screenshot (Files / LIBRARY / PRESET, Import, Save current) is the pre-kolbox one. Home and Library already browse files in the new look, so the proposal is to retire this window and have its doors (⌘O, "Show in Files") open Home or Library instead. If he wants a window, it goes on a canvas first like 2.2.
- **Acceptance (after his ruling):** every door that opened the old Files window lands on the new-look surface; 0 renders of the old window in a walk of the File menu, ⌘O and "Show in Files".

## W3 — The parked work comes back
- fxr's own editor work from before plan 55, in `_tmp/2026-11-27-local-editor/`: Generate in Labs and the Randomiser's Generate card (plan 54), the Generate, Type and Repeat windows, the colour modes and layer effects windows, 4 `loops/lib` files, and changes across about 90 engine files. kolbox already has its own Generate windows, so each item is checked against what kolbox has before it comes back.
- First phase: the list, every item marked "bring back", "kolbox already has it" or "drop", for his ruling. Then one phase per item he keeps.
- **Acceptance (first phase):** every fxr-only file and changed file from the `_tmp/` copy is on the list with a mark; 0 unmarked.

## W4 — Autosave and version history — TALK
- His point: files save themselves, like Figma, with a history to go back through. Proposal: save to the account a few seconds after editing stops, and keep the last versions of each file to step back through. One person's editing stays well inside the database's daily write limit.
- How many versions, and how the history looks, go on a canvas first.

## W5 — fxr's own cards
- Home's cards are KOL's `ContentCard` (kolbox variant), whose cover is fitted whole. fxr draws its own card so the art fills the cover (his point). The card's look goes on a canvas first: fill vs. today's fit, on real files, portrait art included, since a fill crops 4:5 art in the wide cover.
- **Acceptance (after his pick):** 0 `ContentCard` imports in Home and Library; the cover's art fills its box with 0 empty bands.
