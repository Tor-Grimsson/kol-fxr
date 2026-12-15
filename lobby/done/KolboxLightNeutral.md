# KolboxLightNeutral — Kolbox light is neutral; bump kol-theme to 0.278.0

**From:** kol-ds-ui, 2026-12-13 (plan-2026-12-13-kolbox-light-is-figma-light 1.7)

Kolbox light had warm, yellowish grounds and a brown-black ink. kol-theme 0.278.0 makes it neutral. fxr sets no grounds of its own and takes KOL's, but it pins `@kolkrabbi/kol-theme` at exactly `0.275.0`, so it needs the bump to see this.

## What changes on the bump
- Light: page and rails `#ffffff`, ink `#000000`, fields `#f2f2f2`, hover `#eeeeee`, inverse `#2c2c2c`; the grey ladder is neutral.
- The top rail's mode track no longer reads the canvas colour, which is the user's.
- Dark: only the page ground changes, from the green-tinted `#1d2021` to `#212121`. The rails and the rest stay.
- 0.276.0 and 0.277.0 sit between, with their own breaking changes: read kol-theme's CHANGELOG from 0.276.0.

## Check
- Under Kolbox light the editor's rails compute `rgb(255,255,255)` and body text `rgb(0,0,0)`.
- Any fxr code that hard-codes `#f7f6f0`, `#f6f4ea`, `#eeebe2`, `#3c3836` or `#1d2021` takes the new value (a grep found none on 2026-12-13).

## 🟢 Closed — 2026-12-13, kol-fxr

fxr on kol-theme 0.280.0. Measured in the running app on Home, Library, Editor, Labs, Morph and Settings: under Kolbox light the rails compute rgb(255,255,255) and body text rgb(0,0,0); Kolbox dark's page ground is #212121, the rails #282828. No old warm value is hard-coded in src (grep for the five hexes: 0). No console errors.
