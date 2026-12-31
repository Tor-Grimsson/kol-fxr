# Plan 119: The open tickets

**Raised:** 2026-12-30, his words: "open all tickets and plan everything relevant". The tickets: `lobby/inbox/LofiAniTakeTheRest.md`, and six in `lobby/outbox/` that came back with work left here (`FigmaLibraryForFxrScreens`, `FigmaLibraryGapsSecondPass`, `FigmaLibraryGapsThirdPass`, `figma-law-16-optionrow-kolbox`, `figma-audit-instance-on-trash-master`, `audit-js-null-page-on-library-main`).
**Status:** BUILT 2026-12-30, one goal loop, started 2026-12-30 on his go ("ENTIRE PLAN"). His word, 2026-12-30: "I said everything". So all seven tickets are built whole; nothing is parked or left for a ruling.
**Shape:** W › phase › list.
**Laws carried:** fxr owns its engines and KOL owns every part a screen draws. A widget is a pure function of the time in the loop and closes on itself. The KOL library is read, never written, from here. A doc changes with the code it describes. kol-lofi-ani is read only; nothing in it is deleted, and it moves to `~/dev/_local/retired/` only on his word.
**How a phase closes:** on its measurable acceptance line. The browser look happens once, when the plan closes, in Kolbox dark, on recordings: a board holding all the new widgets, and the new sims, Physarum and the node graph running.

## The verdicts on kol-lofi-ani

Read from the code of both repos, 2026-12-30. Nothing was run side by side.

| Row | Verdict | Why |
|---|---|---|
| `matrix`, `sevenSeg`, `bitmap`, `codeScroll`, `helix`, `creature3d`, `tape` | take | nothing on fxr's board draws them (1.1, 1.2) |
| `hero` | covered | Waveform: the same dots, two waves, glow and cursor |
| `eq` | covered | Spectrum, with its arch and peaks |
| `bars`, `vu` | covered | Level stack; `vu` is one row of it |
| `knob` | covered | Gauge with Number off |
| `reel`, `sequencer` | covered | the same drawing, with more knobs |
| `pixel.js`, `synth.css` | covered | `src/loops/interface/pixels.js`; the CSS is the old page's |
| `screens.js` | take a few | 50 fixed screens; four become board presets (1.3) |
| `squishy` engine files | covered | `src/loops/penrose/` is the same engine, with the transport and the canvas in place of its clock and camera |
| `squishy/prototypes` | take the 60 left | fxr has the first 15 and two from each of the 20 territories (2.1) |
| `modes/physarum`, `modes/nodegraph` | take | 2.2, 2.3 |
| `sdf/`, `shaders/`, `regl.js`, `presets.js`, `fonts.js`, `ui/` | take what the two modes need | the rest only served the old page |
| `docs/research/` | take | 22 files: the 20 territories, their index and the April overview (1.4) |
| `docs/history.md`, `docs/plan.md` | not wanted | unfilled templates |
| `docs/v0.1-physarum.md`, `docs/llm-context/` | not wanted | the old repo's own state; stays with it |
| `frames-ani/` | not wanted in the repo | 38 reference pictures, 93 MB; stays with the old repo |
| `squishy.html`, `old.html`, `kol-labs-home.png`, `labs-check.png` | not wanted | entry pages, and two pictures of an empty kol-labs page |

## W1: The interface board takes the rest

### 1.1: Five flat widgets
- Matrix, Counter (`sevenSeg`), Bitmap (radial, spiral, eye, burst), Code (`codeScroll`: letters, hex, DNA) and Progress (`tape`), in `src/loops/interface/widgets.js`, each with a seed, Speed and its own knobs.
- Drawn new on the board's pixel buffer, as the first eight were: no p5, no timers, no `Math.random`.
- `pixels.js` has no colon, dash or full stop; Counter and Code get what they need there.
- Acceptance, in a new `widgets.check.mjs` run by `pnpm checks`, over all widgets: the buffer at u=0 equals the buffer at u=1, two draws at one u are equal, and at 12 by 12 and 200 by 60 nothing throws and at least one pixel is ink.

### 1.2: Two widgets with depth
- Helix, and Creature with its seven shapes (manta, whale, wing, blob, torus, core, squid) as one select.
- Near points in ink, far ones dim, by the source's own rule. Spin, flap and tumble run whole turns a loop.
- Acceptance: the same check, for Helix and for each of the seven shapes.

### 1.3: Four board presets
- One each from the source's bio (`S08_BIO`), core and creature (`S41` to `S50`), codes (`S23_CODES`) and timers (`S25_TIMERS`) screens, laid out with `boardFrom`.
- Acceptance: eight presets in the list, and each of the 15 widgets stands in at least one of them.
- Built 2026-12-30, W1 whole: `widgets.check.mjs` 0 faults over 15 widgets and 8 presets.

