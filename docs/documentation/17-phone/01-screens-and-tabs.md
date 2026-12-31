---
title: Screens and tabs
type: reference
status: active
updated: 2026-12-31
verified: 2026-12-29
description: Which windows get mobile, the bottom bar's four items, each of mobile's screens, the file view and signing in.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-screens
  - phone-tabs
sources:
  - src/editor/app/PhoneNav.jsx
  - src/editor/app/GateNarrow.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/KolboxView.jsx
  - src/editor/pages/Home.jsx
  - src/editor/mobile/screens/ScreenHome.jsx
  - node_modules/@kolkrabbi/kol-shell/src/PhoneScreens.jsx
  - src/editor/shell/windows/WindowSettings.jsx
  - src/editor/mobile/screens/ScreenFile.jsx
related:
  - "[[INDEX|Phone]]"
  - "[[02-the-rest-of-the-app-on-a-phone|The rest of the app on a phone]]"
  - "[[03-the-phone-kit|The phone kit]]"
  - "[[../20-navigation/INDEX|Navigation]]"
---

# Screens and tabs

Mobile's own screens: a phone, and a tablet held upright.

## Which windows get mobile

| Fact | Value |
|---|---|
| Mobile is | KOL's `useMobile()`: `(max-width: 767px), (max-width: 1100px) and (orientation: portrait)`, a window under 768, or an upright one up to 1100 |
| A tablet held upright | Mobile, with the rail from the foot |
| A tablet on its side | The desktop, controls at the 44 touch size |
| The Editor stands down under | 1024 (`EDITOR_BELOW`) |
| Controls take the 44 touch size | on mobile, or `(pointer: coarse)` |
| Styling | Tailwind's `mobile:` and `desk:` |

Every screen reads the one hook, so a place cannot be mobile on one screen and desktop on the next.

## The bottom bar

The bottom bar is drawn on mobile: KOL's `PhoneNav`, four items.

| Item | Address | Opens |
|---|---|---|
| Home | `#/home` | Home: Start, then Recents |
| Files | `#/home/designs` | Files: My files and Library as tabs |
| Chrome | a menu | Labs, Morph, Randomiser |
| More | a menu | Write, Media, Docs, Settings; on Write also Main menu |

The bar is not drawn on the Editor's address and the Output. It is drawn on every other screen, Labs, Morph, the Randomiser and the desk-only screens included (see [[02-the-rest-of-the-app-on-a-phone|the rest of the app]]). Recents, Search, Activity and Mirror are still Home's addresses; the bar no longer lists them. How each is reached and worked is walked in [[../20-navigation/INDEX|Navigation]].

## The screens

