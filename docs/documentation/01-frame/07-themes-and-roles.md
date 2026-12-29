---
title: Themes and roles
type: reference
status: active
updated: 2026-12-29
verified: 2026-11-29
description: The two themes and the system setting, where each is chosen and kept, and the colour roles, type roles, sizes and radii defined in kolbox.css, with their values in Dark and Light.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - themes
  - roles
  - kolbox-css
  - colour-roles
  - type-roles
sources:
  - src/editor/kolbox.css
  - src/editor/variant.js
  - src/editor/shell/windows/WindowSettings.jsx
  - src/main.jsx
  - index.html
related:
  - "[[INDEX|frame]]"
  - "[[02-rails|rails]]"
  - "[[../16-construction/INDEX|construction]]"
---

# Themes and roles

fxr has two themes, Dark and Light, and a third setting, System, that follows the operating system. Every colour and every size the frame draws is a role: a name defined once and used everywhere. The tables below are those roles, with the value each one has in Dark and in Light, read from the running app.

## Choosing a theme

| Setting | Where | Values |
|---|---|---|
| Mode | Settings › Display › Mode | Dark, Light, System |
| Style | Settings › Display › Style | Default, Kolbox |

The roles on this page are Kolbox's, the only theme fxr draws.

| Case | What happens |
|---|---|
| First visit, nothing saved | Dark |
| A saved Light or Dark | it is applied before the first paint |
| System chosen | follows the OS live, with no reload (62 properties read with the OS scheme light equalled Light, with it dark equalled Dark) |
| A reload with System saved | the page follows the OS from the first paint and Settings reads System |
| A part that names its own theme | Write's stage (View › Light canvas, Dark canvas) takes its own theme. The board Generate and Tune draw on is always Light. The Editor draws its canvas in the engine's dark colours |

Interface text is Inter; values, numbers and the construction marks' numbers are mono, except the right rail's fields, which are Inter 11 as Figma's (plan 91 5.1).

## Colour roles

Every colour the frame draws is KOL's: a utility (`bg-surface-secondary`) or, where KOL registers none, its variable (`bg-(--kol-kolbox-canvas)`). A page is `surface-secondary`; the ground under a canvas and the well inside a window are `surface-primary`. Dark and Light differ only in the value each role has. A value written `#rrggbb at N%` is that colour at N percent over whatever is under it. Values are from the running app.

