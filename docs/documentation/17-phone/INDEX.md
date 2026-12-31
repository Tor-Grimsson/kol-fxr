---
title: Mobile
type: index
status: active
updated: 2026-12-29
verified: 2026-12-29
description: What fxr does on mobile, a phone or a tablet held upright. Its own screens and bottom bar, the file view, and which of the other screens work.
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

# Mobile

![[phone-home-recents.png]]
*An earlier picture: Recents, now at `#/home/recents`, with the bottom bar.*

Mobile is KOL's one rule, `useMobile()`: a window under 768, or an upright one up to 1100, so a tablet held upright takes it, and on its side takes the desktop. There is no device test, no `?view=mobile` and no stored preference. On mobile Home, Settings, signing in, Media and a design file are screens drawn for a finger; Labs and Morph have a layout of their own. The files these screens list are the ones described in [[../02-home-and-library/INDEX|Home and Library]].

| Doc | What it holds |
|---|---|
| [[01-screens-and-tabs\|Screens and tabs]] | Which windows get mobile, the bar's four items, each screen, the file view, signing in |
| [[02-the-rest-of-the-app-on-a-phone\|The rest of the app on mobile]] | Each screen of the app on mobile: what draws, when the bar shows, the Editor's widths |
| [[03-the-phone-kit\|The phone kit]] | The parts, one line each, and the touch sizes |

## Build notes

| Path | Holds |
|---|---|
| `src/editor/mobile/` | The file view's page, the one part of the kit still fxr's own |
| `src/editor/mobile/screens/` | fxr's screen files, over kol-shell's |
| `src/editor/app/PhoneNav.jsx` | The bottom bar's mount, its items and More's rows |
| `src/editor/app/GateNarrow.jsx` | The Editor's width gate (under 1024) and the hand-off to the file view |
| `src/editor/pages/Home.jsx` | Where Home swaps to `ScreenHome` |
| `src/editor/kolbox.css` | The strip the phone's bar keeps under every screen but Home, Labs, Morph and the Randomiser |


