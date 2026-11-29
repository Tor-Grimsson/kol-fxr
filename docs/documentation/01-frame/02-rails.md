---
title: Rails
type: reference
status: active
updated: 2026-11-29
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
  - src/editor/shell/frame/EditorShell.jsx
  - src/editor/nav/Rail.jsx
  - src/editor/nav/RailHeader.jsx
  - src/editor/nav/LabeledControlSection.jsx
  - src/editor/nav/AccountMenu.jsx
  - src/editor/ui/LeftRail.jsx
  - src/editor/ui/RightRail.jsx
  - src/editor/ui/HomeRail.jsx
  - src/editor/ui/NavRow.jsx
  - src/editor/ui/TileButton.jsx
  - src/editor/ui/SplitButton.jsx
  - src/editor/app/RailResize.jsx
  - src/editor/app/chrome.js
related:
  - "[[INDEX|frame]]"
  - "[[01-app-strip-and-addresses|app strip and addresses]]"
  - "[[03-dock-and-timeline|dock, transport and timeline]]"
  - "[[07-themes-and-roles|themes and roles]]"
  - "[[../04-editor/INDEX|Editor]]"
---

# Rails

A rail is an edge surface: a column (or, on a phone, a bottom card) with a header that stays put, a body that scrolls and an optional footer. The floating one is an overlay, not a rail. Every rail is one component, `Rail`, on one fill, `--color-panel`.

## The shell

Seven screens sit in `EditorShell` (`src/editor/shell/frame/EditorShell.jsx`): the Editor, Labs, Morph, Monitor, Write, Type and the Tuner. Home, Library and the Randomiser draw their own layouts from the same parts.

| Region | Prop | What it is |
|---|---|---|
| Top | `topbar` | a bar above everything; no screen passes one today |
| Left | `left` | the left rail |
| Middle | `children` | the canvas (`<main data-canvas>`), on `--color-canvas`, `overflow-hidden` |
| Right | `right` | the right rail |
| Dock | `toolbar` | floats at the canvas's bottom centre, 12 above its foot, out of the layout flow |
| Foot | `canvasFooter` | the timeline; floats over the canvas's foot, the canvas's width; an open footer covers the dock |

The shell itself is `--color-ground`, in the label type (Inter 11 on 16, see [[07-themes-and-roles|themes and roles]]). There are no gutters: each region draws its own edge line.

Under 768 the canvas is on top, the footer under it (kept 768 wide, sliding sideways), then both rails in one column at half the display height, the right rail first.

## What each screen mounts

`aria-label` is the rail's name for assistive tech and for the code; it is what the app calls the rail internally.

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

`src/editor/nav/Rail.jsx`.

| Part | Value |
|---|---|
| Width | 240 (`--kol-kolbox-rail-w`); collapsed 49 (`--kol-kolbox-rail-w-collapsed`) |
| Fill | `--color-panel` |
| Edge | one 1 px line in `--kol-kolbox-line`, over the rail's inner edge (a left rail's right edge, a right or bottom rail's left edge), so the content keeps the full width |
| Sides | `left`, `right`, `bottom` (`data-rail` carries it) |
| Slots | `header` and `footer` stay put; the body scrolls (`data-rail-body`) |
| Under 768 | full width, as tall as its content, the edge line along its top |

## What a rail header holds

`RailHeader` (`src/editor/nav/RailHeader.jsx`) is the plain title line: a `leading` slot, the title, a subtitle, the `actions`, 16 in from the edge.

