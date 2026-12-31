# A dashed option for the line being drawn and the box being dragged out

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/DashedLineAndBoxWhileDrawing.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-31

## Why it went there
KOL lacks the part (plan 123, 2.4; rows 16, 17 of the count). KOL owns every UI part fxr draws.

## What stays here
fxr's own drawing, until it returns.

**Remainder here:** when it returns, bump and swap the line tool preview and the drag-out box to KOL's parts.

## ✅ RETURNED: 2026-12-31

🟢 `closed` in kol-ds-ui, kol-component 0.485.0. `dashed` on `SelectionOverlay` (the area box, 1 px dashed) and on `PathNodeOverlay` with `drawing` (the line out to the cursor is `6 4`, the placed segments stay solid). Both measured in the showcase.

**Owed here now:** Bump kol-component to 0.485.0, pass `dashed` on both and take out the two hand drawn dashes.

The ticket: `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/DashedLineAndBoxWhileDrawing.md`.

## Done here: 2026-12-31

Plan 124: both pass `dashed`. Nothing is owed.
