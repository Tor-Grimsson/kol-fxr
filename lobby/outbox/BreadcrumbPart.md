# BreadcrumbPart

**Filed:** 2026-12-03 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/BreadcrumbPart.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, synced 2026-12-03

## Why it went there
Plan 90 § 1.3, controls review gaps 13: two hand-made breadcrumbs; KOL's lives private inside MediaLibrary. His ruling: every control comes from KOL; nothing is built locally meanwhile.

## What stays here
**Remainder here:** when it returns: bump and swap the places the ticket names to the KOL part (plan 90 W4).

## ✅ RETURNED — 2026-12-03 · kol-shell@0.138.0

No new part: kol-shell already ships Breadcrumb with the same items API, so it was extended. Its type, gap and inks read --kol-breadcrumb-* and kolbox draws the media picker path. Details in the Built block above.

**Remainder here:** bump kol-shell 0.138.0 and kol-theme 0.241.0; import Breadcrumb from kol-shell

## ✅ RETURNED, follow-up — 2026-12-03 · kol-component@0.399.0

On the user's ruling, `Breadcrumb` lives in kol-component (a control, not a frame); kol-shell 0.139.0 re-exports it. Same API, markup and classes. fxr takes it without kol-shell. This replaces "import Breadcrumb from kol-shell" above.

**Remainder here:** bump kol-component 0.399.0 (kol-theme 0.243.0 or later); `import { Breadcrumb } from '@kolkrabbi/kol-component'`.

## Adopted — 2026-12-03 (plan 90 W4, kol-component 0.399.0, kol-theme 0.243.0)

Adopted in part: the media picker's path is `Breadcrumb` from kol-component 0.399.0. Left: the Media page's path in the top bar (the bar's type is 13/22 and 16 apart, KOL's breadcrumb is 11/16 and 4 apart).

**Remainder here:** his word on the top bar's path (plan 90 4.9)

## Closed here — 2026-12-03 (plan 90 4.9)

What was left went out as a follow-up ticket, came back and was adopted the same day; `pnpm controls` reads gap 0.

**Remainder here:** none
