---
title: Rails
type: reference
status: active
updated: 2026-12-16
verified: 2026-11-29
description: The shell every working screen sits in, the left and right rails on it, what a rail header and a rail section hold, how a rail is resized, and which screen mounts which rail.
tags:
  - project/kol-fxr
  - editor/screen
  - domain/architecture
aliases:
  - rails
  - editor-shell
  - rail-header
sources:
  - node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/SettingsPanel.jsx
  - src/editor/ui/LeftRail.jsx
  - src/editor/ui/RightRail.jsx
  - src/editor/pages/Home.jsx
  - src/editor/app/chrome.js
related:
  - "[[INDEX|frame]]"
  - "[[01-app-strip-and-addresses|switcher and addresses]]"
  - "[[03-dock-and-timeline|dock, transport and timeline]]"
  - "[[07-themes-and-roles|themes and roles]]"
  - "[[../04-editor/INDEX|Editor]]"
---

# Rails

A rail is an edge surface: a column (or, on a phone, a bottom card) with a header that stays put, a body that scrolls and an optional footer. The floating one is an overlay, not a rail. Every rail is one component on one fill, the panel colour.

## The shell

Seven screens sit in one shell: the Editor, Labs, Morph, Monitor, Write, Type and the Tuner. Home, Library and the Randomiser draw their own layouts from the same parts.

| Region | Prop | What it is |
|---|---|---|
| Top | the top bar | a bar above everything; no screen passes one today |
| Left | the left rail | the left rail |
| Middle | the canvas | the canvas, on the canvas colour, clipped at its edge |
| Right | the right rail | the right rail |
| Dock | the tool dock | floats at the canvas's bottom centre, 12 above its foot, out of the layout flow |
| Foot | the footer | the timeline; floats over the canvas's foot, the canvas's width; an open footer covers the dock |

The shell itself is the ground colour, in the label type (Inter 11 on 16, see [[07-themes-and-roles|themes and roles]]). There are no gutters: each region draws its own edge line.

Under 768 the canvas is on top, the footer under it (kept 768 wide, sliding sideways), then both rails in one column at half the display height, the right rail first.

## What each screen mounts

The name in quotes is the rail's name for assistive tech; it is what the app calls the rail.

| Screen | Left rail | Right rail | Dock | Footer |
|---|---|---|---|---|
| Editor | "Layers": file header, Pages, Layers | "Properties": the account, Preview, Export, zoom, then the selection's sections | tool dock | timeline, when pinned |
| Labs | "Labs": the lab picker | "Properties": the lab's title and tabs | transport | none |
| Morph | "Labs": the lab picker | "Properties": the morph's tabs | transport | timeline, when turned on |
| Monitor | "Modules" | "Rack" | Monitor's dock | none |
| Write | "Library": the documents tree | "Document" | none | none |
| Type | "Letters" | "Parameters", or "Code" | dock, hidden while Animate is on | timeline, while Animate is on |
| Tuner | "Form" | "Tuner" | none | none |
| Home | "Home" (search, places, Starred; the account chip in its footer) | "File" over a dim, opened from a card | none | none |
| Library | none | "File" over a dim, opened from a card | none | none |
| Randomiser | none | "Randomiser" (on a phone a bottom rail, "Randomiser", with a grab bar) | none | none |

## Rail

| Part | Value |
|---|---|
| Width | 240; collapsed 49 |
| Fill | the panel colour |
| Edge | one 1 px line, over the rail's inner edge (a left rail's right edge, a right or bottom rail's left edge), so the content keeps the full width |
| Sides | left, right, bottom |
| Slots | the header and footer stay put; the body scrolls |
| Under 768 | full width, as tall as its content, the edge line along its top |

## What a rail header holds

The rail header is the plain title line: a leading slot, the title, a subtitle, the actions, 16 in from the edge.

| Size | Used by | Shape |
|---|---|---|
| `md` | Home ("Home"), the File rail, Monitor ("Rack", and the module view's name) | 48 high; the title in the section type, a quiet mono 10 on 14 subtitle at the right |
| `sm` | the Editor ("Untitled" with a split button and the folder under it), Write, Type, Tuner | the document header, 240 by 65: the title row 22 high at 13 down, the subtitle a line 5 under it (12 on 16, muted), the actions at the right |

The Editor's left header holds the file name as a split button (a name half and a chevron half, both open the File menu), the line under it ("Draft saved" for a canvas autosaved to this browser and not in the library, "Not saved" for an empty one, the folder's name once it is in the library), and a Minimize UI button (`panel-left`, a 24 box 12 down and 16 in from the rail's edge; its tooltip opens under it with the key, as Figma's). Type and Deck draw the same button as Hide the left rail (`[`); Deck's head ends in Grid view (`grid-two-by-two`, pressed while the grid shows), as Figma Slides', with Hide the left rail beside it (plan 94 2.4). With the switcher hidden, the wave mark stands before the file name.

