# Handoff — 2026-12-03 06:48

## Goal of the current arc
Plan 90 (`.kol/llm-plan/90-controls-come-from-kol.md`): every control in fxr comes from KOL, layout stays fxr's, and Home matches Figma's file browser as measured.

## Last actions taken (causal trail, newest first)
- Added 3.7 to plan 90: a press away from a field lets go of it, everywhere (his words on the Page opacity field's caret). Logged only, nothing built.
- The design system's answer on `ButtonControlSize32` moved: bump to kol-component 0.398.0 and kol-theme 0.243.0, and fxr's SplitButton becomes `<ButtonSplit iconOnly variant="action">`.
- Added 3.5 (the search overlay is about 1.3 times Figma's size; KOL's `CommandOverlay` fixes its field and rows at `lg`) and 3.6 (the dock's corner looks too round) to plan 90. Nothing measured properly or ticketed yet; he said take no action.
- Added `pnpm doc` (dev server opened on /docs/; `docs` is pnpm's own command).
- Swapped 23 hand-made controls to KOL's parts (tree rows, the docs' copy button, plan 64's copies of OriginPicker, ParamBindDot, StepList); retired files in `_local/retired/003-plan90-kol-copies/` and `004-plan90-treerow-copy/`.
- Home's files: star only where starred with an outline star on hover; cog and bin off rows and cards on fine pointers, Settings and Delete in the right-press menu (Library too); hover fill rounded and inset.
- Filed 17 tickets to kol-ds-ui (receipts in `lobby/outbox/`); three gaps struck as already covered.
- Built the sweep (`pnpm controls`, `scripts/controls.audit.mjs`, allow list `scripts/controls.allow.json`) and the guard `src/controls.check.mjs`.
- Earlier the same day: plan 89 (Decks) built and sealed with a milestone log.

## Current state / open decision points
- Gates green at last run (build, checks, docs check 139 docs). `pnpm controls`: swap 0, gap 70, allowed 37, frozen 27.
- Goal file is `status: blocked`: W4 and 3.1 (Home's header: round logo, 32 trigger, 232 menu with a head) wait on kol-ds-ui shipping the tickets. Two were already marked done there (`ButtonControlSize32`, `AccountMenuShowsName`), now owing a bump to kol-component 0.398.0 and kol-theme 0.243.0. No bump has been run.
- His calls still open: the docs' copy button now 32 with KOL's look; the None swatch showing KOL's cross; five forced styles marked unruled in the allow list; the menu trigger's label type (Figma reads 12 or 13 semibold, the ticket leaves KOL's 11); plan 89's starter layouts and labels.

## Next intended action
- When the header's tickets (`AvatarSize24RingRemove`, `MenuTriggerLeadingAndMenuHead`) are shipped: bump `@kolkrabbi/*`, build 3.1 to the measured table in plan 90, swap the 70 gap hits, empty the allow list's gap entries.
- On his word: 3.5 and 3.6, measuring Figma's overlay and toolbar first, then a ticket for whatever is KOL's; and 3.7, finding which surfaces swallow the press before fixing it once at the shared frame.

## Plan 90 as it stands
| Phase | What | State |
|---|---|---|
| 1.1 | The sweep (`pnpm controls`) | built |
| 1.2 | Every hit sorted by hand | built |
| 1.3 | 17 tickets to kol-ds-ui | filed; two answered |
| 2.1 | Swaps to KOL's parts, the guard check | built |
| 3.1 | Home's header and menu as Figma's | waits on the Avatar and MenuTrigger tickets |
| 3.2, 3.3, 3.4 | Stars, row buttons, hover fill | built |
| 3.5 | Search overlay at Figma's size | logged; measure, then ticket |
| 3.6 | The dock's corner | logged; measure first |
| 3.7 | A press away lets go | logged |
| 4.1 | Bump, the header, the 70 gap swaps | waits on the release |

## Working memory not yet in AGENT-CONTEXT
- He wants things measured from his Figma screenshots before anything is said or built; my first measured table had four wrong numbers (corrected in plan 90).
- The line he ruled: layout (rails, headers, groups of controls) is fxr's; every control, dropdown and menu is KOL's with fxr's content; a missing control is raised with him, never built locally.
- When he asks a question, answer it and change nothing; "dont take action" was said outright on the search overlay.
- `pnpm docs` cannot be a script name.
- Playwright had no Chromium for one agent; it ran on the system Chrome.
