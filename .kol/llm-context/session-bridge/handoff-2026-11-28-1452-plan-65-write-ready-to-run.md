# Handoff — 2026-11-28 14:52

Read "How to behave" first. It is the part that keeps going wrong.

## How to behave (his corrections since the last handoff, his words where quoted)

1. **Measure, never eyeball.** When he shows Figma beside ours, open figma.com in his Chrome (the `mcp__claude-in-chrome__*` tools, `javascript_tool` with `getComputedStyle` and `getBoundingClientRect`) and read the real numbers, then measure ours the same way on his running page. "go in chrome dev tools AND FUCKING LLOOOOKK ATTT HEEE COOODDEEE", "do I really have to go in dev tools and sppoon feed you the icon sizes?" Measure the DRAWN glyph (the path's box), not the icon's box: our icons fill their boxes by different amounts.
2. **A screenshot he pastes is the reference. Do not call the Figma design tool for it.** "why are you calling figma?? I told you to look at figma reference."
3. **Read his words literally.** "its a HOVER STATE" about Recents meant: no selected state at all on that row. I invented a yellow mark, then a stronger fill, before he said it "for the literal 10th time". Memory: `nav-rows-hover-only`.
4. **Do not freestyle parts.** "are we just freestyling whatever?" A control is a DS base part, or a fxr part built from a measured reference, never something made up on the spot.
5. **One size, everywhere.** "use this goddamn size everwhere ?! why are we all over the place": 32 high tiles, the drawn glyph about 14 high, 1 px line.
6. **Base parts from the DS, the shape is fxr's.** And standard things stay the DS's: "this is pretty standard. we shouldnt have to have the window even" (the search window went back to the DS). When fxr changes something a base part should also get, file it to the DS too: "you also have to ticket them to DS so they can affect base components".
7. **Ask before a long check run; otherwise work.** He stopped a verifier I started unasked ("you didnt even ASK"), and he also said "if you are not done THEN FUCKING WORK". Small checks of the thing just changed, on his own running page, are fine and expected.
8. **Do not start agents or a goal loop until he says go, and stop the moment he says wait.** He typed `/g do entire plan I review when you are done`, then rejected the goal file write and said "wait". Plan 65 has NOT started.
9. **Simple and human.** Short, plain sentences. No inventories unless asked. Stale pictures never stay in `_screenshots/`: replaced ones go to `_screenshots/_tmp/` in the same turn.
10. Standing: never git, never `rm` (move to `_tmp/<date>-<what>/`), no middot, short commands, plans only on `/p` or when he says "fold into plan".

## Goal of the current arc

Write (the writer, was "Folio write") gets fxr's look and a sane top: plan `.kol/llm-plan/65-write-on-fxrs-look.md`, eight workstreams with an audit. He wants the whole plan run, then he reviews. Around it, fxr is being pulled onto Figma's measured look (kolbox follows Figma) with a blue primary accent.

## Last actions taken (newest first)

- He ran `/g do entire plan I review when you are done`. I went to write the goal file (11 items, T1 to T11, one per phase of plan 65 plus the gates); he rejected the write and said "wait". Nothing is running, no goal file exists for this session.
- Wrote plan 65 with the audit (66 old style classes, 102 old colour utilities, 245 fixed pixel sizes, 9 hand-made controls, five rows over the page, one grey everywhere).
- Write, small fixes already in: renamed (`src/writer/Writer.jsx`; the old file is in `_tmp/2026-11-28-writer/`), opens with no New document window, no tab strip (block kept in `_tmp/2026-11-28-writer/tab-strip.jsx.txt`), file name and Filter fields at the DS's `md` size with a glyph.
- Account chip redrawn to Figma's (`src/editor/nav/AccountMenu.jsx`: 24 picture, chevron in a 28 circle, 49 by 24).
- Preview in the rail's top row is the split button (`src/editor/ui/RightRail.jsx`).
- Rails: fxr's own section `src/editor/nav/LabeledControlSection.jsx` (an untitled section now has 16 above its rows; 28 files switched to it); Labs and Morph got the Editor's resize edges (`RailResize`, the same two size tokens).
- Search: `@kolkrabbi/kol-search` 0.3.0 installed and behind Cmd+K (`src/editor/search/rows.js`); the shortcuts sheet has a search field (`src/editor/shell/windows/WindowShortcuts.jsx`); `CommandOverlay`, `ShellSearchOverlay` and `FullscreenOverlay` are the DS's again (fxr's copies in `_tmp/2026-11-28-plan64/retired/windows/`).
- The landing (`#/home/start`, `src/editor/mobile/screens/ScreenLanding.jsx` and `AppCarousel.jsx`): opens on desktop and phone at the bare address; big overlapping cards, five in view; the wave mark top left opens the main menu; arrows bottom left; split button top right (play opens the centre card, the arrow picks Apps or a Library list and group); mono breadcrumb bottom right; near-black neutral ground; Escape goes back. A "Landing" row is in the main menu.
- New fxr parts from Figma's measured ones: `src/editor/ui/SplitButton.jsx`, `TileButton.jsx`, `Tip.jsx` (the tooltip: 1 s delay, 24 high).
- Accents: primary is Figma's blue (`#0c8ce9` dark, `#0d99ff` light), secondary the yellow (`#fabd2f`); set in `src/editor/kolbox.css`, block "FXR'S TWO ACCENTS", with Figma's selected tile `#394360` and its glyph `#7cc4f8` as `--fxr-accent-selected` and `--fxr-accent-on-selected`. Stars use the secondary.
- Home's rail rows (`src/editor/ui/NavRow.jsx`): one state, hover. The left strip (`src/editor/nav/RailSwitcher.jsx`): the current app on Figma's selected tile.
- Three tickets filed to kol-ds-ui today, all unstarted there: `KolboxAccentBlueAndSecondary`, `KolboxTooltipDelayAndSize`, `KolboxInputPlainTextField`. Receipts in `lobby/outbox/`.

