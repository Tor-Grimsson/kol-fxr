# ButtonKolboxTriggerPillFocus

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ButtonKolboxTriggerPillFocus.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: kolbox `Button`: the menu trigger as Figma (hover fill, label 500, corners 4, chevron holds its place), a pill shape, joined corners 5, and no focus ring.

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.252.0 and kol-component 0.405.0

🟢 `closed` in **kol-ds-ui** — Items 1 and 3 to 6 shipped: the trigger's hover takes the field fill, corners 4, a long name cut with the chevron kept, the pill as `radius="full"` 16 in at each side, joined corners 5. Item 2 (the trigger label 13 / 24 at 500) not built, by his ruling of 2026-12-04: "no" (relayed by the main thread). The focus ring: on Tab only, as every theme (ruled 2026-12-05; "no ring at all" withdrawn). In the changelogs of both versions.
**Remainder here:** none — adopted 2026-12-05: the trigger's hover, `min-w-0` and chevron `shrink-0` patches deleted; the pills on `radius="full"`. Kept: the pressed border 0, the chevron's 3 gap and 7 inset, and the pills' 8 gap (the tile is a child, not `iconLeft`). On kol-theme 0.252.1 and kol-component 0.405.1 the ring patch is gone (no ring after Escape, a ring after Tab, measured) and the pills take KOL's default tone for the field fill. Measured before and after in the built app (`_local/tmp/047-nine-tickets-return/`). Was: bump kol-theme 0.252.0 and kol-component 0.405.0; delete the Home trigger patch in `HomeRail.jsx` and `PILL` in `Home.jsx` (use `radius="full"`); the trigger label keeps fxr's own type; rerun fxr's checks.
