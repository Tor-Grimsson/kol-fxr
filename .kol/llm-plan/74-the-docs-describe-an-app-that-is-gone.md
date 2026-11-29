# Plan — The docs describe an app that is gone

**Raised:** 2026-11-29, the user, after plans 55 to 73. Points verbatim: *"you have to now plan a docs/* writing session. its not just look, and write 2 -3 docs, we have made so much change that its fundimental rewrite.. go and see how well it matches. plan structure"*.
**Status:** WRITTEN — 2026-11-29, whole, under a goal loop: three readers, one check builder, one mover, twelve section writers and a closer (documentation agents), the lead reading each section; awaiting his read. Results at the foot.
**Shape:** W › phase › list.
**Laws carried:** `docs/` is his vault, written for him to read; agent state stays in `.kol/`; the doc framework binds every file (`.kol/docs-framework/`: frontmatter `kol-docs-fm/01-frontmatter.md`, tags `02-tags.md`, archetypes `kol-docs-md/01-archetypes.md`, anatomy `02-doc-anatomy.md`, the tree `kol-docs-lib/01-structure.md`): subject in `docs/documentation/`, machinery in `docs/operations/`, an `INDEX.md` in every folder, numbering contiguous with no gaps, subfolders XOR loose files, wikilinks explicit with display (`[[path|display]]`), sibling links in both files' `related:`; reference docs are lookup first (tables, steps, commands on top, prose below); a doc states what the code does today, read from the code, never from a plan or from memory; no middot; a doc that leaves the tree moves to `_tmp/`, never deleted; a moved doc keeps its old name as an alias.
**How a phase closes:** measurable acceptance line first; the docs check (1.2) green on the phase's folder; every code path, route, key and number in the phase's docs read off the code by the writer and listed in its notes; then read through once as him: the first screen of each doc answers what it is and where it lives.

## How well the docs match, measured 2026-11-29

A measuring pass over all 54 files (frontmatter, cited paths, what words appear), not yet a line-by-line read; 1.1 is that read.

| | |
|---|---|
| The vault | 54 docs: `documentation/` 46 in 13 sections (00 to 12), `operations/` 8 |
| Age | 30 of 54 carry `updated: 2026-07-…`, from before the editor left for the DS and came back (2026-09 to 2026-10), before kolbox (2026-11-18 on), and before every screen but the editor existed |
| What they describe | One screen: "the canonical Kolkrabbi vector + generative design editor", its layers, loops, effects, binding, export. The overview, the hierarchy doc and the mobile doc each carry a warning that the editor "runs from the published `@kolkrabbi/design-editor`", which stopped being true the same day (plan 56) |
| What the app is | Eleven screens on one frame (`src/App.jsx`, `src/editor/KolboxView.jsx`): Home, File (the Editor), Media, Library, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner; one library of files with kinds, folders, versions and an account; phone screens of its own |
| Screens with no doc | Home, Library, the frame every screen shares (app strip, rails, dock, menus, Cmd+K, windows), Write (named in 1 doc), Type (0), the Tuner (0), Monitor (named in 6, no section), the phone screens (the one mobile doc describes `MobileView`, retired by plan 60 to `_tmp/`) |
| Editor changes with no doc | Vector editing (plan 58: 0 docs name it), paints and stroke (plan 59), auto layout (1 mention), layer model 3 (the index still says "the 11 layer types"), the dock and the right rail, the Tune effect |
| Dead paths | 14 of 160 cited code paths no longer exist. Low only because most docs cite few paths: the drift is in what they say, not where they point |
| Still close | The engine sections whose code moved least: generative (03), effects (04), parameters and binding (05), export (08). To be confirmed claim by claim in 1.1, not assumed |
| Operations | Services and the accounts rollout are from 2026-10; nothing on the gates (`pnpm build`, the 31 `*.check.mjs`, the walk of the built app) or on where the tuner's and the lab's sources came from |

So this is a rewrite of the vault's shape and of most of its files, not an update: the docs were written for an editor, and the editor is now one screen of eleven.

## The structure

`docs/documentation/`, sections flat and contiguous, ordered as he meets the app: the whole, the frame, his files, then each place.

