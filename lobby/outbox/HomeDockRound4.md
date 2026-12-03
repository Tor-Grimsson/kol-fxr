# HomeDockRound4 — receipt

**Filed:** 2026-10-31 → kol-ds-ui `lobby/inbox/HomeDockRound4.md`
**State:** 🟢 `closed` — adopted 2026-10-31 at kol-shell 0.95.0, walked at `/?float=glass-dark`
**Asked:** the + keeps its solid look whatever the dock's surface; the ··· joins the pill; the ··· opens like the + menu; the dock's slots get a hover.
**Remainder here:** bump kol-shell when it returns; walk `/?float=glass-dark` for the user.

## ✅ RETURNED — 2026-10-31 · kol-shell@0.95.0

kol-shell 0.95.0: the + is the solid inverted round button on every surface — `home.surface` now dresses only the dock and its menu cards. On AppFloatNav's dock the ··· is the pill's last slot, and it opens the same card the + uses (usePopover + PopoverPanel, surface-dressed), beside the pill with its bottom level; it stays ··· and lights while open — no × swap, no Close tooltip, no tall sheet. Every unlit dock slot takes the menu row's hover (oq-04 ground, on-primary ink). Checked on all three surfaces in light and dark. The hover lives on the dock for now; it moves into TabsRow when kol-component is free.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-shell@0.95.0, then check fxr's Home at /?float=glass-dark

## Remainder answered — 2026-11-29 (plan 76 1.1)

**Remainder here:** none — fxr imports nothing from kol-shell (0 imports in `src/`, read 2026-11-29): since plan 64 its frame, rails and phone nav are its own (`src/editor/shell/frame/EditorShell.jsx`, `src/editor/app/PhoneNav.jsx`), so there is no AppShell here to pass; Home's dock is fxr's own.
