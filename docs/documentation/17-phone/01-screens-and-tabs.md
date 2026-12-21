---
title: Screens and tabs
type: reference
status: active
updated: 2026-12-21
verified: 2026-11-29
description: The 768 line, the bottom bar's five items, each of the phone's 10 screen files, the landing, the view-only file and signing in.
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
  - src/editor/mobile/screens/HomePhone.jsx
  - src/editor/mobile/screens/ScreenLanding.jsx
  - node_modules/@kolkrabbi/kol-shell/src/AppCarousel.jsx
  - scripts/stills.mjs
  - node_modules/@kolkrabbi/kol-shell/src/PhoneScreens.jsx
  - src/editor/mobile/screens/ScreenSettings.jsx
  - src/editor/mobile/screens/ScreenFile.jsx
  - src/editor/mobile/screens/DevMobile.jsx
related:
  - "[[INDEX|Phone]]"
  - "[[02-the-rest-of-the-app-on-a-phone|The rest of the app on a phone]]"
  - "[[03-the-phone-kit|The phone kit]]"
  - "[[../20-navigation/INDEX|Navigation]]"
---

# Screens and tabs

The phone's own screens, all under 768 wide: 9 screens and a dev page that shows the parts.

## The 768 line

| Fact | Value |
|---|---|
| The phone is | `(max-width: 767px)`, so 767 and under |
| Settings becomes a full screen | same query |
| A design opens in the view-only file | same query, inside the Editor's gate |
| The Editor stands down under | 1024 (`EDITOR_BELOW`) |
| Controls take the 44 touch size | `(max-width: 767px), (pointer: coarse)` |

Checked at 767 and 768: at 767 `#/home/mirror` draws the Mirror screen with the bar; at 768 Home is the desk Home with its rail. A touch device wider than 767 gets the desk screens, with the 44 control height only.

## The bottom bar

The bottom bar is drawn under 768: KOL's `AppFloatNav` with labels, five items (plan 63 2.1).

| Item | Address | Opens |
|---|---|---|
| Home | `#/home` | Recents |
| File | `#/home/designs` | Designs, every file not made in Labs, Morph, the Randomiser, Monitor, Write, Type, FX or LYR |
| Labs | `#/labs` | Labs |
| Morph | `#/morph` | Morph |
| More | a menu | Randomiser, Write, Settings; on Write also Main menu |

The bar is not drawn on the landing (`#/home/start`), the Editor's address and the Output. It is drawn on every other screen, Labs, Morph, the Randomiser and the desk-only screens included (see [[02-the-rest-of-the-app-on-a-phone|the rest of the app]]). Recents, Search, Activity and Mirror are still Home's addresses; the bar no longer lists them. How each is reached and worked is walked in [[../20-navigation/INDEX|Navigation]].

## The screens