The Editor's right rail has its own head, which every inspector carries:

| Row | Holds |
|---|---|
| One (48 high) | the account chip at the left (KOL's `AccountMenu compact`, a 24 picture in a thin ring with a flat 24 chevron disc tucked 1 under its edge, 47 by 24, as Figma's; signed out it opens Sign in); at the right Preview as a split button (the play, its menu "Preview options"; Decks names it Present) and Export (the primary button at `size="lg"`, 32 high) |
| Two (32 high) | Design and Prototype (Prototype greyed, not pressable) at the left, the zoom field at the right, which opens the zoom menu |

Write, Type and the Tuner pass their own second row in place of Design and Prototype. A line runs under the Design and Prototype row; under it, in a row 48 high, a selection's name shows in Inter 13 at the label weight, as a dropdown when the title has a menu (Frame). The right rail's values and field labels are Inter 11, an opacity reads `100%`, and the title of an empty section (Stroke, Effects) reads the dimmer ink (plan 91 5.1).

## What a rail section holds

One section component is used by every rail.

| Part | Value |
|---|---|
| Rule | a 1 px line at the top |
| Head | 40 high, the label 16 in, the actions at the right (24 boxes, 4 apart); a section with no head has 16 above its rows, as under them |
| Rows | inset 16 each side, 8 apart, 16 under the last |
| Marker | the section's label, which the Window menu finds it by |

Pages and Layers in the Editor's left rail are two of these: Pages opens closed (its title and a plus) until the file has a second page, then lists the pages with a search and a plus; Layers lists the tree, and while a frame or group is open in it, its head carries Collapse layers (Option+L). Pointing at either head shows a chevron left of the title; a press on the head collapses the section to its head and a second expands it. In Layers the selected row takes Figma's selected fill and every row under it, down to its last descendant, a lighter tint of the same, one block with no gap between rows (plan 94 2.2).

## Rows in a rail

A rail row fills with the hover colour (the text at 4 percent) on hover. In Home's rail (`sm`) the row of the place on screen is lit: Figma's selected fill (`--kol-ui-selected`, 57 67 96 in the dark theme), a colour of its own and never the hover's, on exactly one row (plan 93 2.1). In the other sizes the place on screen has no fill, no accent, no bar. Four sizes: `xs` 24, `sm` 28 (Home's rail), `md` 30, `lg` 40. A row that files are dragged over takes the field fill. The trees (Layers, the lab picker) draw a separate tree row.

