# A picture fill's row is the hex row

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/PaintRowAsHexRow.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🔵 `filed` 2026-12-31

## Why it went there
The row is KOL's `RailPaintField`; it lacks the opacity cell and the joined field.

## What stays here
Nothing of fxr's own.

**Remainder here:** when it returns, bump; pass each paint's opacity in `PaintField` (`src/editor/shell/properties/Sections.jsx`) and its callers.


## ✅ RETURNED: 2026-12-31

🟢 `closed` in kol-ds-ui, kol-component 0.490.0. `RailPaintField` draws the hex row; it takes `opacity`, `onOpacity`, `selected`, `onSelect` and `grip`.

**Owed here now:** bump kol-component. Pass the paint's opacity as `opacity` and `onOpacity` in `src/editor/shell/properties/Sections.jsx` 40 and in Labs. Nothing else changes.

The ticket: `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/PaintRowAsHexRow.md`.

**Done here 2026-12-31:** `PaintField` takes `opacity` and `onOpacity`, and a row in a fill or stroke list passes its own (`PaintSlotRow`).

**Remainder here:** a layer's first fill, its stroke and the page have no opacity cell while their paint is not solid: the engine draws no opacity for those paints (`LayerRenderer.jsx` 784). The Labs rows (a picture's address, a tone gradient) hold no opacity.
