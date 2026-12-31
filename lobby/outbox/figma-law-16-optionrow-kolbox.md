# figma-law-16-optionrow-kolbox

**Filed:** 2026-12-06 → **dotfiles**
**Entry:** `~/.dotfiles/lobby/inbox/figma-law-16-optionrow-kolbox.md`
**Ledger:** `~/.dotfiles/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, 2026-12-06

## Why it went there
kol-figma LAW 16 and its audit flag OptionRow's code fills under kolbox; the law lives in the dotfiles skill, which fxr never edits.

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-06 · kol-figma LAW.md + audit.js (2026-12-06)

LAW 16's kolbox departure names OptionRow: it keeps the code's hover and selected fills. audit.js exempts row-selected-filled on OptionRow. Parses, one-source clean. Not run live here.

It was: re-run audit.js on fxr--kol; OptionRow's 8 hits should land under exempt.

## Settled here: 2026-12-30, plan 119 3.2

audit.js ran read only on three roots of fxr--kol and on the OptionRow set `51:63333` in the published library `pkH8n7uJB7rIZltD92GtFk`. It did not throw. OptionRow gives 0 errors and 0 exempt hits: the published set has size variants only, no selected or hover one, so the 8 false errors are gone and there is nothing to exempt. The exemption for OptionRow itself was therefore not seen firing; NavRow's, in the same list, caught 8 on the Frame page. Report: `_local/tmp/193-plan-119/figma/audit.md`.

**Remainder here:** none
