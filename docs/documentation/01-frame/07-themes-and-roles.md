---
title: Themes and roles
type: reference
status: active
updated: 2026-11-29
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

fxr has two themes, Dark and Light, and a third setting, System, that follows the operating system. Every colour and every size the frame draws is a role: a name defined once in `src/editor/kolbox.css` and read by Tailwind utilities (`bg-panel`, `text-muted`, `text-row`). The tables below are that file's roles, with the value each one has in Dark and in Light, read from the running app.

## Choosing a theme

| Setting | Where | Values | Kept in |
|---|---|---|---|
| Mode | Settings › Display › Mode | `dark`, `light`, `system` | `localStorage` key `kol-theme`; it writes `data-theme` on `<html>`; `system` removes the attribute |
| Theme | Settings › Display › Theme | `kolcore`, `kolbox`, `minimal`, `folio` | `localStorage` key `kolbox-theme-variant`; it writes `data-theme-variant` on `<html>`; `kolbox` is the default |
| Style | Settings › Display › Style | `default`, `kolbox` | the app setting `style` |

The roles on this page are `kolbox`'s. Another Theme value re-points every role to its own colours; none of them is the app's look.

| Case | What happens |
|---|---|
| First visit, nothing saved | Dark: `index.html` carries `data-theme="dark"` |
| A saved `light` or `dark` | `THEME_BOOT_SCRIPT` stamps it on `<html>` before first paint |
| `system` chosen | follows the OS live, with no reload: `data-theme` is removed and the theme's `prefers-color-scheme` rules answer (62 properties read with the OS scheme light equalled Light, with it dark equalled Dark) |
| A reload with `system` saved | the boot script stamps only `light` and `dark`, so `index.html`'s own `data-theme="dark"` stays: the page opens Dark, whatever the OS says, until Mode is set again |
| A part that names its own theme | Write's stage (View › Light canvas, Dark canvas) puts `data-theme-variant="kolbox"` and `data-theme` on one element; `kolbox.css` redeclares the roles on that element so they resolve there. The Tuner's board is always Light (its `<svg>` carries `data-theme="light"`). The Editor draws its canvas in the engine's dark tokens (`data-theme="dark"` on `.kol-design-editor`) |

Fonts: Inter (variable, 100 to 900) and JetBrains Mono (variable, 100 to 800), both from `public/fonts/`; `--font-sans` and `--font-mono` are `'Inter', system-ui, sans-serif` and `'JetBrains Mono', ui-monospace, monospace` in both themes. Interface text is Inter; values, numbers and the construction marks' numbers are mono.

## Colour roles

Each role is declared once, on `:root`, as a variable from the design system (KOL). Dark and Light differ only in what those variables resolve to. A value written `#rrggbb at N%` is that colour at N percent over whatever is under it. Values are the computed ones on `<html>`.

| Role | Defined as | Dark | Light |
|---|---|---|---|
| `--color-ground` | `var(--kol-surface-primary)` | `#1d2021` | `#f7f6f0` |
| `--color-panel` | `var(--kol-surface-secondary)` | `#282828` | `#f6f4ea` |
| `--color-canvas` | `var(--kol-kolbox-canvas)` | `#393939` | `#eeebe2` |
| `--color-field` | `var(--kol-kolbox-field)` | `#ffffff at 6%` | `#3c3836 at 8%` |
| `--color-border` | `var(--kol-kolbox-line)` | `#444444` | `#e6e6e6` |
| `--color-text` | `var(--kol-surface-on-primary)` | `#ffffff` | `#3c3836` |
| `--color-muted` | `var(--kol-oq-64)` | `#b2b2b2` | `#7c6f64` |
| `--color-accent` | `var(--kol-accent-primary)` | `#0c8ce9` | `#0d99ff` |
| `--color-on-accent` | `var(--kol-accent-on-primary)` | `#ffffff` | `#ffffff` |
| `--color-accent-secondary` | `var(--kol-accent-secondary)` | `#fabd2f` | `#9c4a1e` |
| `--color-on-accent-secondary` | `var(--kol-accent-on-secondary)` | `#1d2021` | `#f9f5d7` |
| `--color-info` | `var(--ui-info)` | `#83a598` | `#076678` |
| `--color-success` | `var(--ui-success)` | `#b8bb26` | `#79740e` |
| `--color-error` | `var(--ui-error)` | `#fb4934` | `#9d0006` |
| `--color-menu` | `var(--kol-surface-primary)` | `#1d2021` | `#f7f6f0` |
| `--color-accent-tint` | `var(--kol-accent-tint)` | `#0c8ce9 at 16%` | `#0d99ff at 25%` |
| `--color-accent-tint-soft` | `var(--kol-accent-tint-soft)` | `#0c8ce9 at 15%` | `#0d99ff at 15%` |
| `--color-hover` | `var(--kol-fg-04)` | `#ffffff at 4%` | `#3c3836 at 4%` |
| `--color-dim` | `var(--kol-fg-ab-24)` | `#000000 at 24%` | `#ffffff at 24%` |
| `--fxr-accent-selected` | set in kolbox.css | `#394360` | `#e5f4ff` |
| `--fxr-accent-on-selected` | set in kolbox.css | `#7cc4f8` | `#007be5` |

