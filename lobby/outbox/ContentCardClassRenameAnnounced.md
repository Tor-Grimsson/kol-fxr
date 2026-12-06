# ContentCardClassRenameAnnounced

**Filed:** 2026-12-04 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/ContentCardClassRenameAnnounced.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 94: a kol-theme class rename (`--kolbox` to `--record`) broke fxr's cards silently: announce renames as breaking or keep an alias.

## What stays here
**Remainder here:** on return, delete fxr's local patch named in the entry.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.252.0

🟢 `closed` in **kol-ds-ui** — `.kol-content-card--kolbox` is an alias of `.kol-content-card--record` again, on the retirement ledger, and the kol-theme 0.252.0 changelog says so; gate rule R5 in `validate:retirements` now fails any kol-theme class that leaves without an alias.
**Remainder here:** none. fxr already renamed its cards; the alias is there if anything still reads the old name.
