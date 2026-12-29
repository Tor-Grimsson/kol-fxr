---
title: Findings
type: audit
status: active
updated: 2026-12-17
verified: 2026-12-17
description: Every failure from the phone walk of 2026-12-17, grouped by what causes it, with the part that owns the cause and the screens it hits.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-walk-findings
sources:
  - node_modules/@kolkrabbi/kol-component/src/utilities/EditorShell.jsx
  - src/editor/app/PhoneNav.jsx
  - src/editor/pages/Labs.jsx
  - src/editor/pages/Morph.jsx
related:
  - "[[INDEX|Navigation]]"
  - "[[01-getting-around|Getting around]]"
  - "[[02-making-in-labs|Making in Labs]]"
  - "[[03-morph-and-randomiser|Morph and the Randomiser]]"
---

# Findings

Five causes from the walk, and two found after it (6 and 7). Every failure belongs to one of them. Status as of 2026-12-17, plan 102; nothing here has been checked on a real iPhone yet.

| # | Cause | Owner | Hits |
|---|---|---|---|
| 1 | The phone stacks the desk screen | KOL's `EditorShell` | Labs, Morph |
| 2 | Menus and windows keep their desk size | KOL's menus and windows; fxr's choice of size | More, Create, Morph's step list, Export |
| 3 | An overlay is left open when another screen opens | fxr's wiring; the Randomiser's rail is KOL's | Settings over the Randomiser (fixed), Labs' start picker |
| 4 | File in the bar goes to the editor's address | fxr's wiring | The Files tab (fixed) |
| 5 | Recents leaves its top band empty | KOL's `HomePhone` | Recents |
| 6 | Controls nobody thought out for a hand | fxr's Labs bodies, KOL's transport | Labs, Morph |
| 7 | The screen stops short of the glass | fxr's `kolbox.css`, KOL's `MobileScreen`, `index.html` | Every phone screen |

What was done, by cause:

| # | Done | Where |
|---|---|---|
| 1 | Fixed on Labs and Morph: the stage is the screen, one rail with three rests over it, the bar only at the bottom rest. The Randomiser keeps its panel; its picture no longer shrinks with it | `src/editor/phone/`, `pages/Labs.jsx`, `pages/Morph.jsx`, `pages/Randomiser.jsx`, `labs/Stage.jsx` |
| 2 | Fixed: menus and windows over Home's screens at 44 rows and 16 type; every KOL window one column under 768; Create's menu a step lighter than the page, with an edge; Morph's Add step rows and search 44; the Randomiser's transport row 44; text fields in windows 44, and every text field 16 so iOS does not zoom on focus; File, the colour picker and KOL's other small windows pinned to the foot on Labs and Morph, where they had waited unseen | `src/editor/kolbox.css`, `src/editor/phone/phone.css` |
| 3 | Fixed: Labs' start picker is the rail's catalog | `pages/Labs.jsx` |
| 4 | Fixed | `app/PhoneNav.jsx` |
| 5 | Fixed: the title sits in the avatar's row | `kolbox.css` |
| 6 | Fixed on Labs and Morph: one Play, a loop chip, one Roll, no "i", no key hints, switches, whole labels, a slider in focus while dragged | `phone/PhoneParts.jsx`, `labs/Generative.jsx`, `labs/Params.jsx` |
| 7 | Fixed: Labs, Morph and the Randomiser run to the glass; the 47 band is gone; the status bar takes the screen's colour | `kolbox.css`, `phone/phone.js` |

## After his iPhone, 2026-12-17 (plan 103)

| Seen on his phone | Done | Where |
|---|---|---|
| One finger moved the picture | Two fingers move it; one finger is the piece's | `labs/Stage.jsx`, `phone/touch.js` |
| The picture was cut under the top bar | The bar has no band | `phone/PhoneParts.jsx` |
| A light line at the picture's right and foot, in Labs and Preview | Trimmed: the canvas ends a fraction of a pixel short of the frame, whose fill showed | `labs/Stage.jsx`, `OutputView.jsx`, `pages/Randomiser.jsx` |
| The catalog could not be left | It swipes down from any scroll, its title and Done stay | `phone/PhoneRail.jsx` |
| Buttons, type, icons and chevrons in many sizes, sliders in boxes | One size table for the rail and the windows over it | `phone/phone.css` |
| Color Modes too big | Not offered on a phone | `labs/Generative.jsx`, `pages/Labs.jsx` |
| The random buttons were hard to find | The Randomiser tab | `labs/Generative.jsx` |
| Options only by opening a dropdown | An arrow at either side | `phone/RailDropdown.jsx` |

