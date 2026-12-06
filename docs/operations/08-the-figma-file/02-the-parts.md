---
title: The parts
type: reference
status: active
updated: 2026-12-06
verified: 2026-12-06
description: The library set every part on every fxr--kol screen is, counted per screen, with the sets fxr draws from its own copy.
tags:
  - project/kol-fxr
  - domain/operations
  - integration/figma
aliases:
  - the-parts
related:
  - "[[INDEX|the Figma file]]"
  - "[[01-the-screens|the screens]]"
  - "[[03-the-check|the check]]"
  - "[[04-the-overrides|the overrides]]"
sources:
  - scripts/figma/data/check-home.json
  - scripts/figma/report.mjs
---

# The parts

Every part on a screen is an instance of a published set in the KOL library, named as the code names it: `Button` with its `variant`, never a set called "Button kolbox". An instance whose master sits on the library's `_trash` page, or is not published, counts as retired and fails the check.

A set marked "(fxr copy)" is fxr's own copy of a KOL component, kept in this repo (`src/`). Table, TableHead, TableRow, SectionSplit and SectionText are fxr's own parts and are local masters in the file, unpublished by design.

<!-- figma:parts -->
| Set | editor-frame | editor-export | home | home-menu | home-search | all-folders | trash | deck | type | Total |
|---|---|---|---|---|---|---|---|---|---|---|
| Icon (fxr copy) | 48 | 52 | 45 | 53 | 51 | 33 | 24 | 27 | 84 | 417 |
| Button | 22 | 26 | 12 | 12 | 12 | 8 | 8 | 7 | 35 | 142 |
| IconFrame |  |  | 19 | 19 | 24 |  |  |  |  | 62 |
| Input | 7 | 8 | 1 | 1 | 2 | 1 | 1 |  | 19 | 40 |
| LabeledControlSection (fxr copy) | 10 | 10 |  |  |  |  |  | 3 | 4 | 27 |
| ButtonSplit | 7 | 7 |  |  |  |  |  | 2 | 7 | 23 |
| MenuRow |  |  |  | 9 |  | 9 |  |  |  | 18 |
| Dropdown | 1 | 3 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 17 |
| Avatar | 1 | 1 | 2 | 3 | 2 | 3 | 2 | 1 | 1 | 16 |
| Rail (fxr copy) | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 2 | 2 | 13 |
| ToolRailSlot | 3 | 3 |  |  |  |  |  | 6 | 1 | 13 |
| ButtonGroup | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 4 | 12 |
| FieldPair | 5 | 5 |  |  |  |  |  |  | 1 | 11 |
| IconToggle | 4 | 4 |  |  |  |  |  |  | 1 | 9 |
| AccountMenu | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 9 |
| OptionRow |  |  |  |  | 8 |  |  |  |  | 8 |
| MenuTrigger | 1 | 1 | 1 | 1 | 1 | 1 | 1 |  |  | 7 |
| LabeledControl |  | 4 |  |  |  |  |  |  | 3 | 7 |
| TabsRow | 1 | 2 |  |  |  |  | 1 | 1 | 1 | 6 |
| TreeRow | 2 | 2 |  |  |  |  |  |  | 1 | 5 |
| Menu |  |  | 1 | 1 | 1 | 1 | 1 |  |  | 5 |
| Table (fxr copy) |  |  | 1 | 1 | 1 | 1 | 1 |  |  | 5 |
| RailSwitcher (fxr copy) | 1 | 1 |  |  |  |  |  | 1 | 1 | 4 |
| EditorShell (fxr copy) | 1 | 1 |  |  |  |  |  | 1 | 1 | 4 |
| RailHeader (fxr copy) | 1 | 1 |  |  |  |  |  | 1 | 1 | 4 |
| LayerRow (fxr copy) | 2 | 2 |  |  |  |  |  |  |  | 4 |
| Breadcrumb |  |  | 1 | 1 | 1 |  | 1 |  |  | 4 |
| Divider |  |  |  | 2 |  | 2 |  |  |  | 4 |
| ColorInputRow | 1 | 1 |  |  |  |  |  | 1 |  | 3 |
| Tag |  |  |  |  | 3 |  |  |  |  | 3 |
| ToggleCheckbox | 1 | 1 |  |  |  |  |  |  |  | 2 |
| PopoverPanel |  |  |  | 1 |  | 1 |  |  |  | 2 |
| MenuHead |  |  |  | 1 |  | 1 |  |  |  | 2 |
| MenuList |  |  |  | 1 |  | 1 |  |  |  | 2 |
| OriginPicker |  |  |  |  |  |  |  |  | 2 | 2 |
| PanelShell |  | 1 |  |  |  |  |  |  |  | 1 |
| ToggleSwitch |  | 1 |  |  |  |  |  |  |  | 1 |
| SectionText (fxr copy) |  |  |  |  |  | 1 |  |  |  | 1 |
| MediaTile |  |  |  |  |  |  |  | 1 |  | 1 |
| Textarea |  |  |  |  |  |  |  | 1 |  | 1 |
| TabsDocument |  |  |  |  |  |  |  |  | 1 | 1 |
| SectionSplit (fxr copy) |  |  |  |  |  |  |  |  | 1 | 1 |
| All parts | 123 | 141 | 88 | 111 | 111 | 67 | 45 | 59 | 174 | 919 |
<!-- /figma:parts -->

The table is written by `scripts/figma/report.mjs`; do not edit it by hand. Icon counts every glyph drawn, each checked by name against `@kolkrabbi/kol-icons`.
