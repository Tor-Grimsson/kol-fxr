---
title: Getting around
type: guide
status: active
updated: 2026-12-29
verified: 2026-12-17
description: Walking the phone's places as a user. The bottom bar, opening and making a file, the More menu, Settings, the Files tab and signing in, each step with whether it can be reached, whether it works and what you see.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-getting-around
sources:
  - src/editor/app/PhoneNav.jsx
  - src/editor/nav/spaces.js
  - src/editor/mobile/screens/ScreenHome.jsx
  - src/editor/app/SettingsHost.jsx
  - src/editor/app/GateNarrow.jsx
related:
  - "[[INDEX|Navigation]]"
  - "[[04-findings|Findings]]"
  - "[[../17-phone/01-screens-and-tabs|Screens and tabs]]"
---

# Getting around

The bottom bar is the way between places: **Home, Files, Labs, Morph, More**. More holds Randomiser, Write and Settings. The bar floats over the foot of every screen but the Editor and the Output. On Labs and Morph it shows only while the rail is at its bottom rest, and on the Randomiser's own screen only before it goes live. More's Randomiser opens Labs on its Randomiser tab (plan 103).

## Open a file from Recents

![[phone-nav-recents.png]]
*Recents at 390 by 844: the avatar alone in the top band, the files, the plus, the bar.*

| Step | You do | You see | Reach | Works | Can you see it |
|---|---|---|---|---|---|
| 1 | Open the app | Home: the title and the user button, Start, then every file newest first | yes | yes | yes |
| 2 | Tap a file (Flow study) | Labs opens on the file | yes | yes | The picture full width under the top bar (see [[02-making-in-labs\|Labs]]) |
| 3 | Tap Home in the bar | Home | yes | yes | yes |

The last row of files sits under the bar; it scrolls clear.

## Make a new file

Since 2026-12-29 Home has no plus: New file in Start makes the motion file, and New folder… and Open file… are in More at the top of Files. The walk below is the plus as it was.

![[phone-nav-create-menu.png]]
*Create open: the panel is the page's own grey, so only its shadow shows where it is.*

| Step | You do | You see | Reach | Works | Can you see it |
|---|---|---|---|---|---|
| 1 | Tap the plus | Create: New Labs, New folder…, Open file… | yes | yes | Hard: the panel and the page are both rgb(40, 40, 40); type 13 |
| 2 | Tap New Labs | Labs, empty, the rail open whole on the catalog | yes | yes | The stage behind is empty until a pick |

A motion is the only thing a phone can make; a design, a document or a type project needs a desk.

## More: the Randomiser, Write, Settings

Since 2026-12-29 the Randomiser is under Chrome in the bar, with Labs and Morph; More holds Write, Media, Docs and Settings. The walk below is from before.

![[phone-nav-more-menu.png]]
*More on Recents: three rows of 24 at 11 type.*

![[phone-nav-more-menu-randomiser.png]]
*The same menu on the Randomiser: rows of 44 at 16. Same menu, two sizes.*

| Step | You do | You see | Reach | Works | Can you see it |
|---|---|---|---|---|---|
| 1 | Tap More on Home | Randomiser, Write, Docs, Settings, Media | yes | yes | Small: rows 24 high, type 11, under the 44 a finger needs |
| 2 | Tap Randomiser | The Randomiser | yes | yes | yes, see [[03-morph-and-randomiser\|the Randomiser]] |
| 3 | Tap More there | The same three rows | yes | yes | Here at 44 and 16 |
| 4 | Tap Settings | Settings over the top half, the Randomiser's rail still drawn under it | yes | yes | Two screens at once |
| 5 | Tap Done | Back on the Randomiser | yes | yes | Fixed 2026-12-17; on the walk the Randomiser's overlay lay over Done |

![[phone-nav-settings-stuck.png]]
*Before the fix: Settings opened from the Randomiser, Done covered, the Randomiser's rail through at the foot.*

## The Files tab

![[phone-nav-file-tab.png]]
*Before the fix: File in the bar opened straight on an empty Untitled page.*

| Step | You do | You see | Reach | Works | Can you see it |
|---|---|---|---|---|---|
| 1 | Tap Files in the bar | Files: your folders and files, the Library as the second tab, Files lit | yes | yes | yes |
| 2 | Tap a file | It opens on its screen | yes | yes | See its journey |

Until 2026-12-17 the bar's File was the editor's address, which on a phone is the last file open, view only; it now opens Files (`#/home/designs`), as the landing's File card does.

## Signing in

| Step | You do | You see | Reach | Works | Can you see it |
|---|---|---|---|---|---|
| 1 | Tap the user button | The sign-in window | yes | yes | yes |

The walk ran on a dev server with no accounts, so the window said so; with accounts it is the sign-in form.

## Getting home

Home in the bar works from every screen that draws the bar. From the file view, and from Labs with nothing chosen, Back is the way.
