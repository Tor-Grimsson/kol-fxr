# The chip under the file title at rest, and a name over a frame

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/CanvasNameAndChipAtRest.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🔵 `filed` 2026-12-31

## Why it went there
Both are KOL's parts: the chip is its rail head's, and the canvas name is asked as a new part.

## What stays here
`src/editor/compose/FrameChrome.jsx` draws the frame name until it returns.

**Remainder here:** when it returns, bump; hand the frame's name and `onRename` to KOL's part.


## ✅ RETURNED: 2026-12-31

🟢 `closed` in kol-ds-ui, kol-component 0.489.0 and kol-theme 0.322.0. The chip is quiet text at rest, with the fill on hover and focus. `OverlayName` is the name over a frame.

**Owed here now:** bump both. In `src/editor/compose/FrameChrome.jsx` replace the label div and its input with `<OverlayName name picked={lit || hover} placeholder={box ? 'Frame' : 'Canvas'} onRename scale={s} />` inside the frame's div.

The ticket: `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/CanvasNameAndChipAtRest.md`.

**Done here 2026-12-31:** on kol-theme 0.323.0 and kol-component 0.492.0. `FrameChrome.jsx` draws KOL's `OverlayName`; fxr's label and field are in `_local/retired/216-kol-0-492-swaps/`.

**Remainder here:** none
