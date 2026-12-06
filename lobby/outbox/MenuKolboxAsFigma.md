# MenuKolboxAsFigma

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/MenuKolboxAsFigma.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: kolbox `Menu`: panel and row corners, group spacing and label, 24 icon column, a 40 row, the dim row and position of an open submenu, measured against Figma.

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.252.0 and kol-component 0.405.0

🟢 `closed` in **kol-ds-ui** — Items 1 to 8 shipped as built 2026-12-04: panel corners 13, rows 5, 7 about the group rule, the open submenu's row dim (fg-06, the nearest stop to white at 5%), the submenu 8 above its row, the group label 11 / 16 at 450 and 16 in, a 24 icon column, `Menu size="lg"` with 40 rows. Item 9 needs no build: `rootClassName` already replaces the wrapper. In the changelogs of both versions (kolbox Menu; Menu `size="lg"`).
**Remainder here:** none — adopted 2026-12-05: both `panelClassName` patches and the `.kol-menu-panel` rule deleted, the Create menu on `Menu size="lg"`. Kept on the Home menu, never asked in the ticket: the lines at fg-12 and the label 4 after its icon. Measured before and after in the built app (`_local/tmp/047-nine-tickets-return/`). Was: bump kol-theme 0.252.0 and kol-component 0.405.0; delete the two menus' `panelClassName` patches in `HomeRail.jsx` and `Home.jsx` and the `.kol-menu-panel` submenu rule in `kolbox.css`; the Create menu takes `Menu size="lg"`; the Home trigger keeps passing `rootClassName`; rerun fxr's checks.
