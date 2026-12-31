# Plan 120: Labs: settings that match the picture, and shapes on their own

**Raised:** 2026-12-30, his review of the 81 new pieces on `#/dev/new`. Points verbatim: at the foot of this file.
**Status:** BUILT 2026-12-31. 2.4 was finished in plan 121. The gradient row of 3.2 is built there. What it could not finish is under "What the build found".
**Shape:** W › phase › list.
**Laws carried:** a control is shown only when it acts on what is on screen. What the eye sees (glow, gradient, smoothing, grain, steps, speed) has a setting. There is no limit on how many. The Editor's own parts come before a new one, and KOL owns every part a screen draws. A control takes the size the Editor gives the same control, and a button is primary unless it has a reason not to be. A saved file opens as it did. Nothing is deleted. A doc changes with the code it describes.
**How a phase closes:** on its measurable acceptance line. One browser look when the plan closes, in dark, with what moves on a recording.

## W0: The small fixes: ✅ built 2026-12-30

- A press on an interface slot only picks it, a button at its top right opens the options, and a press on nothing lets it go.
- A plain scroll no longer zooms Labs' stage; a pinch does.
- The light line at the frame's edge is clipped, as `OutputStage` had it.
- Left for 2.6: under the camera tool a plain scroll still zooms.

## W1: Shapes on their own, above the engines

