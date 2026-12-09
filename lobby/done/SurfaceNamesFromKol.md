# SurfaceNamesFromKol — fxr's own colour names go; it reads KOL's, and the doc says which grey is a page

**Staged:** 2026-12-06, from kol-ds-ui (plan-2026-12-06-media-one-build 6.1 and 6.2)
**Change:** fxr draws its surfaces with KOL's names (`bg-surface-primary`, `bg-surface-secondary` and the rest), and its themes doc says a page is `surface-secondary`.

## The problem

`src/editor/kolbox.css` declares a second name for each KOL colour in Tailwind's `@theme`: `--color-ground` is `var(--kol-surface-primary)` (#1d2021), `--color-panel` is `var(--kol-surface-secondary)` (#282828), `--color-canvas` is `var(--kol-kolbox-canvas)`, and so on. `docs/documentation/01-frame/07-themes-and-roles.md` line 59 calls Ground "the page under everything, and the shell". fxr's own code paints its pages (Home, Recents) `bg-panel`, #282828; `bg-ground` paints the editor's shell under the canvas (`EditorShell.jsx` 25), the timeline and the wells inside windows (`WindowMediaPicker.jsx` 184). KOL's Media copied fxr's Home picture, and the KOL Figma screens were first drawn from the doc's line, so the two disagreed. His questions: "Ground? do you mean surface primary?", "why woud he use color ground as token name? where does that come from?"

## The fix

- The rule, decided in kol-ds-ui 6.1: an app's page (Home, a file browser, a list) is `surface-secondary`; `surface-primary` is the ground under a canvas and the well inside a window. fxr's code already follows it.
- fxr's `@theme` role names (`--color-ground`, `--color-panel`, `--color-canvas`, `--color-field`, `--color-border`, `--color-text`, `--color-muted`, `--color-menu` and the rest) retire to `_local/retired/`; every use reads KOL's variable or its utility instead.
- The themes doc's table names KOL's variables only, and says a page is `surface-secondary`, the shell and wells `surface-primary`.

## Definition of done

- [x] 0 `--color-ground`, `--color-panel`, `--color-canvas` declarations in kol-fxr (grep).
- [x] Home's before and after pictures 0 pixels apart, in dark and light.
- [x] `07-themes-and-roles.md` names a page `surface-secondary` and the shell and wells `surface-primary`.

## 🟢 Closed — 2026-12-09, kol-fxr

fxr's `@theme` colour names are retired to `_local/retired/095-fxr-colour-role-names/` (kolbox.css as it stood). 711 uses in 150 files under `src/` now read KOL's utility (`bg-surface-secondary`, `text-oq-64`, `border-ui-line` and the rest) or, where kol-theme registers none, its variable (`bg-(--kol-kolbox-canvas)`). Write's paper and ink (`src/writer/Rich.jsx:366`) set `--kol-surface-primary` and `--kol-surface-on-primary` on the stage. `grep` finds 0 `--color-ground`, `--color-panel` or `--color-canvas` declarations. Home in the browser on 0.416.0 / 0.265.0 is 0 px from before in dark and in light, and the Editor 0 px in dark (`_local/tmp/053-ds-tickets/`). The rulers read KOL's `--kol-ui-ruler-ground` (kol-ds-ui's ruling); fxr declares it on `:root[data-theme-variant="kolbox"]` in `kolbox.css` until kol-theme ships it. `docs/documentation/01-frame/07-themes-and-roles.md` names KOL's variables only and says a page is `surface-secondary` and the shell and wells `surface-primary`; `01-frame/INDEX.md`, `02-rails.md`, `03-dock-and-timeline.md` and `16-construction/INDEX.md` read KOL's names too.

**Remainder here:** after the next kol-theme bump (the release after 0.265.0), drop fxr's own `--kol-ui-ruler-ground` line in `src/editor/kolbox.css`.
