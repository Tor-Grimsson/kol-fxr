# The last nine parts fxr still draws itself

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/OwnUiLastNine.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🔵 `filed` 2026-12-31

## Why it went there
His word: file all of it; he talks to KOL himself.

## What stays here
The nine as fxr draws them, until each is answered.

**Remainder here:** when it returns, bump and take each answer: swap, or drop fxr's own rule.

## ✅ RETURNED: 2026-12-31

🟢 `closed` in kol-ds-ui, kol-component 0.491.0. Six shipped, three are fxr's own swaps.

**Owed here now:** bump kol-component to 0.491.0, then:

1. Take out the two rules in `src/editor/kolbox.css` 91 and 93. `LeftRail` draws both insets.
2. `LabsStartPicker.jsx` 16: swap the stretched `Button` for `OptionRow as="button" icon trailing`.
3. `Labs.jsx` 67: drop `gap-1!`. No `gap` prop was added.
4. Take out the `clip-path` in `labs/Stage.jsx` 238 and `pages/Randomiser.jsx` 201. Set `--kol-canvas-zoom` to the zoom on the box that scales the frame (Stage sets `--kol-stage-zoom` there today).
5. `labs/Stage.jsx` 242: swap the card for `<PointReadout at={at} rows={at.rows} />`.
6. `typelab/views/Editor.jsx` 367: `ConstructionFrameLine label`.
7. `tune/Rules.jsx` 125: `OverlayMark label`; its colour is the `color` of the place it is in.
8. `tune/Board.jsx` 254: `Tooltip asChild label`.
9. `typelab/TunePopover.jsx` 16: `RailTweaks line={false}`, and drop the `before:hidden` class.

The ticket: `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/OwnUiLastNine.md`.

**Done here 2026-12-31:** on kol-component 0.492.0. All nine taken: the two rail rules out, the start picker on `OptionRow`, `gap-1!` out, both `clip-path` out with `--kol-canvas-zoom` set, `PointReadout`, `ConstructionFrameLine label` (with `anchor="start"` in a word, added in 0.492.0), `OverlayMark label`, `Tooltip asChild`, `RailTweaks line={false}`. As they were: `_local/retired/216-kol-0-492-swaps/`.

**Remainder here:** none
