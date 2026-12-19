---
title: Morph
type: guide
status: active
updated: 2026-12-17
verified: 2026-11-29
description: The Morph screen at #/morph, which builds steps between two or more looks of generators and plays them as one loop in three modes (Shape, Blend, Crossfade); its rails, its 21 built runs, how a morph is built and saved, and its file kind.
tags:
  - project/kol-fxr
  - domain/generative
  - editor/screen
aliases:
  - morph
  - morph-screen
related:
  - "[[07-labs|Labs]]"
  - "[[01-loops-and-families|Loops and families]]"
  - "[[05-hierarchy|The content hierarchy]]"
  - "[[08-randomiser|The Randomiser]]"
  - "[[../08-motion/INDEX|Motion]]"
  - "[[INDEX|Generative]]"
sources:
  - src/editor/pages/Morph.jsx
  - src/editor/morphScreen/engine.js
  - src/editor/morphScreen/stage.js
  - src/editor/morphScreen/StepPicker.jsx
  - src/editor/morph/morphStore.js
  - src/editor/morph/presets.js
  - src/editor/morph/buildMorph.js
  - src/editor/morph/shape.js
  - src/editor/library/UrlIntents.jsx
  - src/editor/library/files.js
  - src/editor/library/shipped.js
---

# Morph

![[morph-screen-steps-timeline.png]]
*Morph on the Shape run Circle morph to Star morph: the three types on the left, the stage, the timeline dock under it and the steps on the right.*

Morph makes one loop that changes from one look to the next. You give it two or more steps, each a copy of a generator's settings, and it builds the in-between.

| | |
|---|---|
| Route | `#/morph`, opened from the main menu's Chromes row (icon swap). Alt and 6 jumps to it |
| File kind | `morph`: a saved morph stores `mode: 'morph'` and a `morph` object |
| Stored shape | `morph: { mode, loopId, steps, curve, cycle, resolution, syncLoop, seconds }` |
| One generator | the first step fixes the generator (`loopId`) for Blend; Shape and Crossfade may mix drawn generators |
| Draft | none; the steps are held in memory, so they outlive a move to another screen within the session |

## The screen

| Part | What it holds |
|---|---|
| Left rail | the three types Shape, Blend, Crossfade; a type opens its categories; a category loads its first run |
| Stage | the one loop layer the morph builds; still until Play, nothing auto starts. A first visit with nothing made opens on two shapes to morph between; take the steps away and it stays empty |
| Right rail, morph settings | tabs Shape, Blend, Crossfade (the mode), then Type, Category, Preset, Steps, Curve, Cycle, Sync loop, Resolution (Shape only), Save |
| Right rail, a step | Step n with the generator's Generate, Style and Animation tabs, an arrow back to Morph |
| Timeline dock | on, under the stage, on a desk; its own button hides it and a transport bar stands in |
| Windows | the Editor's Output, File, Shortcuts, Settings and media windows, without Files |

A mode tab is disabled when the steps cannot take it, and its tooltip says why. Blend needs one generator ("Blend tweens one generator"); Shape and Crossfade need drawn (canvas) generators, so a 3D engine step blocks them. When the steps no longer fit the mode, Morph moves to the first one that does.

## The three modes

| Mode | What changes between steps | Needs |
|---|---|---|
| Shape | points move from one outline to the next, paired by arc length, with the colors mixed | canvas generators with an outline (`hasOutline`) |
| Blend | every param that differs becomes a keyed track the resolver tweens; numbers and colors tween, a select or toggle cuts at the key, a seed is held | one generator |
| Crossfade | one picture fades into the next | canvas generators |

Shape and Crossfade write a `morphT` track, a step position the resolver eases; Blend writes ordinary per-param tracks, so a morph is plain state afterwards: drag its keys, bind a knob on top, bake it.

## The settings

| Setting | Values | Default |
|---|---|---|
| Curve | Linear, Ease, Ease in, Ease out, Ease in-out | Ease in-out |
| Cycle | Loop (back to step 1), Ping-pong, Once (clamps at the last step, not seamless) | Loop |
| Sync loop | the end takes the start's values, every track, for a seamless wrap | off |
| Resolution (Shape) | 0 to 1024 points per outline pair; 0 shows Auto | Auto |
| Seconds | the loop length, from the transport | 4 s |

Steps: the plus opens a picker whose rows are Current stage, My files (saved Labs files), then every preset of every generator; in Blend only the first step's generator is listed. A row drags to reorder, or moves with Alt and Up or Down; a minus removes it. Pressing a step puts it on the stage, static, for editing; Play runs the morph again. With fewer than two steps the stage shows the one look and the screen says "Two steps or more and the stage plays the morph."

## The 21 built runs

Morph has the content ladder: type is the mode, category is the generator a run starts from, preset is the run. They are built from the registry, never stored (`morphPresets()`); a run whose generator is gone is dropped.

| Type | Runs | Categories |
|---|---|---|
| Shape | 6 | Loops (3), Math, Field, Flow |
| Blend | 7 | Scanline (2), Field, Math (2), Optic, Flow |
| Crossfade | 8 | Scanline (2), Field (2), Penrose (2), Math (2) |

A run is named by its steps (Circle morph to Star morph). `loadMorphPreset` puts its steps in the store and sets the loop length to 2 seconds times the number of steps.

## Saving

Save appears with two or more steps; the first time it asks "Name this morph:" and writes the stage's spec with `mode: 'morph'` and the `morph` object into the file library; a morph opened from a file saves over it. Home opens a morph file on `#/morph` with `?open=<id>`, and the app restores its steps. The Library's Morph tab lists the 10 morphs that ship (two presets of one generator each, in Blend mode); a user's own morphs are listed on Home.

## History

- 2026-11-29: new. The old doc closed with a short Morph section that told of New file, Morph, which is gone; Morph is its own screen and file kind.

## Build notes

Screen file `src/editor/pages/Morph.jsx`, with `src/editor/morph/` (the store and the build) and `src/editor/morphScreen/` (the kolbox side). No draft: `persistDraft={false}`; the steps live in a module store. The Windows row is `LabsWindows files={false}`. A morph file is restored on `?open=` by `src/editor/library/UrlIntents.jsx`. Engine steps are three.js scenes.

### Code map

| File | Holds |
|---|---|
| `src/editor/pages/Morph.jsx` | the screen: rails, steps list, timeline, save |
| `src/editor/morphScreen/stage.js` | `useMorphStage`: builds the stage from the steps, the blocked-mode rule, `morphTimeline` |
| `src/editor/morphScreen/StepPicker.jsx` | the add-step picker's rows and the step it makes; KOL's `StepPicker` draws it |
| `src/editor/morphScreen/engine.js` | re-exports for the screen |
| `src/editor/morph/morphStore.js` | the store: steps, mode, curve, cycle, picker, file |
| `src/editor/morph/presets.js` | `MORPH_TYPES`, the runs, `morphPresets`, `loadMorphPreset` |
| `src/editor/morph/buildMorph.js` | the Blend build, `CYCLES`, `CURVES`, `keysFor` |
| `src/editor/morph/shape.js` | the Shape build: outline recording, pairing, resampling |
| `src/editor/morph/buildMorph.check.mjs`, `shape.check.mjs` | the two checks |
| `src/editor/library/UrlIntents.jsx` | restores a morph file on `?open=` |
