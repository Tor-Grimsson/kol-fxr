# HubHomeFloatSurface — receipt

**Filed:** 2026-10-31 → kol-ds-ui `lobby/inbox/HubHomeFloatSurface.md`
**State:** 🔵 `filed`
**Asked:** HubHome passes a float `surface` (solid · glass-dark · glass-light) to the signed-out dock and +.
**Remainder here:** bump kol-shell when it returns; try the glasses over the line beside solid for the user.

## ✅ RETURNED — 2026-10-31 · kol-shell@0.93.0

HubHome surface="solid|glass-dark|glass-light" (AppHub: home.surface, default solid = unchanged) reaches the signed-out dock (AppFloatNav variant=dock — pill, ··· circle, sheets), the + and its menu; on a glass the + wears the float material instead of the inverted round button. Verified in studio-hub, all three surfaces, light and dark.

**Remainder here:** none — closed 2026-12-03: an old ticket, every bump it names is long past and the code it pointed at was rebuilt since. Was: bump kol-shell@0.93.0

## Remainder answered — 2026-11-29 (plan 76 1.1)

**Remainder here:** none — fxr imports nothing from kol-shell (0 imports in `src/`, read 2026-11-29): since plan 64 its frame, rails and phone nav are its own (`src/editor/shell/frame/EditorShell.jsx`, `src/editor/app/PhoneNav.jsx`), so there is no AppShell here to pass; Home's float surface is fxr's own.
