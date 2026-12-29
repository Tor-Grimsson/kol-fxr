# Plan 118 — Morfx, type under a field

**Raised:** 2026-12-21, his recording (`Screen Recording 2026-12-21 at 16.37.36.mov`) and his words: "a set of font video tools? promotional and experimental? not lab". Name Morfx, identity MFX, his.
**Status:** W1 built 2026-12-21. Open: W2 (TALK, his call after he has played with it) and the PARKED rows.
**Shape:** W › phase › list.
**Laws carried:** KOL owns every part the screen draws, fxr owns the engine. A new screen gets its block in the names doc. Never delete.
**How a phase closes:** on its measurable acceptance line. One look when W1 closes: a recording of the screen, watched beside his.

**Started before his go:** a first draft of `src/morfx/` was written before the plan was agreed; on his go it became W1 and was held to the lines below.

## W1 — The prototype: one effect, end to end — ✅ built 2026-12-21

### 1.1 — The field engine — ✅ built 2026-12-21
- A point moves along a path (diagonal, across, circle) over one loop. Each letter's nearness, shaped by a falloff curve, sets its weight and width axes, and its stretch, slant and pull.
- A font with no axes still moves, by stretch, slant and pull alone.
- Acceptance, in a check file run by `pnpm checks`: the frame at t=0 equals the frame at t=1. A letter under the point sits at weight max, one outside the reach at weight min.

### 1.2 — The screen — ✅ built 2026-12-21
- `#/morfx`, in the spaces list as Morfx, laid out as FX is. Left rail: text, font (fxr's variable fonts, or an uploaded TTF or OTF), size, leading, ink, ground, ratio, loop length. Right rail: the field's settings and its curve (KOL Bezier). Canvas bar: play, show field, capture, record.
- No file kind: the settings last for the visit.
- Acceptance: the screen opens with 0 console errors in light and dark, an uploaded font draws, and `pnpm checks` stays green (names doc block and spaces check included).

### 1.3 — Out — ✅ built 2026-12-21
- Capture writes a PNG at frame size. Record writes one loop as WebM through the Editor's video writer. Neither shows the field's guides, both embed the font.
- Acceptance: the WebM is frame size, holds seconds × 30 frames, and its first frame is not drawn in a fallback font.

## W2 — After he has played with it — TALK

### 2.1 — File kind — TALK
- A Morfx file with autosave, versions and a cover on Home, as FX has.

### 2.2 — Kinetic moves in — TALK
- Labs' Kinetic section moves to Morfx. The Editor keeps its kinetic layer.

### 2.3 — More effects — TALK
- Which effect is second is his call after W1.

## PARKED

- Blob outlines, inflate and round: PARKED, untested with paper.js, needs a spike first.
- Font export: PARKED, follows blob outlines.
- The MFX mark: PARKED, a ticket to kol-ds-ui once the screen has earned its place.

## Close — 2026-12-21

- 1.1: `src/morfx/engine.check.mjs` green: the loop closes on all three paths, under the point is weight max, outside the reach weight min, a font with no axes still stretches. Default reach 0.35 → 0.2 after the first loop went bold all at once.
- 1.2: 0 console errors in light and dark; an uploaded TTF (Gullhamrar) draws and exports; names doc has the Morfx block; `pnpm checks` 58 green. Letter widths are read on a 50-unit axis grid and interpolated: measuring every frame's exact weights cost about 200 ms a frame.
- 1.3: PNG 1080 × 1350 with no guides; WebM 1080 × 1350, 120 frames (4 s × 30), drawn in the chosen face; last frame to first differs by 0.04.
- Watched: the loop frame by frame beside his recording. Every step of the WebM matches the drawn frames within 1 grey level; an earlier report of jumps in the WebM came from a wrong ffmpeg measure (tblend with signalstats), not the video.
- The screen, recorded at 25 fps (Playwright's fixed rate; its ffmpeg installed to its cache on his word): the clock ticked the whole screen and dropped one frame in ten. The clock now lives in the Stage alone: 465 of 480 frames at 60 a second, and 4 repeated frames inside motion → 0.
- Pictures: `_local/screenshots/171-morfx-dark.png`, `172-morfx-light.png`, `173-morfx-loop-frames.png`; the loop is `_local/trash/_media/192-plan-118/morfx-loop.webm`, the screen `_local/trash/_media/192-plan-118/morfx-screen.webm`.
