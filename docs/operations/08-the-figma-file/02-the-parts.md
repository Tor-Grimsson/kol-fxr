---
title: The parts
type: reference
status: active
updated: 2026-12-30
verified: 2026-12-30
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

A set marked "(fxr copy)" is fxr's own copy of a KOL component, kept in this repo (`src/`); on a screen it is drawn as the library's set of the same name. The table leaves out the parts whose set the published library does not have.

<!-- figma:parts -->
| Set | home | home-menu | new-window | settings | library | media | editor-frame | editor-export | lyr | labs | morph | randomiser | monitor | write | type | deck | fx | morfx | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Icon | 39 | 47 | 41 | 46 | 41 | 38 | 49 | 53 | 33 | 31 | 32 | 31 | 25 | 33 | 73 | 28 | 40 | 18 | 698 |
| Button | 10 | 10 | 14 | 12 | 14 | 5 | 22 | 26 | 9 | 13 | 12 | 13 | 11 | 19 | 35 | 6 | 21 | 6 | 258 |
| Input | 1 | 1 | 4 | 2 |  |  | 10 | 11 | 3 | 8 | 2 | 8 | 1 | 7 | 18 | 5 | 12 | 17 | 110 |
| IconFrame | 19 | 19 | 19 | 19 | 8 | 1 |  |  |  |  |  |  | 5 |  |  |  |  |  | 90 |
| LabeledControl |  |  | 2 | 10 |  |  |  | 4 |  | 12 | 7 | 12 |  | 10 | 1 |  | 12 | 20 | 90 |
| LabeledControlSection |  |  |  | 4 |  |  | 10 | 10 | 5 | 7 | 4 | 7 |  | 3 | 8 | 3 | 12 | 8 | 81 |
| MenuDropdown | 2 | 2 | 2 | 7 |  |  | 1 | 3 | 1 | 5 | 5 | 5 | 2 | 7 | 2 | 2 | 4 | 4 | 54 |
| ToolSplit |  |  |  |  |  |  | 9 | 9 | 9 | 5 | 1 | 5 |  | 1 | 7 | 7 | 1 |  | 54 |
| NavRow | 6 | 6 | 6 | 6 |  |  |  |  |  |  | 2 |  | 6 |  |  |  | 10 |  | 42 |
| Menu | 1 | 1 | 1 | 6 |  |  |  | 2 |  |  |  |  | 1 | 6 | 1 |  | 7 | 15 | 41 |
| ControlGroup |  |  |  |  |  |  |  |  |  | 6 | 1 | 6 |  |  |  |  | 7 | 15 | 35 |
| ControlSlider |  |  |  |  |  |  |  |  |  | 6 | 1 | 6 |  |  |  |  | 7 | 15 | 35 |
| Rail | 1 | 1 | 1 | 1 |  |  | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 27 |
| Toggle |  |  |  |  |  |  | 4 | 4 | 1 |  | 3 |  |  | 8 | 5 | 1 |  |  | 26 |
| TabsRow |  |  |  | 2 | 1 |  | 1 | 2 | 1 | 4 | 1 | 4 |  | 1 | 1 | 2 | 2 |  | 22 |
| InputGroup |  |  |  | 1 |  |  | 1 | 1 | 1 | 3 |  | 3 |  | 2 |  | 4 | 4 | 2 | 22 |
| ParamBindDot |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 7 | 15 | 22 |
| Avatar | 2 | 3 | 2 | 2 |  |  | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 |  | 21 |
| Swatch |  |  |  | 1 |  |  | 1 | 1 | 1 |  |  |  |  | 2 |  | 4 | 9 | 2 | 21 |
| ColorInputRow |  |  |  | 1 |  |  | 1 | 1 | 1 |  |  |  |  | 2 |  | 4 | 4 | 2 | 16 |
| AccountMenu | 1 | 1 | 1 | 1 |  |  | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |  | 15 |
| TreeRow |  |  |  |  |  |  | 2 | 2 | 1 | 1 | 7 | 1 |  |  | 1 |  |  |  | 15 |
| FieldPair |  |  |  |  |  |  | 5 | 5 | 1 |  |  |  |  |  | 4 |  |  |  | 15 |
| RailHeader |  |  |  |  |  |  | 1 | 1 | 1 | 2 | 1 | 2 |  | 1 | 1 | 1 | 1 | 2 | 14 |
| LayerRow (fxr copy) |  |  |  |  |  |  | 4 | 4 | 2 | 2 |  | 2 |  |  |  |  |  |  | 14 |
| OptionRow |  |  |  |  |  | 13 |  |  |  |  |  |  |  |  |  |  |  |  | 13 |
| ContentCard |  |  |  |  | 12 |  |  |  |  |  |  |  |  |  |  |  |  |  | 12 |
| ButtonSplit |  |  |  |  |  | 1 | 1 | 1 | 1 | 1 |  | 1 |  | 1 | 1 | 1 | 2 |  | 11 |
| MenuRow |  | 9 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 9 |
| Breadcrumb | 1 | 1 | 1 | 1 | 1 | 2 |  |  |  |  |  |  | 1 |  |  |  |  |  | 8 |
| ToggleGroup | 1 | 1 | 1 | 1 | 1 | 1 |  |  |  |  |  |  | 1 |  |  |  |  | 1 | 8 |
| Switch |  |  | 1 | 3 |  |  |  | 1 |  |  | 1 |  |  |  |  |  | 2 |  | 8 |
| ButtonGroup |  |  |  |  |  | 1 | 1 | 1 |  |  |  |  |  |  | 4 |  |  |  | 7 |
| CanvasEditor |  |  |  |  |  |  | 1 | 1 | 1 | 1 | 1 | 1 |  |  |  |  |  |  | 6 |
| Table (fxr copy) | 1 | 1 | 1 | 1 |  |  |  |  |  |  |  |  | 1 |  |  |  |  |  | 5 |
| ResizableHandle |  |  |  |  |  | 5 |  |  |  |  |  |  |  |  |  |  |  |  | 5 |
| ModalDialog |  |  | 1 | 1 |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  | 3 |
| ModalShell |  |  | 1 | 1 |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  | 3 |
| Checkbox |  |  |  |  |  |  | 1 | 1 |  |  |  |  |  |  |  |  |  |  | 2 |
| OriginPicker |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 2 |  |  |  | 2 |
| Textarea |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  | 1 | 2 |
| PopoverPanel |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| MenuList |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| ModalHeader |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| SettingsSections |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| SectionText |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| ColumnBrowser |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| FolderCount |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |  |  | 1 |
| StepList |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  |  |  |  |  | 1 |
| StatusBar |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  |  | 1 |
| TabsDocument |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  | 1 |
| AlignmentGrid |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  |  | 1 |
| MediaTile |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  |  | 1 |
| SwatchGrid |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 |  | 1 |
| Bezier |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 1 | 1 |
| All parts | 85 | 105 | 100 | 130 | 79 | 69 | 129 | 150 | 76 | 111 | 86 | 111 | 58 | 108 | 170 | 74 | 169 | 146 | 1956 |
<!-- /figma:parts -->

The table is written by `scripts/figma/report.mjs`; do not edit it by hand. Icon counts every glyph drawn, each checked by name against `@kolkrabbi/kol-icons`.
