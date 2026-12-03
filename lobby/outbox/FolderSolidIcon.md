# kol-icons has no solid folder

**Filed:** 2026-11-29 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/FolderSolidIcon.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed` · 2026-11-29

## Why it went there
A DS base part; fxr does not restyle it from outside (plan 77).

## What stays here
**Remainder here:** when it returns: bump kol-icons; the coloured folder glyph in Home's header and sidebar draws `folder-solid`.

## ✅ RETURNED — 2026-11-29 · kol-icons@0.75.0

folder-solid is in kol-icons: the folder drawing filled, same path, 24 grid, currentColor. IconLoader name="folder-solid" or name="folder" variant="solid".

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-icons@0.75.0

## Remainder answered — 2026-11-29 (plan 77 2.3)

**Remainder here:** none — kol-icons 0.75.0 pinned; a coloured folder draws `folder-solid` on the header, the sidebar row, the card and the list row (`src/editor/pages/Home.jsx`); walked: the solid glyph in the folder's red on the card and the header.
