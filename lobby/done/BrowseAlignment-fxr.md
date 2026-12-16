# BrowseAlignment-fxr — Home on KOL's browse row, top bar and theme toggle

**Staged:** 2026-12-15, from kol-ds-ui (plan-2026-12-15-browse-alignment W6)
**Change:** bump, then the steps below

## The problem

kol-ds-ui plan-2026-12-15-browse-alignment made Folio and fxr's Home draw the same browse controls. KOL now ships them; fxr's Home still builds its own:
- `src/editor/pages/Home.jsx:492` hands `CatalogHome` a `filters` node of `Dropdown fused={false} size="xs"` and a `ButtonGroup`. KOL's row is filled Dropdowns at sm and the track switch.
- `src/editor/home/BrowserTopBar.jsx` is now kol-shell's `BrowserTopBar`, line for line.
- `HomeRail headAction={{ icon: 'bell', label: 'Inbox' }}` is a bell with no action; he ruled notifications out on 2026-11-20.
- `src/editor/shell/windows/WindowSettings.jsx:37` writes `data-theme` and `kol-theme` by hand, next to kol-framework's `useTheme`.

## The fix

- Bump to `@kolkrabbi/kol-shell@0.170.0`, `@kolkrabbi/kol-component@0.451.0`, `@kolkrabbi/kol-theme@0.289.0`, `@kolkrabbi/kol-folio@0.13.0`.
- Hand `CatalogHome` `controls` in place of `filters`: `{ filters: [{ id, label, value, options, onChange }], sort: { value, options, onChange }, view, onView }` (Tags and Type are filters; Trash's sort is the sort there). See kol-shell `BrowseControls.jsx`.
- Use kol-shell's `BrowserTopBar`; `home/BrowserTopBar.jsx` goes to `_local/retired/`.
- `headAction={useThemeAction()}` (kol-shell) in place of the bell.
- `WindowSettings`' Mode row sets the theme through `useTheme().setTheme`.

## Definition of done

- [x] Home's row: every Dropdown computes the filled ground, the switch is the track; no `fused={false}` in `pages/Home.jsx`.
- [x] `data-browser-top-bar` comes from kol-shell only; no `bell` in fxr.
- [x] The rail toggle, the Settings Mode row and a reload agree on light and dark.

## ✅ RESOLUTION — 2026-12-15 · kol-shell@0.170.0

Bumped to kol-shell 0.170.0, kol-component 0.451.0, kol-theme 0.289.0 and kol-folio 0.13.0. Home hands CatalogHome its controls as data (Tags and Type as filters, the sort, Trash's own sort there, onView), so the Dropdowns are filled and the switch is the track; no fused={false} in pages/Home.jsx. Home and Library draw kol-shell's BrowserTopBar (49 high, measured); fxr's is in _local/retired/127-browse-alignment/. The rail head is useThemeAction() in place of the bell; the phone's Settings Mode row goes through kol-framework's useTheme (the window's Mode row was KOL's already). Measured: the rail toggle, the Mode row and a reload agree on light and dark. kolbox.css now sources BrowseControls, BrowserTopBar, SectionSplit, Carousel, IconToggle and FileTable for Tailwind. Docs: 02-home-and-library/01-home.md.

**Remainder here:** none — kol-ds-ui none.