Buttons in a rail follow the same law: the tile button (KOL's `Button size="lg"`, 32 square, corners 4) and the split button (main half 32, arrow half 16, 1 apart) have no fill at rest and the field fill on hover; an open menu wears KOL's pressed look on the tile and the selected pair on the split's arrow.

## Resizing and hiding

| What | How | Kept |
|---|---|---|
| A rail's width | drag its inner edge; no line is drawn, the pointer turns to the two arrows; a double press resets | in the browser; the two widths are shared by every screen, so a width set on one holds on the others |
| Limits | floor 240, ceiling three times the default, keyboard step 16 | |
| The Pages list's height | drag the line under it; default 165, floor 96; Layers takes the rest and scrolls on its own, never under its head | in the browser |
| The code rail (Type) | default 448 | in the browser | |
| Left rail, Editor | Window › Show / hide rail (Shift + `\`) collapses it; a pill over the canvas brings it back | in the browser |
| Switcher | `\` or View › Minimize left navigation bar | in the browser |
| Editor UI | § hides all; Shift + Cmd + § undocks | in the browser |

Undocked, as Figma's minimized UI: at the top left a pill 48 high at radius 12 holds the wave mark, the file name and a button that docks again, with the left rail's sections you chose (Pages, Layers) floating under it 8 apart. At the top right the whole right rail floats as one card, its top level with the pill's, as tall as its content and at most the canvas less 12 top and foot, its body scrolling. Both sit 12 inside the rulers, or 12 from the canvas's edge with the rulers hidden. Docking shows everything again; undocking again brings back the same choice. KOL's `RailPill` and kol-shell's `RailPillRight`; `EditorShell docked rulers` tells them where the rulers are.

## The house rules, as the code does them

| Rule | What the code does |
|---|---|
| One ground colour | every screen's page is the ground colour; rails, dock and pills are the panel colour; the stage is the canvas colour; a control's fill is the field colour, a tint, never a fourth ground. The one screen that names its own ground is Write's page, which may set the ground to its paper |
| Edges are lines | a docked surface is separated by a 1 px border line: the rail's edge, a section's top rule, the switcher's right edge, every cell border of the timeline. Only floating surfaces (dock, pills, menus) carry a shadow |
| No fill at rest in a rail | rows and tiles are bare until hovered (above); the place on screen is not filled. The switcher's lit tile is the one filled mark of place |
| A menu opens under its button | see [[04-wave-mark-menus\|the wave mark's menus]]: 4 below its anchor, left edges together, flipped above or inward only when there is no room; the Editor's zoom menu is the one that opens over its field |

## Build notes

The shell is `EditorShell` (`node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx`); its props are `topbar`, `left`, `children` (`<main data-canvas>`, `--kol-kolbox-canvas`, `overflow-hidden`), `right`, `toolbar` and `canvasFooter`. The shell is `surface-primary`. `Rail` is `node_modules/@kolkrabbi/kol-component/src/organisms/Rail.jsx`: `--kol-kolbox-rail-w` 240, `--kol-kolbox-rail-w-collapsed` 49, `surface-secondary`, the edge in `--kol-kolbox-line`, sides `left`, `right`, `bottom` in `data-rail`, `header` and `footer` slots, the body is `data-rail-body`. `RailHeader` is `node_modules/@kolkrabbi/kol-component/src/molecules/RailHeader.jsx` (`leading`, `actions`). The Editor's right head is `RightRailTop` in `src/editor/ui/RightRail.jsx`, handed down by the `RailTop` context; Write, Type and the Tuner pass `row`; a selection's name is Inter 13 at `--kol-ui-label-weight` (plan 91 5.1). `LabeledControlSection` is `node_modules/@kolkrabbi/kol-component/src/organisms/SettingsPanel.jsx` (`end` actions, `collapsible`, `data-rail-section="<label>"`, `data-collapsed`). `NavRow` is `node_modules/@kolkrabbi/kol-component/src/molecules/NavRow.jsx` (`--kol-fg-04`, `aria-current`, `lit`); trees draw KOL's `TreeRow list`; the tile is KOL's `Button size="lg"` (the frozen phone landing's three tiles are KOL's `ToolRailSlot`, `variant="action"`, `filled`); the split is `SplitButton`.

Width drag is KOL's `RailResize` (kol-component `utilities/RailResize.jsx`), kept in `localStorage` as `kol-kolbox-rail-left-w` and `kol-kolbox-rail-right-w`; the floor is `--kol-kolbox-rail-left-snap`; the Pages list height is `kol-kolbox-pages-h`, drawn by `SectionSplit` (`node_modules/@kolkrabbi/kol-component/src/organisms/SectionSplit.jsx`, any two stacked sections, one token per screen); the code rail is `--kol-kolbox-rail-code-w`; Decks' presenter notes height is `kol-kolbox-notes-h` (the block under the slide, dragged by the grab bar on its top edge, side `bottom`); the left rail's collapse is in the layout store; the switcher and Editor UI states are in `kolbox.chrome`. The pills sit on `kol-kolbox-surface`; floated sections are `chrome.floats`.

House rules in code: a page (Home, Recents), rails, dock and pills are `surface-secondary`; the Editor's shell under the canvas (`EditorShell`) and a window's well are `surface-primary`; the stage is `--kol-kolbox-canvas`, a control `ui-field`; Write's page may set `--kol-surface-primary` and `--kol-surface-on-primary` to its paper and ink (`node_modules/@kolkrabbi/kol-folio/src/Rich.jsx`); edges are `ui-line`, floating surfaces carry `--shadow-dock` and `--shadow-menu`; the place on screen is `aria-current`.

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx` | the shell: regions, the phone stacking |
| KOL's `Rail mode="docked"` | the rail: sides, slots, width (`--kol-rail-docked-w`, set by KOL's `RailResize`), edge line |
| KOL's `RailHeader docked` | the header: `md` and `sm` |
| `node_modules/@kolkrabbi/kol-component/src/organisms/SettingsPanel.jsx` | a rail section |
| `src/editor/ui/LeftRail.jsx` | the Editor's left rail, the lab picker and `RailPill`: KOL's `LeftRail` and `RailPill`, with fxr's file place, page move, find, layer keys and Inserts keys |
| `src/editor/ui/RightRail.jsx` | the right rail, `RightRailTop`, `ZoomField`, `RailPillRight` |
| `src/editor/pages/Home.jsx` | Home's rail: KOL's `HomeRail` and `SearchPopover`, fed Home's data |
| `src/editor/home/RailFile.jsx` | the File rail over Home and Library |
| KOL's `NavRow` | the navigation rows, selected in `--kol-ui-selected` at every size (the trees draw KOL's `TreeRow list`) |
| KOL's `RailResize` | the width drag; `RailResizeSplit` drags the boundary between two stacked sections |
| `src/editor/app/chrome.js` | docked, undocked, hidden; the floats |
| `src/editor/kolbox.css` | rail widths and their drag defaults (`--kol-kolbox-rail-*`) |
