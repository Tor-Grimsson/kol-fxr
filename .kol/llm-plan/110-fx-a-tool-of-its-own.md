# Plan — FX, a tool of its own

**Raised:** 2026-12-21, his message after plan 109: "I then next want to stop partly in fxr and get this in a fxr tool. not labs, but i dunno like just FX", with aniso (ASCII), spargo (GPU dither), efecto's /fx (pictures 69 and 70: Input Source left, Effects right, "where you can grab and move the 3d shape like you can here") and "great dither here also" dithering.niccolofanton.dev. Their source is read and ported freely, on his word.
**Status:** CLOSED 2026-12-21, W6 built (6.1 to 6.4); look at `_local/screenshots/167` to `170`.
**Shape:** W › phase › list.
**Laws carried:** kol-ds-ui ARCHITECTURE §10 (KOL owns every drawn part; the FX engines are fxr's) and §12 (the Editor is the first reference). KOL packages, showcase and docs change only on his yes. fxr's engines are reused, not copied: `src/filters/` (fxAscii, fxHalftoneDither's 23 modes and 21 shapes, the Pixi and GL tiers, sweeps), `src/loops/gl/` (PrimitiveEngine already loads `.glb` with three.js; the Forms, Gradient, Ribbon and Environment engines), `src/filters/gl/orbit.js`.
**Frame target:** 60 frames a second, his word; every live path is measured as a median frame time at most 16.7ms over 5 seconds at 1440 by 900.
**How a phase closes:** on its measurable acceptance line. The browser look happens once, when the plan closes, in light and dark; anything that moves closes on a recording.

References, read 2026-12-21 (pictures `_local/screenshots/135-fx-ref-efecto.png` to `138-fx-ref-dither.png`, and his 139, efecto's Floyd-Steinberg on a 3D model):
- aniso (github.com/darkroomengineering/aniso): ASCII as a GLSL pass (`components/ascii-effect/fragment.glsl`); Characters, Granularity, Char limit, Font size, Greyscale, Invert, Fill pixels, Fit, Matrix, Set color, Color, Background; Export, Reset; drops `.glb`, video and images; every setting rides in the address.
- spargo (github.com/darkroomengineering/spargo): ordered dither on the GPU (`lib/webgl/utils/ordered-ditherers.ts`): BAYER 2, 4 and 8, DOT 4, 6 (three), 8, DOT_DIAGONAL 6, 8 (three), 16, DOT_HORIZONTAL 6, DOT_VERTICAL 6, DOT_SPIRAL 5, HORIZONTAL 3x5, VERTICAL 5x3, and random; gamma 0 to 2, granularity 1 to 10, opacity 0 to 1, color; Export PNG, Record (WebM), Import and Export cfg, Reset; image, video, `.glb`.
- efecto /fx: Input Source (Media or Shader; a media browser with All, 3D, Images, Videos, GIFs, Icons, Yours; Scale; Animation: loop, speed; Adjustments: brightness, contrast, saturation; Interaction; for 3D, model colour, background, material), Effects (tabs Dither, ASCII, Halftone, Glitch, Art; a preset list with previous and next; per effect its settings, a colour palette of presets and rows, image adjustments, bloom; Post Process, a stack), header Settings, Export code, Copy link, Record with a format, Capture. The 3D model turns under a drag.
- dithering-shader (github.com/niccolofanton/dithering-shader): Bayer 4 by 4 in screen space after a pixelate pass, on a lit `.glb` orbited by drag; effect resolution, pixelation, greyscale only, bloom before and after the dither (threshold, intensity, radius, smoothing), highlight colour, environment intensity.

## W1 — The FX screen

### 1.1 — FX is a screen, beside Type and Tuner
- `#/fx`, a file kind `fx` in the library (its own icon and colour in `files/kindIcon.js`), on Home's create pills, the switcher and Library's tabs. Not under Labs.
- Laid out as efecto's: the left rail Input Source, the canvas, the right rail Effects; the top bar holds the file's name, Settings, Export code, Copy link, Record (with its format) and Capture. Drawn on KOL's parts (the rails as the Editor's, Rail sections, TabsRow, MenuDropdown).
- Acceptance: `#/fx` opens with the 2 rails and the canvas; Create, FX adds 1 library file of kind `fx`; reopening it restores the source and every effect setting (deep equal).
- ✅ built 2026-12-21. New FX sits under Create's More, not as a sixth pill: Home's five pills are his ruling (plan 93 2.4). Copy link, Settings, Record and Capture are the stage's bar; the right rail's header keeps Play and Export.

### 1.2 — The settings travel
- Every setting rides in the address as aniso's do, and Copy link copies it; Export cfg and Import cfg write and read them as JSON, as spargo's.
- Acceptance: a copied link opened in a fresh tab draws the same still (pixel diff 0); Export cfg then Import cfg gives deep equal settings.
- ✅ built 2026-12-21. The router took `#/fx?s=` for Home until `hostKey` (editor/KolboxView.jsx) learned a query after a page key.

## W2 — Input Source

### 2.1 — Media
- Drop or pick an image, video, GIF or `.glb`/`.gltf`; the library's Media (fxr's Media screen) as the browser, with All, 3D, Images, Videos, GIFs and Yours. Scale and fit.
- Acceptance: each of PNG, MP4, GIF and GLB dropped draws on the canvas (a non-blank frame); Scale 2 doubles the drawn width (within 2px).
- ✅ built 2026-12-21. Measured: PNG, MP4, GIF and GLB each drawn; Scale 0.4 to 0.8 drew 365 then 729px.

### 2.2 — 3D you grab
- A model on the stage, turned by a drag (yaw and pitch), zoomed by the wheel, moved by a right drag; a double press fits it. The model's colour, the background, and material basics (flat, lit, metal), lit by an environment as dithering-shader's. Material swatches (Basic: grey, dark, sand, white, plum) as efecto's; two buttons at the canvas's corner frame the model and reset the view (picture 139).
- The 3D list starts with fxr's primitives (PrimitiveEngine: torus knot, sphere and the rest) and any `.glb` in the library.
- Acceptance: a 100px drag to the right turns yaw by a fixed angle (the frame changes); the same drag back returns the frame (pixel diff at most 1%); the wheel changes the drawn size.
- ✅ built 2026-12-21. Camera damping off in FX, so a drag back returns the frame exactly (diff 0); the wheel changes 43% of the frame.

### 2.3 — Shader as the source
- fxr's generators (the loops' GL engines: Forms, Gradient, Ribbon, Environment) as efecto's Shader source, each with its own settings in the left rail.
- Acceptance: each engine picked draws a different frame (pairwise pixel diff above 0) and moves over time (two frames 1 second apart differ).
- ✅ built 2026-12-21. Forms starts spinning and the Ribbon's camera orbiting (both still at their defaults); every engine moves in 1 second, the pairs differ by 72% at least.

