# Plan — The bake moves one clock of three

**Raised:** 2026-11-29, the user, after plan 74. Points verbatim: *"next on the plan was tauri"*, *"the whole point for me here is offline rendering, just not having to have to screen rec output.. which matters for stability.. get real render calculations.. I dont care so much about other things at this current juncture"*, *"and other outstanding, audit and whatever"*.
**Status:** CLOSED — 2026-11-29, on his word. Built: W1 (the render on one clock), W2 (the Mac app, 2.1 to 2.4), W4 (the `_local/` folder, 4.1 to 4.3), W5 (the ask filed to dotfiles). Not built, carried out of this plan: W3 (the other outstanding work, parked on his word) and 4.5 (the zip to another drive, his ruling). Results at the foot.
**Shape:** W › phase › list.
**Laws carried (W4):** nothing is deleted by the agent; `trash/` is filled only on his word and emptied only by him; `screenshots/` is his list and holds nothing else; no git.
**Laws carried:** the Editor is this repo's source (ARCHITECTURE §2); DOM and SVG base, no Konva (§4); KOL packages from npm, pinned exact; a render and the canvas draw through the same seam (`buildLayersSvg`), never a second renderer; Record stays as the way to capture a live performance; the web app keeps working as it does, the Mac app is the same code in a window; fxr's own look only, the Editor's windows for anything new; he installs toolchains (Rust, Xcode), never the agent; retire to `_tmp/`, never delete; a green build is not proof, the built app is walked.
**How a phase closes:** measurable acceptance line first, gates green (`pnpm build`, `pnpm checks`, `pnpm docs:check`), then Playwright against the line and his words; a render closes on its frames hashed and its file watched, never on a still.

## What there is, read 2026-11-29

| | |
|---|---|
| The bake | Two of them. The Export window's Video (`regionVideo` in `src/editor/shell/export/render.js`) and the Output window's Export loop (`onExportWebm` in `src/editor/compose/useComposeFile.js`). Both pause the transport, move it to `t = i / N`, wait two animation frames, draw the SVG on a canvas and encode VP9 into a WebM |
| What it reproduces | Only motion that is a pure function of the transport's `t`: keyframes, bound values, loops that take their phase from `u` |
| What it freezes | Every free-running sim and engine (reaction diffusion, penrose, anything that integrates `dt`): the transport is paused, `dt` is 0, the sim shows one frame `N` times. A clip moves in one bake and holds one frame in the other |
| So today | Anything that lives is captured by Record (wall clock, drops frames under load) or by recording the screen over `/output`. That is the screen recording he wants gone |
| Where time is read | In `src/loops`, `src/filters`, `src/kinetic` and `src/editor/compose`: 12 files read `performance.now`, 13 call `requestAnimationFrame`, 6 read `Date.now`, 16 read the transport |
| The limits of the browser | One loop of 2 to 16 s at 30 fps, scale 1 to 3, VP9 WebM only, Chromium only, the whole file held in memory, then a download |
| Monitor | Has its own offline record (`src/monitor/modules/display/recordOffline.js`). Out of this plan |

## W1 — A render moves only the transport

The cause for all of W1: time has many owners. The transport is one clock; every sim, engine and clip keeps another, fed by the browser's frame callback and the wall clock. A render can step the first and has no hand on the rest. This is the offline render itself, and it needs no Mac app: W1 lands in the browser too.

### 1.1 — One clock that a render can step — ✅ built 2026-11-29
- A clock module in `src/editor/params/` beside the transport: `now()`, `dt()`, `frame(fn)`. Live, it is the wall clock and the browser's frame callback. In a render, it is stepped by exactly `1 / fps` per frame and nothing else moves it.
- Every engine, sim, filter stage, kinetic row and clip in the four folders reads time from it. No direct `performance.now`, `Date.now` or `requestAnimationFrame` remains in them.
- A sim's state is seeded from the file (its seed and the epoch), so the same file gives the same frames.
- **Acceptance:** 0 direct reads of the three in `src/loops`, `src/filters`, `src/kinetic`, `src/editor/compose` outside the clock (a check counts them); for every preset in the registry, frame 30 of two renders of the same file has the same hash; for every free-running preset (the list is counted in this phase and written in its result), frame 30 and frame 31 differ; live playback of 5 sampled presets reads the same frame rate as before, within 2 fps.