| Screen | Address | Shows | You can |
|---|---|---|---|
| Home | `#/home` | Large title, user button top right; Start: New file and Chrome; Recents: every file as a row down the page | Make a file, open Labs, Morph or the Randomiser from Chrome, tap a row to open the file, its More or a long press for the menu |
| Recents | `#/home/recents` | Home without Start | The same |
| Files, My files | `#/home/designs`, a folder at `?folder=<id>` | The tabs, a search, your folders, then every file | Open a file or a folder, search by name, filter by In, Tags and Type and sort (the press at the title's right), New folder… and Open file… (More) |
| Files, Library | `#/home/library`, a chrome at `/<chrome>` | What the app ships with, as rows | Search, filter by Chrome and Group, open an example where it opens on a desk, or on the card of a desktop place; Rename, Duplicate, Download, Star, Delete in its dots |
| Search | `#/home/search` | Field, Drafts and Starred as sideways cards, Your folders as rows | Type to list files and folders by name, tap a group title or a folder to open it as a list, open a file |
| Activity | `#/home/activity` | Title, the filter All and Unread, a rule | Nothing: the list is empty, fxr keeps no notifications |
| Mirror | `#/home/mirror` | Title and "Select a frame or component" | Nothing: an empty state, nothing is behind it |
| Settings | from the user button when signed in, or More | KOL's settings window in the rail: Settings, Shortcuts and About, Account first when signed in | Change any setting the desktop has: Mode, Style (Classic, Kolbox), Colours, then fxr's own; close with the cross |
| Sign in | from the user button when signed out | The sign-in window, in the rail | Sign in or up |
| File | `#/editor` on mobile | The open page, view only | See [[#The file view\|The file view]] |

## Home and Recents

`#/home` is **Start** (New file, and Chrome, which lists Labs, Morph and Randomiser) over **Recents** (every file, newest first). It opens there on the first visit too, with no announcement. New file makes a motion file, in Labs. On an upright tablet the Start buttons stand in one row.

The files are Home's own, so the desktop and mobile read one library. Tapping a file opens it as Home does: a design goes to `#/editor` (the file view), a motion file to its Labs or Morph screen, a patch to the window that says it opens in Monitor, a document to `#/write/<id>`, a type project to `#/type/<id>` and a tuned form to `#/tune/<id>`.

| Control | Rows |
|---|---|
| A row's More, or a long press | Rename, Duplicate, Move to (the folders, then New folder…), Star or Unstar, Delete |
| New file | A motion file (a design, patch, document, type project, LYR file or form is made on a desktop, plan 80 1.3) |
| User button | Signed in: Settings. Signed out: the sign-in window |

An empty library shows "No files found". `#/library` opens the Library tab of Files on mobile, and `#/library/<chrome>` that chrome in it.

Files is KOL's `MobileFiles`. A folder has an arrow back before its name, and no tabs.

## The file view

![[phone-file-view-only.png]]
*An earlier picture: a design opened on mobile, before the file view took KOL's top bar.*

On mobile `#/editor` is the file view, not the Editor. The page is drawn by the Editor's own renderer; nothing on it takes a press. KOL's top bar lies over it: Back, the file's name over the page's, and More.

| You can | How |
|---|---|
| Look at the page | Opens fitted and centred, 16 a side |
| Pan and zoom | One finger pans, two pinch |
| Change page | The name opens the pages, in the rail |
| Go back | The arrow top left, back to where the file was opened from (`#/home` when the tab opened on it) |
| Copy link, Share link | More; the link opens the file in the editor |
| Invite | More, opens Settings on Account |
| Open the editor anyway | More; lets the real Editor through for this visit |
| See it on a device | More, Device view; opens the Output page for the file |

| You cannot | Because |
|---|---|
| Select, move or edit anything | The canvas takes no press, no tool is drawn |
| Save | The file loads with the draft off; nothing is written |
| Comment | fxr keeps no comments, so nothing about them is drawn |

## Signing in on mobile

The user button on Home and Recents is the way in. Signed out it opens the sign-in window. Signed in it opens Settings, Account first (Profile and Invites). Where the account and sync work is in [[../03-files-and-accounts/INDEX|files and accounts]].

## Build notes

### Where the facts and screens are

| Fact or screen | Where |
|---|---|
| Fact | Where |
| The phone is | `src/editor/pages/Home.jsx:129`, `src/editor/app/PhoneNav.jsx:13`, `src/editor/KolboxView.jsx:101` |
| Settings becomes a full screen | `src/editor/app/SettingsHost.jsx:51` |
| A design opens in the view-only file | `src/editor/app/GateNarrow.jsx:20` |
| The Editor stands down under | `src/editor/app/GateNarrow.jsx:9` |
| Controls take the 44 touch size | `node_modules/@kolkrabbi/kol-theme/kol-design-tokens.css` (`--kol-kolbox-ctl`) |
| Screen: Home | `ScreenHome.jsx` (kol-shell's `HomePhone` with `sections`) |
| Screen: Recents | `ScreenHome.jsx` (kol-shell's `HomePhone`) |
| Screen: Files | `ScreenHome.jsx` (kol-shell's `MobileFiles`) |
| Screen: Search | kol-shell's `ScreenSearch`, through `ScreenHome.jsx` |
| Screen: Activity | kol-shell's `ScreenActivity`, through `ScreenHome.jsx` |
| Screen: Mirror | kol-shell's `ScreenMirror`, through `ScreenHome.jsx` |
| Screen: Settings | `WindowSettings.jsx` (kol-shell's `HubSettingsRail frame="window"`) |
| Screen: Sign in | kolbox's `WindowSignIn`, opened by `signIn()` |
| Screen: File | `ScreenFile.jsx` (kol-shell's `ScreenFile`) |

### Details moved from above

- fxr's screen files live in `src/editor/mobile/screens/`, wrappers over kol-shell's screens; Search, Activity and Mirror are kol-shell's alone (fxr-48). The Settings screen, the Got it card and the Log in door are in `_local/retired/144-mobile-screens/`.
- Recents: the files handed in by `Home.jsx`, newest first.
- The file view: `ScreenFile`, drawn by `MobileCanvasContent`, with `persistDraft={false}`. Copy link is `/?open=<id>#/editor`; Device view opens `/output?open=<id>`.
- Signing in: `signIn()` and `signIn('up')` in `SettingsHost.jsx`.
- The bar: `src/editor/app/PhoneNav.jsx` draws kol-shell's `PhoneNav`; `NO_BAR` lists the screens without it.

### Code map

| File | Holds |
|---|---|
| `src/editor/app/PhoneNav.jsx` | The bar, its items from `nav/spaces.js`, `NO_BAR`, More's Main menu row |
| `src/editor/mobile/screens/ScreenHome.jsx` | The tab by address, Start, Files with its Library tab; every screen is kol-shell's |
| `src/editor/shell/windows/WindowSettings.jsx` | Settings' rows as data, one list for the desktop and mobile |
| `src/editor/mobile/screens/ScreenFile.jsx` | The file view's state and More's rows, over kol-shell's `ScreenFile` |
| `src/editor/app/GateNarrow.jsx` | The Editor gate and the file hand-off; its card is `CardGate.jsx` |
