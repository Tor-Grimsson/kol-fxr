# PaletteGlyphsLabelColours

**Filed:** 2026-12-05 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/PaletteGlyphsLabelColours.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed`, synced 2026-12-05

## Why it went there
Plan 95 3.4: Type's brown, magenta and light gray glyph labels are hex values in `src/typelab/views/GlyphCell.jsx` because KOL's palette has no such keys. Glyphs' own values are now measured from its framework (`_local/tmp/048-plan-95/glyphs-labels/`), the same in light and dark.

## What stays here
**Remainder here:** none until it returns. On return: `GlyphCell.jsx` reads `--kol-palette-brown`, `-magenta`, `-light-gray` and its three hex values go.

---

## ✅ RETURNED — 2026-12-05 · kol-theme 0.255.0

🟢 `closed` in **kol-ds-ui** — `--kol-palette-brown` `#a67a33`, `--kol-palette-magenta` `#fa5cab` and `--kol-palette-light-gray` `#bfbfbf` in the base block of `kol-color.css`, the same in every theme and mode, with `--kol-palette-magenta-ink` and `--kol-palette-light-gray-ink` as the dark ink. Confirmed on the registry and in the 0.255.0 changelog 2026-12-05. Not measured in a browser.
**Remainder here:** none — adopted 2026-12-05 on kol-theme 0.255.0: `GlyphCell.jsx` reads the three keys, no hex left; the built app draws 166,122,51, 250,92,171 and 191,191,191 (`_local/tmp/048-plan-95/labels.mjs`).