### 1.2 — A frame is done when its layers say so — ✅ built 2026-11-29
- The bake waits two animation frames and hopes every canvas has painted. Each layer that draws to a canvas (2D loops, Pixi stages, GL engines, clips after a seek) reports when its frame for the current clock time is drawn; the render awaits all of them, then reads.
- GL and Pixi canvases are read in the same tick they are drawn, so no frame is read empty.
- **Acceptance:** 0 fixed waits in the render path; across a 120 frame render of a file holding one of each layer kind (2D loop, Pixi filter, GL engine, clip, kinetic), 0 frames are blank and 0 frames equal their neighbour where the sim moves; the same render under 6 times CPU slowdown gives hashes equal to the unslowed one, 120 of 120.

### 1.3 — One render, with a length and a rate — ✅ built 2026-11-29
- The two bakes become one function (`render.js`), called by the Export window; the Output window's Export loop calls the same one and `onExportWebm` retires to `_tmp/`. Clips follow the clock in it (today one bake seeks them and the other does not).
- The Export window's Video gains: Length (One loop, or seconds typed, to 600), Rate (24, 25, 30, 60), Warm up (seconds a sim runs before frame 1, 0 by default), and Cancel. Scale stays; stills are lifted to full resolution as video already is.
- Record keeps its place in the Output window, untouched.
- **Acceptance:** 1 seek and encode loop in `src/` (a check counts them); a 10 s render at 60 holds 600 frames and reads 10.0 s; a clip's frame at render second 2 equals its frame at `trimIn + 2 × speed`, to 1 frame; Cancel stops within 1 frame and leaves the transport where it was; a still at Preview resolution half equals the same still at full (hash equal); a reaction diffusion file rendered twice gives the same file, byte for byte.

## W2 — The browser cannot hold a real render

The cause for all of W2: a tab has no disk, no encoder for an editing codec, and a memory ceiling. So a render there stays short, small and in WebM. The Mac app is the same app in a window with those three things.

Needed first, from him: Rust (`rustup`) and full Xcode on the MBP. Neither is on the machine today.

### 2.1 — fxr opens as a Mac app — ✅ built 2026-11-29
- Tauri 2 around the built app: `src-tauri/`, `pnpm mac` (dev) and `pnpm mac:build`. One window, the wave mark as its icon, the app's own menus inside the window as now. Nothing native yet.
- The window runs Safari's engine. The walk lists what differs from Chromium, screen by screen, and each difference is fixed or written into the plan as a ruling for him.
- The app's library starts empty (its own storage). Signing in syncs files as on the web; nothing new is built for that here.
- **Acceptance:** `pnpm mac:build` gives an app that opens to `#/home` with 0 console errors; all 11 screens of the strip mount; the 5 sampled presets of 1.1 draw (canvas not blank) and one render of 1.3 gives hashes equal to Chromium's for a vector-only file; the web build's size is unchanged (0 Tauri code in `dist/`).

