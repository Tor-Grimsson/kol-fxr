---
title: The overrides
type: reference
status: active
updated: 2026-12-06
verified: 2026-12-06
description: Every place an fxr--kol screen departs from the library part on purpose, the code it follows, and whether a library fix would remove it.
tags:
  - project/kol-fxr
  - domain/operations
  - integration/figma
aliases:
  - the-overrides
related:
  - "[[INDEX|the Figma file]]"
  - "[[01-the-screens|the screens]]"
  - "[[02-the-parts|the parts]]"
  - "[[03-the-check|the check]]"
sources:
  - src/typelab/TypeScreen.jsx
  - src/deck/DeckScreen.jsx
  - node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx
  - src/typelab/LayersPanel.jsx
  - scripts/figma/check.mjs
---

# The overrides

The library is KOL's, and a fault in one of its parts goes to kol-ds-ui as a ticket. Until a ticket is adopted, or where the code itself differs from the part, a screen carries an override on its instance. Each row is one override: where it is, what it sets, the code it follows, and whether a library fix removes it. A node is named by its id in `fxr--kol` or by its box on the screen.

| Screen | Node or box | What is set | The code it follows | A library fix removes it |
|---|---|---|---|---|
| type | RailHeader `I358:4464;3131:224;358:4507;3130:31985;368:30388`, its subtitle row | no left padding, items centred, so the saved check sits at 65,41 | `src/typelab/TypeScreen.jsx`, the subtitle: a `span` with `gap-1`, icon 14 | yes: the part pads the row 4 and aligns to the top |
| type | TabsDocument `I358:4464;3131:226;358:5317` | the Inter mode of the typography collection, so a tab's close reads 947.3 against the code's 945.8 | `src/typelab/TypeScreen.jsx`, Glyphs' tabs | no: it is the mode the code runs in |
| type | the disabled Input at 1265,355 | opacity bound to `button/disabled-opacity` (0.4) | the Input's `disabled` | no: it is the variable the part itself uses |
| type | ButtonGroup `I358:4464;3131:229;358:4466;3130:32534;368:31270;365:9611;365:14069;3158:16367;368:32251`, Dim Join | opacity bound to `button/disabled-opacity` | the Join row is dimmed while no join applies | no |
| type | the Metrics Dropdown at 1282,294 | `outline=true` | the Dropdown's `outline` prop | no |
| type, deck | the pressed icon-only Buttons (Type 4, Deck 1) | the glyph's ink bound to `button/icon-pressed-fg`, per instance | the pressed ink of KOL's Button | yes: a glyph swap drops the ink binding, so each instance is rebound |
| deck | the New slide Button at 66,81 | label and chevron ink bound to `kol-color/surface/on-primary` | `src/deck/DeckScreen.jsx`, the ghost foreground set from `--kol-surface-on-primary` | no: the code sets it |
| home-menu, all-folders | the Menu instances `I350:11220;3130:31985;350:11240` and `I353:10000;3130:31985;353:10020`, 23 row glyphs each | the glyph ink bound to `menu/icon-ink`, per instance | KOL's MenuRow ink | yes: the same swap drops the binding |
| editor-frame, editor-export | EditorShell `323:17760` and `339:4295` | `showCanvasFooter` set to false | the editor draws no canvas footer on the File screen (`node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx`) | no |
| editor-frame, editor-export | the two LayerRow instances at 57,154 and 57,186 | the TreeRow inside swapped to the freshly published one, its lead gap set to 2, so the glyph sits at 77 | `src/editor/shell/layers/LayersList.jsx`, KOL's TreeRow list | yes: a published update does not reach a TreeRow nested in a LayerRow |
| type, deck | Inter width boxes: Type 5, Deck 4 | none; accepted | the font the code sets | no: Figma's Inter sets a little wider (title button 72 against 69.4, zoom dropdown 47 against 49.1) |

A glyph swap on a library instance drops the ink binding on the glyph's vector, so every swapped glyph is rebound with `setBoundVariableForPaint`. Nothing here is a detached instance: a screen holds library instances only.