| # | Section | Holds | From |
|---|---|---|---|
| 00 | `00-overview` | What fxr is: the screens, the one library, the stack, how it ships, the map of the vault | rewritten |
| 01 | `01-frame` | What every screen shares: the app strip, the two rails, the dock, the menus under the wave mark, Cmd+K, the shortcuts sheet, windows, themes and the colour and type roles (`kolbox.css`) | new |
| 02 | `02-home-and-library` | Home's places, folders, Create, Open file; the Library and its tabs; cards and covers | new |
| 03 | `03-files-and-accounts` | A file and its kinds (design, labs, morph, monitor, write, type, tune); autosave, versions, the project file; the account and sync; settings; the one map of every storage key | `11-persistence`, rewritten and widened |
| 04 | `04-editor` | The File screen: pages and frames, layers (model 3), the tools and the dock, vector editing, paints and stroke, auto layout, booleans, the right rail | `02-layers` rewritten, the rest new |
| 05 | `05-generative` | The content hierarchy, loops and families, scoped randomise, presets, engines; Labs, the Randomiser and Morph as the screens that drive them | `01-hierarchy` + `03-generative`, the screens new |
| 06 | `06-effects` | The filter chain and its tiers, sweeps, the effects rows, Line Swell forms, the Tune effect | `04-effects`, revised |
| 07 | `07-parameters-and-binding` | Schema and controls, bind dots and sources, response and expressions | `05-parameters-binding`, revised |
| 08 | `08-motion` | Camera and orbit, per-layer duration, keyframes, the transport and the timeline dock | `06-camera-motion` + the transport doc, revised |
| 09 | `09-type-layers` | The text layer, kinetic type, Para Type: type as layers in the Editor | `07-type-family`, revised and renamed so it is not taken for the Type screen |
| 10 | `10-export` | Sizing, formats, batch and record, clocks, parity; the export window | `08-export`, revised |
| 11 | `11-media` | Photo, video and webcam sources; the Media screen and the media library | `09-media`, revised |
| 12 | `12-monitor` | The rack: patches as files, the screen | new |
| 13 | `13-write` | Text and Code, the page, zoom, images, fonts, a document as a file | new |
| 14 | `14-type` | The type lab: one canvas at two depths, parameters, the nib (letter, knot, named), ends and corners, Expand, Animate, Code, Glyphs files | new |
| 15 | `15-tuner` | System and the Tuner, the board, Show and Construction, the library, the export frame; the Tune effect on a shape and on a letter; the engine | new |
| 16 | `16-construction` | The six marks, their numbers and roles, how a screen draws a construction | new |
| 17 | `17-phone` | The phone's own screens and tabs, the landing, the view-only file | `12-mobile`, rewritten |
| 18 | `18-research` | The two 2026-07 decision records and the parity audit, as they are, marked archived | `10-research`, moved |

`docs/operations/`: `01-services` (revised), `02-cloud-sessions` (checked), `03-accounts-rollout` (revised), and new `04-gates` (the build, the checks, the walk of the built app, pictures and `_tmp/`) and `05-sources` (what was copied in from where and what fxr may not write to: the lab from kol-foundry, the tuner's engine and library from kol-branding, Monitor's rack, the KOL packages still consumed).

## Corrections from the read (1.1, 2026-11-29); they bind where a phase below says otherwise
- A library file has **8** kinds, not 7: editor, labs, morph, randomiser, monitor, write, type, tune.
- The code uses **34** `localStorage` keys (28 live, 5 legacy, 1 read only), 5 `sessionStorage` keys and 2 IndexedDB databases, not 9; 3.4's storage map holds all of them.
- `operations/` cannot hold a subfolder beside loose docs: each of its 5 entries is a folder with an `INDEX.md`.
- `LLM_RULES.md` is a link to a file shared across repos and is not edited from here; 5.2 adds the check to `04-gates` and to `AGENT-CONTEXT.md` only.
- `pnpm checks` now runs the 31 check files (added to `package.json`), so `04-gates` gives a command.
- The verdicts: 4 keep (cloud-session docs), 35 revise, 11 rewrite, 4 moved as they are (the research archive). The sheet: `.kol/llm-context/audit/2026-11-29-docs.md`.

## W1 — Nothing says which docs are wrong, and nothing would notice

