# ShortcutsSheetFromKol — the S sheet is the DS's shortcuts window, with its search field

**Staged:** 2026-12-09, from kol-ds-ui (plan-2026-12-08-shortcuts-search 1.2)
**Change:** `WindowShortcuts` draws kol-component's `CommandOverlay mode="shortcuts"` with its sections; fxr's own search build over `groups` retires.

## The problem

fxr built the sheet's search field itself on 2026-11-28 (his "didnt we have search available in shortcuts?"): `src/editor/shell/windows/WindowShortcuts.jsx` runs its own query, rows and folds (`search/rows.js` `allRows`, `results`, `shortcutFolds`) over `CommandOverlay groups`. The DS never had it, so every other app opened the sheet with no field.

## The fix

- The DS now carries it (kol-component, the release after 0.415.0; its changelog's Unreleased): `CommandOverlay mode="shortcuts"` draws the search field ("Search shortcuts…"). Empty it is the sections as folds, open; typed it lists the matching keys best first (kol-search over label, section and combo); Enter runs a key that has `run`. It keeps its own query unless the host passes `query` and `onQueryChange`.
- A key row's hint is caps for keys (a run of chords a cap group each, "⌘B ⌘I ⌘K ⌘S") and the row's own type for words.
- `WindowShortcuts` passes `shortcuts` (its `keymap(view)` or `sections`, each key `{ id, label, combo }`, `run` where it presses something) to `CommandOverlay mode="shortcuts"`; its own query, rows and folds go to `_local/retired/`.

## Definition of done

- [x] `WindowShortcuts` holds no query state and no `results(` / `shortcutFolds(` call (grep).
- [x] The S sheet on the editor: empty shows every section open; "undo" lists Undo; Enter on it undoes.
- [x] The sheet measures the same as fxr's ⌘K search window: panel width, field height, row height (3 numbers, 0 apart).

## 🟢 Closed — 2026-12-09, kol-fxr

kol-component 0.417.0. `src/editor/shell/windows/WindowShortcuts.jsx` draws `CommandOverlay mode="shortcuts"` with `shortcuts` (each key `{ id, label, combo }`, `combo` the drawn caps, `run` pressing the key in the keymap grammar of `search/rows.js` where it is pressable); it holds no query state and calls no `results(` or `shortcutFolds(` (grep 0). The old file is in `_local/retired/100-window-shortcuts-own-search/`. Measured in the browser on the editor: the sheet opens with 7 sections open; "undo" lists Undo; Enter on it undid a drawn rectangle (layers 2 to 1) and closed the sheet. The sheet and the ⌘K window measure panel 586, field 32, row 32 (0 apart).
