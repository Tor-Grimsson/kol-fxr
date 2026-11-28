# Kolbox's primary accent is Figma's blue; the yellow becomes a second accent a part can be told to draw

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxAccentBlueAndSecondary.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed` · synced 2026-11-28

## Why it went there
The accent tokens and the base parts that read them are the DS's; the user asked for the ticket so the base parts follow his ruling (primary accent Figma's blue, secondary the yellow).

## What stays here
**Remainder here:** when it returns: bump, take the "FXR'S TWO ACCENTS" block out of `src/editor/kolbox.css` (fxr sets the same values there meanwhile), and pass `accent="secondary"` where a part should be yellow.