### 1.1 — The read, doc by doc — ✅ written 2026-11-29
- Every one of the 54 files is read against the code and given one verdict: keep, revise, rewrite, move, retire. Each verdict carries its evidence: the claims checked, with the file and line that proves or breaks each.
- The sheet is `.kol/llm-context/audit/2026-11-29-docs.md`, one row per doc, and one row per subject the app has and no doc covers.
- **Acceptance:** 54 of 54 files have a row with a verdict; every row not marked keep names at least 1 broken claim with the code path that breaks it; every route in `src/App.jsx` and every tile in `KolboxView.jsx`'s strip has a row saying which section will hold it (11 of 11); the sheet's verdict counts are stated at its head.

### 1.2 — A check that reads the vault — ✅ written 2026-11-29
- `scripts/docs.check.mjs`, run as `pnpm docs:check`, in the style of the other checks (plain node, exit 1 on a finding, the findings listed by file):
  - every code path cited in backticks exists;
  - every wikilink resolves, and a sibling link sits in both files' `related:`;
  - frontmatter holds the framework's required keys, a known `type` and `status`, and tags from the taxonomy;
  - every folder has an `INDEX.md`, numbering is contiguous, no folder mixes subfolders and loose docs;
  - every route in `src/App.jsx` and every file kind is named in the section the structure gives it;
  - every `localStorage` key the code reads or writes is in the storage map (9 today), and none in the map is gone from the code;
  - none of the retired words appears outside `18-research` and a doc's own history note: `MobileView`, `MobileOverlay`, `@kolkrabbi/design-editor` as what runs, `@kolkrabbi/kol-tuner`, `LogoSystem`, `LogoTuner`, "11 layer types", a middot.
- Run on the vault as it is, its first output is the baseline.
- **Acceptance:** `pnpm docs:check` runs and exits 1 on today's vault with every finding listed by file and line; the 14 dead paths counted by hand are all among them; a fixture folder with one of each fault under `_tmp/` makes each rule fire once (7 of 7); the check is not yet part of the build.

## W2 — The vault has the shape of the old app

### 2.1 — The tree moves to the new structure — ✅ written 2026-11-29
- Sections are moved, merged and renumbered to the table above; each moved file keeps its old path as an alias; every link in the vault and every pointer from `.kol/` and `LLM_RULES.md` is repointed.
- New sections get a folder and an `INDEX.md` that says what the section will hold and is marked draft; no body is written in this phase.
- Docs the read retires move to `_tmp/2026-11-29-docs-retired/` with a line in the audit sheet saying what replaced each.
- `docs/INDEX.md` and `documentation/INDEX.md` are rewritten to route the new map.
- **Acceptance:** `documentation/` holds 19 sections numbered 00 to 18 with no gap, `operations/` 5 entries; every folder has an `INDEX.md`; the check's link, INDEX and numbering rules report 0 findings across the vault; 0 files were deleted (the count of docs before equals the count after plus the count in `_tmp/`).

## W3 — The engine sections were written before the code moved

Each phase: the read's broken claims fixed, the section brought to the framework's archetype, lookup first, every path and number re-read from the code.

### 3.1 — `05-generative` (the hierarchy, loops, randomise, presets, engines; Labs, Randomiser, Morph) — ✅ written 2026-11-29
- **Acceptance:** the check reports 0 findings in the folder; every family and engine the code registers is in the section's table and none that is gone (the counts read from `src/loops/` and `src/generate/` and stated); the three screens each have a doc saying what they are, their route and their file kind.

### 3.2 — `06-effects` and `07-parameters-and-binding` — ✅ written 2026-11-29
- **Acceptance:** 0 findings in both folders; every effect row the Effects menu offers is in the effects table (the count read from the code and stated); every bind source the code offers is in the binding table; the Tune effect and Line Swell forms each have their entry with a link to `15-tuner`.

### 3.3 — `08-motion`, `09-type-layers`, `10-export`, `11-media` — ✅ written 2026-11-29
- **Acceptance:** 0 findings in the four folders; every export format and every aspect the export window offers is in the tables (counts stated); the timeline dock and the transport are described as they are mounted today; the Media screen has its doc; `09-type-layers` says in its first lines that the Type screen is `14-type`.

### 3.4 — `03-files-and-accounts` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; the 7 file kinds each have a row (what is stored, which screen opens it, its cover); the storage map equals the code's keys (the check's rule green); sign-in, sync and what never syncs (examples, viewer settings) are stated with the code path for each; the versions and autosave timings are the code's numbers.