## Current state / open decision points

- **Plan 65 is ready and not started.** He said "do entire plan", then "wait". Ask nothing; wait for his word, then run it. My intended way: one build agent, in the order at the foot of the plan, checking only Write's own screen, with my two proposals built in (the Editor's layout for the top, Document kept in the right rail) so he has something real to review.
- **Not logged.** The session log (`session-log/2026-11-28-phone-views-and-fxr-owns-its-shape.md`) ends at plan 64. Everything in "Last actions" above is after it. AGENT-CONTEXT's top entry is likewise stale. Log only when he asks.
- **Build and checks not rerun** since early afternoon. `pnpm build` last passed right after the verifier was stopped; many edits since, each checked only on his running page.
- **Plan 64 is still unverified screen by screen.** He said "lets leave the rest for another bug hunt".
- **Half-moved, from the stopped verifier:** the media library piece of the files window (`src/editor/library/MediaLibrary.jsx`, `ColumnBrowser.jsx`, `ContentFilters.jsx`, `SettingsPanel.jsx`). It builds; `node src/ownership.check.mjs` names 8 DS parts it pulled along. I proposed putting it back on the DS's; he did not answer.
- **Two tooltips in the app** until the DS ticket returns: fxr's `Tip` on the landing, the strip and the split button; the DS's instant one on every base part.
- **Asked and unanswered:** what else should stay yellow now that the accent is blue; what belongs in the Preview split button's menu (it has one row, "Preview"); what he found missing on the Editor's top row (he began to say and stopped).
- **Small known flaws:** the landing's Home cover is a still, so it goes stale when Home changes (`public/previews/apps/`); the DS search field's corners are rounder in Figma (8) than ours.
- His own dev server is on 5173, his to run. I used it for every check today by opening pages in the test browser; I started none after noon. No server of mine is running.

## Next intended action

- Wait for him. On "go" (or `/g` again): write the goal file `.kol/llm-context/.active-goal-<session id>.md` with one box per phase of plan 65, start one build agent on it, tick boxes as phases land, and tell him when it is done.
- If he gives suggestions for the plan first, fold them into plan 65 before starting.

## Working memory not yet in AGENT-CONTEXT

- **How to read Figma's real values:** `mcp__claude-in-chrome__tabs_context_mcp` (createIfEmpty), `navigate` to `https://www.figma.com/design/SgfHBi22F7tYO7GHIorUbv/` (the kolbox file; `/files/recents-and-sharing` for the file browser), wait 7 s in the script, then `javascript_tool` reading computed styles. Figma's colour tokens are on `document.body` (`--color-bg-selected`, `--color-icon-brand`, `--color-bg-brand`, `--color-bg-hover`), dark values there, light ones on the root. A script that returns a URL with a query gets blocked; keep the output to numbers. Close the tab after.
- **Figma numbers already measured (dark):** ground `#2c2c2c`; brand `#0c8ce9`; selected tile `#394360` (32 by 32, radius 5), its glyph `#7cc4f8`; hover `#383838`; menu ground `#1e1e1e`, a menu's lit row `#0c8ce9`. File browser rail: 240 wide, rows on a 32 pitch with a 28 pill 8 in, the glyph's 24 box 12 in, the label 8 after it, 11 / 16 at weight 450, antialiased; search field 224 by 32, radius 8, `#383838`; a group head's chevron a 16 box at the rail's edge at 40% ink, label 16 in at weight 550. The Present split: main 32 by 32, arrow 16 by 32, 1 apart, glyph drawn 14 by 16 at 10,8, chevron 6 by 3.5 at 5,14.5. Tooltip: shown after about 1 s, 24 high, padding 4 by 8, radius 5, `#1e1e1e`, 11 / 16 at 450, a 14 by 7 point, 6 under the control. Account chip: picture 24, chevron circle 28 at 21,-2.
- **Our icons:** `IconLoader` at size S draws a glyph smaller than S, by an amount that differs per icon (play is 10.5 by 12 of 24; home about 17 by 16; a side chevron is 9 of 12 tall). Add `className="kol-kolbox-icon"` for the 1 px non-scaling line, or a bigger box thickens it.
- **The DS's kolbox Input sizes:** `sm` is a mono value field (24 high), `md` is the search field built for a glyph (32 high, 4 of side padding), `lg` 44. No plain text field; the ticket asks for one.
- **The DS's kolbox Tooltip** is instant and 28 high; its section part gives an untitled section 5 above its rows (why fxr owns the section now).
- **kol-search:** `createIndex(items, { facets, smart })`, `search(index, query).results[].item`; every word must match; a kind's name is a filter (`shortcut grid`); no typo tolerance.
- **`_screenshots/` now:** Monitor 15 to 22; phone 39 to 43, 45 to 52, 56; desktop 54, 57 to 67. Replaced ones are in `_screenshots/_tmp/`.
- **Tailwind class order is not a cascade:** two colour utilities on one element resolve by the sheet's order, not the class string's (the open arrow stayed white until `text-text` came off the shared class).