| KOL name | Dark | Light | Used for |
|---|---|---|---|
| `surface-primary` | `#1d2021` | `#f7f6f0` | the ground under a canvas (the Editor's shell, the timeline) and the well inside a window |
| `surface-secondary` | `#282828` | `#f6f4ea` | a page (Home, a file browser, a list), a rail, the dock, a pill, a window |
| `--kol-kolbox-canvas` | `#393939` | `#eeebe2` | the stage a canvas sits on |
| `ui-field` | `#ffffff at 6%` | `#3c3836 at 8%` | the fill of a control at hover or held; the fill of an input |
| `ui-line` | `#444444` | `#e6e6e6` | the one edge: every 1 px line |
| `surface-on-primary` | `#ffffff` | `#3c3836` | the ink |
| `oq-64` | `#b2b2b2` | `#7c6f64` | the quiet ink |
| `accent-primary` | `#0c8ce9` | `#0d99ff` | the blue (Figma's own) |
| `--kol-accent-on-primary` | `#ffffff` | `#ffffff` | the ink on the blue |
| `--kol-accent-secondary` | `#fabd2f` | `#9c4a1e` | the yellow in Dark, the brown in Light (stars, what should read warm) |
| `--kol-accent-on-secondary` | `#1d2021` | `#f9f5d7` | the ink on it |
| `ui-info` | `#83a598` | `#076678` | status ink |
| `ui-success` | `#b8bb26` | `#79740e` | status ink |
| `ui-error` | `#fb4934` | `#9d0006` | status ink |
| `surface-primary` (menu) | `#1d2021` | `#f7f6f0` | the menu's surface |
| `accent-tint` | `#0c8ce9 at 16%` | `#0d99ff at 25%` | the lit tint |
| `--kol-accent-tint-soft` | `#0c8ce9 at 15%` | `#0d99ff at 15%` | the selected-tile tint |
| `--kol-fg-04` | `#ffffff at 4%` | `#3c3836 at 4%` | the hover fill of a row (the text at 4 percent) |
| `--kol-fg-ab-24` | `#000000 at 24%` | `#ffffff at 24%` | the dim behind a window |
| `--kol-ui-selected` | `#394360` | `#e5f4ff` | the selected tile, Figma's own value; the switcher's lit tile and the tile and split buttons |
| `--kol-ui-selected-ink` | `#7cc4f8` | `#007be5` | the glyph on it |

The five construction colours are tabled with the style they belong to in [[../16-construction/INDEX|construction]].

## Type roles

A type role sets a size and a line height, and where the table says so a letter spacing and a weight. Interface text is Inter; values, numbers and the construction marks' numbers are mono, except the right rail's fields, which are Inter 11 as Figma's (plan 91 5.1).

| Role | Size | Line | Letter spacing | Weight, Dark | Weight, Light | Used for |
|---|---|---|---|---|---|---|
| Title | 16px | 22px | none | 550 | 500 | a window's title |
| Section | 11px | 16px | 0.005em | 550 | 500 | a rail section's title |
| Label | 11px | 16px | 0.005em | 450 | 500 | a control's label |
| Help | 11px | 15px | none | inherits | inherits | quiet help |
| Meta | 10px | 14px | none | inherits | inherits | the 10 mono meta line |
| Value | 12px | 16px | none | inherits | inherits | a mono value |
| Document | 13px | 22px | none | 550 | 500 | the file name in the Editor's rail |
| Row | 11px | 16px | 0.005em | 450 | 400 | a list row |
| Rail title | 14px | 20px | none | 550 | 500 | the selection's name in the right rail |
| Brand | 15px | 21px | none | 600 | 600 | the brand line; read by Write only |

The fonts are Inter (variable, 100 to 900) and JetBrains Mono (variable, 100 to 800).

## Sizes and radii

These do not change between Dark and Light.

| What | Value |
|---|---|
| A control's height | 24; 44 on a touch screen outside the Editor |
| A menu row | 24 |
| A dock slot | 32 |
| A rail's width | 240 |
| The switcher and a collapsed rail | 49 |
| A bar's height | 56 |
| A pane window | 320 |
| The timeline | 200, 480 expanded |
| A window, the wide window, a popover beside a rail | 480, 820, 240 |
| The generator window | 880 by 656 |
| The search window | 586 |
| Corners | 2 small; 4 for controls, tab tracks and wells; 12 for a window and a menu; 13 for the search window |
| Menu and dock shadow | two drops and two inset hairlines |

## The house rules, as the colours do them

| Rule | In the colours |
|---|---|
| One ground colour | `surface-secondary` is a page and what floats or docks; `surface-primary` is the ground under a canvas and a window's well; `--kol-kolbox-canvas` is the stage; `ui-field` is a tint, never a ground |
| Edges are lines | one colour, `ui-line`, for every line; a rail's edge, a section's rule and the timeline's cells all read it |
| No fill at rest | the only fills a control takes are `ui-field` and `--kol-fg-04` on hover, and the selected pair on the lit tile |

## Build notes

Colours are KOL's Tailwind utilities from kol-theme (`bg-surface-secondary`, `text-oq-64`) or KOL variables in brackets (`bg-(--kol-kolbox-canvas)`); fxr declares no colour names of its own (ticket SurfaceNamesFromKol, 2026-12-09; the old `--color-*` roles are in `_local/retired/095-fxr-colour-role-names/`). Type steps are `kolbox.css`'s (`text-row`). Mode is kept in the `localStorage` key `kol-theme`, which writes `data-theme` on `<html>` (`system` removes the attribute); Style is the skin, saved as `kol-style` (`default`, `kolbox`; unset is Kolbox) by kol-shell's settings window. `src/main.jsx` stamps the saved Style as `data-theme-variant` on `<html>` on every load. The Theme row that offered `kolcore`, `minimal` and `folio` left Settings with plan 77 1.19 (fxr's roles exist for kolbox only). `index.html` carries `data-theme="dark"`; `THEME_BOOT_SCRIPT` stamps a saved `light` or `dark` before first paint; for `system` the theme's `prefers-color-scheme` rules answer, and a line in `index.html` after the boot script removes `data-theme` on reload (plan 77 1.6). Write's stage puts `data-theme-variant="kolbox"` and `data-theme` on one element and KOL's inline utilities read its theme there; the board's `<svg>` carries `data-theme="light"`; the Editor's canvas is `data-theme="dark"` on `.kol-design-editor`. Fonts are in `public/fonts/`; `--font-sans` and `--font-mono` are `'Inter', system-ui, sans-serif` and `'JetBrains Mono', ui-monospace, monospace`. The construction roles are `--color-construction-*`. The selected pair `--kol-ui-selected` and `--kol-ui-selected-ink` is used by the switcher's lit tile and `SplitButton`. `text-brand` is declared in `kolbox.css` (`@theme`) and emitted only where a screen uses it. Dark weights come from `--kol-kolbox-title-weight` 550, `--kol-kolbox-label-weight` 450, `--kol-kolbox-row-weight` 450; Light sets none, so each role takes the fallback in the sheet (500, 500, 400). Size and line of the section, label and row roles come from `--kol-kolbox-text`, `--kol-kolbox-text-lh` and `--kol-kolbox-text-ls`.

Values are the computed ones on `<html>`. Inside the Editor's canvas `--kol-surface-secondary` is repainted to the canvas grey; the rulers read `--kol-ui-ruler-ground`, declared on the root.

### Colour roles

| KOL name | Utility | Dark | Light |
|---|---|---|---|
| `--kol-surface-primary` | `bg-surface-primary` | `#1d2021` | `#f7f6f0` |
| `--kol-surface-secondary` | `bg-surface-secondary` | `#282828` | `#f6f4ea` |
| `--kol-kolbox-canvas` | `bg-(--kol-kolbox-canvas)` | `#393939` | `#eeebe2` |
| `--kol-ui-field` | `bg-ui-field` | `#ffffff at 6%` | `#3c3836 at 8%` |
| `--kol-ui-line` | `border-ui-line` | `#444444` | `#e6e6e6` |
| `--kol-surface-on-primary` | `text-surface-on-primary` | `#ffffff` | `#3c3836` |
| `--kol-oq-64` | `text-oq-64` | `#b2b2b2` | `#7c6f64` |
| `--kol-accent-primary` | `bg-accent-primary` | `#0c8ce9` | `#0d99ff` |
| `--kol-accent-on-primary` | `text-(--kol-accent-on-primary)` | `#ffffff` | `#ffffff` |
| `--kol-accent-secondary` | `text-(--kol-accent-secondary)` | `#fabd2f` | `#9c4a1e` |
| `--kol-accent-on-secondary` | `text-(--kol-accent-on-secondary)` | `#1d2021` | `#f9f5d7` |
| `--ui-info` | `text-ui-info` | `#83a598` | `#076678` |
| `--ui-success` | `text-ui-success` | `#b8bb26` | `#79740e` |
| `--ui-error` | `text-ui-error` | `#fb4934` | `#9d0006` |
| `--kol-accent-tint` | `bg-accent-tint` | `#0c8ce9 at 16%` | `#0d99ff at 25%` |
| `--kol-accent-tint-soft` | `bg-(--kol-accent-tint-soft)` | `#0c8ce9 at 15%` | `#0d99ff at 15%` |
| `--kol-fg-04` | `bg-(--kol-fg-04)` | `#ffffff at 4%` | `#3c3836 at 4%` |
| `--kol-fg-ab-24` | `bg-(--kol-fg-ab-24)` | `#000000 at 24%` | `#ffffff at 24%` |
| `--kol-ui-ruler-ground` | (the rulers, `kolbox.css`) | `#282828` | `#f6f4ea` |
| `--kol-ui-selected` | kol-theme | `#394360` | `#e5f4ff` |
| `--kol-ui-selected-ink` | kol-theme | `#7cc4f8` | `#007be5` |

### Type roles

Type steps are Tailwind `text-*` utilities (`text-row`, `text-meta`). A role sets a size and a line height, and where the table says so a letter spacing and a weight.

| Role | Size | Line | Letter spacing | Weight, Dark | Weight, Light |
|---|---|---|---|---|---|
| `text-title` | 16px | 22px | none | 550 | 500 |
| `text-section` | 11px | 16px | 0.005em | 550 | 500 |
| `text-label` | 11px | 16px | 0.005em | 450 | 500 |
| `text-help` | 11px | 15px | none | inherits | inherits |
| `text-meta` | 10px | 14px | none | inherits | inherits |
| `text-value` | 12px | 16px | none | inherits | inherits |
| `text-document` | 13px | 22px | none | 550 | 500 |
| `text-row` | 11px | 16px | 0.005em | 450 | 400 |
| `text-rail-title` | 14px | 20px | none | 550 | 500 |

| Role | Used for |
|---|---|
| `text-title` | a window's title |
| `text-section` | a rail section's title |
| `text-label` | a control's label |
| `text-help`, `text-meta`, `text-value` | quiet help, the 10 mono meta line, a mono value (Inter or mono is set by the element) |
| `text-document` | the file name in the Editor's rail |
| `text-row` | a list row |
| `text-rail-title` | unused since plan 91 5.1 (the selection's name in the right rail is Inter 13 at the label weight) |
| `text-brand` | the brand line; declared in the sheet and read by Write only |

`text-brand` is declared in `kolbox.css` and emitted only where a screen uses it, so the running app's root does not carry it; its row reads from the sheet.

| Role | Size | Line | Letter spacing | Weight | Where |
|---|---|---|---|---|---|
| `text-brand` | 15px | 21px | none | 600 | the sheet (`@theme`) |

Weights in Dark come from the theme (`--kol-kolbox-title-weight` 550, `--kol-kolbox-label-weight` 450, `--kol-kolbox-row-weight` 450); Light sets none, so each role takes the fallback written in the sheet (500, 500, 400). The size and line of `text-section`, `text-label` and `text-row` come from `--kol-kolbox-text`, `--kol-kolbox-text-lh` and `--kol-kolbox-text-ls`: 11px, 16px, 0.005em in both.

| Role | Value |
|---|---|
| `--font-sans` | `'Inter', system-ui, sans-serif` |
| `--font-mono` | `'JetBrains Mono', ui-monospace, monospace` |

### Sizes and radii

From the same file. These do not change between Dark and Light.

| Role | Value | Used for |
|---|---|---|
| `--spacing-control` | 24 (`--kol-kolbox-ctl`) | the height of a control; 44 on a touch screen outside the Editor |
| `--spacing-row` | 24 | a menu row |
| `--spacing-cell` | 32 | a dock slot |
| `--spacing-rail` | 240 | a rail's width |
| `--spacing-rail-collapsed` | 49 | the switcher and a collapsed rail |
| `--spacing-top-rail` | 56 | a bar's height |
| `--spacing-pane` | 320 | a pane window |
| `--spacing-timeline`, `--spacing-timeline-expanded` | 200, 480 | the timeline |
| `--spacing-modal`, `--spacing-modal-wide`, `--spacing-popover` | 480, 820, 240 | a window, the wide window, a popover beside a rail |
| `--spacing-modal-generator`, `-height` | 880 by 656 | the generator window |
| `--spacing-modal-search` | 576 | nothing now: the search window takes its 586 from KOL's `CommandOverlay` |
| `--radius-xs` | 2 | |
| `--radius-sm`, `--radius-control`, `--radius-track`, `--radius-well` | 4 | controls, tab tracks, wells |
| `--radius-search`, `--radius-modal`, `--radius-menu` | 12 | the search window, a window, a menu |
| `--shadow-menu` | two drops (2 and 10 down) and two inset hairlines | a menu |
| `--shadow-dock` | two drops and two inset hairlines | the dock |

### Code map

| File | What it holds |
|---|---|
| `src/editor/kolbox.css` | every role above; the accent and selected pair (`:root[data-theme-variant="kolbox"]`, light and dark); the construction roles; the rail widths and their drag defaults; the phone size rule |
| `src/main.jsx` | stamps the saved Style (`kol-style`, or Kolbox) as `data-theme-variant` before the sheet loads; `src/App.jsx`'s `useStyle('kolbox')` keeps it |
| `index.html` | the `data-theme="dark"` default and the theme boot script |
| `src/editor/shell/windows/WindowSettings.jsx` | the rows it hands kol-shell's settings window, which draws Mode and Style |
| `src/editor/variant.js` | the style context (`default` or `kolbox`) the shared parts read |
