# FolioResumeToggleCheckbox

**Filed:** 2026-12-21 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/FolioResumeToggleCheckbox.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-21 — kol-folio 0.18.0, synced 2026-12-21

## Why it went there
fxr's `pnpm build` fails: kol-folio 0.17.0 pulls kol-resume 0.3.0, which imports `ToggleCheckbox`, renamed to `Checkbox` in kol-component 0.460.0. No published KOL set builds; the fix is a kol-resume release.

## What stays here
**Remainder here:** bump `@kolkrabbi/kol-folio` to 0.18.0 (it no longer pulls kol-resume; the resume builder is inside it), reinstall, then `pnpm build` passes.

**Remainder here:** none. Done 2026-12-21: kol-folio 0.18.0 is in, kol-resume is gone from the tree, `pnpm build` passes.
