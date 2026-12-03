# The prompt window acts on Enter at key down and hands focus back, so the opener fires on the same Enter

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/PromptEnterReopensItsOpener.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-11-28

## Why it went there
The prompt is the DS's `useModal`; the fault is in when it confirms.

## What stays here
**Remainder here:** when it returns: bump; drop Write's work-round on Folder › New folder….

## ✅ RETURNED — 2026-11-28, kol-theme 0.228.0 and kol-component 0.382.0

🟢 `closed` in **kol-ds-ui**: `useModal`'s prompt, confirm and alert (default and kolbox looks, `molecules/Modal.jsx`) arm on Enter's key down and act on its key up, so the focus goes back to the opener after the press is over. Measured: a prompt opened from a kolbox Dropdown's row, typed and confirmed with Enter, resolves with the value and the Dropdown's list is not in the DOM 300 ms later (before the fix it was open again).

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-component ≥0.382.0; drop Write's work-round on Folder › New folder….

## Remainder answered — 2026-11-29 (plan 76 2.4)

**Remainder here:** none — Write's Folder › New folder… work-round is gone; walked: typed and confirmed with Enter, 0 menus open 300 ms later.
