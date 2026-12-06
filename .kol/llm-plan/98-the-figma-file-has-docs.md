# Plan — The Figma file has a place in the docs

**Raised:** 2026-12-06, the user, after plan 96 closed with no doc: *"why wouldnt we log figma work in docs? ?? listing componetns and ds instances? etc. its fucking relevant information ! /p carve a space for it"*
**Status:** ✅ built 2026-12-06. `docs/operations/08-the-figma-file/` holds the INDEX and four docs; the check and its data are in `scripts/figma/`, reading 0 on all nine screens from there; `pnpm docs:check` is green. Open: nothing.
**Shape:** W › phase › list.
**Laws carried:** A doc is written in the same change as what it describes. Docs follow `docs/_framework` where the repo has it: frontmatter, closed tags, `NN-` filenames, playbooks numbered, wikilinks as `[[path|display]]`, sibling `related:` both ways. No middot anywhere. Nothing is deleted: scripts move by copy and the originals stay in `_local/tmp/050-plan-96/`. The Figma file is read by script, never by eye. The library is KOL's: nothing here files a ticket.
**How a phase closes:** the acceptance line first, `pnpm docs:check` green, then the doc opened and read against the live Figma file.

## The cause

Plan 96 produced facts that only live in a closed plan, a session log and `_local/tmp/050-plan-96/`: which screens exist in fxr--kol and under which node ids, which library set each part on each screen is, how to re-run the check, and every place fxr overrides a library part. `docs/documentation/` describes the app and `docs/operations/` describes the repo's machinery; the Figma file is neither, so it fell between them, and the check that keeps it honest sits outside the repo where only this session knows it exists.

## W1 — The space

The home is `docs/operations/08-the-figma-file/`, after `07-archive`: the Figma file is machinery that is checked against the code, not a part of the app.

### 1.1 — The section and its row

- Create `08-the-figma-file/INDEX.md` and add its row to `docs/operations/INDEX.md`. The section has an INDEX and four docs, named below.
- **Acceptance:** the folder holds `INDEX.md` and `01` to `04`; the operations INDEX lists it; every file has valid frontmatter; `pnpm docs:check` is green.

### 1.2 — `01-the-screens.md`

- The file (`uaSKxmR49yOgWg9c3fTwpi`), its section, and nine rows: screen, node id, the code route or state it follows, parts count, last check result. Node ids and counts come from `check-<s>.json`, not typed by hand.
- **Acceptance:** nine rows; each node id resolves in Figma when read by script; each parts count equals the check's (123, 141, 174, 59, 88, 111, 111, 67, 45 on 2026-12-06).

### 1.3 — `02-the-parts.md`

- Per screen, the library sets it uses with a count and the props set, written by script from `bill-<s>.json` into a table the doc embeds. A set that is not in the library (TemplateCard, SectionSplit, Table rows) is marked so.
- **Acceptance:** the generated table's per-screen totals equal 1.2's parts counts; a script run twice writes the same file.

### 1.4 — `03-the-check.md`

- A playbook with numbered sections: prerequisites, read the nine screens (the 48 KB return cap, two or three screens a call), pull, compact, check, read the result keys (wrong set, retired, props, icons, colours, hand opacity, boxes, not found). The scripts (`check.mjs`, `bill.mjs`, `compact2readback.mjs`, `grab-multi.py`, `readback-multi.js`, `readback-figma.js`) are copied into `scripts/figma/`, and the playbook points there.
- **Acceptance:** from `scripts/figma/`, `node check.mjs <screen>` reads 0 on all nine against the saved readbacks, and every command in the playbook runs as written.

### 1.5 — `04-the-overrides.md`

- Every place fxr's screen differs from the library part on purpose, one row each: node, what is overridden, the code line it follows, and whether a library fix would remove it. Starting rows: Type's RailHeader subtitle row (no left pad, centred), per-instance ink bindings (`menu/icon-ink`, `button/icon-pressed-fg`, `kol-color/surface/on-primary`), `button/disabled-opacity` on the disabled Input and the Dim Join group, EditorShell `showCanvasFooter=false`, the Metrics Dropdown outline, TabsDocument in the Inter typography mode, the Layers rows' TreeRow swap and lead gap 2, and the accepted Inter width boxes on Type (5) and Deck (4).
- **Acceptance:** each row names a node id that resolves and a code `file:line`; the count of rows equals the overrides the check would otherwise report.

## PARKED

- The Figma screens being generated whole by script (plan 96 5.1) stays parked there.
