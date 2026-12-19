# Plan — A picture into every Labs tool

**Raised:** 2026-12-17, the user. Points verbatim:
- P1 *"can we also make accessible the tools that came from the artifact? generate or upload image to piano or dither etc. its in fxr, but would be cool in labs?"*
- P2, same day, on the draft: *"but it could be animated as well is what im saying too? the swells?"*

**Status:** BUILT — 2026-12-17, every phase. Not tried on a real iPhone.
**Reviewed:** 2026-12-17 against the code and the engine (Fable 5.2). Corrected: 1.1, 2.1, 2.2, 3.1 to 3.5, 4.1.
**Order:** 1.1, 2.1, 2.3, 3.1, 4.1 (the swells, whole), then 2.2 and 3.3 (Generate), then 3.2, 3.5 and 3.4.
**Shape:** W › phase › list.
**Laws carried:** fxr owns its engines, KOL owns what is drawn (ARCHITECTURE §2); the canvas's names, ranges and defaults stay as they are; a piece with no picture draws exactly as today; a saved file opens as it did; docs corrected in the same change (`docs/documentation/05-generative/06-generate-styles.md`, `20-navigation/02-making-in-labs.md`).
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording.
**Beside plan 103:** its stills, search and star (8.3, 8.4) cover these tools with no extra work.

## What is in Labs today

| Tool | In Labs | With his own picture |
|---|---|---|
| Line Swell: Upload, Relief, Inverted, Warp, Radial, Moire, and Swell in part (2.1) | Yes | No: they draw a lit ball or a library mark |
| Line Swell: the two Piano shapes and the other line marks | Yes | No: shapes and letters only; the engine would draw a picture for four of them today (2.1) |
| Generate: the dot, line, dither, stipple, mosaic, ASCII and symbol styles | Yes | No: Source lists Image, and it draws blank |
| Effects: Dither, Halftone, ASCII and the rest | Yes | Yes |

The cause is one: Labs holds one layer. The Editor's tools read the picture from a photo layer beside them, and in Labs there is none (`src/generate/lineSwell/labs.js`: "Labs reads no photo or outline").

---

## W1 — The piece carries its picture (P1)

### 1.1 — One picture on the one layer — ✅ built 2026-12-17
- A Line Swell or Generate piece in Labs keeps its picture on itself (`picture`: the address, and how it sits in the frame), read by the sampler the Editor has (`editor/generate/useGenerateImage.js`, `photoSampler`). No second layer, no second sampler.
- The canvas, the export, Preview and the Randomiser tab all draw from it. A saved file keeps the picture inside, as a photo layer's does (`inlineMedia`).
- Changing to another kind of piece replaces the layer (`labs/useLabsLayer.js`), which would drop the picture, so the catalog carries it over as it does an effect's photo today (`carriedSource`, `labs/useCatalog.js`).
- A fitted picture leaves empty ground at its sides, and the sampler reads that as black, which the swells draw thickest. Outside the picture reads as no ink: light for the swells, dark for Generate.
- The loop keeps its last drawing by its settings (`labs.js`, `key`): the picture and its place join that key.
- The picture stays when the tool changes, so one photo walks through Piano, Dither and Dot screen; Effects hands its photo over and takes it back.

**Acceptance:** a white picture fitted inside a wider frame draws no more ink than the same picture filling it; with one test picture, the Upload board's path in Labs equals the Editor's for the same box, point for point within 0.01 px; a saved file opened with its first address gone still draws it; changing Piano to Dither to Dot screen keeps the same picture; every Labs preset with no picture draws byte-identical to before (the existing checks).

## W2 — The tools take it (P1)

### 2.1 — Line Swell, Piano included — ✅ built 2026-12-17
- The boards that read an image (Warp, Radial, Moire, Upload, Relief, Inverted) read the piece's picture in place of the lit ball.
- Swell keeps its Source choice, and the other thirteen marks get the Source choice Swell has, Shape or Image. Run on two test pictures (2026-12-17), they fall in three:

| Marks | With a picture today | What it takes |
|---|---|---|
| Piano shape half, Telescope, Taper, Dash | Follow it | The Source choice alone |
| Piano shape, Swell | Same drawing for any picture: both start with Keys on, and the keys are random lengths between the shape's ends (`engine/core.js`, `s.keys`) | A rule of fxr's: on a picture, dark draws the full block, mid the narrower one, light the hairline. It sits in the keys' code, so both get it |
| Blinds, Sun, Steps, Keys, Hex, Ridge, Glyph, Pulse | Same drawing for any picture: their settings carry no contrast, so the field comes out empty | Contrast and Steps added to their panels while Source is Image, at the Upload board's defaults |

- One that still reads as noise from a portrait keeps shapes only, and is named here.

**Acceptance:** with Source on Image, each offered board's path differs between two test pictures and is not blank; with Source on Shape it is byte-identical to before.

### 2.2 — Generate's styles — ✅ built 2026-12-17
- Source, Image reads the piece's picture. With none yet, picking Image asks for one in place of drawing blank.
- Run on a test picture over all 60 presets (2026-12-17): Line screen, Dot screen, ASCII, Stipple and Mosaic follow it on every preset, Symbol grid on 6 of 7. Radial array lists Image and follows it on none of 10, because it reads a picture only with Width by field on: picking Image turns that on.
- Stripe array and Tiling read no field and do not offer it.

**Acceptance:** each style that lists Image draws at least 0.5 % of the frame from a test portrait, and follows it: bright and dark halves differ in ink by a factor of 2 or more.