### 2.2 — A render writes to disk, in a codec an editor takes — ✅ built 2026-11-29
- In the app, the render of 1.3 hands each frame to the native side, which writes it to a folder he picks. Memory holds one frame at a time.
- Formats in the app: PNG sequence (with alpha when Frame fill is off), ProRes 4444 `.mov` (alpha kept), H.264 `.mp4`. The two films are encoded by `ffmpeg` shipped inside the app as a sidecar; the binary is placed once by him with a `pnpm` script.
- The Export window shows these only in the app; in the browser it stays as 1.3 leaves it.
- Size is the frame times scale up to 8, so a 1080 frame renders to 8640 wide.
- **Acceptance:** a 60 s render at 60 of a 2160 by 2700 frame completes with the app's memory under 2 GB throughout and gives 3,600 frames; the `.mov` reads ProRes 4444, 60 fps, 60.0 s in `ffprobe` and a pixel outside the layers has alpha 0; the `.mp4` plays in QuickTime; frame 300 of the PNG sequence equals frame 300 decoded from the `.mov`, to 1 level per channel.

### 2.3 — A render does not need the window — ✅ built 2026-11-29
- A render runs on the clock of 1.1, not the screen's frame callback, so it goes on with the window hidden, minimised or behind others, and the app's Dock icon carries the progress.
- A queue: several frames, or several files, render one after another; each line shows frames done, time left and Cancel.
- **Acceptance:** the same render with the window minimised gives hashes equal to the foreground one, all frames; a queue of 3 writes 3 files in order; cancelling the second leaves the first whole and the third rendered.

### 2.4 — The Mac app's doc says how to keep and use the app — ✅ written 2026-11-29 (his: *"cant i just install the app?"*, *"just update the docs"*)
- `docs/operations/06-the-mac-app/INDEX.md`, under Build the app: Install it, When to build again, What the build leaves on disk (the app 27 MB, `src-tauri/target/` 4.0 GB, both by `du`), Giving it to someone else. A row each in the doc's top table and in `docs/operations/INDEX.md`.
- **Acceptance:** 4 of 4 headings present; `pnpm docs:check` 0 findings. Met.

## W3 — What else is outstanding

All of it waits on his word (2026-11-29: *"I dont care so much about other things at this current juncture"*). Kept here so it is in one place.

### 3.1 — The 119 app findings — PARKED: his, not at this juncture — FOLDED into plan 77 W1
- `.kol/llm-context/audit/2026-11-29-app-findings.md`. The two that touch a render (the Export window's bake never seeks clips; its stills ignore full resolution) are fixed by 1.3. The other 117 are sorted by cause before any is built, the ones that lose work first.
- **Acceptance, when it runs:** 119 of 119 carry a state (fixed, ruled out by him, or parked with its reason).

### 3.2 — The parked audit of Write and Home — PARKED: his, not at this juncture — FOLDED into plan 77 W2
- Plan 67's group (2.1 to 2.3: the New folder prompt, the folder header's icon) and plan 64's check that fxr owns its shape.

### 3.3 — The line effects of the LogoShapes tickets — PARKED: his, not at this juncture — ✅ built in plan 76 W4
- `lobby/inbox/LogoShapes.md`, `LogoShapesReorganized.md`: the Tuner half is built (plan 73), the line effects are not. Both tickets stay as they are.

### 3.4 — The Atlas cube pattern generator — PARKED: his, not at this juncture — ✅ built in plan 76 W5
- `lobby/inbox/AtlasCubePatternGenerator.md`, not read into a plan yet.

### 3.5 — The bumps owed — PARKED: his, not at this juncture — ✅ built in plan 76 W2
- kol-component 0.381.0 to 0.383.0, kol-theme 0.227.0 to 0.229.0, and the six answered kol-ds-ui tickets whose cleanup here follows the bump (Tooltip, Dropdown under its button, the text fields, the two accents, the chevrons, the folder prompt).

## W4 — What leaves the tree has no sorting

Raised 2026-11-29, his. Points verbatim: *"there is no good way to shift through whats trash and whats not"*, *"the way the folders also are labeled is completly backwards, because it doesnt naturally ascend or descend"*, *"literally just sequencing the folder prefix, much simpler"*, *"shouldnt some gitignored folder hold tmp retired AND screenshots?"*, *"make _local/ with retired tmp screenshots and trash, trash stays empty until its talked about"*, *"screenshots is for me. because I dont search through 50 tmp folders to find some reference agents mentions"*.

