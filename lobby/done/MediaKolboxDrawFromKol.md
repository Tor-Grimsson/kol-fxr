# MediaKolboxDrawFromKol — draw Home's rail, its search and the menus from KOL; retire three kolbox.css overrides

**Staged:** 2026-12-06, from kol-ds-ui (plan-2026-12-06-media-kolbox W12, closing 7.1, 7.7, 8.2 and 10.1)
**Hold:** do not start until kol-ds-ui's plan-2026-12-06-media-kolbox is done and kol-ds-ui says go.
**Change:** on the next kol-component and kol-theme release (both Unreleased today), swap fxr's own copies for KOL's parts and drop three rules KOL now carries.

## The problem

KOL took over what fxr had to set or build on its own:

- Focus: kol-theme's kolbox draws focus in `--kol-focus-ring` (oq-64) at 1px, offset 0, on every part (7.1). `src/editor/kolbox.css:536` (`[data-theme-variant] :focus-visible { outline-color: var(--color-muted) !important; }`) is now the theme's own.
- Corner 5: kolbox's `--kol-btn-r` and `--kol-input-r` are `--kol-radius-5` in kol-theme (7.7). `kolbox.css:588` to `591` repeat them.
- The check column: a MenuList `choice` list holds its ✓ column on icon rows in kol-theme (8.2: check 18, icon 40, label 64). `kolbox.css:595` was the override.
- The selected ink: kol-theme carries `--kol-ui-selected-ink` (#7cc4f8 dark, #007be5 light). fxr's `--fxr-accent-on-selected` (`kolbox.css:277`) can read it; `--fxr-accent-selected` (#394360) is kol-theme's `--kol-ui-selected`.
- Parts: kol-component has `HomeRail` and `SearchPopover` (10.1), built from `src/editor/ui/HomeRail.jsx` with the data as props, read live equal to fxr's; `NavRow` takes `iconColor` and `lit`. Every menu's rows go through `MenuList`.
- Chip: kolbox's Tag keeps fxr's clear 1px line and 6 gap (re-read off the search popover), so a chip is 47 by 24 as fxr's.

## The fix

- Bump kol-component and kol-theme to the release that carries the above.
- Retire `kolbox.css:536`, `:588` to `:591` and `:595` to `_local/retired/`.
- Point `--fxr-accent-on-selected` at `var(--kol-ui-selected-ink)` (and `--fxr-accent-selected` at `var(--kol-ui-selected)`), or drop both and read KOL's.
- Home draws KOL's `HomeRail` (title, `mark` as `(size) => <IconIdentity name="fxr" size={size} … />`, `homeMenu`, `headAction` the bell, `items`, `starred`, `account`, `accountMenu`, `recent`, `dropType` = your `FILES_TYPE`); fxr's `ui/HomeRail.jsx`, its SearchPanel and, if nothing else draws them, `nav/Rail.jsx`, `nav/RailHeader.jsx` and `ui/NavRow.jsx` retire. The kept searches move out of the component: pass `recent.searches` and `recent.onSearch`.
- `ui/PopoverPaint.jsx` stays: KOL's `ColorPickerPopover` is the one picker and fxr's Gradient, Pattern, Image and Video kinds are fxr's own paint model (ruled 10.1).

Reference pictures: kol-ds-ui showcase, Controls set, pages "Menu map" and "fxr parts" (`public/fxr-menus/`, `public/fxr-parts/`).

## Definition of done

- [x] `kolbox.css` holds none of the three rules; focus, corners and the play split's menu draw as before (check 18, icon 40, label 64).
- [x] Home's rail and its search panel are KOL's `HomeRail` and `SearchPopover`, equal to today's read live.

## 🟢 Closed — 2026-12-09, kol-fxr

kol-theme 0.266.0 and kol-component 0.417.0. Home draws KOL's `HomeRail` and `SearchPopover`; fxr's `ui/HomeRail.jsx` with its SearchPanel is in `_local/retired/098-kolbox-css-before-media-kolbox/`. The search field measures a 24 glyph and radius 8, in both the rail and the popover (browser, 2026-12-09). `kolbox.css` holds no focus, corner 5 or check-column rule; the selected pair reads `--kol-ui-selected` and `--kol-ui-selected-ink` (0 `--fxr-accent` left in src). fxr's own focus outlines read `--kol-focus-ring`. The editor with the play menu open measured 0 px against before. `nav/Rail`, `RailHeader` and `NavRow` went with ForksBackToKol.
