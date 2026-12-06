# Handoff — 2026-12-06 00:35

## Goal of the current arc
Bring the fxr Figma file (`fxr--kol`, key `uaSKxmR49yOgWg9c3fTwpi`) in step with the code. Plan 95 did everything outside Figma; its Figma step was called done and is NOT: the user found the screens were composed by hand and partly link to retired masters on the library's `_trash`. Plan 96 (`.kol/llm-plan/96-the-editor-screen-in-figma-read-whole.md`) replaces it. It is a DRAFT, reviewed, nothing built, and he has not said to start it.

## Last actions taken (causal trail, newest first)
- Plan 96 rewritten after his word to scrutinise it: the screen generator is parked (kol-ds-ui's `spec.py` and `build.js` are no longer on disk); instead a bill of parts is read from the built app through React's tree, the gaps in the library are found before anything is drawn, and a checker script reads the Figma screen back and joins it to the bill.
- Plan 95's status and its step 4.1 corrected to say the Figma screens are not done and to point at plan 96. Its goal file is `status: done` with every box ticked, which is wrong for 4.1 by his finding; the goal is over, plan 96 is the record.
- His eight finds on the editor screen and the Export overlay taken verbatim into plan 96; his pictures 11 to 19 copied to `_local/tmp/049-plan-96-references/`.
- He published `❖ library--kol-ds-ui` four times during plan 95 (passes two to six of the kolbox masters are all published now). The fxr file's three new sections (deck head `264:2750`, Home `270:7261`, Editor `276:12529`) are on those masters where the agent used them; 147 of 158 measured boxes within 1px, which says nothing about which part is in the box.
- Two dotfiles tickets filed and returned: `figma-laws-kolbox-three-exceptions` (closed here, audit re-run recorded in plan 95 4.2) and `audit-js-null-page-on-library-main` (returned; its receipt still asks for one audit run without the hand guard, which the screens agent's last full run did).

## Current state / open decision points
- Waiting on his word to start plan 96. He asked for nothing to be built; he was tired of the length of my replies and of publishing.
- Plan 96 needs from him: one publish after 2.2, a second only if 3.1 finds a gap 2.2 could not see. No review rounds.
- Two tickets plan 96 names are NOT filed yet: kol-ds-ui folds its 36 retired-name code-to-Figma files (`figma/ButtonKolbox.figma.js` and the like) into their components; dotfiles adds an audit error for an instance whose master is on `_trash` or `_`-named. Neither blocks fxr.
- Inbox ticket `IdentityMarksMoveToKolIdentity` is queued for fxr and not started (`<Icon name="fxr">` works until 2027-01-04).
- Left from plan 95, his calls: Avatar cannot show the fxr mark; Tag has no `tertiary`; the library's narrow large Button label is not wired to `label`; OptionRow's hover and selected fills follow the code and fail law 16 (8 audit hits).
- Code side is green at last run: `pnpm build`, `pnpm checks`, `pnpm controls` (gap 0), `pnpm docs:check` (143 docs). Pinned: kol-theme 0.255.0, kol-component 0.407.0, kol-icons 0.80.0, kol-framework 0.76.0. He must restart his dev server to see plan 95's code changes.

## Next intended action
- Ask nothing; when he says go on plan 96, start with W1 1.1 (read-only count of what every instance in the fxr file links to: live, retired or unpublished), then 2.1 and 2.2 (the bill script, the map from kol-ds-ui's `figma/` headers, the gap list), and file the two tickets in the same pass.

## Working memory not yet in AGENT-CONTEXT
- How the drift happened, in his terms: the agent measured boxes and then picked parts by searching the library; the search still returns the sets retired on 2026-12-02 (`_kolbox masters (2026-12-02)` on `_trash`, "Button kolbox", "Slider kolbox"); the audit only checks that an instance is linked; done was a box count. The agent's own reports said "a Button kolbox" and "about 20 mains that were never published stay as they were" and I passed over both.
- 332 of kol-ds-ui's 335 `figma/*.figma.js` files carry `// url=`, `// source=`, `// component=` headers: component name to library node is readable by script. 36 files are named for a retired kolbox set.
- Reading a component and its props from the built page: walk React's fiber from the DOM node and match `fiber.type` against the exports of `@kolkrabbi/kol-component` from a probe module in the same bundle (names survive minifying that way). Not tried yet.
- Measuring helper: `_local/tmp/038-plan-93/lib.mjs`, built app on `pnpm exec vite preview --port 4193 --strictPort`, PID in `_local/tmp/048-plan-95/vite.pid` (stopped, port free).
- The two Figma agents of this session (screens `a02318b2672907001`, library `a27db6294aa35db87`) do not survive a restart; their playbook is `.kol/llm-context/playbook/2026-11-29-plan-78-fxr-figma.md`, scratch in `_local/tmp/048-plan-95/figma/`.
- How he wants to be talked to right now: very short. He could not read the plan review; a few lines, the answer first.
