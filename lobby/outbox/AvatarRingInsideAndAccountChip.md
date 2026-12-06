# AvatarRingInsideAndAccountChip

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/AvatarRingInsideAndAccountChip.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: `Avatar`: the ring inside the circle; the compact account chip 47 by 24 with the avatar on top, as Figma.

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.252.0 and kol-component 0.405.0

🟢 `closed` in **kol-ds-ui** — Avatar `ring` inside the disc (a ringed 24 measures 24 by 24), its colour `--kol-avatar-ring` (the ui line unset; kolbox the ink at 40%, ruled 2026-12-05); the compact account chip under kolbox 47 by 24, the picture on top in a 2 cut of the ground. In the changelogs of both versions.
**Remainder here:** none — adopted 2026-12-05: the two `ring-inset` patches and the `.kol-account-chip` block deleted. Kept: one line setting the chip's cut colour to the rails' ground (`--color-panel`); KOL cuts in `--kol-surface-primary`, which drew a dark ring on fxr's rail. Measured before and after in the built app (`_local/tmp/047-nine-tickets-return/`). Was: bump kol-theme 0.252.0 and kol-component 0.405.0; delete `ring-inset ring-(--kol-oq-48)!` on the two Home avatars in `HomeRail.jsx` and the `.kol-account-chip` block in `kolbox.css`. The ring is the ink at 40% in kolbox, brighter than fxr's patch.
