# Handoff — 2026-11-28 12:41

Read "How to behave" first. The last handoff said the same and this session still tripped on most of it.

## How to behave (his corrections this session, his words where quoted)

1. **Ask before any verification pass.** I started a verifier agent (build, test browser, picture of every screen, pixel diff) on my own. "ARE YOU RUNNING CHECKS!!!!!", "you didnt even ASK !!!! you jkust WASTE TOIEM". Building is one thing; a long check run is another: ask in one line first.
2. **When he says work, work. Do not stop to ask or offer.** "if you are not done THEN FUCKING WORK dont stop unless you want to show me somethign". And: "u think somethign is waiting on me!?!" Nothing waits on him: decide and finish.
3. **Both of those are true at once.** What he gave was: do the work he asked for, fully, without questions; do not add big extra steps he did not ask for.
4. **Never leave a stale picture in `_screenshots/`.** A picture taken before a fix that still sits there shows him the opposite of the app. Retake it in the same turn and move the old one to `_screenshots/_tmp/`. He asked "did you move replaced screenshots like i asked?" Replaced means moved, every time.
5. **Never ship another app's words.** The phone screens came from frames drawn from another app's screenshots, and Log in said "Log in to Figma". "you think we are buildign figma?!?!?!" Layout from the frame, words and pictures fxr's own.
6. **Simple and human.** "SIMPLER and HUMAN", "why you cant just speak human". Two or three plain sentences. No inventories unless asked.
7. **He meant a landing, I built it into Home.** "when I get to fxr" was a loading/landing screen, never the Recents screen. When a request names where something lives, do not move it.
8. **fxr owns its shape.** "WHY THE FUCK wouldnt we OWN OUR OWN FUCKIGN NAVIGATION", "the only thing really should be base components". From the DS: base parts only. Do not propose a KOL ticket for something fxr can own.
9. Still standing from the last handoff: answer the question asked; talking is not a plan request (plans only on `/p`); short commands; pictures for him in `_screenshots/` as flat numbered PNGs; never `rm`; never git; no middot.

## Goal of the current arc

fxr takes only base parts from the DS and owns everything that gives it its shape: navigation, page layouts, the editor's frame, the canvas tools, its windows, the generator controls. Plan `.kol/llm-plan/64-fxr-owns-its-shape.md`. After that, the writer, which he has not reviewed and has been waiting to get to all day.

## Last actions taken (newest first)

- Wrote the session log (`session-log/2026-11-28-phone-views-and-fxr-owns-its-shape.md`) and updated AGENT-CONTEXT.
- Stopped the plan 64 verifier agent on his anger, killed its two preview servers (5241, 5242), ran `pnpm build`: green.
- The verifier had been comparing the current build against `_tmp/2026-11-28-plan64/before-dist/` (a build from before plan 64). It got about halfway: 65 before and 64 after pictures, 40 diffs, in `_tmp/2026-11-28-plan64/verify/`. I have no result from it and its work is unreviewed.
- Six build agents built plan 64 in parallel, blind (no browser): lanes nav-rows, nav-rails, layout, frame, tools, windows. Each left notes for a verifier in `_tmp/2026-11-28-plan64/<lane>/notes.md`; the shared brief is `_tmp/2026-11-28-plan64/brief.md`.
- Retired the inbox ticket `GeneratorWindowsFromDS` to `lobby/archive/` on his ruling "generator also will be here".
- Built `src/editor/ui/NavRow.jsx` and put it in Home's rail (the selected row no longer carries the hover fill).
- Before that, all of plan 63 (the phone views), with several rounds of his corrections.

## Current state / open decision points