## W4 — Ten things the app has and the vault does not

Each phase writes a section from the code and the built app, not from the plans: what it is, where it lives, how he uses it, what is stored, the code map. Pictures come from `_screenshots/` into the section's `_assets/`, named by the framework's rule.

### 4.1 — `01-frame` and `16-construction` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; every part of the frame he can see has an entry with its file (the app strip's 11 tiles, both rails, the dock, the wave mark's menus, Cmd+K, the shortcuts sheet, the windows); the colour roles and type roles tabled with their values in Dark and Light, equal to `kolbox.css` (compared by script); the six marks tabled with the Atlas sheet's numbers, equal to `src/construction/` (compared by script).

### 4.2 — `02-home-and-library` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; every place on Home and every tab of the Library is in a table with what it lists (counts read from the code); Create's rows and Open file's accepted types are complete against the code.

### 4.3 — `04-editor` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; the layer types and paints tabled from layer model 3 (the count read from `src/editor/compose/` and stated, the words "11 layer types" gone); every tool in the dock and its key (equal to the keymap, compared by script); vector editing, stroke, auto layout and booleans each a doc with its code map.

### 4.4 — `12-monitor` and `13-write` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; Write's formats, page settings, zoom rows and tools tabled against the code; a document's stored shape (`write: { ext, source, title, page }`) stated from `fxrClient.js`; Monitor's patch kind and its Library tab stated.

### 4.5 — `14-type` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; the 13 parameters with their ranges equal to `src/typelab/params.js` (compared by script); the 8 tools and their keys; the nib's three numbers, where a nib is stored (letter, knot, named), ends and corners, Expand stroke and Expand all, Space, the Construction slider; Glyphs files in and out with the outline rule (26 of 54 on `Tears.glyphs`) stated as it is.

### 4.6 — `15-tuner` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; the Tuner's 32 settings and System's 29 tabled equal to `src/tune/engine/specs.js` (compared by script), effect shown as a percent; Show's five steps; the library (151) and the export frame's 9 ratios; the three places it opens (its screen, a shape, a letter); where the engine came from and the two readers of an SVG.

### 4.7 — `17-phone` — ✅ written 2026-11-29
- **Acceptance:** 0 findings; every screen in `src/editor/mobile/screens/` has an entry (the count read and stated); the width under which the phone screens mount is the code's number; what a phone cannot do is listed from the code, not assumed.

## W5 — Operations and the front door

### 5.1 — `operations/` — ✅ written 2026-11-29
- `01-services` and `03-accounts-rollout` revised against the worker and the API as they are; `02-cloud-sessions` checked; `04-gates` and `05-sources` written.
- **Acceptance:** 0 findings; `04-gates` lists every `*.check.mjs` by folder with what each holds (31 today, the count read) and the commands as he runs them (`pnpm` scripts only); `05-sources` lists each copied source with its origin path, the date and the rule that it is never written back to.

### 5.2 — The overview, last, and the check joins the gates — ✅ written 2026-11-29
- `00-overview` is written when every section exists, so its map is true; its first screen says what fxr is in under 10 lines, then the table of screens with their routes and sections.
- `pnpm docs:check` is added to the gates (`04-gates`) and to `LLM_RULES.md`'s list of what closes a phase; `AGENT-CONTEXT.md`'s doc pointers are repointed.
- **Acceptance:** `pnpm docs:check` exits 0 on the whole vault; the overview's table of screens equals `KolboxView.jsx`'s strip (11 of 11, compared by script); every section's INDEX is reachable from `docs/INDEX.md` in at most 2 links; 0 docs carry `updated:` earlier than this plan's start unless the audit sheet marks them keep.

## Settled — 2026-11-29 (his: "go ahead, make me fucking proud.uknow the convention, now follow it"; the lead's calls, open to his word when he reads the vault)
- **The reader is him.** What a thing is, where it lives, how it is used, then the code map.
- **Pictures:** one per screen and per construction, from the built app, in each section's `_assets/`.
- **The research section** stays in the vault as an archive, last.

## PARKED
- **Docs for the line effects' reorganized canvas:** the code is not ported yet (plan 73's parked half); its docs follow that plan.
- **A user-facing help inside the app:** another thing than this vault; not asked.