## 1. The phone stacks the desk screen

Under 768 `EditorShell docked` lays the desk's parts in a column: the stage takes what is left, then the whole transport toolbar, then both rails in one box up to half the screen (the right rail first, the left under it), and the bar floats over the foot. Nothing is folded.

| Symptom | Number at 390 by 844 |
|---|---|
| The picture is small | Stage 198 high, picture 107 by 134, 4 % of the screen (6 % at 430) |
| The transport takes a band of its own | 120 high, two rows, nine controls; Play is also at the rail's head |
| Half the rail is out of sight | 422 shown of 844 |
| The catalog is under the settings | It starts at the rail's halfway mark; the only way to another generator once one is on |
| The top is not used | Above the picture is stage ground; the picture fits a 4:5 frame into 198 |

The Randomiser does the opposite and works: the picture rests at 58 % of the screen and the rail rests folded under it with a handle, opening over the picture's lower part.

## 2. Menus and windows keep their desk size

| Symptom | Number |
|---|---|
| More on Home | Rows 24, type 11 |
| More on the Randomiser | Rows 44, type 16: the same menu at the other size |
| Create on Home | Panel rgb(40, 40, 40) on a page of rgb(40, 40, 40): only its shadow shows it |
| Morph's add-step list | Rows 24, type 13 |
| Labs' preset arrows | 24 wide |
| Export | The desk's two-column window at 358 wide: What's fields cut to a sliver |
| Dropdowns in the rail | Open over the rows around them, the Category list down to the bar |

## 3. An overlay is left open when another screen opens

| Symptom | Where |
|---|---|
| Settings opened from More on the Randomiser draws over the Randomiser's open rail; the rail's modal overlay (`data-kolbox-overlay="modal"`) lies over Done, so Settings cannot be left | 390 and 430 |
| Labs opened empty puts its start picker over the transport and the rail; the stage behind is an empty frame | Labs |

Fixed 2026-12-17 for Settings: on a phone it sits one layer above the screen it opens over (now KOL's window in the rail, `src/editor/app/SettingsHost.jsx`). The Randomiser's rail rests as a full-screen modal, which is the root; it goes with cause 1's rail (plan 102 3.1), and the start picker becomes that rail's generator list.

## 4. File in the bar goes to the editor's address

The bar's File is the editor's place (`/editor`, `src/editor/nav/spaces.js`). On a phone that address is the view-only file of the last file open, and on the walk that was an empty Untitled page. The landing's File card opens the Designs list (`#/home/designs`) instead. So a user tapped File and saw a blank page, not their files. Fixed 2026-12-17: on a phone the bar's File opens the Designs list (`src/editor/app/PhoneNav.jsx`).

## 5. Recents leaves its top band empty

The band above the large title holds only the avatar. On his phone (IMG_3293) the band is about a sixth of the screen.

## 6. Controls nobody thought out for a hand

Found on his phone (IMG_3296) after the walk, which only asked whether a tap changed the screen. Play twice (the transport and the rail's head), Play and Pause as two buttons, Rewind and Stop nobody needs on a phone, three pairs of 24-wide arrows, an "i" that says what the name already says, a "Press C" hint a phone cannot follow, Off and On as two tabs, labels cut short ("Backgro…"), and five kinds of roll at the foot of the settings.

## 7. The screen stops short of the glass

Found on his phone (IMG_3295 and IMG_3296) in the home-screen app. Home's files ran to the bottom edge while Labs was cut by a line above the bar, so the fault was fxr's, not the phone's: a `kolbox.css` rule ended every screen but Home 104 above the edge. At the top, KOL's `MobileScreen` kept 47 for a status bar that, being opaque, is not over the page, and `index.html` painted the status bar #121215 over a grey page. The picture under the clock (a see-through status bar) is left out: iOS 26 gives such an app a page that stops short at the foot (WebKit 301108).