| Size | Used by | Shape |
|---|---|---|
| `md` | Home ("Home"), the File rail, Monitor ("Rack", and the module view's name) | 48 high; the title in the section type, a quiet mono 10 on 14 subtitle at the right |
| `sm` | the Editor ("Untitled" with a split button and the folder under it), Write, Type, Tuner | the document header, 240 by 65: the title row 22 high at 13 down, the subtitle a line 5 under it (12 on 16, muted), the actions at the right |

The Editor's left header holds the file name as a split button (a name half and a chevron half, both open the File menu), the line under it ("Not saved" until the file is saved, then its folder), and a Minimize UI button (`panel-left`). With the strip hidden, the wave mark stands before the file name.

The Editor's right rail has its own head, `RightRailTop` (`src/editor/ui/RightRail.jsx`), which the screen hands to the rail through the `RailTop` context so every inspector carries it:

| Row | Holds |
|---|---|
| One (48 high) | the account chip at the left (a 24 circle with a chevron disc; signed out it opens Sign in); at the right Preview as a split button (the play, its menu "Preview options") and Export (the primary button) |
| Two (32 high) | Design and Prototype (Prototype greyed, not pressable) at the left, the zoom field at the right, which opens the zoom menu |

Write, Type and the Tuner pass their own second row (`row`) in place of Design and Prototype. Under the head, a selection's name shows in Inter Medium 14 (`text-rail-title`), as a dropdown when the title has a menu (Frame).

## What a rail section holds

`LabeledControlSection` (`src/editor/nav/LabeledControlSection.jsx`) is the one section every rail uses.

| Part | Value |
|---|---|
| Rule | a 1 px line at the top |
| Head | 40 high, the label 16 in, the `end` actions at the right (24 boxes, 4 apart); a section with no head has 16 above its rows, as under them |
| Rows | inset 16 each side, 8 apart, 16 under the last |
| Marker | `data-rail-section="<label>"`, which the Window menu and the tests find it by |

Pages and Layers in the Editor's left rail are two of these: Pages opens closed (its title and a plus) until the file has a second page, then lists the pages with a search and a plus; Layers lists the tree and has a collapse-all button.

## Rows in a rail

A rail has one row state: hover. `NavRow` (`src/editor/ui/NavRow.jsx`) fills with `--color-hover` (the text at 4 percent) on hover and nothing else; the place on screen carries `aria-current` and no fill, no accent, no bar. Four sizes: `xs` 24, `sm` 28 (Home's rail), `md` 30, `lg` 40. `lit` (files dragged over it) takes the field fill. The trees (Layers, the lab picker) draw `TreeRow` (`src/editor/ui/TreeRow.jsx`), a separate row.

Buttons in a rail follow the same law: `TileButton` (32 square, corners 5) and `SplitButton` (main half 32, arrow half 16, 1 apart) have no fill at rest and the field fill on hover; an open menu or a picked tile wears the selected pair.

## Resizing and hiding

| What | How | Kept |
|---|---|---|
| A rail's width | drag its inner edge (`RailResize`, `src/editor/app/RailResize.jsx`); no line is drawn, the pointer turns to the two arrows; a double press resets | in `localStorage` as `kol-kolbox-rail-left-w` and `kol-kolbox-rail-right-w`; the two are shared by every screen, so a width set on one holds on the others |
| Limits | floor 240 (`--kol-kolbox-rail-left-snap`), ceiling three times the default (the hook's own), keyboard step 16 | |
| The Pages list's height | drag the line under it; default 165, floor 96 | `kol-kolbox-pages-h` |
| The code rail (Type) | default 448 (`--kol-kolbox-rail-code-w`) | |
| Left rail, Editor | Window › Show / hide rail (Shift + `\`) collapses it; a pill over the canvas brings it back | the layout store |
| Strip | `\` or View › Minimize left navigation bar | `kolbox.chrome` |
| Editor UI | § hides all; Shift + Cmd + § undocks | `kolbox.chrome` |

Undocked, the two rails become two pills at the canvas's top corners on the one floating surface (`kol-kolbox-surface`): the left holds the wave mark, the file name and a button that docks again; the right holds the account, the zoom and Preview. The sections you chose (`chrome.floats`: Pages, Layers, and the right rail's sections) float as pieces under the pills. Docking shows everything again; undocking again brings back the same choice.

## The house rules, as the code does them

| Rule | What the code does |
|---|---|
| One ground colour | every screen's page is `--color-ground` (`body`, `EditorShell`); rails, dock and pills are `--color-panel`; the stage is `--color-canvas`; a control's fill is `--color-field`, a tint, never a fourth ground. The one screen that names its own ground is Write's page, which may set `--color-ground` to its paper (`src/writer/Rich.jsx`) |
| Edges are lines | a docked surface is separated by a 1 px line in `--color-border`: the rail's edge, a section's top rule, the strip's right edge, every cell border of the timeline. Only floating surfaces (dock, pills, menus) carry a shadow (`--shadow-dock`, `--shadow-menu`) |
| No fill at rest in a rail | rows and tiles are bare until hovered (above); the place on screen is `aria-current`. The strip's lit tile is the one filled mark of place |
| A menu opens under its button | see [[04-wave-mark-menus\|the wave mark's menus]]: 4 below its anchor, left edges together, flipped above or inward only when there is no room; the Editor's zoom menu is the one that opens over its field |

## Code map

| File | What it holds |
|---|---|
| `src/editor/shell/frame/EditorShell.jsx` | the shell: regions, the phone stacking |
| `src/editor/nav/Rail.jsx` | the rail: sides, slots, width, edge line |
| `src/editor/nav/RailHeader.jsx` | the header: `md` and `sm` |
| `src/editor/nav/LabeledControlSection.jsx` | a rail section |
| `src/editor/nav/AccountMenu.jsx` | the account chip (51 by 24) |
| `src/editor/ui/LeftRail.jsx` | the Editor's left rail (file header, Pages, Layers), the lab picker, `RailPill` |
| `src/editor/ui/RightRail.jsx` | the right rail, `RightRailTop`, `ZoomField`, `RailPillRight` |
| `src/editor/ui/HomeRail.jsx` | Home's rail |
| `src/editor/home/RailFile.jsx` | the File rail over Home and Library |
| `src/editor/ui/NavRow.jsx`, `TreeRow.jsx` | the rows |
| `src/editor/ui/TileButton.jsx`, `SplitButton.jsx` | the two buttons |
| `src/editor/app/RailResize.jsx` | the width drag |
| `src/editor/app/chrome.js` | docked, undocked, hidden; the floats |
| `src/editor/kolbox.css` | rail widths and their drag defaults (`--kol-kolbox-rail-*`) |