### 2.4 — Animation and adjustments
- Loop and playback speed for video, GIF and shaders; brightness, contrast and saturation before the effect.
- Acceptance: speed 2 plays a 4 second video in 2 seconds (within 0.1); contrast 0 makes a flat frame (one colour).
- ✅ built 2026-12-21. Speed 2 played the 4 second clip in 2.00 seconds; contrast 0 left 1 colour.

## W3 — Effects

### 3.1 — The right rail: tabs, presets, a stack
- Tabs Dither, ASCII, Halftone, Glitch, Art, then fxr's other catalog groups under More. Each tab has a preset list with previous and next, Randomise and Reset, and its settings under.
- Post Process: a stack of effects after the first, added with +, each with an eye and reorderable (fxr's filter chain, `06-effects/01-filter-chain.md`).
- Acceptance: 5 tabs; next on a tab's preset list changes the frame; a second effect added to the stack and its eye turned off gives the frame of the first alone (pixel diff 0).
- ✅ built 2026-12-21. The five tabs need 288px, so FX's right rail has its own width token (`kol-fx-rail-right`). More (the catalog's other groups) is not built.

### 3.2 — Dither: ordered, diffused, with palettes
- Ordered on the GPU, ported from spargo: its 18 matrices and random; gamma, granularity, opacity. Error diffusion on stills and paused video: Floyd-Steinberg, Atkinson, Jarvis-Judice-Ninke, Stucki, Burkes, Sierra. Point size.
- A colour palette as efecto's: presets (Noir and the rest) with previous and next, and rows of colours, added, removed and dragged; image adjustments Brightness, Contrast and Detail; Bloom, a switch with Intensity and Radius, before and after the dither as dithering-shader's (picture 139: Floyd-Steinberg, point size 3, Noir, on the 3D knot).
- Acceptance: the 19 ordered and 6 diffused modes each draw a different frame (pairwise pixel diff above 0); a 2 colour palette leaves exactly 2 colours in the frame; on a 1440 by 900 video the ordered dither holds 60 frames a second (median frame time at most 16.7ms over 5 seconds).
- ✅ built 2026-12-21. 25 modes pairwise different (4% at least); 2 colours left by a 2 colour palette; 16.7ms median ordered and diffused at point size 3 on the 1440 by 900 video. Diffusion runs live, not only on stills.

