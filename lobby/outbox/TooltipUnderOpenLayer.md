# A tooltip opens beside a menu that is already open

**Filed:** 2026-11-29 → **kol-ds-ui**
**Entry:** `~/dev/projects/kol-ds-ui/lobby/inbox/TooltipUnderOpenLayer.md`
**Ledger:** `~/dev/projects/kol-ds-ui/lobby/INDEX.md` — **the truth about this ticket**
**Last known:** 🔵 `filed` · 2026-11-29

## Why it went there
The tooltip and the layer stack are base parts; most of the tips over open menus are the DS's own.

## What stays here
**Remainder here:** when it returns: bump kol-component; drop `disabled={open}` on the Tooltips in SplitButton, RailSwitcher, Randomiser, Home (View options), HomeRail (account chip), ParamBindDot and the writer's More tools.

## ✅ RETURNED — 2026-11-29 · kol-component@0.392.0

A tooltip does not open, and closes if open, while a layer opened after its trigger's own layer is open (Menu, Dropdown list, PopoverPanel, ModalDialog), or when its trigger has aria-expanded=true. A trigger inside the open layer still shows its tip. Note: a persistent window also silences tooltips outside it while it is open; useModal prompts, FullscreenOverlay and Rail do not register. Needs kol-theme 0.238.0.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-component@0.392.0 and kol-theme@0.238.0, drop the disabled={open} call sites

## Remainder answered — 2026-11-29 (plan 77 W9)

**Remainder here:** none — kol-component 0.392.0 and kol-theme 0.238.0 pinned; the `disabled={open}` stopgaps gone from SplitButton, RailSwitcher, Randomiser, Home, HomeRail, ParamBindDot and the writer (the tabs builder drops its own). Walked on Home: Create open, 1.5 s on View options: 0 tips; View options open, on itself and on a rail tile: 0; nothing open, a rail tile: 1.
