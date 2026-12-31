# LofiAniTakeTheRest: take what is left in kol-lofi-ani, so that repo can be retired

**staged:** 2026-12-30, from a kol-ds-ui session, on his word
**Source:** `~/dev/projects/kol-lofi-ani`

## What fxr has
The interface board in Labs (`src/loops/interface/`), with 8 widgets written new: radar, spectrum, gauge, waveform, levels, map, reel, sequencer. Its page is `docs/documentation/05-generative/10-interface.md`.

## What is still only in kol-lofi-ani
| Where | What |
|---|---|
| `src/synth/widgets/` | 12 widgets with no namesake in fxr: `bars`, `bitmap`, `codeScroll`, `creature3d`, `eq`, `helix`, `hero`, `knob`, `matrix`, `sevenSeg`, `tape`, `vu`. `reel` and `sequencer` share a name; whether fxr's cover them was not compared |
| `src/synth/` | `pixel.js`, `screens.js`, `synth.css` |
| `src/squishy/` | the squishy work: `sdf.js`, `outline.js`, `pack.js`, `render.js`, `knobs.js`, `camera.js`, `clock.js`, `prng.js`, `prototypes/` |
| `src/modes/` | `nodegraph`, `physarum`. fxr has physarum variants under `src/loops/penrose/`; whether they cover these was not compared |
| `src/` | `sdf/`, `shaders/`, `regl.js`, `presets.js`, `fonts.js`, `ui/` |
| `docs/` | `history.md`, `plan.md`, `v0.1-physarum.md`, `research/` (with `round2/`), `llm-context/` |
| root | `frames-ani/`, `squishy.html`, `old.html`, `kol-labs-home.png`, `labs-check.png` |

## Asked
- Go through the table and decide, row by row: taken into fxr, already covered, or not wanted.
- The docs he keeps go into fxr's `docs/`.
- Say in the return which rows were taken and which were left, so kol-lofi-ani can be retired to `~/dev/_local/retired/`.

## Done when
- [x] Every row above has a verdict in the return.
- [x] What is wanted runs in fxr and its docs are in fxr's vault.

## The verdicts, 2026-12-30

| Row | Verdict |
|---|---|
| `matrix`, `sevenSeg`, `bitmap`, `codeScroll`, `tape`, `helix`, `creature3d` | taken: the widgets Matrix, Counter, Bitmap, Code, Progress, Helix and Creature, written new without p5 (`src/loops/interface/widgets.js`) |
| `bars`, `vu` | covered by Level stack: rows and segments, one row for `vu` |
| `eq` | covered by Spectrum, peaks and arch included |
| `knob` | covered by Gauge |
| `hero` | covered by Waveform: two waves, a dithered line, a cursor, on dots |
| `reel`, `sequencer` | covered: compared knob by knob, Tape reel and Sequencer have every knob of theirs but the beats a minute, which a closed loop has as Speed |
| `src/synth/pixel.js` | covered by `src/loops/interface/pixels.js` |
| `src/synth/screens.js` | taken as four boards: Bio lab, Creature deck, Code stream, Twin timers. The other screens repeat the same widgets |
| `src/synth/synth.css` | not wanted: page chrome. Its four colour sets are in the board presets |
| `src/squishy/prototypes/` | taken whole: the 15 first ones and 40 of round 2 were here already, the other 60 of round 2 are here now (`src/loops/penrose/round2/`) |
| `src/squishy/` the rest (`sdf`, `outline`, `pack`, `render`, `knobs`, `camera`, `clock`, `prng`) | covered by the host of the Penrose simulations (`src/loops/penrose/`) |
| `src/modes/nodegraph` | taken: the simulation Node graph |
| `src/modes/physarum` | taken: Physarum, on the graphics card, with the word presets |
| `src/sdf/`, `src/shaders/`, `src/regl.js` | taken into Physarum's own code; regl itself is not wanted |
| `src/presets.js` | taken with Physarum |
| `src/fonts.js` | covered by `src/kinetic/fonts.js` |
| `src/ui/` | not wanted: Tweakpane; fxr's rail draws the settings |
| `docs/research/` | taken: 22 notes in `docs/documentation/18-research/` |
| `docs/history.md`, `docs/plan.md` | not wanted: empty templates, never filled in |
| `docs/v0.1-physarum.md`, `docs/llm-context/` | not wanted: they describe that repo's own set-up |
| `frames-ani/`, `old.html`, `squishy.html`, the two pictures at the root | not wanted in fxr: reference pictures and old pages. They stay in the repo when it is retired, so nothing is lost |

## ✅ RESOLUTION: 2026-12-30

Everything wanted runs in fxr (plan 119): seven widgets and four boards, 60 simulations, Node graph, Physarum on the graphics card, and 22 research notes in the vault. Verified: `widgets.check.mjs` 0 faults over 15 widgets, `sims.check.mjs` 0 faults over 61, and all 77 new presets walked in Labs in Chrome, each drawing, moving and with 0 console errors. Physarum holds 59 to 60 frames a second at 1080 by 1080.

Moving `~/dev/projects/kol-lofi-ani` to `~/dev/_local/retired/` waits for his word.
