# TreeRowListLeadingSlot

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/TreeRowListLeadingSlot.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: `TreeRow` list: a leading control before the name, and the active weight (a feature, after Glyphs).

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-component 0.405.0

🟢 `closed` in **kol-ds-ui** — `TreeRow list leading`: the control beside the row's button, never inside it, 4 in, the name 28 in (the Done when line). In the kol-component 0.405.0 changelog. The active weight 450 was not built: the list row's 550 is Figma's, and fxr already sets `--kol-tree-row-title-weight`; that is a ruling, not a build. The 450 active weight was ruled "no" by him on 2026-12-04.
**Remainder here:** none — adopted 2026-12-05: `leading` passed; `pl-7!`, `h-6!` and the absolute span deleted; nothing kept. Measured before and after in the built app (`_local/tmp/047-nine-tickets-return/`). Was: bump kol-component 0.405.0; pass `leading` and delete `pl-7!`, `h-6!` and the absolute span in `LayersPanel.jsx`. The weight variable that row reads is renamed in its own ticket, `RowWeightRenameListRow`.
