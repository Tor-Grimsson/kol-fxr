---
title: The overrides
type: reference
status: active
updated: 2026-12-30
verified: 2026-12-30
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

The library is KOL's, and a fault in one of its parts goes to kol-ds-ui. Until it is fixed, or where the code itself differs from the part, a screen carries an override on its instance. All 18 screens are drawn by one script, so an override is made by a rule, the same way on every screen. No instance is detached.

| Part | What is set on the instance | The code it follows | A library fix removes it |
|---|---|---|---|
| Button, Toggle, ToolSplit | the pressed fill and the ink of the glyph | `pressed` in the code | yes: the published sets have no pressed look |
| Button | full radius on a pill, in Home's top row | `radius="full"` | yes: there is no corner mode |
| Button | padding and gap of its content where the code puts an avatar or an app icon before the label | the label's place in the app | yes: the label takes no node before it |
| Button, TableHead, TableRow, TableCell | text style and ink of the label | the class on the code's text | in part |
| Icon in any part | size and ink, and a quarter turn for the turned arrows | `size`, the ink class, the turned icon | in part: a glyph swap drops the ink |
| TableRow, TableCell, Textarea, Input | strokes off where the code draws none | the part in the app | no |
| MenuDropdown | stroke on for the outlined look | `outline` | no |
| ContentCard | stroke, text styles, gap, and the cover's height | the Library's cards | yes: name and meta are not bound, the cover is square |
| LabeledControlSection, RailSection | top line on or off, and the chevron emptied where the section does not fold | the section's place in the rail | no |
| Input | padding, gap, and the value right, left or centred; a value too long for its box is cut | `align`, `leading`, `trailing` | in part: iconLeft draws at 20 on md |
| TreeRow | left padding for depth | `depth` | yes: a depth prop |
| LayerRow | padding and gap round its chevron, the selected fill | `selected`, `expanded` | yes: only the resting look is published |
| TabsDocument | width of the tabs slot, padding of the New button | the tabs the app shows | no |
| TabsRow | the underline off on tabs that are not lit | `value` | yes: the tabs are plain layers |
| OptionRow, NavRow | the selected fill; OptionRow at 24 high | `selected` | yes for OptionRow |
| ControlGroup | its empty label slot hidden, so the Input has the code's width | no label in the code | no |
| ColumnBrowser, SettingsSections, any slot | height as the window shows it, and clip off where the content is larger than the slot | the scroll in the app; SettingsSections is 540 high | no |
| CanvasEditor, CanvasRuler, MediaTile | one flat picture as the fill | what an engine draws in a canvas | no |
| Swatch, ToggleGroup, OriginPicker | the fill, the ground, the lit dot | `color`, `tone`, `value` | in part |
| Dock and overlay boxes the app draws itself | the shadow and float style of KOL | the box's class | no |

## fxr's own numbers

Widths, heights and gaps that fxr sets on a part are typed on the instance: a field of 88 in a rail row, a dock's width, a card's height. They are not copied here. The saved plan of a screen comes from `scripts/figma/bill.mjs`, and the box of each part is in `scripts/figma/data/bill-<screen>.json`.

## What still looks different

Every line is a part the published library lacks. The layout is the app's on all 18.

| Screens | What the drawing does not show |
|---|---|
| all but library, media and morfx | the person icon in the account's avatar |
| home, home-menu, new-window, settings, monitor | the small app icons in Home's top row, the mark before "Home" |
| library | the app icon before each card's name, the line beside the title |
| media | the heading's face, the smaller bucket line |
| labs, randomiser, morph, fx, morfx | the slider's knob stands in the middle, not at the value |
| the editors | icon-only chevrons at 16 for 12, smaller play glyphs |
| morph | the eye and the lock at 16 for 12 |
| deck | the swatch before "Grey 900" |
| type | the eye before "Version 1" |
| editor-frame, editor-export | the rectangle glyph before "Rectangle" |