## Order
1.1 → 1.2 → 2.1 → 3.1 → 3.2 → 3.3 → 3.4 → 4.1 → 4.2 → 4.3 → 4.4 → 4.5 → 4.6 → 4.7 → 5.1 → 5.2. W3 and W4 touch different folders and can be written side by side once 2.1 has moved the tree.

---

## Results — 2026-11-29

Gates: `pnpm docs:check` exits 0 on the whole vault (129 docs); `pnpm build` green; `pnpm checks` green (31 files). No file under `src/` was changed by this plan. `package.json` gained two scripts: `docs:check` and `checks`.

**The vault now:** 129 docs, 143,963 words, 40 pictures. `documentation/` 19 sections (00 to 18, 117 docs), `operations/` 5 entries (10 docs), 2 routing indexes. It was 54 docs describing one editor.

| # | Section | Docs | State before |
|---|---|---|---|
| 00 | overview (and the repo map) | 2 | rewritten |
| 01 | frame | 8 | new |
| 02 | home and library | 5 | new |
| 03 | files and accounts | 7 | rebuilt from `11-persistence` |
| 04 | editor | 10 | 1 doc rewritten, 9 new |
| 05 | generative | 10 | revised; Labs, Randomiser, Morph and the generate styles new |
| 06 | effects | 10 | revised; the catalog and Layer and Vector effects new |
| 07 | parameters and binding | 4 | revised |
| 08 | motion | 4 | revised; keyframes and duration new |
| 09 | type layers | 4 | text layer rewritten, the rest revised |
| 10 | export | 8 | revised; the export window new |
| 11 | media | 5 | one doc split into five; the Media screen new |
| 12 | monitor | 5 | new |
| 13 | write | 6 | new |
| 14 | type | 10 | new |
| 15 | tuner | 10 | new |
| 16 | construction | 1 | new |
| 17 | phone | 4 | rewritten |
| 18 | research | 4 | the archive, marked as one |
| | operations | 10 | index and services rewritten, accounts rollout a playbook, gates and sources new |

- **1.1** 54 of 54 read against the code: 4 keep, 35 revise, 11 rewrite, 4 moved as they are. Sheet: `.kol/llm-context/audit/2026-11-29-docs.md`.
- **1.2** `scripts/docs.check.mjs` (`pnpm docs:check`): six rule groups (dead paths, links, frontmatter, structure, coverage of routes and storage keys, retired words). On the old vault: 952 findings. Every rule fires on its fixture.
- **2.1** The tree moved with 0 files deleted; every moved doc keeps its old slug and path as aliases.
- **3.x, 4.x, 5.1** Each section's acceptance line met and proven by its writer; where a table mirrors code it was compared by a script kept in `_tmp/2026-11-29-plan74/notes/`: colour and type roles (162 rows, 0 apart), the six marks (43), the Editor's tools and keys (15), Type's parameters (16), the Tuner's and System's settings (61), the storage map (34 keys, 5 session keys, 2 databases), the 59 Monitor modules, the 31 check files, the Worker's 14 routes and 6 tables.
- **5.2** The overview's table equals the strip (11 of 11); every section index reachable from `docs/INDEX.md` in 2 links (24 of 24); two disagreements between sections found and settled from the code (where a Labs file opens from Home; Line Swell's 9 forms against 14 tiles).

**Old docs:** 24 files retired to `_tmp/2026-11-29-docs-retired/` with their folders.

**What the writing found in the app:** 119 items, broken, dead or misleading, listed by section in `.kol/llm-context/audit/2026-11-29-app-findings.md`. None fixed here; the docs say what the app does.

**Not done, or short:**
- Whether Monitor, Write, Type and the Tuner are usable by touch on a phone was not tested; the phone doc says so.
- Each Monitor module's own controls and jacks are not tabled (the registry's lists are incomplete).
- Dates for four copied sources are left out of `operations/05-sources` because no file records them.
- `05-generative/05-hierarchy.md` keeps the number 05 (seven docs link it); reading order would put it first.
- The docs were not passed through a voice review.

**Calls made without him:** every dash used as punctuation and every middot was taken out of the vault, the check enforcing it (the three 2026-07 research records are exempt, kept as written); `LLM_RULES.md` was not edited; `pnpm checks` was added so the gates doc has a command.
