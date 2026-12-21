# Plan — the type lab on the Editor's parts

**Raised:** 2026-12-21, his review of `#/type` (12 points, pictures `images/14` to `24` of that session). Points verbatim, short: 1 "some forever notification on saved"; 2 "this entire panel with search on bottom and 'all' randomly there with ugly switcher"; 3 "tabs with no space between"; 4 "hasnt been swapped to new big preview play"; 5 "layers stupid looking. whats also the benefit of changing where layers are located in fxr?"; 6 "transformation... we have transformation kind of set in fxr, why are we reinventing the wheel?"; 7 "outline is not primary dropdown or button style"; 8 "stroke here is not set up nicely its all middle center aligned, but fxr has a style. why arent we following?"; 9 "stroke letter ugly and hard to grasp"; 10 "button to TUNE … fxr has a way to open effects, and this is not the way"; 11 "so busy here with toolbar and transformations and font info"; 12 "font settings ?".
**Status:** W1 to W4, 6.1, 6.2, 7.1, 7.2 and 8.1 built or checked — 2026-12-21. Open: 2.3, 5.1, 6.3, 7.3 (TALK). 3.4, 7.4 and 8.2 moved to plan 108.
**Shape:** W › phase › list.
**Laws carried:** kol-ds-ui ARCHITECTURE §10 (KOL owns every drawn part, fxr its engines) and §12 (fxr's Editor is the first reference: where Type differs from the Editor, the Editor wins). fxr runs linked on kol-ds-ui's source (kol-link component theme), so a KOL part is changed in kol-ds-ui and seen in fxr at once; a KOL change shows on kol-ds-ui's demo page first and enters its packages on his yes; its gates run last, on his yes. Never touch user-facing text unless a phase says so.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks; motion on a recording.

The cause under most points: the type lab is drawn by KOL's `TypeScreenChrome`, `EditBar`, `FontBar`, `TransformationsPanel` and `StrokePanel`, built for Type on their own (kol-component 0.424.0), not from the parts the Editor uses. Each W puts one region on the Editor's part.

## W1 — The left rail is the Editor's

### 1.1 — The saved line is the Editor's (P1) — ✅ built 2026-12-21
- The header's second line says what the Editor's says (its folder, or "Draft saved", "Not saved"), not a running "Saved N min ago" with a tick.
- Acceptance: on `#/type/<id>`, the left rail header's second line has the same text rule and markup as `#/editor`'s for a saved file; no "Saved … ago" string in the DOM.

### 1.2 — The glyph panel on the Editor's left rail (P2, P5) — ✅ built 2026-12-21
- Letters and their layers sit in the left rail as the Editor's Pages and Layers do: the glyph list where Pages is, the letter's layers (today the right rail's "Layers", Version 1) where Layers is. The search is the Editor's find (the rail head's search icon, Cmd+F), not a field at the foot.
- The grid/list switch and the "All" line go; the view choice moves into the rail head's menu, the filter into find.
- Acceptance: `LayersPanel` is not in the right rail; the left rail has a Pages-like and a Layers-like section on KOL's `LeftRail`; no input at the rail's foot; no `All` heading node.

## W2 — The canvas top and the bar under it

### 2.1 — Tabs as the Editor's document tabs (P3) — ✅ built 2026-12-21
- The Font, Proof and text tabs take `TabsDocument`'s spacing as the Editor's tab strip draws it.
- Acceptance: adjacent tabs measure the same gap and height as on `#/editor` with two tabs open.

### 2.2 — The preview play is the Editor's (P4)
- `RightRailTop` gets `play` as the Editor passes it (the big split: Present and Preview), in place of the small play and chevron.
- Acceptance: the play control on `#/type` has the same size and class list as on `#/editor`.

### 2.3 — What sits over the canvas — TALK (P11)
- Today: the glyph info pill, the point info pill, the tool dock, the eye and the zoom, at the foot. He rules what stays, where the rest goes (proposal: the numbers move into the right rail's top section, the eye into the View menu).

## W3 — The right rail is the Editor's Properties

### 3.1 — Transformations on the Editor's Position section (P6, P11) — ✅ built 2026-12-21
- The selection's x, y, w, h, rotation, flip and align are the Editor's Position section (`shell/properties`), fed by the type lab's points; scale and skew with labels, as the Editor shows a field.
- Acceptance: `TransformationsPanel` is out of the right rail; the section's fields carry the Editor's labels; editing x moves the selected points by that much (script reads the point before and after).

### 3.2 — Outline as the Editor's dropdown (P7) — ✅ built 2026-12-21
- The "Outline"/"Metrics" style picker is the Editor's MenuDropdown look (primary), not its own.
- Acceptance: the control's class list matches a rail dropdown on `#/editor`.

### 3.3 — Stroke as the Editor's Stroke section (P8) — ✅ built 2026-12-21
- The type lab's stroke uses the Editor's Stroke section layout (left-aligned rows as `Sections.jsx` draws them), not KOL `StrokePanel`'s centred rows.
- Acceptance: each stroke row's first control starts at the section's left padding, as on `#/editor`'s Stroke.

### 3.4 — Stroke letter, readable — TALK (P9) (see 7.2) — moved to plan 108
- Weight, Contrast, Width, Tune and Expand stroke. He rules what each needs to say (proposal: sliders with values as the Editor's parameters, Expand stroke into the layer's menu).

## W4 — Tune opens as the Editor opens an effect (P10)

### 4.1 — Tune in a popover, the canvas stays — ✅ built 2026-12-21
- Tune opens the way the Editor opens an effect's settings (`PopoverEffect` from its section), over the type lab, not a swap of the whole right rail and canvas.
- Its colour rows (Palette, Ink, Ground) that do nothing here are fixed or removed.
- Acceptance: pressing Tune keeps the type lab's right rail sections in the DOM and adds one popover; every control in it changes the drawn letter (script changes each and diffs the canvas).

## W5 — Settings for a font — TALK (P12)

### 5.1 — What Settings shows in Type
- Today the window is the Editor's (Default aspect, Loop theme, Transport, Write); nothing about the font. He rules what Type's Settings holds (proposal: the Font window's metrics and spacing move there, the Editor's rows hide in Type).

---

**Second review:** 2026-12-21, his look at the built W1 to W4 beside the Editor (pictures `images/25` to `30` of that session). Points verbatim, short: 13 "cant turn off rules with shift r"; 14 "missing divider under 'drafts'"; 15 "Glyphs or tabs could go to the 'Pages' slot, and tabs or layers could get 'layers'. BUT layers are a totally different thing in glyphs its more about Variable fonts … we dont have to follow anything but what we want"; 16 right rail "I see you have done some things but its still lacking"; 17 "we def dont need this zoom because z and pinch zooms"; 18 "dont need the eye here"; 19 "we do want effects for tuner, AND for LTTR stroke Ink thing. it should not be default on like currently"; 20 "app should just open like a font tool make shapes, close forms, make sure boolean logic is sound"; 21 "this icon is now a square im sure" (Constrain proportions).

## W6 — The left rail, the rest of the way

### 6.1 — The header's divider (P14) — ✅ built 2026-12-21
- The line under the file's name and place, as the Editor's LeftRail draws it.
- Acceptance: the header's bottom border colour and width read the same on `#/type` and `#/editor`.

### 6.2 — Shift+R toggles the rulers (P13) — ✅ built 2026-12-21
- The Editor's key for rulers works in Type.
- Acceptance: Shift+R on the canvas takes the ruler count from 2 to 0 and back.

### 6.3 — What the left rail's slots hold — TALK (P15)
- He rules whether Glyphs takes the Pages slot and what the second slot is (Layers in Glyphs' sense are masters for a variable font). Proposal: Glyphs on top, the second slot "Masters" once the lab has more than one.

## W7 — The right rail, the rest of the way

### 7.1 — No zoom stepper or eye at the canvas foot (P17, P18) — ✅ built 2026-12-21
- Z and a pinch zoom; the foot's − % + stepper and its eye go. The rail top's percent stays, as the Editor's (read as his "this zoom" being the foot's). Answers 2.3 for these two.
- Acceptance: `#/type` has no `[data-edit-bar]` at the canvas foot; Z still changes the rail top's percent.

### 7.2 — Effects: Tune, off until added (P16, P19) — ✅ built 2026-12-21
- An Effects section as the Editor's (head with a plus, a row per effect, eye and minus): Tune is an effect; a letter has none until one is added. Ink joins it on 7.4's ruling.
- Acceptance: a fresh letter shows 0 effect rows; the plus lists Tune; adding it opens its popover and leaves one row; its eye off puts the letter back as it was, its minus removes it (path diff each way).

### 7.4 — Ink as an effect, off by default — TALK (P19, P20) — moved to plan 108
- Today a generated letter IS its centre line plus the nib's ink: Weight, Contrast and Width drive the ink, and a stroke letter without it is a bare line. Off by default changes what a letter is.
- He rules what a letter is with Ink off (proposal: its expanded closed outline, so a file opens as outlines to edit like a font tool; Ink on draws it from the centre line with the nib again, and Weight, Contrast and Width move into Ink's popover).

### 7.3 — Constrain proportions' icon (P21) — TALK
- Found: KOL's source swapped `expand` (the diagonal arrow, published 0.459.0) for `aspect-ratio` (the framed square), unpublished, the KOL session's own change; fxr reads the source while linked, so both screens show the square. He rules which stays (in KOL, for every app).
- Acceptance: the button's SVG markup is the same on `#/type` and `#/editor`.

## W8 — Opens as a font tool (P20)

### 8.1 — Boolean logic is sound — ✅ checked 2026-12-21 (no change needed)
- Union, Subtract and Intersect on closed outlines give the shapes a font tool gives.
- Acceptance: a script on two overlapping squares gets 1 contour from Union, the first less the overlap from Subtract, the overlap alone from Intersect (areas within 1 unit²); a pen path closed on its first point is a closed contour.

### 8.2 — What a new file opens with — TALK — moved to plan 108
- He rules the opening state (proposal: the glyph set with plain closed outlines, no effects on, the pen and shape tools first).