The cause for all of W4: one folder, `_tmp/`, takes everything that leaves the tree, so retired code he wants to keep (about 10 MB) sits among walk pictures and test output (about 2.4 GB) under names that say neither which kind a folder is nor, within a day, which came first. Read today: 134 folders in `_tmp/`, 83 files in `_screenshots/`.

### 4.1 — One local folder, four kinds — ✅ built 2026-11-29
- `_local/` at the root, one line in `.gitignore`, holding `retired/`, `tmp/`, `screenshots/` and `trash/`. `_tmp/` and `_screenshots/` cease to exist at the root.
- `retired/`: code, assets and docs taken out of the tree, kept. `tmp/`: scratch of a task (briefs, notes, walk output, agents' working pictures); may be emptied without looking. `screenshots/`: only what is shown to him, one flat numbered list, nothing else ever. `trash/`: empty until he has said so for a thing; the agent moves it there, emptying it is his.
- A folder in `retired/` and `tmp/` is named `NNN-<what>`, a sequence of its own per folder, next number up; no date in the name (the file dates carry it).
- A one-page `_local/README.md` says the four kinds and the naming, so any agent or he can read the rule where the folders are.
- **Acceptance:** `_tmp` and `_screenshots` at the root: 0; `_local/` holds exactly the 4 folders and the README; `.gitignore` names `_local/` and no longer `_tmp/` or `_screenshots/` (git sees 0 new files: he checks, the agent does not run git); every name in `retired/` and `tmp/` matches `^\d{3}-`, with no gap and no repeat in either (a script reads it); `trash/` holds 0 entries.

### 4.2 — The 134 are sorted — ✅ built 2026-11-29
- The determination, written as a table in `_local/README.md`'s companion `_local/SORTED.md` before anything moves: each of the 134 with its kind (retired, tmp, mixed) and one line on why. Read 2026-11-29: about 55 retired (source code, no pictures: `local-editor`, `old-chrome`, `docs-retired`, the single-component ones, the fonts), about 70 scratch (walk, verify, audit, playwright, check, shots, `growth` at 1.2 GB, `loader`, `kol-images`, `generate-match`), 6 mixed (`plan10`, `plan59`, `plan60`, `plan61`, `plan64`, `plan73`, about 690 MB).
- Retired folders move to `retired/`, numbered in the order of their old dates. Scratch moves to `tmp/` the same way. A mixed folder is split: its retired code (its `retired/` subfolder, or the source files it holds) to `retired/`, the rest to `tmp/`.
- The 83 screenshots move to `_local/screenshots/` with their numbers unchanged.
- Nothing goes to `trash/` and nothing is deleted in this phase. The scratch he has already called trash by kind (walk pictures, test frames) is listed at the foot of `SORTED.md` with its size, for his word.
- **Acceptance:** 134 of 134 old folders appear once in `SORTED.md` and exist at their new place (0 missing, 0 left behind); the file count and total bytes under `_local/` equal those of `_tmp/` plus `_screenshots/` before the move (2 numbers, 0 apart); 0 folders in `retired/` hold a `.png`, `.jpg`, `.webm`, `.mov` or `.mp4` that came from a walk (a script lists them; a retired asset is allowed and named in `SORTED.md`); 83 of 83 screenshots present under their old numbers.

### 4.3 — Everything that pointed at the old places points at the new — ✅ built 2026-11-29
- The rule as agents read it: retire to `_local/retired/`, scratch in `_local/tmp/`, pictures for him in `_local/screenshots/`, `trash/` only on his word. Written where this repo's agents take it from: `.kol/llm-context/AGENT-CONTEXT.md`, the gates and working-here docs in `docs/operations/`, and the two memories that name the old folders.
- Repointed: `scripts/generate-match.mjs`, the docs that name `_tmp/` or `_screenshots/` (11 files), and `scripts/docs.check.mjs` if it knows either path. Comments in `src/` that cite a `_tmp/` path as history (51 files) are left as history, except where code reads the path.
- Old plans and session logs are records and are not rewritten.
- **Acceptance:** 0 uses of `_tmp/` or `_screenshots/` as a live path in `scripts/`, `package.json`, `src-tauri/` and `docs/` (a grep, with dated History lines exempt); 0 code in `src/` that reads either path; `pnpm build`, `pnpm checks`, `pnpm docs:check` green.

### 4.4 — The same in his other repos: ruled 2026-11-29, see W5

### 4.5 — Zipped to another drive — PARKED: needs his ruling on the drive and how often; not part of the close — FOLDED into plan 77 W6
- `retired/` as one archive per repo on the other drive, and what happens to `retired/` here afterwards (kept, or emptied to `trash/`). Needs the drive's name and his word on how often.

## W5 — The rule is written in dotfiles, and it says `_tmp/`

Raised 2026-11-29, his: *"lets make this the new _tmp rule for repos? so _local goes to git ignore and all that"*, then *"dont dictate dotfiles you pawn just send the ticket"*.

### 5.1 — The ask is filed to dotfiles — ✅ filed 2026-11-29
- One ticket, `~/.dotfiles/lobby/inbox/local-folder-replaces-tmp.md`, with its ledger row: his ask, fxr's build as the reference (`_local/README.md`, `SORTED.md`, the sorter at `_local/retired/077-tmp-sorter/`), and where the old rule is written. What dotfiles does with it is dotfiles' call.
- **Acceptance:** 1 ticket in the dotfiles inbox, 1 row in its ledger, 1 stub in fxr's outbox with its row. Met.

## Settled without him (open to his word)
- **W1 before the Mac app.** The frozen sims are the reason for the screen recording, and the fix is in the app's own code. The Mac app then makes the render long, large and in ProRes.
- **`ffmpeg` as a sidecar,** not Apple's encoder through Rust: one known tool, every codec, and `ffprobe` to check the result.
- **No sound.** A render is picture only, as the bake is.
- **Monitor, Type's Animate and the Tuner are out.** This is the Editor's render, which Labs and the Randomiser share.

## PARKED
- **Signing, notarising and updates** for giving the app to anyone else: needs a paid Apple developer account. Not until he says.
- **Files on disk** (open, save, double click a `.fxr`), native menus, offline media: not what he asked for now.
- **Monitor's offline record on the same clock:** after W1 has run in the Editor.

## Order
1.1 → 1.2 → 1.3 → 2.1 → 2.2 → 2.3 → 2.4. Then W4: 4.1 → 4.2 → 4.3; W5: the ask is filed to dotfiles; 4.5 (the zip) waits on his ruling. W2 starts when Rust and Xcode are on the machine; W1 does not wait for them.

---

## Results — 2026-11-29

Notes: `_tmp/2026-11-29-plan75/notes/` (`w1a`, `w1b`, `w1c`, `w2a`, `w2b`, `w2c`).

- **1.1** `src/editor/params/clock.js` is the one clock; the transport's `t` comes from it in a render. Direct reads of `performance.now`, `Date.now`, `requestAnimationFrame` in the four folders: 0 in 306 files, from 70 in 21 (`clockReads.check.mjs`). Frame 30 equal across two renders: 564 of 564 generative presets and 163 of 163 filters and kinetic. Free-running presets: 156; frame 30 differs from 31 on 151. The 5 that hold do so by design (life-game steps every third frame, optic-rd-spots and optic-rd-violet settle, pen-08-quadtree finishes packing, gl-trails over a still photo). Live rate on 5 presets within 0.2 fps of before. 7 unseeded `Math.random` sites that drew frames are seeded.
- **1.2** A readiness registry in the clock; every host that draws to a canvas or shows a clip reports its frame. Fixed waits in the render path: 0 (`render.check.mjs`). 120 frames of a file with one of each kind: 0 blank, 0 equal to a neighbour. Under 6 times CPU slowdown: 120 of 120 hashes equal.
- **1.3** `render()` in `render.js` is the one seek and encode loop (1 by the check); `onExportWebm` and `seekVideos` are in `_tmp/2026-11-29-plan75/retired/`. 10 s at 60: 600 frames, 10.000000 s in `ffprobe`. A clip at second 2 and second 4: 0 frames off. Cancel pressed in the window: 1 frame after the press, transport back, a second Export whole. A still at Preview Half equals Full. Reaction diffusion rendered twice: byte-equal files. Pictures `_screenshots/146`, `147`.
- **After 1.3, a fault found and fixed:** a render drew each plain 2D loop twice, so sims that step per draw ran at double speed. The export now copies the loop's own canvas, raised to the export's size for the render. Live canvas after 30 clock steps against render frame 30: 156 of 156 equal.
- **2.1** `src-tauri/` (Tauri 2.12), `pnpm mac` (starts its own server on 5179), `pnpm mac:build` gives `src-tauri/target/release/bundle/macos/FXR.app` (27 MB). The command line tools were enough; full Xcode was not needed. Self-report on the release app, rerun after the last change: opens to `#/home/start`, 0 console errors, 11 of 11 screens mount, 5 of 5 presets draw. Web `dist/`: 0 files with Tauri code.
- **2.2** The Export window in the app: Codec (PNG sequence, ProRes 4444, H.264, WebM), Folder, Scale to 8, time left, Show in Finder. In the browser the window is unchanged (0 of 577,280 pixels). Real file (a sim, a GL engine, a clip, kinetic type) at 2160 by 2700, 60 fps: 3,600 PNG frames written, memory peak 1,728 MB then 950 to 1,230 MB. ProRes, 600 frames: ProRes 4444, 60 fps, 10.000000 s, alpha 0 outside the layers. H.264, 600 frames: High, yuv420p, 10.000000 s, decodes in the system's own framework. Scale 8 (8640 by 10800): 24 of 24 frames, 0.81 s a frame, peak 4,350 MB.
- **2.3** Minimised against shown, 600 frames: 600 of 600 equal by SHA-256. A queue of 3 with the second cancelled at frame 20: first 60 of 60, second stopped, third 60 of 60, in order. Dock progress and an activity assertion while a render is open.
- **Found in the lead's walk and fixed:** Labs and Morph, where the sims live, could not reach the render (their Export button wrote a PNG). It now opens the Export window. Labs, Length 2, Rate 60: 120 frames, 2.000000 s. In the built bundle: two renders of a packing sim byte-equal, 60 distinct frames.
- **Gates at the close:** `pnpm build` green, `pnpm checks` green (34 files), `pnpm docs:check` 0 findings on 130 docs. Built web app walked: 12 screens, 0 console errors; Labs plays and pauses on the wall clock as before.
- **Docs:** `docs/documentation/10-export/` revised whole (`06-clocks.md` rewritten), the transport, effects render, media and storage docs corrected, new `docs/operations/06-the-mac-app/INDEX.md`.

**Not met, or short:**
- **App against Chromium, vector file:** 0 of 30 frames equal by hash. Safari's engine draws edges differently (up to 64 levels on anti-aliased edges, 1 level on a half-transparent fill). A render in the app is repeatable in the app, not identical to the browser's.
- **ProRes against the PNG:** 2 levels at hard edges (604 of 23.3 million values over 1), the line said 1. ProRes is lossy; the PNG sequence is the exact one.
- **Speed on the real file at 2160 by 2700:** 3.5 to 4 frames a second shown, about 1 hidden. A 60 s render at 60 is 15 to 20 minutes shown.
- **The films were proven at 600 frames, not 3,600,** for disk space; the PNG sequence ran the full 3,600.
- **The queue takes the open file's frames only.** A render reads the layers on the stage, so the stage shows `Rendering…` and edits during a render are not safe.
- **A clip in a render is decoded from its file,** so its colours differ from the canvas by a few levels on an untagged clip. Timing is exact.
- **Not seen on screen by anyone:** the Dock bar, Show in Finder, and the app's own window (the agents have no screen capture permission; pictures 148 and 149 are the web build with the app's controls shown). `_screenshots/145` was not taken.
- **Not proven in the app:** a synced file's `/media/` picture, sign-in and sync (the built app needs `VITE_FXR_API` set at build), stills by download, `window.open` (the Output page, SVG previews). The screen eyedropper does nothing in the app.
- **`ffmpeg`:** the app uses Homebrew's on this machine. To ship one inside the app: `pnpm mac:ffmpeg <path to a static arm64 ffmpeg>`, then `pnpm mac:build`.
- **5 free-running presets hold still between two frames** by their own design (listed under 1.1).
- **Disk:** 27 GB of proof frames sit in `_tmp/2026-11-29-plan75/` (24 GB in `w2c/`), and `src-tauri/target/` is 4 GB. Nothing was deleted; they are his to remove.