### 1.4: The docs
- `docs/documentation/05-generative/10-interface.md`: the seven new widgets with their knobs, the presets, and "eight" corrected.
- The 22 research files go to `docs/documentation/18-research/generative-motion/` as they are, with the vault's frontmatter and an INDEX that says which territories run in fxr.
- Acceptance: `pnpm docs:check` green.
- Built 2026-12-30, with one change: the 22 files lie straight in `docs/documentation/18-research/` as `2026-04-24-<name>.md`. The docs check does not allow a subfolder beside loose docs.

## W2: The sims and the two modes

### 2.1: The 60 sims fxr does not have
- Three from each of the 20 territories, ported to `src/loops/penrose/round2/` as the 40 there are: the host drives the step, colours come from the roles, knobs from the source's `params`.
- They follow the laws the 55 follow: they keep living, they answer the pointer, and the mask is optional.
- Registered as presets under their territory, with their line in `src/loops/about.js`. Built five territories at a time.
- Acceptance, in a check run by `pnpm checks`: 115 sims registered; each new one starts, runs 600 steps without an error, and its picture at step 600 is neither empty nor equal to step 300.
- Built 2026-12-30: 116 registered (the node graph is one of them), `sims.check.mjs` 0 faults over the 61 new ones. The everyday run stops at step 600; `--full` runs each on past 2400.

### 2.2: Physarum on the GPU
- The 262,144 agent version with its presets, as a loop beside the other GL engines in `src/loops/gl/`, growing in a word or a shape.
- Acceptance: every source preset draws with 0 console errors, and it runs at 50 frames a second or more at 1080 by 1080 on this machine.
- Built 2026-12-30: 12 presets, 59 to 60 frames a second, 0 console errors. The full frame starts with its first trails, so it is not empty before play.

### 2.3: The node graph
- Circles packed in a letter with spokes, edges and an outline of dots, on the penrose host, with the source's knobs.
- The source stands still. Here the circles grow in and the edges follow, so it lives as the others do.
- Acceptance: the check of 2.1 passes for it, and one seed gives the same circles twice.
- Built 2026-12-30. The switches for spokes, circles and edges are one select, Show, because the rail takes 12 rows.

### 2.4: The docs and the return
- `docs/documentation/05-generative/` names the new sims, Physarum and the node graph; the INDEX of 1.4 says all 20 territories run whole.
- The verdict table goes into the ticket, the ticket closes, and kol-ds-ui is told. Moving kol-lofi-ani to `~/dev/_local/retired/` is asked for by name.
- Acceptance: `pnpm docs:check` green, every row of the ticket's table has a verdict, and both boxes under Done when are ticked.
- Done 2026-12-30. kol-lofi-ani moved to `~/dev/_local/retired/003-kol-lofi-ani` the same day, on his word. The new pieces are in one list at `#/dev/new`.

## W3: The Figma tickets

### 3.1: Two are already done
- `FigmaLibraryGapsSecondPass` and `FigmaLibraryGapsThirdPass` ask for the redraw with fxr's own numbers as overrides. Plan 96 did it on 2026-12-06: all nine screens read 0, on his word. Only the receipts were never closed.
- Acceptance: both receipts end in `Remainder here: none`, citing plan 96.

### 3.2: One audit run closes three
- Cause: the audit script was fixed in dotfiles and never run on fxr's file afterwards. Read only, on `fxr--kol`, without the hand guard, by the Figma agent in the background.
- On a plan 96 screen with OptionRow in it, and on plan 95's old editor `280:1533` on `_trash`, which held retired Buttons.
- The Frame page question is answered already (plan 95 4.2): the two lists are the local RailSwitcher, the four rows the local NavRow.
- Acceptance: the script does not throw; OptionRow's hits stand under exempt; the retired Buttons on `280:1533` are named, or the receipt says the page is hidden and the library's own warning is the catch. Then three receipts read none.
- If one fails, a ticket goes back to dotfiles with the output.
- Done 2026-12-30: the script did not throw. The retired Buttons on `280:1533` are not named, because the walk stops at instances and the page is hidden; the library's own warning is the catch, and the receipt says so.
- One line did not go as written: OptionRow has no hits at all, so none stand under exempt. The published set has only size variants. Its exemption is in the script and has not been seen firing.

### 3.3: fxr's screens from the published library
- Turn on the published library in `fxr--kol`, then swap what stands there to the new masters.
- `scripts/figma/bill.mjs` run again on today's app, since the nine Figma screens are from 2026-12-06 and the app changed on 2026-12-29. Then plan 117 3.2: the 18 screens it read are built from library instances, by the Figma agent in the background.
- What an engine draws inside a canvas is a picture. A part the library lacks goes to kol-ds-ui as one ticket.
- Acceptance: `scripts/figma/check.mjs` reads 0 for wrong set, retired, props, icons, colours, hand opacity and not found on all 18 screens, and the receipt reads none.
- Done 2026-12-30: all 18 read 0. The parts the published library lacks are not in those numbers: they are drawn from what is inside them and listed in `FigmaLibraryRebuildLostParts`, filed to kol-ds-ui. Pictures: `_local/screenshots/175` to `180`.

## Order

W1, then W2, in order. W3 touches no app code and runs beside them: 3.1, 3.2, then 3.3.