| Screen | Address | Shows | You can |
|---|---|---|---|
| Landing | `#/home/start` | The app carousel alone, no bar | Step, tap a card to open its app, pick what the row holds, Esc goes back |
| App carousel | inside the landing | A looping row of cards, one per phone place (Home, File, Labs, Randomiser) | Drag sideways with a throw, tap the centre card to open it, a side card to bring it centre |
| Recents | `#/home` | Large title, avatar top right, every file as a row with cover, name and folder, a plus button | Tap a file to open it, long press (500 ms) for its menu, plus for Create |
| Search | `#/home/search` | Field, Drafts and Starred as sideways cards, Your folders as rows | Type to list files and folders by name, tap a group title or a folder to open it as a list, open a file |
| Activity | `#/home/activity` | Title, the filter All and Unread, a rule | Nothing: the list is empty, fxr keeps no notifications |
| Mirror | `#/home/mirror` | Title and "Select a frame or component" | Nothing: an empty state, nothing is behind it |
| Settings | opened from the avatar when signed in | Account, then the desk Settings' own sections, each a header over rows | Change a setting, edit the account's picture and name, mint an invite link, Done to leave |
| Log in | opened from the avatar when signed out | The app's mark and description, Sign in, Sign up, Request an invite | Start the sign-in window; the round button top right goes back to Recents |
| File | `#/editor` on a phone | The open page, view only | See [[#The view-only file\|The view-only file]] |
| Dev mobile | `#/dev/mobile`, dev server only | The kit's parts drawn at the phone's width | Look |

## Recents

Every file in the library, newest first, in one list. The files are Home's own, so the desk and the phone read one library. Tapping a file opens it as Home does: a design goes to `#/editor` (the view-only file), a motion file to its Labs or Morph screen, a patch to `#/monitor/<id>`, a document to `#/write/<id>`, a type project to `#/type/<id>` and a tuned form to `#/tune/<id>`.

| Control | Rows |
|---|---|
| Long press menu | Rename, Duplicate, Move to (the folders, then New folder…), Star or Unstar, Delete |
| Create (the plus) | New motion; then New folder…, Open file… (a design, patch, document, type project, LYR file or form is made on a desk, plan 80 1.3) |
| Avatar | Signed in: Settings. Signed out: the Log in screen |

A first visit shows a card over Recents, "Review, share, and export on the go", with Got it. Once pressed, it stays away. An empty library shows "No files found".

Search's "Designs" list is the carousel's File card: `#/home/designs` draws Search opened on Designs, the files that are not Labs, Morph, Randomiser, Monitor, Write, Type, FX or LYR files.

## The landing

![[phone-landing-app-carousel.png]]
*The landing at 390 by 844: the wave mark top left, Open top right, the arrows and breadcrumb at the foot.*

The bare address opens `#/home/start` on a phone's first visit only; after that a phone opens on Recents, at the plain address (plan 86 1.1). A desk opens on Recents, and the wave mark's Landing row goes here. It is a row of cards on a dark ground, no title, no bar. A card is an app's still picture over its label and icon.

The stills come in two sets. Under 768 a card shows the phone's own screen, shot at 390 by 844 from the screen that card opens on a phone (Home is Recents with the tab bar, File the Designs list) and drawn whole in a box of the still's own 390 by 844; the card is 72 % of the display high, centred between the top and bottom rows. On a desk it shows the desk's screen, shot at 1200 by 1200 Both sets are shot in a fresh dark browser with Home's 14 example files, the clock stopped at one moment so the same screen gives the same picture.

| Part | Does |
|---|---|
| Wave mark, top left | Opens the main menu, whose first row is Home |
| Open, top right (a split button) | Its main half opens the centre card; its arrow picks what the row holds |
| Arrows, bottom left | Step one card back or forward; the arrow keys do too, Enter opens the centre card |
| Breadcrumb, bottom right | What the row holds, the group, and the centre card |

On a phone 4 cards, in order: Home, File, Labs, Randomiser; Morph is reached from Labs' picker. On a desk the 9 apps: Home, File, Labs, Morph, Randomiser, Monitor, Write, Type, Tuner (a card that lands on Home's LYR place, since the Tuner screen retired). Library and Media have no card. On a phone File opens the Designs list, not the Editor. The picker swaps the row for the Library's lists (Editor, Labs, Randomiser, Morph), each card a shipped file's cover that opens as the Library opens it. On a desk (768 and wider) the same landing fills the window with bigger cards.

## The view-only file

![[phone-file-view-only.png]]
*A design opened on a phone: the page, drawn by the editor's renderer, under the back button, the title pill and the actions pill.*

Under 768 `#/editor` is the view-only file, not the Editor. The page is drawn by the editor's own renderer on a stage the canvas's size, as the desk's, so a layer that covers the stage (a background) draws; nothing on it takes a press. The actions pill stands 20 in from the right edge, as Back stands from the left.

| You can | How |
|---|---|
| Look at the page, fitted to the width | Opens fitted, 16 a side |
| Pan and zoom | One finger pans, two pinch |
| Change page | The title pill (file name over page name) opens the page list |
| Go back | The round button top left, back to where the file was opened from (`#/home` when the tab opened on it) |
| Copy link, Share link | The More menu; the link opens the file in the editor |
| Invite | More, opens Settings on the account's rows |
| View prototypes | More, or the round Device button bottom right; opens the Output page for the file |
| Open the editor anyway | More; lets the real Editor through for this visit |

| You cannot | Because |
|---|---|
| Select, move or edit anything | The canvas takes no press, no tool is drawn |
| Save | The file loads with the draft off; nothing is written |
| Comment | The Comments rail opens and is always empty; fxr keeps no comments |

More has no Hide comments and there is no first-visit hint about tapping to comment: fxr keeps no comments, so neither had anything to act on.

## Signing in on a phone

The avatar on Recents is the way in. Signed out it shows a person glyph and opens Log in over the tab bar. Sign in and Sign up open the sign-in window, as does Request an invite. Signed in, the avatar opens Settings: the account at the top (name, email, picture), the same sections as the desk Settings window, and last an Account block with Picture, Name, Email, New invite link and the open invite requests. Where the account and sync work is in [[../03-files-and-accounts/INDEX|files and accounts]].

## Build notes

### Where the facts and screens are

| Fact or screen | Where |
|---|---|
| Fact | Where |
| The phone is | `src/editor/pages/Home.jsx:129`, `src/editor/app/PhoneNav.jsx:13`, `src/editor/KolboxView.jsx:101` |
| Settings becomes a full screen | `src/editor/app/SettingsHost.jsx:51` |
| A design opens in the view-only file | `src/editor/app/GateNarrow.jsx:24` |
| The Editor stands down under | `src/editor/app/GateNarrow.jsx:11` |
| Controls take the 44 touch size | `src/editor/kolbox.css:399` |
| Screen: Landing | `ScreenLanding.jsx` (kol-shell's `ScreenLanding`) |
| Screen: App carousel | kol-shell's `AppCarousel`, inside its `ScreenLanding` |
| Screen: Recents | `HomePhone.jsx` (kol-shell's `HomePhone`) |
| Screen: Search | kol-shell's `ScreenSearch`, through `HomePhone.jsx` |
| Screen: Activity | kol-shell's `ScreenActivity`, through `HomePhone.jsx` |
| Screen: Mirror | kol-shell's `ScreenMirror`, through `HomePhone.jsx` |
| Screen: Settings | `ScreenSettings.jsx` (kol-shell's `ScreenSettings`) |
| Screen: Log in | kol-shell's `ScreenLogIn`, through `HomePhone.jsx` |
| Screen: File | `ScreenFile.jsx` (kol-shell's `ScreenFile`) |
| Screen: Dev mobile | `DevMobile.jsx` |

### Details moved from above

- fxr's screen files live in `src/editor/mobile/screens/`: 5 files, 4 wrappers over kol-shell's screens and `DevMobile.jsx`; the carousel, Search, Activity, Mirror and Log in are kol-shell's alone (fxr-48).
- The landing: `KolboxView.jsx` and the `fxr.phone.opened` flag (plan 79 0.1). The card stills: `public/previews/apps/phone/` (phone, plan 79 1.4) and `public/previews/apps/` (desk). `pnpm stills` (`scripts/stills.mjs`) reshoots both from a running `vite preview` (`pnpm build && pnpm preview` first; give it the address if it is not `http://localhost:4173/`). It shoots the phone set for the 4 only; the other phone stills stay on disk.
- The cards: `PHONE_APPS` in `AppCarousel.jsx` (plan 80 1.1) on a phone, `APPS` on a desk. The desk landing is `ScreenLanding desk`.
- Recents: `[...files].sort(modified)`, the files handed in by `Home.jsx`. The Got it flag is `kolbox.phone.got-it` in localStorage.
- The view-only file: `ScreenFile`, drawn by `MobileCanvasContent`, with `persistDraft={false}`. Copy link is `/?open=<id>#/editor`; View prototypes opens `/output?open=<id>`. No Hide comments and no comment hint (plan 77 W1).
- Signing in: `signIn()` and `signIn('up')` in `SettingsHost.jsx`.
- The bar: `PhoneNav.jsx` draws kol-shell's `AppFloatNav variant="phone" labels`; `NO_BAR` lists the screens without it.

### Code map

| File | Holds |
|---|---|
| `src/editor/app/PhoneNav.jsx` | The bar, its items from `nav/spaces.js`, `NO_BAR`, More's Main menu row |
| `src/editor/mobile/screens/HomePhone.jsx` | The tab switch (`tabOf`), Got it, the login gate and Designs; Recents, Search, Activity, Mirror and Log in are kol-shell's screens |
| `src/editor/mobile/screens/ScreenLanding.jsx` | What the landing's row holds (`APPS`, the Library's lists) and its menu, over kol-shell's `ScreenLanding` |
| `scripts/stills.mjs` | `pnpm stills`: reshoots the cards' phone and desk stills |
| `src/editor/mobile/screens/ScreenSettings.jsx` | The sections, the account rows and the phone's controls, over kol-shell's `ScreenSettings` |
| `src/editor/mobile/screens/ScreenFile.jsx` | The view-only file's state and More's rows, over kol-shell's `ScreenFile` |
| `src/editor/mobile/screens/DevMobile.jsx` | The dev page of KOL's phone parts |
| `src/editor/app/GateNarrow.jsx` | The Editor gate and the file hand-off |
