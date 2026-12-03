# The kolbox Input has no plain text field: sm is mono, md has 4 of side padding

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxInputPlainTextField.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-11-28

## Why it went there
The Input is a DS base part; its kolbox sizes are a mono value field and a search field built for a glyph, with nothing for plain words, which is what the writer's file name and Filter need.

## What stays here
**Remainder here:** when it returns: bump; the writer's file name and Filter fields and Home's search drop their workarounds (the glyphs if he wants them gone, `pl-2! gap-2.5!`).

## ✅ RETURNED — 2026-11-28, kol-theme 0.228.0 and kol-component 0.382.0

🟢 `closed` in **kol-ds-ui**: `Input variant="kolbox"`: `md` with no `iconLeft` is `px-2`; a new `text` prop sets the value in the sans 11 / 16 (an explicit prop, so no existing `sm` hex field moves); `sm` without it stays mono. Measured: `size="md"` text 8 from each edge; `size="sm" text` Inter 11 / 16; `size="sm"` JetBrains Mono 12 / 16.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-component ≥0.382.0 and kol-theme ≥0.228.0; pass `text` on the writer's file name and Filter fields, drop their glyphs if he wants them gone, and Home's `pl-2! gap-2.5!`.

## Remainder answered — 2026-11-29 (plan 76 2.4)

**Remainder here:** none — the writer's Filter passes `text` (Inter 11 / 16 measured); Home's `pl-2! gap-2.5!` stays while its search keeps the glyph.
