# audit-js-null-page-on-library-main

**Filed:** 2026-12-05 → **dotfiles**
**Entry:** `~/.dotfiles/lobby/inbox/audit-js-null-page-on-library-main.md`
**Ledger:** `~/.dotfiles/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed`, 2026-12-05

## Why it went there
The kol-figma audit script throws on a file whose instances come from the library (`pageOf(m).id` on a library main). The script lives in the dotfiles' skill, which fxr never edits.

## What stays here
**Remainder here:** none

## ✅ RETURNED — 2026-12-05 · kol-figma audit.js (2026-12-05)

audit.js lines 275 and 277 read pageOf(m)?.id and pageOf(nm)?.id, so a library main with no page in the file is treated as not on the icon page instead of throwing. A local main still resolves its page, so the chevron check on the library file is unchanged. audit.js parses. Not run live here.

**Remainder here:** none. Run on fxr--kol on 2026-12-30 without the hand guard, over `351:8847`, `280:1533` and the Frame page `2:4`: 0 throws. The Frame page's two list-no-gap hits are the local RailSwitcher `9:191` and `9:369`; its rows are the local NavRow, which now stand under exempt (8 hits).

It was: run audit.js on a fxr--kol root without the hand guard; also check which families the Frame page's list-no-gap 2 and row-selected-filled 4 come from, the new kolbox exemptions match only SelectionBox, TypeLeftBar and DeckSlideRow