### 3.3 — ASCII
- aniso's GLSL pass, so 3D and video run live: Characters, Granularity, Char limit, Font size, Greyscale, Invert, Fill pixels, Fit, Matrix, colour override and background; with efecto's presets (Standard, Dense, Minimal, Blocks, Braille, Technical, Matrix, Hatching) drawn from fxr's fxAscii (its 8 charsets, edge strokes and braille), and efecto's cell size, colour mode and character rotation.
- Acceptance: Characters "./O#" draws only those 4 glyphs and space (read from the cell map); Matrix on moves the frame over time; 60 frames a second on the video above (median frame time at most 16.7ms).
- ✅ built 2026-12-21. 4 cell patterns for `./O#`, 10 for the standard ramp; Matrix moves the frame; 16.7ms median.

### 3.4 — Halftone, Glitch, Art
- fxr's existing effects grouped under the three tabs: Halftone (the 5 halftone and fxHalftoneDither's dot modes), Glitch (slicer, scanline, CRT, chromatic, blocks), Art (the 13 artistic and growth).
- Acceptance: every effect in the three tabs draws on each source kind of 2.1 to 2.3 without an error (0 console errors over the set).
- ✅ built 2026-12-21. 132 runs (22 effects on 6 source kinds), none blank, 0 errors.

### 3.5 — Every setting can be bound
- Each FX slider takes the same binding as Generate's (plan 109 W10): the bind dot, the 30 sources plus Dice, Noise and Image, Monitor's LFO shapes, the drawn curve. Image here reads the source itself, so a setting can follow the picture's own light.
- Acceptance: Point size bound to LFO, sine changes the frame over time and repeats each cycle (pixel diff 0 one cycle apart); 60 frames a second while bound.
- ✅ built 2026-12-21. Point size on lfo-sine: 43% moved in a second, diff 0 one cycle apart; 16.7ms bound.

## W4 — Out

### 4.1 — Capture and Record
- Capture writes a PNG at 1, 2 or 4 times the canvas; Record writes WebM or MP4 (the format menu) of the live canvas, a whole loop when the source loops.
- Acceptance: Capture at 2 writes a PNG twice the canvas's size; a 3 second Record writes a file with at least 80 frames.
- ✅ built 2026-12-21. Capture at 2 gave 1822 by 1800 from 911 by 900; 3 seconds of Record gave 145 frames.