Notes:

| Role | What it is for |
|---|---|
| `--color-ground` | the page under everything; `body` and the shell |
| `--color-panel` | a rail, the dock, a pill, a window |
| `--color-canvas` | the stage a canvas sits on |
| `--color-field` | the fill of a control at hover or held; the fill of an input |
| `--color-border` | the one edge: every 1 px line |
| `--color-text`, `--color-muted` | the ink and the quiet ink |
| `--color-accent`, `--color-on-accent` | the blue (Figma's own: `#0c8ce9` in Dark, `#0d99ff` in Light) and the ink on it |
| `--color-accent-secondary`, `--color-on-accent-secondary` | the yellow in Dark, the brown in Light (stars, what should read warm) |
| `--color-info`, `--color-success`, `--color-error` | status inks |
| `--color-menu` | the menu's surface; the same as ground today |
| `--color-accent-tint`, `--color-accent-tint-soft` | the lit tint and the selected-tile tint |
| `--color-hover` | the hover fill of a row (the text at 4 percent) |
| `--color-dim` | the dim behind a window |
| `--fxr-accent-selected`, `--fxr-accent-on-selected` | the selected tile and the glyph on it, Figma's own two values; used by the app strip's lit tile, `TileButton` and `SplitButton` |

The five construction roles (`--color-construction-*`) are tabled with the style they belong to in [[../16-construction/INDEX|construction]].

## Type roles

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
| `text-rail-title` | the selection's name in the right rail |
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

## Sizes and radii

From the same file. These do not change between Dark and Light.

| Role | Value | Used for |
|---|---|---|
| `--spacing-control` | 24 (`--kol-kolbox-ctl`) | the height of a control; 44 on a touch screen outside the Editor |
| `--spacing-row` | 24 | a menu row |
| `--spacing-cell` | 32 | a dock slot |
| `--spacing-rail` | 240 | a rail's width |
| `--spacing-rail-collapsed` | 49 | the app strip and a collapsed rail |
| `--spacing-top-rail` | 56 | a bar's height |
| `--spacing-pane` | 320 | a pane window |
| `--spacing-timeline`, `--spacing-timeline-expanded` | 200, 480 | the timeline |
| `--spacing-modal`, `--spacing-modal-wide`, `--spacing-popover` | 480, 820, 240 | a window, the wide window, a popover beside a rail |
| `--spacing-modal-generator`, `-height` | 880 by 656 | the generator window |
| `--spacing-modal-search` | 576 | the search window |
| `--radius-xs` | 2 | |
| `--radius-sm`, `--radius-control`, `--radius-track`, `--radius-well` | 4 | controls, tab tracks, wells |
| `--radius-search`, `--radius-modal`, `--radius-menu` | 12 | the search window, a window, a menu |
| `--shadow-menu` | two drops (2 and 10 down) and two inset hairlines | a menu |
| `--shadow-dock` | two drops and two inset hairlines | the dock |

## The house rules, as the colours do them

| Rule | In the roles |
|---|---|
| One ground colour | `--color-ground` is the page; `--color-panel` is its one step for what floats or docks; `--color-canvas` is the stage; `--color-field` is a tint, never a ground |
| Edges are lines | one role, `--color-border`, for every line; a rail's edge, a section's rule and the timeline's cells all read it |
| No fill at rest | the only fills a control takes are `--color-field` and `--color-hover` on hover, and the selected pair on the lit tile |

## Code map

| File | What it holds |
|---|---|
| `src/editor/kolbox.css` | every role above; the accent and selected pair (`:root[data-theme-variant="kolbox"]`, light and dark); the construction roles; the rail widths and their drag defaults; the phone size rule |
| `src/main.jsx` | stamps `data-theme-variant` before the sheet loads |
| `index.html` | the `data-theme="dark"` default and the theme boot script |
| `src/editor/shell/windows/WindowSettings.jsx` | the Theme, Mode and Style rows |
| `src/editor/variant.js` | the style context (`default` or `kolbox`) the shared parts read |
