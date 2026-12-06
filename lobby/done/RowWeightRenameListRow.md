# RowWeightRenameListRow — four TreeRows read `--kol-ui-list-row-weight` on the kol-theme 0.252.0 bump

**Staged:** 2026-12-05, from a kol-ds-ui session (plan-2026-12-05-closing-type-float-tickets W5.1)
**Change:** four files, one class string each

---

## The problem, in one case

kol-theme 0.252.0 (BREAKING) changes what `--kol-ui-row-weight` means. It is now the weight of the `kol-ui-row` type role, 400 in every theme. The list row weight it carried until now (450 in kolbox dark) is a new name, `--kol-ui-list-row-weight`. The old name is reused, so no alias was possible.

fxr sets a TreeRow's title weight from the old name in four places. On the bump, until they change, those four rows draw at 400 instead of 450 in kolbox dark (light is 400 either way). Nothing errors.

| File | Line |
|---|---|
| `src/typelab/LayersPanel.jsx` | 34 |
| `src/editor/ui/RailInserts.jsx` | 22 |
| `src/editor/shell/layers/LayersList.jsx` | 116 |
| `src/deck/RailDeckInserts.jsx` | 40 |

All four read, on kol-theme 0.251.0: `[--kol-tree-row-title-weight:var(--kol-ui-row-weight)]`.

## The fix

In each of the four, replace `var(--kol-ui-row-weight)` with `var(--kol-ui-list-row-weight)`:

```text
[--kol-tree-row-title-weight:var(--kol-ui-list-row-weight)]
```

Do it in the same change as the kol-theme bump to 0.252.0 (the new name does not exist on 0.251.0). `--kol-kolbox-row-weight` still means the list row weight, if anything reads that.

## Rejected alternative

An alias for the old name: impossible, the name now carries the role's weight. Keeping the old meaning: ruled out by the user on 2026-12-05 (the ui type set has no exception to its pattern).

## Also different on the bump (information only, nothing asked)

- **kol-icons 0.78.0, 19 names draw a different icon:** the editor set's `kolbox` folder is gone and these are aliases of existing icons: `adjust`, `drop-shadow`, `fill-style`, `inner-shadow`, `keyframe-add`, `layer-image`, `layer-rectangle`, `layer-slot`, `layout-vertical`, `paint-image`, `pen-tool`, `tool-crop`, `tool-frame`, `tool-hand`, `tool-image`, `tool-pattern`, `tool-pen`, `tool-select`, `tool-text` (and `layer-frame`, which now points at `frame`). Every name still loads. The targets are in kol-ds-ui `docs/operations/01-release/04-retirements.md`, Icon names 2026-12-05.
- **The carets:** `caret-up`, `caret-down`, `caret-left` and `caret-right` take play's rounded triangle and draw about one unit larger; two caret uses in fxr will show it.
- **The transport icons:** `play` is rounded and a little larger, and `pause`, `stop`, `rewind`, `fast-forward`, `reverse`, `skip-start`, `skip-end`, `step-back`, `step-forward` and their solids are redrawn to play's footprint, so the transport row changes size together.
- The float names (`kol-float-*`, `--kol-float-*`, `--kol-font-family-float`) are `kol-app-*` in kol-theme 0.252.0; fxr's reads resolve through aliases until 2027-01-03.

## Definition of done

- [x] `grep -rn "kol-ui-row-weight" src` in kol-fxr returns 0 lines.
- [x] On kol-theme ≥ 0.252.0, the four rows compute `font-weight: 450` in kolbox dark.

---

## ✅ RESOLUTION — 2026-12-05
kol-theme bumped 0.251.0 → 0.252.1 (with kol-component 0.405.1, kol-icons 0.78.0, kol-brand 0.2.1, pinned exact) and the four rows read `var(--kol-ui-list-row-weight)` in the same change. `grep -rn "kol-ui-row-weight" src` returns 0 lines. Read in the built app, kolbox dark: the Type Layers row, the File screen's Inserts rows and the deck's Inserts rows compute `font-weight: 450` (`_local/tmp/047-nine-tickets-return/after.txt`). Build, `pnpm checks`, `pnpm controls` (gap 0) and `pnpm docs:check` green.
