# Kolbox's primary accent is Figma's blue; the yellow becomes a second accent a part can be told to draw

**Filed:** 2026-11-28 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/KolboxAccentBlueAndSecondary.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🟢 `closed` · synced 2026-11-28

## Why it went there
The accent tokens and the base parts that read them are the DS's; the user asked for the ticket so the base parts follow his ruling (primary accent Figma's blue, secondary the yellow).

## What stays here
**Remainder here:** when it returns: bump, take the "FXR'S TWO ACCENTS" block out of `src/editor/kolbox.css` (fxr sets the same values there meanwhile), and pass `accent="secondary"` where a part should be yellow.

## ✅ RETURNED — 2026-11-28, kol-theme 0.228.0 and kol-component 0.382.0

🟢 `closed` in **kol-ds-ui**: Kolbox's primary accent is the repo's own blue, not Figma's (his ruling 2026-11-28, plan-2026-11-28-fxr-tickets-and-doc-frame 1.1): `#3b82f6` dark, `#1d4ed8` light, `--kol-accent-on-primary` `#ffffff`. The yellow (`#fabd2f` on `#1d2021`, dark) and rust (`#9c4a1e` on `#f9f5d7`, light) are `--kol-accent-secondary` / `-on-secondary`, with `-secondary-strong`, `-secondary-tint`, `-secondary-tint-soft`. One mechanism: `accent="secondary"` stamps `data-accent="secondary"` and one rule in `kol-color.css` points every primary accent token, the focus ring and border-focus at the secondary's. The prop is on Button, ButtonSplit, ToggleSwitch, ToggleCheckbox, ToggleBracket, Slider, TabsRow (kolbox look), TabsDocument, Menu, MenuRow, Dropdown, SwatchStack, AccountMenu, TreeRow, ColorInputRow, ContentCard, ParamBindDot, StepList, Kbd, Link, IconToggle, IconFrame, BezierPathEditor, FunctionPlot, OriginPicker. Measured: kolbox dark `<Button variant="kolbox" tone="primary">` `rgb(59, 130, 246)` on white, with `accent="secondary"` `rgb(250, 189, 47)` on `rgb(29, 32, 33)`; kolcore, minimal, folio accent tokens unchanged; no secondary falls back to the primary.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-theme ≥0.228.0 and kol-component ≥0.382.0; take the "FXR'S TWO ACCENTS" block out of `src/editor/kolbox.css`; pass `accent="secondary"` where a part should be yellow. Note the blue is the repo's (`#3b82f6` / `#1d4ed8`), not Figma's `#0c8ce9` / `#0d99ff`.

## Remainder answered — 2026-11-29 (plan 76 3.1)

**Remainder here:** none — his ruling 2026-11-29: fxr keeps Figma's blue (#0c8ce9 / #0d99ff); the secondary is the DS's, fxr's lines dropped from `src/editor/kolbox.css` and the secondary added to its `revert-layer` hand-back (the brand sheet had been rebinding it to red-200). Measured dark #fabd2f on #1d2021, light #9c4a1e on #f9f5d7.
