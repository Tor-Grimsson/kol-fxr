---
title: Phone
type: index
status: active
updated: 2026-12-17
verified: 2026-11-29
description: What fxr does in a window under 768 wide: its own screens and bottom bar, the view-only file, and which of the other screens work.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone
  - mobile
  - 12-mobile
  - documentation/12-mobile/INDEX
sources:
  - src/editor/KolboxView.jsx
  - src/editor/app/PhoneNav.jsx
  - src/editor/app/GateNarrow.jsx
  - src/editor/pages/Home.jsx
  - src/editor/mobile/screens/
  - src/editor/kolbox.css
related:
  - "[[01-screens-and-tabs|Screens and tabs]]"
  - "[[02-the-rest-of-the-app-on-a-phone|The rest of the app on a phone]]"
  - "[[03-the-phone-kit|The phone kit]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
  - "[[../01-frame/INDEX|the frame]]"
  - "[[../20-navigation/INDEX|Navigation]]"
---

# Phone

![[phone-home-recents.png]]
*Home on a phone at 390 by 844: Recents, with the bottom bar.*

The phone is a window under 768 CSS pixels wide. There is no device test, no `?view=mobile` and no stored preference: width alone decides, in about a dozen `useMediaQuery('(max-width: 767px)')` calls. Under 768 Home, Settings, signing in and a design file become screens drawn for a finger (36 parts and 10 screen files). Every other screen draws its own layout stacked in one column. The files these screens list are the ones described in [[../02-home-and-library/INDEX|Home and Library]].

| Doc | What it holds |
|---|---|
| [[01-screens-and-tabs\|Screens and tabs]] | The 768 line, the bar's five items, the 10 screen files each tabled, the landing, the view-only file, signing in |
| [[02-the-rest-of-the-app-on-a-phone\|The rest of the app on a phone]] | Each screen of the app at 390 wide: what draws, what is covered, the Editor's three widths |
| [[03-the-phone-kit\|The phone kit]] | The 36 parts, one line each, and the touch sizes |

## Build notes

| Path | Holds |
|---|---|
| `src/editor/mobile/` | The kit, 36 `.jsx` parts |
| `src/editor/mobile/screens/` | The 10 screen files |
| `src/editor/app/PhoneNav.jsx` | The bottom bar's mount, its items and More's rows |
| `src/editor/app/GateNarrow.jsx` | The Editor's width gate (under 1024) and the hand-off to the phone's file screen |
| `src/editor/pages/Home.jsx` | Where Home swaps to `HomePhone` |
| `src/editor/kolbox.css` | The 44 touch size for a narrow or coarse window |


