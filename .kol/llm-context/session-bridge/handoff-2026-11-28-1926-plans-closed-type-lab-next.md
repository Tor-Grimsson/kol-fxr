# Handoff — 2026-11-28 19:26

Read "How to behave" first. It is still the part that goes wrong.

## How to behave (his corrections today, his words where quoted)

1. **While he dictates fixes into a plan, log and say "Logged". Nothing else.** "stop asking if things sound good or now JUST STFU and log what i tell you to the FUCKING PLAN". No "Sound good?", no proposals back, no questions. Memory: `log-to-plan-no-sound-good`.
2. **A ruling holds across later fixes.** He ruled one ground colour in Write; four edits later I put a second colour back to make sheets visible. "you added back the color ??? I seriously JUST told you NOT DO TO that". Find another means (a line). Memory: `a-ruling-holds-across-later-fixes`.
3. **Follow the Editor, part for part.** "why not follow editor better?", "the more we follow the system the better". Before building any chrome, open `#/editor`, find the same piece, use the same part and numbers.
4. **Sizes are measured, never judged by eye, and the DRAWN glyph is measured.** "why do you not know how to keep sizes correct?" The account chip was wrong because I filled a 28 box where Figma's is a 24 disc inside a 2 px ring. Read Figma's own page in his Chrome (`mcp__claude-in-chrome__*`), read ours the same way.
5. **No fill at rest in a rail.** "why are the already hover states on here?!" A fill is hover, an open menu, or a field being typed in.
6. **A menu opens under its button.** "most of the times menulist opens below the menu item".
7. **"Done?" gets yes or no.** Then stop.
8. **Never leave a file broken.** One bad edit (a name declared twice) took his open page down for a minute. After every edit to `src/`, `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/src/<path>` must say 200 before anything else.
9. Standing: never git (he pushes; give him a command if one is needed), never `rm` (move to `_tmp/<date>-<what>/`), no middot, short plain sentences, yes or no first, pictures in `_screenshots/` with replaced ones moved to `_screenshots/_tmp/`, never start or stop his dev server (it is on 5173), a server of mine only for a task and killed by its own PID.

## Goal of the current arc

Bring the foundry's type lab into fxr as a screen of its own (`#/type`), built on the Editor's frame the way Write was today. Plan: `.kol/llm-plan/68-the-type-lab-in-fxr.md`, fresh, DRAFT, nothing built. Before it, he is pushing today's work.

## Last actions taken (newest first)

