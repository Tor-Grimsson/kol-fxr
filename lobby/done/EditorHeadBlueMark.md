# EditorHeadBlueMark — the blue app mark beside the file name in the editor's Rail head should not be there

**Staged:** 2026-12-06, from kol-ds-ui (his review of the file split, plan-2026-12-06-media-window-fold 1.4)
**Change:** the editor's Rail head draws the file split ("Poster draft" ⌄) with "Drafts" under it, and no blue square mark before it.

## The problem

In the editor, the Rail head draws a blue square with the fxr waves glyph left of the file's name, the "Poster draft" split, with "Drafts" under both. His words: "fxr actually has the blue button here incorrect, its a bug, shoudnt be there" and "we have to tell editor this is wrong".

## The fix

- Drop the blue mark from the editor's Rail head; the file split starts at the head's left inset, "Drafts" under it at the same inset.

## Definition of done

- [x] The editor's Rail head shows the file split and "Drafts" only, no blue square mark.

## 🟢 Closed — 2026-12-09, kol-fxr

Already met in fxr. Measured live on kol-component 0.416.0 (`#/editor`, `_local/tmp/053-ds-tickets/editor-before.png`): the docked Rail head, drawn by `src/editor/ui/LeftRail.jsx` (`data-file-place` line 24), shows the file split ("Untitled ⌄") with its place line ("Not saved", "Drafts") under it at the head's inset, and no blue mark before it. The blue wave tile only appears in the Minimize UI pill (`RailPill`, the same file), where it is the main-menu button; no ticket asks for that, and kol-ds-ui will put it to him separately.