- **Plan 64 builds and is unverified on screen.** Nobody has looked at the Editor, Labs, Morph, Monitor, Write, Home's table, the windows or the generator window since the swap. Expect visual differences and possibly broken behaviour. I asked him how he wants it checked ("by you in the browser, or not at all for now?"); he answered with `/log-work` and `/log-work-handoff`, so the question is still open. Do not start a check run without his word.
- **The media library move is half done.** The verifier was moving `MediaLibrary` (the files window) into `src/editor/library/` when stopped: `MediaLibrary.jsx`, `ColumnBrowser.jsx`, `ContentFilters.jsx`, `SettingsPanel.jsx`. It builds. `node src/ownership.check.mjs` named 8 DS parts it pulled along (FileIcon, IconFrame, KindPreview, MenuDivider, MenuRow, OptionRow, QuickLookFrame, Tag). Either finish it or point `src/editor/library/FilesDialog.jsx` back at the DS piece and move those four files to `_tmp/`.
- **Unknown, because the verifier was cut off mid-edit:** whether it left temporary edits behind (a stray test import, half-removed rules in `src/editor/kolbox.css`, the second zoom provider in `src/editor/shell/CanvasView.jsx`). Read those files before trusting them.
- **The checks have not been run since plan 64.** 27 passed before it.
- Plan 64's phase headings are not marked built; its Status still says DRAFT.
- Decisions I made for the leftovers, in the verifier's brief, not yet written into the plan: `Kbd`, `SearchInput`, `DEFAULT_KINDS`, `LogoSystem`, `LogoTuner` and the package `kol-controls` count as base; `ContentCard` and `ContentRow` are allowed under `src/pages/` only (the Dev tab's Cards page shows the DS's cards); `PropertyRail` draws on the DS's `RailFloat` and may be unused (retire it with `RailSettings.jsx` if nothing mounts it).
- Phone, small and his to raise: Activity, Mirror, the comments sheet and the Got it card ("this would be tips") show the drawn words, which are another app's; the file view's round button does nothing.
- His own dev server may be running on 5173. Not mine: never touch it.
- No server of mine is running. Ports 5231, 5241, 5242 are clear.

## Next intended action

- Ask him what he wants. If he asks about plan 64, tell him plainly: built, builds, unseen. Take his answer on how to check it.
- If he says check it: the fast way is the before and after preview servers and the scripts already in `_tmp/2026-11-28-plan64/verify/`; the first things to look at are in each lane's notes.
- If he goes to the writer: `src/writer/`, screen `#/write`, plan `61-the-writer-in-fxr.md` W7. It still shows Folio's own top area ("My library", "Save to bucket").

## Working memory not yet in AGENT-CONTEXT

- **How an owned part is written:** copy the DS part's kolbox branch from `node_modules/@kolkrabbi/*/src`, restyle with Tailwind on kolbox's tokens so it needs no DS part rules, keep its name and props so users change one import line. Model: `src/editor/ui/NavRow.jsx`. Hovers that must work on touch are written `[&:hover]:`, since Tailwind's `hover:` only applies on hover-capable devices.
- **Zoom context:** one copy, `src/editor/shell/frame/CanvasZoomContext.js`. A second copy silently draws overlays at zoom 1.
- **NavRow against TreeRow:** a list of places is `NavRow` (fill is hover only; selected is the accent glyph, label and a 2 by 14 bar; he may want a different selected mark, it was my pick). A tree with chevrons is fxr's `TreeRow` (filled selected row). The per-list table is in `_tmp/2026-11-28-plan64/nav-rows/notes.md`. Pages in the editor's left rail was classed as navigation, so the open page lost its fill.
- **Phone testing:** a new browser context, viewport 428 by 926, hasTouch, isMobile, deviceScaleFactor 3. Storage keys: `kolbox.phone.got-it` = '1' skips the tips card; `kol.editor.library.samples.v1` set before load gives an empty library. A phone's bare address opens `#/home/start` (the landing); the tabs are `#/home`, `#/home/search`, `#/home/activity`, `#/home/mirror`; `#/home/designs` is the Designs list.
- **Two builds that look alike:** fxr runs Vite 8.2.1 and prints a Network address (`host: true` is set). He once ran `pnpm dev` in another repo (Vite 8.0.16) and got "use --host".
- **Parallel agents:** only one test browser, so builders work blind and a verifier follows. Next time, tell him the plan includes a check run and how long it takes before starting it.
- `_screenshots/` now holds the Monitor set (15 to 22), the phone set (38 to 52) and `53-home-rail-own-nav-row.png`. Everything replaced is in `_screenshots/_tmp/`.
