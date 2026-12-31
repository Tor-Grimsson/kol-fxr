# Plan: the type lab's text view and letter edit, against Glyphs

**Raised:** 2026-12-31, his pictures of fxr's type lab beside Glyphs. Points verbatim: "pressing t gets [white] why white on dark in dark mode, and does is allow changing like writer?"; "glyphs has [metrics in the text view] you have to really turn of metrics to not see it, do we explose these settings?"; "ours cant double click letter to get edit mode? had to press toolbar pen tool to get it and its grey, not really opposite of white"; "no dual view either"; "layers have wrong padding , its also a new layers component? not same as editor or?"; of the caret with a triangle at each end: "thats how it should look in typelab"; of the Effects section: "I think lets not"; of the boxes over the dock: "why is this so messy wy stacked?"; of Kerning in the rail: "it would be a modal and part of these"; of the Transformations fields: "these cant really be DS?" (they are KOL's: kol-ds-ui `plan-2026-12-31-what-fxr-draws-that-kol-lacks.md` W4).
**Status:** DRAFT.
**Shape:** W › phase › list.
**Laws carried:** KOL owns every UI part, fxr owns engines. A swap is to KOL's part at its defaults. Before copies go to `_local/retired/NNN-<what>/` with an INDEX row. A changed file's catalog doc changes with it.
**How a phase closes:** on its measurable acceptance line. One browser look when the plan closes, dark, Kolbox.

## W1: The text view (the Text tool, or out of the letter)

### 1.1: The text view keeps the canvas's ground and the theme's ink
- Cause: `views/Editor.jsx` 345 to 350 draws the plain string on its own white ground with `fill="#000"`.
- The ground is the edit view's; the letters take the text colour. No ground switch of its own: Write's paper is a page setting and the type lab has no page.
- Acceptance: in dark, `[data-plain]`'s ground equals the edit view's and `[data-plain-glyph]`'s fill is the text colour; no `#000` or white in that block.

### 1.2: The text view draws what the Show rows say
- Cause: the plain view draws letters only. The switches exist: the zoom menu's Show rows (Rulers, Grid, Metrics, Fill, Outline, Skeleton, Cross-sections, Handles; `TypeScreen.jsx` 75), but only the edit view reads them.
- With Metrics on, the text view draws each letter's side marks and its three numbers under the line, as Glyphs does; off, none.
- Acceptance: with Metrics on, the count of `[data-plain-metrics]` groups equals the count of letters; with it off, 0.

### 1.3: The caret is KOL's type caret
- After kol-component 0.493.0: `OverlayCaret variant="type"` in place of the `data-caret` span (`TypeScreen.jsx` 999).
- Acceptance: one `[data-overlay-caret="type"]` while the Text tool has a caret; a grep for `data-caret` in `TypeScreen.jsx` finds nothing.

## W2: Into a letter

### 2.1: A double click on a letter goes into it, under the Text tool too
- Cause: `liveAt` (`TypeScreen.jsx` 988) returns unless the tool is Select, and the Text tool's own layer takes the press first.
- A double click on a letter with Select or Text makes it the live letter and sets the tool to Select.
- Acceptance: with the Text tool, a double click on the second letter gives `liveCh` that letter and tool `select`.

### 2.2: The live letter is drawn as an outline, the rest filled
- Cause: the live letter's form has `fillOpacity={0.12}` (`views/Editor.jsx` 387, 391), which reads as grey beside white neighbours.
- The live form has no fill while Fill is off in Show; its line stays. Fill on gives the full text colour, as the neighbours.
- Acceptance: the live `Form`'s fill opacity is 0 with Fill off and 1 with it on.

## W3: The second view

### 3.1: The string under the canvas, black on white
- A strip at the stage's foot draws the tab's string plain, black on white, as Glyphs' lower view. The eye button in the bar under the canvas shows and hides it; its height is dragged, kept in this browser.
- The picture box is KOL's `Output` with `ground` and `pageWidth`; the strip's edge is KOL's resize handle.
- Acceptance: with the strip on, the stage holds one `.kol-output` with one path per letter of the string; a change to a point in the live letter changes that letter's path there in the same frame.

## W4: Layers

### 4.1: The type lab's Layers list is the editor's
- Cause: `LayersPanel.jsx` builds its rows from `TreeRow` with its own eye and its own weight override; the editor draws KOL's `LayerRow` inside `LeftRail`.
- The rows become `LayerRow` at its defaults; the add, remove and duplicate buttons stay.
- Acceptance: each `[data-layer]` holds one `LayerRow`; its left inset equals the editor's Layers row inset; no `--kol-tree-row-title-weight` in `LayersPanel.jsx`.

## W5: The right rail

### 5.1: The Effects section goes out of the type lab
- His word: "why does glyphs have effects its strange? I think lets not". It is `EffectsSection` in `RailSections.jsx` 197 and 207 to the function's end, with its plus menu of Tune and Ink.
- The section, `InkPopover.jsx` and the props that feed them move to `_local/retired/`. Ink stays as the dock's tool with its bar. Tune on a letter loses this way in: before the move, read where else Tune opens from a letter; if nowhere, a row in the letter's context menu carries it.
- Acceptance: the type lab's right rail holds no section named "Effects"; a grep for `EffectsSection` in `src/typelab` finds nothing; Tune still opens on a letter by one named path.

### 5.2: Kerning leaves the rail for the info boxes over the dock
- His word: "kernining would not be here it would be a modal and part of these" (the two boxes over the dock, the letter's and the selection's). Glyphs draws it so: with the Text tool and the caret between two letters, the letter box shows Kern left and right and the Group rows.
- The rail's Kerning section goes to `_local/retired/`. The pair's value is a field in the letter's info box, shown while the caret stands between two letters; the box is KOL's `TypeInfoLetter`, and if it has no kern rows they are added in KOL first, not drawn in fxr.
- Acceptance: the right rail holds no section named "Kerning"; with the caret between h and v the info box holds one field labelled with the pair, and a commit of -20 there changes the pair's kern to -20.

## W6: The boxes over the dock

### 6.1: The info boxes and the dock are one stack
- His word: "why is this so messy wy stacked?" Cause: `views/Editor.jsx` 497 places the two boxes by hand (`items-end gap-0.5`, `bottom: INFO_BOTTOM`), so they are two heights, 2 apart, 24 over the dock and wider than it; the Ink bar is a third row at a fixed 64 more.
- The two boxes are one height and 8 apart, their row centred on the dock and 8 over it; the Ink bar sits 8 over them. All three rows take their place from one flex column at the stage's foot, not three `bottom` numbers.
- If the two heights come from KOL's `TypeInfoLetter` and `TypeInfoSelection` at their defaults, the fix is in KOL (one shared height), not a class in fxr.
- Acceptance: the two boxes' heights are equal; the gap between them and the gap from their row to the dock both measure 8; their row's centre x equals the dock's; `INFO_BOTTOM + 64` is gone from `Editor.jsx`.

## Waiting

- kol-component 0.493.0 on npm, for 1.3.