### 2.3 — The picture's row in the rail — ✅ built 2026-12-17
- At the top of both tools' settings: the picture small, with Upload, Library and Remove, the same card Effects has (`EffectSourceCard`, `pickMedia`). On a phone Upload opens the photo library and the camera.
- Under it how the picture sits: fit or fill, and its place and size. Line Swell's panel is KOL's, so the row stands above it.

**Acceptance:** on a desk and at 390 a picked file draws within 1 s; Remove returns the piece to what it drew before; the row's controls are the size table's on a phone.

## W3 — It moves (P2)

Run on the engine, 2026-12-17: a swell with a Motion section moves when it draws a picture, as it does from a shape. A frame takes 2 to 11 ms on this Mac while the picture stands still, and 15 to 24 when the picture itself changes, since its 800 by 800 field is read again.

| Tool | Motion today |
|---|---|
| Swell, Warp, Radial, Moire, Telescope, Taper, Dash, Piano shape half, Piano shape | Yes, and it works on a picture: one value swings or runs (thickness, shift, angle, keys and more) |
| Pinch, Flow, Rotor, Vortex | Yes, without a picture: they read none |
| Blinds, Sun, Steps, Keys, Hex, Ridge, Glyph, Pulse, Upload, Relief, Inverted | None |
| Generate's styles | None |

### 3.1 — A picture arrives moving — ✅ built 2026-12-17
- The nine that move already keep their Motion section on a picture. Motion starts off on all nine, so a tile from 4.1 opens with one value swinging and Play on; Motion, Off stills it.
- Which value, per tool, is picked by eye from a recording: the first try is thickness on the swells, shift on Piano, bend on Warp, push on Moire, the angle on Radial.

**Acceptance:** each of the nine tiles opens playing; a 4 s loop of each, swinging, has its first frame and the one after its last equal (a run closes only on whole turns, as today); with Motion off two frames are equal.

### 3.2 — The eleven still marks get Motion — ✅ built 2026-12-17
- The same section, controls and clock (`engine/core.js`, the offset that swings or runs one value), on the marks that have none. These marks are drawn by a call that skips the offset (`engine/swell.js`, `vals`), so it is read there too. The three picture boards can also swing Contrast, Amplitude and Effect, so the lines rise out of the picture and settle back.

**Acceptance:** for each of the eleven, every value listed under Motion changes the path at a quarter of the loop, at that control's own starting amount; with Motion off the path is byte-identical to before.

### 3.3 — Generate's styles get Motion — ✅ built 2026-12-17
- The dot, line, dither, stipple, mosaic, ASCII and symbol styles are still by an old rule of plan 52 ("nothing animates unless he asks"); P2 asks. One value swings or runs over the loop, from the same section as the swells.
- Nothing in a Generate piece knows the time today: the canvas draws on a change, its export body takes no clock (`compose/build.js`, `generateBody`), and Export does not count it as moving (`export/render.js`, `moves`). All three take it.
- Measured on this Mac: Tiling 63 ms a frame and a 3 MB path, ASCII 40, Stipple 34, Radial array 12, the rest 5 or under. While playing, the piece is painted on a canvas in place of an SVG path, and those three draw fewer marks; the export stays full.

**Acceptance:** each style plays a closed loop (first frame equals the one after its last); the WebM export of one has the loop's frame count and moves; under Chrome's 4× slowdown Line, Dot, Radial, Stripe, Symbol and Mosaic hold 24 frames a second or more, and ASCII, Stipple and Tiling 12.

### 3.4 — A clip as the picture — ✅ built 2026-12-17
- The picker already lists video. A clip as the picture is read frame by frame at the piece's clock, so Piano or a dither plays over a moving image.
- A changing picture costs the swells 15 to 24 ms a frame on the Mac, too slow for a phone, so the field is read at a quarter of its size while playing and whole in the export.
- The clip's time, trim and loop are the ones a video photo has (`LayerRenderer.jsx`, `seekClip`); the export waits for each seek. An iPhone plays it muted and inline.

**Acceptance:** with a clip that goes from black to white over 4 s, Piano half's ink falls from its first second to its last; the export at 2 s draws the clip's frame at 2 s ±1 frame; under the 4× slowdown Piano half holds 15 frames a second.

### 3.5 — The finger and the bind sources — ✅ built 2026-12-17
- Line Swell has no tabs in Labs (`pages/Labs.jsx`), so Inputs, Touch and the Randomiser have nowhere to show. It gets the same tabs as other pieces: its board under Generate, Inputs and Touch under Animation, and Randomiser on a phone.
- Generate's styles take one finger too; today a finger does nothing on them (`phone/touch.js`).

**Acceptance:** Amount bound to an LFO changes the path over the loop on a swell and on a Generate style; on a phone one finger across Piano half moves its two Touch settings.

## W4 — Starting from a picture (P1)

### 4.1 — From a picture, first in the catalog — ✅ built 2026-12-17
- Today the same idea lives in three places (Effects, Generative's Line Swell, Generate). One section, From a picture, stands first in Labs' catalog on the desk and the phone: upload or pick once, then every tool that takes it as a tile drawn from that picture.
- In the desk's rail the section is a row that opens the tiles in the right rail, since the left rail is KOL's and draws names only; on a phone the tiles are in the catalog.
- The tiles: Piano, Piano half, Relief, Inverted, Swell, Warp, Radial, Moire, the Generate styles, Dither, Halftone, ASCII. Each opens its tool, moving (3.1 to 3.3); the tools also stay where they are.
- The section's name is new text: "From a picture".

**Acceptance:** on a phone's empty stage and from any piece on the desk, two taps after the picture is picked a chosen tool is on the stage drawing it; every tile shows that picture; on a phone the tiles draw one at a time and no frame passes 50 ms.