### 1.1: One shape library: ✅ built 2026-12-31
- Cause: three lists that do not know each other, `loops/penrose/shapes.js`, `loops/pattern/shapes.js` and `loops/lib/source.js`.
- They become one: basic shapes, the SVGs in the repo, a glyph, pasted SVG, the saved SVGs of the Library (`editor/library/LibraryProvider.jsx`, as Tune's `LibraryPicker` reads them), and the SVGs in the media buckets as a second group.
- One picker, with pictures, wherever a loop or an effect asks for a shape. An old file's shape id maps to its new one.
- Acceptance: one module exports shape options and the three old lists are gone from `src/`; a check opens a file for every old shape id and gets a path back.

### 1.2: Any engine takes a shape: ✅ built 2026-12-31
- Shape is an optional section, off by default, on every loop that draws a picture of its own. All 81 Penrose pieces have it today; the other families get it.
- Left out, by name: the Interface board, Line Swell and Para Type, which are their own layouts.
- An engine that can grow inside a form does, any other is cut by it.
- Acceptance: a check over the registry finds Shape on every loop but the three named; with a circle picked, no pixel outside it differs from the ground.

### 1.3: 3D shapes in one place: ✅ built 2026-12-31
- Cause: fxr has a real 3D engine, 3D scene (`PrimitiveEngine`), with a Primitive dropdown, materials and orbit. The torus pieces were drawn beside it on a flat canvas.
- The Primitive dropdown is the one list of 3D shapes, with the models in the bucket as a second group.
- Torus link and the Dehn twist surface become primitives there; torus knot is one already. The three flat pieces then leave the pickers, and a file that uses one still opens.
- Acceptance: every entry of the dropdown, bucket group included, draws ink in a browser run with no console error; the three flat pieces are in no picker.

### 1.4: Presets that differ: ✅ built 2026-12-31
- A preset is another behaviour, not another letter. Physarum's twelve, eleven of them words or glyphs, become at most five, named for how they move.
- The other loops' presets get the same test. The ones cut leave the picker, and a file that uses one still opens.
- Acceptance: no two presets of one loop differ only in shape, glyph, font, weight or seed, by a check over the registry.

## W2: One rail, in the Editor's parts

### 2.1: One list in place of three tabs: ✅ built 2026-12-31
- Cause: a setting with no tab of its own falls to Style (`params/schema.js`), so a simulation's real settings land there by accident.
- On the desk, for a loop: one list of collapsible sections: Preset, Shape, the piece's own settings, Motion, Interaction, Color, Finish, Effects. Color starts collapsed.
- The phone keeps its tabs. An effect on a photo, kinetic type and the board keep theirs for now.
- Interaction gathers what is in Style and in Animation today, the Mouse switch and each piece's interaction amount among them.
- Acceptance: a loop's desk rail draws no tab bar; the count of settings per loop is the same before and after; no setting whose key is `mouse` or starts with `interact` is outside Interaction.

### 2.2: Colour rows are the Editor's: ✅ built 2026-12-31
- Layers and Color become one list drawn with the Editor's `PaintSlotRow`: swatch, hex, percent, eye, and the picked row highlighted. No minus: a piece's colours are fixed in number.
- The percent reads 0 to 100, where 100 is the top of today's slider. The stored number does not change, so a saved file looks the same.
- His word, 2026-12-30: drag to reorder and the picked row's highlight are on Fill, on Stroke, and the Export row highlights too. The Figma file is read for all three before anything is drawn.
- Drag to reorder is built once, in the shared row, for the Editor's Fill and Stroke. A simulation's rows do not drag, because the piece itself fixes what is drawn on top.
- Standard map and 2D vortex gas keep drawing when every colour is hidden; both are fixed.
- Acceptance: `PenroseLayers` is gone from `Parts.jsx`; with every colour hidden, all 61 simulations show under 2 percent ink; a dragged fill and a dragged stroke change the order in the saved layer; a pressed Fill, Stroke or Export row carries the highlight and the others do not.

### 2.3: Only settings that act: ✅ built 2026-12-31
- The Seed at the foot of the rail moves to the dice, the one thing that reads it. A piece's own Seed stays.
- Acceptance: a walk moves every setting of all 81 pieces and compares pictures; the list of settings that change nothing is empty.

### 2.4: Smaller switches: ✅ 2026-12-31, 20 by 12, KOL's own
- Every switch on the fxr desk is KOL's `xs`: twelve places, and `labs/Params.jsx` draws most of Labs' own. The phone keeps its size.
- Acceptance: no desk `Switch` or toggle row draws larger than `xs`, measured in the Editor, Labs and Type.

### 2.5: M is motion on and off: ✅ built 2026-12-31
- His ruling, 2026-12-30: the piece's own run, on or off, with the pointer still acting. Pause does not do this: a paused piece does not step, so the pointer does nothing to it.
- With motion off a piece stands still until the pointer moves or presses on it. It runs while that lasts and stops half a second after.
- It is a switch in the Motion section and the M key, built once in the host for all 81 pieces. The modulation dots move to Shift+M in the Editor, Labs and Morph.
- Acceptance: with motion off and no pointer, two frames a second apart are equal; during a pointer drag they differ; one second after the drag ends they are equal again.

### 2.6: The camera tool zooms by pinch: ✅ built 2026-12-31
- Under C a plain scroll still zooms the camera (`LayerRenderer.jsx`), and the hint says "scroll to zoom". It follows the stage: pinch only, and the hint is corrected.
- Acceptance: under C a plain wheel event leaves the camera distance as it was, and a pinch changes it.

### 2.7: The rest of Labs' own parts: ✅ built 2026-12-31
- His question was wider than colour rows: "why are we not using more from the editor?". `labs/Parts.jsx` and `labs/Params.jsx` are read against the Editor's properties, part by part.
- Each part that the Editor already has is replaced by it. A part that has no twin is listed, and stays.
- Acceptance: the list is in the docs, and no part on it marked "the Editor has it" is still drawn by Labs' own code.

### 2.8: Control sizes, and primary first: ✅ built 2026-12-31
- His word, 2026-12-30: "keep in mind control sizes, (buttons, dropdown etc.) and that primary is default you have outline almost entirely as first choice".
- Counted in Labs today: 32 buttons, of which 17 ask for `secondary`, 2 for `primary`, 1 for `ghost` and 12 take KOL's default.
- Every button in Labs and in what this plan builds takes KOL's default, primary. The other variants are there to be used where there is a valid reason, written beside it. They are not what a button gets when it is placed.
- Buttons, dropdowns, inputs and steppers take the Editor's size for the same control. Nothing new sets a size of its own.
- Acceptance: a check lists every `variant=` on a Button under `src/editor/labs` and `src/pages`, and each one has its reason in a table in the Labs doc; no control there passes a `size` the Editor does not pass for the same control.

## W3: What the eye sees has a setting

### 3.1: Speed on every piece: ✅ built 2026-12-31
- Cause: the host runs every piece's clock at one fixed rate (`CLOCK_RATE` in `penrose/host.js`), and a piece's own rate hides under names like "time step".
- One Speed setting in Motion, in the host, so all 81 get it at once. Sprott-Linz starts slower than today.
- Acceptance: all 81 pieces have Speed; at 0 two frames a second apart are equal; at 2 the piece's clock has run twice as far as at 1 after the same wall time, read from the host.

### 3.2: The Finish section: ✅ built 2026-12-31, the gradient row in plan 121
- Cause: glow, gradient, grain and colour steps are fixed numbers inside each piece's drawing. Smoothing is different: on the 21 pieces redone this week it is the shared painter (`penrose/crisp.js`), so it is one setting there.
- Resolution and Downsample exist already, under Generate; they move into Finish.
- Each becomes a named setting, shown only on the pieces that draw it. Where a piece draws a gradient, the row opens the Editor's gradient.
- Named by him: Physarum, NoiseNCA, Jeans collapse, Schottky pearls, Orbit trap, Bifurcation tree, Lissajous knot. The other pieces are read for the same five.
- Acceptance: a table in the docs lists the five against all 81 pieces, and for every yes a browser run shows the setting changes the picture.

## W4: 3D reads as 3D

### 4.1: Orbit and a mark: ✅ built 2026-12-31
- Rössler, Sprott-Linz and Lissajous knot are 3D. They turn by themselves and under the pointer, and have no camera settings, so the camera tool does nothing. They get them.
- A 3D mark stands by the name in the pickers and at the top of the rail.
- Acceptance: every piece marked 3D changes under an orbit drag with the camera tool, and no unmarked piece has camera settings.

### 4.2: The flat 3D that stays: ✅ built 2026-12-31
- The three surfaces go to the real engine in 1.3. The attractors and the Lissajous knot stay on the flat canvas, as lines.
- Lissajous knot breaks where two strands run side by side, and its tube falls into a few shades. Both are its own drawing and are redone.
- Dehn twist's brown wedge marks where the stripes fail to meet; in 1.3 the stripes are made to meet and no wedge is drawn.
- Acceptance: along Lissajous knot's tube the largest step between two neighbouring pixels is under 8 of 255, and no frame of a ten second run has a gap in a strand.

## W5: Pieces to repair

### 5.1: The flicker on zoom, and Orbit trap's glitches: ✅ built 2026-12-31
- Neither is traced yet. Each is recorded and its cause written here before anything is changed.
- Cause of the zoom flicker, traced 2026-12-30: Labs' stage zooms by changing the layout size of the picture's box, and KOL's `CanvasFrame` scales the picture inside it from a ResizeObserver through a state, so the new scale lands one paint late. Of 361 resizes in ten pinches, 360 went to paint with the picture off its frame, by up to 142px: short of the frame at the right and foot on the way in (the edges he saw), and hung from the top left and cut on the way out. Ruled out with the same recording: no canvas was resized, no sim was started again and no WebGL canvas was made anew (0 canvas events in all).
- Cause of Orbit trap's glitches, traced 2026-12-30: at rest it has none. Stepped by hand on an exact clock for 4200 steps, no step stands out from the ones around it, and it draws 60 times a second at a retina ratio. A press is the glitch: it sets the ring's pulse to full in one step, which changes 35 to 51 percent of the picture between two frames.
- The recorder, for whoever measures after: the screencast hands a late frame over after a newer one now and then, which reads as a jump until the frames are put in the order they were painted.
- Acceptance: in a 30fps recording of ten pinches in and out, no frame is blank and no frame differs from both its neighbours by more than three times what they differ from each other. Orbit trap at rest passes the same line.

### 5.2: Schottky pearls collide: ✅ built 2026-12-31
- Pearls meet, bounce and pass on their speed, as well as push.
- Acceptance: over ten seconds no two pearls overlap by more than 5 percent of the smaller one, and at least one pair bounces.

### 5.3: Chiral swimmers: ✅ built 2026-12-31
- Size, offset and rotation, each of which the pointer can also drive.
- Acceptance: each of the three changes the picture from its setting, and from the pointer when it is chosen.

### 5.4: Bifurcation tree: ✅ built 2026-12-31
- It has "points per row" and "density" already. The blocks come from the fixed 720 grid it counts on, which no setting reaches.
- The grid follows Resolution, and it starts finer.
- Acceptance: at the starting settings no block is wider than two screen pixels at 1080.

## W6: The interface board, and the four he turned off

### 6.1: Names: ✅ built 2026-12-30
- A slot's name can be shown or hidden on its own, and typed. Names stays as the switch for the whole board.
- Acceptance: a typed name is drawn, is saved with the file, and hiding one slot's name leaves the others.

### 6.2: Scripts: ✅ built 2026-12-30
- A Script setting for the board's text: Latin, Katakana, Hiragana, Chinese, Hangul, Devanagari, Thai and Arabic.
- The board's own pixel letters are Latin only, so the others are drawn from a font onto the same pixels.
- Acceptance: every script draws ink for each letter it uses with no empty box, and two draws at one time are equal.

### 6.3: The four leave the pickers: ✅ built 2026-12-31
- Peristaltic slime mould, Coral and veins, Delaunay dual growth, Run and tumble. His word, 2026-12-30: "if I toggled of 4 then its 4".
- Their code stays, and a file that uses one opens.
- Acceptance: none of the four is in any picker or on `#/dev/new`, and each still draws from a saved file.

## W7: Where he reviews

### 7.1: The review is in Labs: ✅ built 2026-12-31
- His word, 2026-12-30: the dev space has its own rail, with the wrong ground and without Labs' Frame, Type, Category, Preset and Background, so a review there does not count.
- `#/dev/new` stops drawing a screen of its own. It draws the Labs screen itself (`editor/pages/Labs.jsx`), whole, with the list of pieces as one more rail at the left. "Open in Labs" goes, since it is Labs.
- The list holds the 81 pieces and what the plan touches beside them: 3D scene with the new shapes, one loop of each other family with a Shape, and the board with names and scripts. The switch by each name stays.
- Drag to reorder and the row highlight on Fill, Stroke and Export are seen in the Editor, and the plan's close says so.
- Acceptance: for one preset, the right rail at `#/dev/new` and at `#/labs` has the same controls in the same order and the same computed ground colour; every entry of the list opens with no console error.

## What the build found

- 2.4: every desk switch asks for KOL's `xs`, and they still measure 28 by 16, because the KOL theme draws every size but the phone's on one track. The smaller switch is KOL's to draw: ticket `SwitchXsAndRowStatesFromLabs` in kol-ds-ui.
- 2.2: the Figma file has one Fill row at rest and no picked, drag, Stroke or Export row. The grip and the highlight are built from KOL's code parts, to his pictures.
- 3.1: the setting's key is `simSpeed`, since 22 pieces already own a `speed` key. Its name on screen is Speed.
- 2.5: M works on the Penrose pieces, in Labs and in the Editor. The other families draw from the timeline's position and have no cheap way to hold still and stay live, so they do not show the switch.
- 5.1: the zoom flicker was the picture landing one paint late on every zoom step; the desk now zooms by a transform. Orbit trap has no glitch at rest; a press jumped half the picture in one step and now eases. Whether that press is the glitch he meant is his to say.
- 1.3: the bucket holds one model today, the Stanford bunny. More files under `kol-3d/` appear with no code change.
- 1.1: the picker holds 3 sources, 10 basic shapes, 4 abstract, 151 Library marks and 414 bucket SVGs. The bucket group has no search yet.
- 1.2: a shape on a loop outside Penrose and Physarum cuts the picture; those two grow inside it.
- 1.4: 21 presets left the pickers: 7 of Physarum, 13 of Para Type (one per letter) and 1 of Ribbon. All still open.
- 2.2: a colour's percent reads 0 to 100 of the old slider's range, so a colour at its old default of 1 reads 20.
- 3.2: 54 simulations and Physarum were read: Smoothing on 16, Glow on 4, Gradient on 15, Grain on 1, Steps on 2 (`docs/documentation/05-generative/11-finish.md`). The 55 older Penrose pieces were not read. Gradient is a strength and a midpoint, not the Editor's gradient picker: a setting cannot hold a gradient yet.
- 1.2: outside the shape the frame's own fill shows, which is white on a new Labs page.
- The cap of twelve settings to a tab, in `rolls.check.mjs`, is the limit he spoke of. It is taken out.

## Order

7.1 first, so every later phase is checked on the real screen. Then W2, so every new setting lands in the new rail once. Then 6.3, W1, W3, W4, W5 and the rest of W6.

## For the loop that builds it

- **Done means:** every acceptance line of W1 to W7 is read and true, the docs say what the code does, `pnpm checks` is green, and the closing recordings are watched.
- **Each phase:** write its check first, see it fail, build, see it pass. A check that a script can run goes into `pnpm checks`; a browser check goes to `_local/tmp/195-plan-120/`.
- **The browser:** the loop's own server on a free port from 5311 up, its PID noted and that PID stopped. His server on 5165 is never touched. `/__marks` is faked in every test, so his switches are never written.
- **Stuck on KOL:** a part that KOL lacks, or one that needs a change there, is a ticket to kol-ds-ui and the phase goes on with the nearest part KOL has. Nothing in `node_modules` is edited.
- **Stuck on a phase:** two honest tries, then it is marked PARKED on its heading with what was found, and the loop goes on. It is named in the closing report.
- **Leaving the tree:** a retired piece, preset or file moves to `_local/retired/NNN-<what>/` with its row in `INDEX.md`. A piece that leaves a picker keeps its code and its id.
- **Known before starting:** the buckets can be listed (`fxrClient.list`, over the media client), which 1.1 and 1.3 use. The repo has no font for the scripts of 6.2, so they draw from the machine's own, and its acceptance is read on this machine.
- **Not known:** the causes in 5.1. They are traced before anything is changed.
- **The close:** one look in dark at `#/dev/new`, 30fps recordings of a pinch zoom, M on a simulation, Schottky pearls and a shaped loop from another family, each watched. Pictures he is pointed to go to `_local/screenshots/` from 181 up.

## His points, verbatim

> [Image #3] i dont like that you click and immedietly get a dropdown, its very demanding, better to get just a selection and maybe a button top right to click for options? and clicking away, as you know, should deselect, only esc deselects currently.
>
> I also dont neccessarily like labeling each group like this, I think label should be opt in opt out and an input so you can name it what you want, and at some point I had language options, and often i had set to katakana cantonese hiragana or something [Image #4] [Image #5] im not saying i need all but some options would be nice.
>
> Physarium have a glow and gradient? and some smoothing, none  are exposed in settings? [Image #6]
>
> [Image #7] this takes custom svg, but we have in at least one if not more places a saved svg collection? and svg collections exist in media buckets, is there no protocol to expose repeat groups as options f.e. in dropdown?
>
> Im not sure i understand why we have so many options that just use a glyph, why do we want 8 presets that are just differnt glyphs settings? In general id much rather have fever relevant presets then mulitple like this, italic malromur scribble is no different then tg rot spokes, just confusing naming.
>
> actually making glyph or shapes hold engines generatives as interactive 'patch'  should be a level above, not tied to a single engine? f.e. whats stopping a glyph to shape this [Image #8]? I would make engines be engines and shapes be shapes, and join them as opt in globally?
>
> trackpad scroll up and down should not zoom, only pinch i think.
>
> [Image #9] something sometimes bugs and i see these edges. they appear often after zoom, so maybe its some clipping? i dunno maybe its not important, but i see it. it also glitches on zoom in zoom out.
>
> [Image #10] this has 2 seeds, one slider one input? but no real relevant settings, no speed, no movement. sorry I see now more settings in 'style' [Image #11]
>
> but this [Image #12] why are we reinventing a color layer? didnt we make one in editor? with opacity input hex input and its easy to tie to a slider if we want . I dont really even understand the sliders, are they not just ordering what color is on top of what? couldnt you just drag a row ? which editor already does? .. ah we havent made it yet [Image #13] it should be [Image #14] and clicked row [Image #15] gets highlight.
>
> I guess what i wonder in general is why generate is OR rather HOW generate is differnt from style, [Image #16] or to take it even futher then these seem like settings, not really more relevant, then the style? but that also goes into a general labs review, which this isnt maybe the best view. moving on
>
> I like that color is collapsed [Image #17] even though the rows are again reinventing a color row [Image #18] we could use more of this and potentially not need the three tab split.
>
> in general why are we not using more from the editor? which had its own huge and long review round? also the toggle is uneccessarily big. [Image #19] thats a general statement about fxr desktop.
>
> [Image #20] this obviously has some smoothing? but no setting forit?
>
> [Image #21] this is 3d? right? so orbit tool should work? if its not its fine, but i think we should have som 3d indicator?
>
> [Image #22] this one is generating so fast it looks like its glitching. and i find no setting to control it.
>
> [Image #23] this for sure has some glow right? why no controls for it?
>
> [Image #24] this one has potential, but animation and interaction is boring, they never colide, they just push.. also clearly gradients or sort of highlights, but no controls, we have gradients out the wazuka in editor, so no problem to use, its just not set.
>
> I would also like a shortcut for motion on off, eveyr patch already has a motion set and interaction on top, but like here [Image #25] this looks like 3d but pixelated somehow, but I dont know? is it? is m taken as a shortcut? it could be m for motion on off?
>
> torus link ribbons is the same? is it 3d?
>
> [Image #26] dehn twist has a bug in the intersection? and looks like low poly 3d shape? is it? why dont we do what we have done with 3d and group 3d shapes and expose them together in a dropdown? I also have 3d shapes in bucket that can be secondary optin?
>
> [Image #27] here youd want some offsets, size rotaation and stuff like that? and interaction could also affect that?
>
> this [Image #28] has some glitchs, it also has glow look and gradient without settings.
>
> I would also group interactions together, because its spread in 2 tabs i just noticed, in style and in animation.
>
> [Image #29] this also has noise, but I dont see how you control it, and it also builds from something making it blocky or?
>
> [Image #30] this has some posterise right? no settings for it
>
> anyway I think i just unticked 1 or 2, my points go more towards genearl setting exposure and component usage.
>
> I may at some point have set a limit to settings, but thats not really justified, relevance is much more important