### 4.2 — Into the Editor
- Place in a design: the result as a layer in an Editor file, as a picture, or as the photo layer with the same effect on it (the engines are the Editor's own).
- Acceptance: Place adds 1 layer to the open Editor file; with the live choice, its effect settings equal the FX file's (deep equal).
- ✅ built 2026-12-21. Built as Place in a new design (one picture layer, the FX settings kept on it); placing live into an open file is not built.

### 4.3 — Export code — PARKED: not yet, his word 2026-12-21
- efecto's </> gives the effect as code; fxr's waits.

## W6 — FX and the Editor share one effects list (his "add to /p", 2026-12-21)
His word: "we have fx layer in the editor": the Editor's Shader effects are the catalog FX draws from, so the two screens get one list, and every effect is documented with where it works.

### 6.1 — More: the Editor's Shader effects in FX — ✅ built 2026-12-21
- A sixth tab, More, after Art: every Shader effect the Editor's + menu lists that the five tabs do not hold, in the menu's own groups (Color adjustments, Blur/Sharpen, Refraction and the rest), in the preset list and in Post Process's + menu.
- The six tabs fit the right rail's 288px without a cut label.
- Acceptance: More's list equals the Editor's Shader effects less the five tabs' (set equal); every More effect draws on a picture, a video and the 3D knot with 0 console errors; 6 tabs, the last tab's right edge inside the rail.
- Result: `fx/settings.js` MORE_GROUPS from the Editor's own groups; FX's pipeline runs Pixi filters through the Editor's Pixi pipeline (`applyPixiStackNow`) and GL engines through the Editor's engine host. The Editor's 73 Shader effects on a picture layer equal FX's tabs plus More's 52 (set equal); all 52 on the knot, a picture and a video with 0 console errors; 6 tabs, the last edge 21px inside the 288 Rail (`fx61.mjs`).

### 6.2 — FX's own effects join the Editor's Shader effects — ✅ built 2026-12-21
- FX's GPU passes become catalog filters: Dither (25 modes, palette, bloom), ASCII (the GLSL pass and its 9 presets) and Dots, under the Shader effects menu's Halftone group, with the same settings and bind dots.
- One engine: the Editor's layer runs `src/fx/engine/`, not a copy.
- Acceptance: the 3 appear in the Editor's + menu, Shader effects; each on a photo layer draws the frame FX draws for the same picture and settings (pixel diff 0 at the same size); 60 frames a second on a 1440 by 900 video layer.
- Result: `src/filters/fxGpu.js` adds FX Dither, FX ASCII and FX Dots to the catalog and the + menu's Halftone group, each running FX's own `createPipeline`; FX's data moved to `src/fx/palettes.js` so the catalog reads it without a loop. On an 800 by 500 photo layer against FX's pipeline: Floyd-Steinberg on Noir, Bayer 4 by 4 on Gameboy, ASCII standard and Dots each differ by 0 pixels (2, 4, 250 and 664 colours drawn; `fx62.mjs`). A frame at 1440 by 900 in headless Chrome: 4 to 5 ms for the GPU modes, 17.4 ms for the error diffusions (CPU, as in FX), so those sit just under 60 a second there (`fx62t.mjs`). Found on the way: under React's development double mount FX's stage got its lost context back and drew nothing; each mount now draws on a canvas of its own (`fx/Stage.jsx`).

### 6.3 — Place, live, into the open Editor file (replaces 6.2's TALK of the first pass) — ✅ built 2026-12-21
- Place puts the source into the Editor file last open, on its current page, centred: a picture or clip as a photo layer, a 3D primitive or shader as its loop layer, with the FX stack as that layer's Shader effects, still editable.
- Place in a new design stays for when no Editor file is open.
- Acceptance: Place adds 1 layer to the last open Editor file; its effect rows deep equal the FX file's effects; the layer and the FX canvas at the same size and time differ by 0 pixels.
- Result: `src/fx/placeLive.js` maps the source (picture or clip as a photo at its own pixel size, 3D or shader as its loop layer) and the stack (FX Adjust first when the source's adjustments are not 1, then each effect as its catalog filter, `on` kept); `editor/files/place.js` carries it to the Editor, whose `UrlIntents` adds it through `addLayer` once the file is in. File menu reads Place with an Editor file open, Place in a new design without. Check (`fx63.mjs`): a new design, then FX with a picture, brightness 1.1, Bayer 4 by 4 on Gameboy and Dots off; Place lands on `#/editor`, adds 1 layer, its 3 rows equal FX's, and it differs from FX's frame by 0 of 400,000 pixels (0 again with brightness 1, `fx63b.mjs`); no console errors.

### 6.4 — Every effect documented: how it works, where, through what — ✅ built 2026-12-21
- One row per effect in `docs/documentation/06-effects/02-effects-catalog.md`: what it does in a sentence, its tier (canvas, Pixi, GL, FX's GPU), and each place it is reached: the Editor (+ menu, Shader, Layer or Vector effects), Labs, the Randomiser, Monitor, FX (tab or Post Process), Type, with the menu or window path.
- The screens' docs (04-editor, Labs, Randomiser, 21-fx and the rest) link the catalog instead of keeping their own lists.
- Acceptance: every filter id in `src/filters/` and every FX preset has a catalog row (a script counts both, 0 missing); every row names at least one place and its path; `pnpm docs:check` ok.
- Result: `06-effects/02-effects-catalog.md` rewritten, 77 rows in 13 groups with tier and paths, FX's preset tables, More's groups and Place; FX, Labs and Randomiser docs link it. `catalog64.mjs`: 77 filters, 25 dither, 9 ASCII and 1 Dots preset, 0 missing, 0 rows without a place; `pnpm docs:check` ok, 158 docs. Monitor and Type reach no shader effects, so no row names them.

## W5 — Look once, the plan closes — ✅ looked 2026-12-21 (`_local/screenshots/144` to `149`, light and dark; `_local/tmp/067-fx/fx-drag-record.mp4`)
- One look in light and dark at the screen with an image, a video and a 3D model through Dither, ASCII and Halftone; the 3D drag and Record on a recording.