- Wrote plan 68 fresh from the lab's source as it stands (28 files, 3,587 lines; the engine imports only `react`, `spiro` and one kol-shell line). Plan 62 (the morning's, parked) is marked SUPERSEDED by it.
- Closed plan 67 (`67-write-after-plan-66.md`): 1.1 built (a sheet is 24 from the ruler and the sides; it carried 16 extra), 2.1 (the Fonts window's four left edges) parked on his word "it could also just go in a big audit".
- Added `_screenshots/` to `.gitignore` on his word, because picture 80 shows his Figma profile picture. If those pictures were committed before, ignoring does not take them out: that is his to do.
- Told him the tree is good to push: `pnpm build` green, 28 of 28 checks green, and the BUILT app walked on a preview I started and stopped (landing, Home, Editor, Labs, Morph, Library, Monitor, Write: 0 errors).
- Plan 66 built whole under a goal loop by two build agents in sequence plus me, then closed on his word. Session log written: `session-log/2026-11-28-write-plan-66-zoom-formats-page.md`.
- Plan 65 (Write on fxr's look) built and closed earlier the same day: `session-log/2026-11-28-figma-look-and-write-on-fxrs-look.md`.

## Current state / open decision points

**Plans**

| Plan | State |
|---|---|
| 62 the typelab | SUPERSEDED by 68 |
| 63 phone views | built |
| 64 fxr owns its shape | built blind, never verified screen by screen; his: "another bug hunt". Phases not marked |
| 65 Write on fxr's look | CLOSED |
| 66 Write: zoom, formats, margins, pages, ruler, Document, paper | CLOSED, results and the calls made without him at its foot |
| 67 Write after 66 | CLOSED; the Fonts window parked for the audit |
| 68 the type lab in fxr | DRAFT, nothing built: the next work |

**Plan 68 in short** (order 1.1 → 2.1 → 2.2 → 2.3 → 2.4 → 3.1 → 3.2):
- 1.1 Copy `kol-foundry/tools/kol-typelab/src/lab/` to `src/typelab/`; cut its one kol-shell import (`GlyphWorld.jsx`); add `spiro` 3.0.1 pinned; a bare dev page proves the engine draws. `pages/` stays behind (float chrome, retired in KOL). kol-foundry is never written to.
- 2.1 The frame at `#/type`: `EditorShell`; the Editor's left rail (header with the project's name and menu, Letters and Glyphs sections); the Editor's right rail top (account, Preview, Export) and second row (Design and Animate as the two-tab toggle, the zoom with `MenuZoom`); one tool row with the five views as tabs (Write, Glyph, Code, Motion, Editor), then tools, More tools, Undo and Redo; a tile in the app strip and a card on the landing.
- 2.2 The 13 parameters as rows in three sections (Metrics 5, Shape 7, Spacing 1) with the lab's locks, Randomise and Reset, the Glyph and Motion views' own sections, a Project section. The lab's Settings window is not rebuilt.
- 2.3 The 7 canvas switches in the zoom menu's show and hide rows; the time axis on fxr's timeline dock; the 9 tools on the tool row.
- 2.4 The lab's commands in Cmd+K, its keys in the shortcuts sheet.
- 3.1 A type project is a library file of kind `type`: autosave, versions, cover from its own letters, a Type place on Home, New type project, the 5 samples under a Type tab in the Library.
- 3.2 Glyphs files in and out through the lab's `glyphsFile.js`, SVG out.
- No drawing round first: the frame is settled, he reviews the built screen. The plan lists everything the lab's Workspace holds so nothing is lost.

**Waiting at kol-ds-ui (six tickets, receipts in `lobby/outbox/`)**
- `KolboxAccentBlueAndSecondary`: then drop the "FXR'S TWO ACCENTS" block in `src/editor/kolbox.css`.
- `KolboxTooltipDelayAndSize`: then retire `src/editor/ui/Tip.jsx`.
- `KolboxInputPlainTextField`: then drop the glyph work-rounds on Home's search.
- `KolboxCaretOnePxLine`: the pickers' chevron is 1.25 px against 1 px; read the four chevrons again when it returns.
- `KolboxDropdownOpensUnder`: then retire `DropdownUnder` in `src/writer/parts.jsx`.
- `PromptEnterReopensItsOpener`: then drop Write's work-round on Folder › New folder….
- The lobby watch is a background job of this session (`~/.dotfiles/bin/lobby --watch --once`); a new session arms its own at `/ag-init`.

**Known and not fixed in Write** (all in plan 66's foot or PARKED): the zoom menu's field is 24 against Figma's 30; the five format icons are not one height; Two up draws two sheets only and One up is one sheet that grows; the size picker says "pt" and sets px; image placement and list levels are not on the undo list; Rename… works only before a document's first save; a real Save to Media needs his ruling (fxr may not write to the bucket).

**Waiting for the big audit:** the Fonts window (plan 67 2.1), and plan 64's screens.

**Inbox here:** `AtlasCubePatternGenerator` (from kol-atlas), untouched all day; he has not asked for it.

**Not logged since the last session log:** plan 67, the `.gitignore` line, plan 68, plan 62's status. Small; an amend to the newest log covers it when he asks.

## Next intended action

- Wait for his word. When he says go on the type lab: start plan 68 at 1.1.
- How the last two plans were built, which worked: a goal file (`/kol-goal`) with one box per phase; build agents (`kol-build-agent`) ONE AFTER THE OTHER in the same files, never two at once in one folder; each given a written brief (`_tmp/2026-11-28-plan65/brief.md` and `brief-66.md` are the models: the law, his rulings, how to look, how to report) plus a prompt naming its phases and its pictures; I do what needs his Chrome (Figma reads) meanwhile; then I look at every picture myself, fix what is off, run `pnpm build` and every `*.check.mjs`, walk the screen for console errors, write the results into the plan, tick the boxes.
- For 68 a likely split: builder one 1.1 and 2.1 (engine and frame), builder two 2.2 to 2.4 (rails, tools, commands), builder three 3.1 and 3.2 (the file kind, Glyphs files). Write a `brief-68.md` first, with the lab's ARCHITECTURE read from `kol-foundry/tools/kol-typelab/docs/`.
- If he raises more on Write first: fix it the same turn, measured, and note it in a plan only if he says plan.

## Working memory not yet in AGENT-CONTEXT

- **Write's shape now** (`src/writer/`): `Writer.jsx` the frame (`ToolRow` wraps tools out of sight and offers More tools; `fileRows`; `ground`; the rail's second row), `Rich.jsx` Text (the page, `scale` and fit, `sheetLines`, margins and `groundOf` for paper and ink, images with `PLACES`, Tab for lists, placeholder text, `PageRuler` with a span per sheet), `EditorChrome.jsx` (library rail as sections, find row, footer, `menuItems`, `mainMenus`), `parts.jsx` (`Icon`, `DropdownUnder`), `fxrClient.js` (a document is a library file with `write: { ext, source, title, page }`), `writer.css` (the `.write-type` styleset, list marks).
- **Editor parts Write shares, changed today with old behaviour as default:** `RightRailTop` takes `row`; `RAIL_ZOOM`; `MenuZoom` takes `onZoom`, `rows`, `groups`, `under`, `select` (and is 199 wide, Enter closes it); `CanvasRuler` takes `axes`; the Settings window has a Write section (`writePage` in `src/editor/lib/appSettings.js`).
- **A part of the screen can name its own theme:** an element with both `data-theme-variant="kolbox"` and `data-theme` gets the theme package's colours for that theme, and `src/editor/kolbox.css` re-declares fxr's colour roles and accents on it (`[data-theme-variant="kolbox"][data-theme]:not(:root)`), because roles declared on the root are already resolved there. Keep that list in step with the roles above it.
- **Figma's numbers read today:** `_tmp/2026-11-28-plan66/figma-measures.md` (the zoom button and menu, the account chip, the chevrons). Earlier ones are in the 14:52 handoff.
- **How to read Figma:** `tabs_context_mcp` (createIfEmpty), `navigate` to `https://www.figma.com/design/SgfHBi22F7tYO7GHIorUbv/`, wait 7 s inside the script, `javascript_tool` with `getComputedStyle` and `getBoundingClientRect`. Output that holds a URL with a query is blocked: return numbers. The account chip is the button labelled "Multiplayer tools"; the zoom is the button whose text is a percent. Close the tab after.
- **How to look at ours:** `mcp__playwright__browser_run_code_unsafe`, a new context per run, closed at the end of the script; never close contexts another run opened. A fresh context has an empty library and default settings. Selectors that work in Write: the page `[contenteditable=true]`, the tool row `[role=toolbar][aria-label=Toolbar]`, the toggle `[data-rail-top] [role=tab]`, the zoom `[data-rail-top] [aria-label="Zoom"]`, page view `[aria-label="Page view"]`, the wave mark `[aria-label="Main menu"]`, a rail section `[data-rail-section="Page"]`. `[aria-label="Document"]` and `[aria-label="Library"]` also match other things: do not use them.
- **Typing in a script after a toolbar pick:** the focus must be in the page or "s" opens the shortcuts sheet; the page takes focus back by itself now.
- **Before telling him it is safe to push:** `pnpm build`, every check, then `node_modules/.bin/vite preview --port <free> --strictPort` in the background, walk the built app, kill that PID. A green build alone has shipped a broken bundle here before.
- **Tools that are missing:** `node_modules/.bin/esbuild` does not exist; `ls` is aliased, use `/bin/ls`; zsh does not expand `--include=*.jsx` unquoted.
- **The DS session** on this machine is `kol-ds-ui-1f` (SendMessage); it shipped kol-icons 0.74.0 the same day and filed `WriterFormatIcons` here, now closed.
- **kol-typelab facts beyond the plan:** its own docs are in `kol-foundry/tools/kol-typelab/docs/`; its KOL versions are older than fxr's (component 0.378.0, shell 0.131.0, theme 0.225.0, icons 0.71.0); its views carry icons `letter-text`, `letter-a`, `code`, `film`, `vector-nodes`.
