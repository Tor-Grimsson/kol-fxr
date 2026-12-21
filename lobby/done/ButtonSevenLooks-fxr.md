# ButtonSevenLooks-fxr: Button's new names

**staged:** 2026-12-19, from a kol-ds-ui session
**Release:** kol-theme 0.300.0, kol-component 0.459.0, kol-shell 0.176.0, kol-framework 0.90.1, kol-dashboards 0.26.1, kol-folio 0.16.2, kol-chess 0.19.2, kol-hardware 0.13.8, kol-workshop 0.59.2

## What changes
Button has seven looks, all through `variant`: primary, accent, secondary, outline, ghost, danger and text. A button that stays on is a `Toggle`.

The old names still draw for one release and warn once in dev.

| Old | New |
|---|---|
| `tone="primary"`, `quiet` with a fill | `variant="secondary"` |
| `tone="inverted"` | `variant="primary"` |
| `tone="ghost"`, `"outline"`, `"accent"`, `"danger"` | the same word in `variant` |
| `variant="nav"`, `quiet` | `variant="ghost"` |
| `variant="link"`, `"disclosure"`, `<Link>` | `variant="text"`, with `iconLeft="chevron-down"` and `aria-expanded` when it opens something |
| `variant="destructive"` | `variant="danger"` |
| `variant="field"` | `RailFieldButton` |
| `variant="bare"`, `"plain"` | `ButtonBase` |
| `variant="tab"`, `"tab-filled"` | `TabsRow`, `ToggleGroup` or `MenuTrigger` |
| `<ButtonSplit variant="joined" tone="x">` | `<ButtonSplit joined variant="x">` |
| `pressed` or `selected`, it stays on | `Toggle` |
| `pressed` or `selected`, it opens something | `aria-expanded={open}`; it keeps its hover fill while open |
| `pressed` or `selected`, the one you are on | `variant="secondary"` or `"ghost"` with `aria-current` |
| `IconToggle` | `<Toggle plain>` |

**Uses here:** `pressed` 8 (`src/pages/DevType.jsx:47`, `src/pages/DevConstruction.jsx:29`, `src/editor/tabs/TabsDocument.jsx:103`, `src/editor/labs/Rolls.jsx:20`, `src/editor/labs/Generative.jsx:252`, `src/editor/shell/properties/parts.jsx:29`, `src/editor/shell/properties/Canvas.jsx:271`, `src/editor/pages/Home.jsx:557`), `variant="field"` 3, `variant="bare"` 2, one `ButtonSplit` on `variant="joined"` and `tone`.

## Definition of done
- [ ] the KOL packages bumped to the versions above
- [ ] 0 uses of an old name in the table, 0 dev warnings from KOL in the console
- [ ] the app looks as intended, light and dark

## 🟢 CLOSED — 2026-12-21

Done as the ticket says, verified by running it.
- The KOL packages were already at the ticket's versions (kol-theme 0.300.0, kol-component 0.459.0, kol-shell 0.176.0, kol-framework 0.90.1).
- Button's old names: `variant="field"` is `RailFieldButton` (`shell/Properties.jsx`, `properties/Canvas.jsx`, `properties/Styles.jsx`); `variant="bare"` is `ButtonBase` (`pages/Home.jsx`, `mobile/screens/DevMobile.jsx`); `ButtonSplit variant="joined" tone="ghost"` is `variant="ghost"` with `onMenu` (`pages/Editor.jsx`); a `pressed` that stays on is `Toggle` (`DevType.jsx`, `labs/Rolls.jsx`, `labs/Generative.jsx`), one that opens something is `aria-expanded` (`tabs/TabsDocument.jsx`, `properties/parts.jsx`), the one you are on is `variant` with `aria-current` (`DevConstruction.jsx`), the folder star `aria-pressed`.
- The other old names KOL warned about went too: AppFloatNav toolbar to Transport, ToolRailSlot to ToolSplit, ToolRail dock, Dropdown to MenuDropdown, ButtonGroup layout, Slider to ControlSlider, Toggle plain, Input filled.
- Evidence: a headless sweep of a dev build (`_local/tmp/065-release-compare/sweep.mjs`) over home, library, labs, morph, randomiser, monitor, write, type, fx, deck, media and a design with Generate open, dark and light: 0 KOL warnings on all 24.
