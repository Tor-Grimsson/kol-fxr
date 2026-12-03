# DropdownViewportClamp — long dropdown panels clamp to the viewport

**Filed:** 2026-08-09 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/done/DropdownViewportClamp.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-08-09 — shipped in `@kolkrabbi/kol-component@0.32.3` + `@kolkrabbi/kol-theme@0.32.4`: the panel caps itself to the space below the trigger (floating-ui `availableHeight`, padding 8), `.kol-dd-list` scrolls inside, and the panel opens scrolled to the checked row. No height prop — the clamp is automatic; consumers pass nothing. Flip-above not taken (fused-edge law). **Remainder here:** none — closed 2026-12-03: every bump it named is long past (kol-component 0.395.0, kol-icons 0.75.0, kol-theme 0.240.0) and the editor it pointed at was replaced in plan 56.

## Why it went there

`.kol-dd-*` chrome is the DS's; consumer repos are barred from patching it
(the 2026-08-09 no-shims ruling), so the fix could only ship at the source.
The defect: Dropdown opens with `flip: false` (fused trigger/panel edge) and
the Popover `size` middleware set width only — panel height was content
height regardless of the space below, so the labs "Add FX…" picker rendered
past the viewport bottom.

## What stays here

- **On ship: adopt.** Bump both packages and verify the labs picker — the
  panel should cap at the viewport with the list scrolling inside, opening
  scrolled to the selected row.
- Nothing else — no shim existed to retire (the no-shims ruling held).

## ✅ ADOPTED — 2026-08-15

kol-component ^0.46.0 / kol-theme ^0.43.1, far past the 0.32.x this asked for — verified 2026-08-15.

**Remainder here:** none.