**Calls made without him:** a render starts a new epoch, so sims on screen restart when it begins; stop and rewind now reset the GL engines too; sims with no seed take one from the layer's id; Length is one field, empty means one loop; the app icon is the FXR lettering from `public/touch-icons/`; abort leaves the partial file on disk; H.264 at CRF 16; PNG numbering starts at 00001; Labs' and Morph's Export button opens the window (Export PNG stays in the wave mark's menu).

### W4 — 2026-11-29

- **4.1** `_local/` holds `retired/`, `tmp/`, `screenshots/`, `trash/`, `README.md` and `SORTED.md`. `_tmp` and `_screenshots` at the root: 0. Names in `retired/` (76) and `tmp/` (66) all match `NNN-`, no gap, no repeat. `trash/`: 0 entries.
- **4.2** 134 of 134 old folders are in `SORTED.md` and at their new place: 70 retired, 58 scratch, 6 mixed and split (their `retired/` folders kept apart). Files and bytes before and after: 23,323 and 2,426,186,040 both times, 0 apart. The 82 current screenshots are in `screenshots/` under their old numbers; the 65 superseded ones that sat in a `_tmp/` inside it are `tmp/066-superseded-screenshots/`, so `screenshots/` is flat.
- **4.3** Repointed: `scripts/generate-match.mjs`, 10 docs, `AGENT-CONTEXT.md`, `ARCHITECTURE.md`, two memories. Every `_local/…/NNN-` path named in the docs and context exists (0 missing). Gates: `pnpm build`, `pnpm checks`, `pnpm docs:check` green.

**Not met, or short:**
- `.gitignore` gained `_local/` but still lists `_tmp/` and `_screenshots/`, against 4.1's line: a stray one made by habit (his global rule still says `_tmp/`) would otherwise be committed.
- 7 folders in `retired/` hold pictures (44 files): old app icons, a component's two reference pictures, and `010-kol-images` (27 pictures, 108 MB, taken for retired assets, not walk output). Named in `SORTED.md`.
- The split of a mixed folder is by its `retired/` subfolder only. Source copies inside `plan10`, `plan59` and `plan61` are package copies and build baselines, so they went to `tmp/`.
- 51 files in `src/` cite an old `_tmp/` path in a comment as history; left as they are. `src/generate/lineSwell/spec/build.mjs` reads a `_tmp/` path in kol-ds-ui, not here.
- Old plans, session logs and handoffs still name the old paths; they are records. `_local/tmp/065-moved-map/moved.json` maps every old path to its new one.
- `tmp/` is 2.3 GB, all scratch; the largest are listed at the foot of `SORTED.md` for his word. Nothing is in `trash/`.
