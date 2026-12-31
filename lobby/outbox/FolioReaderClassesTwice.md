# kol-folio loads the reader type classes a second time

**Filed:** 2026-12-31 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/FolioReaderClassesTwice.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md`, **the truth about this ticket**
**Last known:** 🟢 `closed` 2026-12-31

## Why it went there
`kol-folio.css` imports a type file the theme already loads (plan 122, 2.1). kol-folio is KOL's.

## What stays here
Nothing until it returns.

**Remainder here:** when it returns, bump kol-folio.

## ✅ RETURNED: 2026-12-31

🟢 `closed` in kol-ds-ui, kol-folio 0.25.0. `kol-folio.css` no longer imports the reader classes. Two elements of the document had leaned on the second copy, so their reader class moved to an inner span. Open: a `Figure` caption in Folio on Kolbox now takes KOL's caption line, 15 px, where it had 1.21.

**Owed here now:** Bump kol-folio to 0.25.0. Nothing else.

The ticket: `~/dev/projects/kol-ds-ui/.kol/llm-context/lobby-history/done/FolioReaderClassesTwice.md`.

## Done here: 2026-12-31

Plan 124: kol-folio is 0.25.0. Nothing is owed.
