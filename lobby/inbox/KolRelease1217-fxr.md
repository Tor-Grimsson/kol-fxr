# KolRelease1217-fxr: move to the 2026-12-17 KOL release

**Staged:** 2026-12-17, from a kol-ds-ui session
**Release:** kol-theme 0.297.0, kol-component 0.456.0, kol-framework 0.90.0, kol-shell 0.173.0, kol-dashboards 0.25.0, kol-workshop 0.59.1, kol-icons 0.82.2, kol-hardware 0.13.5, kol-content 0.19.2, kol-store 0.5.2, kol-notes 0.3.2, kol-chess 0.19.1, kol-print 0.2.2, kol-folio 0.14.0

## What changes for this repo
1. **Kolbox is the default.** A page that sets no `data-theme-variant` now draws kolbox. To keep the old look, set `data-theme-variant="classic"` on `<html>`.
2. **Heights 24, 28, 32, 40.** `size="sm"` becomes `size="xs"` (the same 24), `size={28}` becomes `size="sm"`, and `xs` grew from 22 to 24. This repo has 59 `size="sm"` (single-line count; tags over several lines were missed).
3. **Button words.** `variant="primary"` is the ink fill and `"secondary"` the grey. Old `tone` still works and warns in dev: `tone="primary"` becomes `variant="secondary"`, `inverted` becomes `primary`, `ghost`, `outline` and `accent` keep their word in `variant`, `danger` becomes `destructive`.
4. **Badge colours are tinted**, not solid; **Tag's `active` is deprecated** (a filter that stays on is a Toggle); **SortHeader's ascending arrow points up**; **`.kol-link` takes its paragraph's size**; **inline code is 12**; **dashboard cards in kolbox light are the sunken grey**.
5. **Menus hold the page still while open**, and their check stands at the right end.
6. **Touch Switch** is on in the ink, not the blue accent.
7. **IconToggle and ViewToggle are deprecated** and go in the release after next: move to Toggle and ToggleGroup.

## Definition of done
- [ ] the KOL packages bumped to the versions above
- [ ] the app looks as intended in its chosen variant, light and dark
- [ ] 0 dev warnings from KOL in the console
