---
title: The phone kit
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: The 36 parts in src/editor/mobile/, one line each, and the sizes a finger gets.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-kit
  - mobile-kit
sources:
  - src/editor/mobile/
  - src/editor/kolbox.css
related:
  - "[[INDEX|Phone]]"
  - "[[01-screens-and-tabs|Screens and tabs]]"
---

# The phone kit

The phone kit is 36 parts, beside the phone's screens. They are drawn at the phone's own sizes from Figma frames, not the desk's controls made bigger. You can see them all at `#/dev/mobile` on the dev server.

## The parts (36)

| Part | What it is |
|---|---|
| `MobileScreen` | The full screen: top 47 left empty for the status bar, panel ground or the darker `ground`; marked `data-mobile-screen` |
| `MobileTabBar` | The four tabs in a 62 high pill, 21 from each side and the bottom |
| `MobileTab` | One tab, 52 high and at most 91 wide (the four share a narrower bar): glyph over label, the lit one on a dark pill |
| `MobileNavBar` | The 44 high bar with a title and Done |
| `BottomRail` | A rail from the foot, full width, top 118 down; a drag down on its head past 80 closes it |
| `RailGrabber` | The 36 by 6 handle on a rail |
| `RailTitle` | A rail's title, 17 semibold |
| `MobileDim` | The screen dimmed behind a rail; a tap closes it |
| `ButtonMobile` | The 44 high button: filled, plain or tonal |
| `IconButtonMobile` | The round 44 button: raised, soft or light |
| `MenuMobile` | The menu, 250 wide, rounded 24 |
| `MenuItemMobile` | A 44 high menu row with a glyph |
| `MenuSeparatorMobile` | The rule between menu groups |
| `MenuPagePicker` | The file's pages as a menu |
| `MobileActionsPill` | The 96 by 44 pill with comments and more |
| `MobileTitlePill` | The file and page name pill, 44 high |
| `SearchFieldMobile` | The 44 high round search field |
| `TooltipMobile` | The accent pill hint, 44 high; a tap dismisses it |
| `MobileLargeTitle` | A screen's title, 34 bold |
| `MobileSectionHeader` | A group's title, 15 semibold, with a chevron when it opens |
| `MobileSettingsRow` | A label at the left, its control or chevron at the right |
| `MobileSwitch` | The 51 by 31 switch on a 44 high band |
| `MobileChoice` | A row's picked value and chevron on a 44 high band |
| `MobileProfileRow` | The account: picture, name, email |
| `MobilePlanRow` | A team's mark and name with a tick on the one in use |
| `MobileFileRow` | A file: cover, name over folder, star; 64 tall; long press 500 ms |
| `MobileFileCard` | A file or folder as a 162 wide card |
| `MobileThumbnail` | A file's cover in a rounded box with the kind's glyph |
| `MobileFilter` | The filter words (All, Unread) |
| `MobileDivider` | The screen-wide 1 px rule |
| `MobileNotification` | One notification row (who, date, text) |
| `MobileAnnouncementCard` | The card with a picture, title, line and one action (Got it; the carousel's cards) |
| `MobileIllustration` | The 312 by 330 picture box |
| `MobileCaption` | Centred 20 text lines under it |
| `MobileEmptyState` | A glyph over a title and its lines |
| `MobileCanvasContent` | The view-only page, drawn by the editor's renderer, with pan and pinch |

Count read: 36 files in the folder, 36 rows.

## Touch sizes

| What | Size | Where |
|---|---|---|
| Every kolbox control on a narrow or coarse window | 44 high | any window under 768 or any touch device |
| Exempt from that stretch | The Editor and any phone screen | the rule's `:not(:has(...))` |
| The Settings window | 44 even over the Editor | `[data-window="settings"]` |
| Buttons, menu rows, field, nav bar | 44 | the parts above |
| Tab | At most 91 by 52, in a 62 high bar | `MobileTab`, `MobileTabBar` |
| File row | 64 | `MobileFileRow` |
| Switch | 51 by 31, on a 44 band | `MobileSwitch` |

## Build notes

| File | Holds |
|---|---|
| `src/editor/mobile/*.jsx` | The 36 parts |
| `src/editor/mobile/screens/DevMobile.jsx` | The page that draws them (`#/dev/mobile`) |
| `src/editor/kolbox.css` | The 44 stretch |

### Details moved from above

- The kit is `src/editor/mobile/`, 36 `.jsx` parts beside the `screens/` folder; the page that shows them is `src/editor/mobile/screens/DevMobile.jsx`.
- The 44 stretch is `--kol-ctl-44` in `src/editor/kolbox.css:399`.
