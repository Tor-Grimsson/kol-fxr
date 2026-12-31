---
title: The screens
type: reference
status: active
updated: 2026-12-30
verified: 2026-12-30
description: The fxr--kol file, its 18 screens with node ids, the route and state each follows, and the last check result for each.
tags:
  - project/kol-fxr
  - domain/operations
  - integration/figma
aliases:
  - the-screens
related:
  - "[[INDEX|the Figma file]]"
  - "[[02-the-parts|the parts]]"
  - "[[03-the-check|the check]]"
  - "[[04-the-overrides|the overrides]]"
sources:
  - scripts/figma/screens.json
  - scripts/figma/data/check-home.json
---

# The screens

The file key is `uaSKxmR49yOgWg9c3fTwpi`. Each screen is one 1440 by 900 frame in its own section, drawn from the published KOL library `pkH8n7uJB7rIZltD92GtFk`. "Parts" are the library instances the built app draws on that screen, hover-only ones left out. "Misses" add up wrong set, retired or unpublished master, props, icons, colours, hand opacity and parts not found. "Boxes over 2px" are parts whose box differs from the code's by more than two pixels. "Library gaps" are parts the app shows and the drawing cannot, because the published library has no place for them.

<!-- figma:screens -->
| Screen | Node | Route | State | Parts | Misses | Boxes over 2px | Library gaps |
|---|---|---|---|---|---|---|---|
| home | `457:21205` | `#/home` | Home, the table of files | 85 | 0 | 0 | 13 |
| home-menu | `458:21207` | `#/home` | the Home menu open from the top left | 105 | 0 | 0 | 13 |
| new-window | `457:28771` | `#/home` | the New window, opened from the plus on the Drafts row | 100 | 0 | 0 | 13 |
| settings | `458:24575` | `#/settings` | the Settings window over Home, its body scrolled to the top | 130 | 0 | 0 | 13 |
| library | `457:35678` | `#/library` | the cards of the library | 79 | 0 | 0 | 16 |
| media | `457:26820` | `#/media` | the media window, a bucket open | 69 | 0 | 0 | 0 |
| editor-frame | `457:80988` | `#/editor` | a frame and a rectangle drawn, the frame selected | 129 | 0 | 0 | 1 |
| editor-export | `457:83588` | `#/editor` | the Export overlay open over the frame screen | 150 | 0 | 0 | 1 |
| lyr | `457:86646` | `#/lyr` | a new LYR file, made with New LYR in the More menu of Home | 76 | 0 | 0 | 1 |
| labs | `457:63416` | `#/labs` | a new Labs file | 111 | 0 | 0 | 3 |
| morph | `457:66064` | `#/morph` | a new Morph file | 86 | 0 | 0 | 3 |
| randomiser | `457:68399` | `#/randomiser` | the address lands on #/labs, on a Labs file | 111 | 0 | 0 | 3 |
| monitor | `457:46434` | `#/monitor` | the address lands on #/home?place=patches, the Patches place of Home | 58 | 0 | 0 | 13 |
| write | `457:50604` | `#/write` | a new document | 108 | 0 | 0 | 2 |
| type | `458:32096` | `#/type` | a new Type file | 170 | 0 | 0 | 3 |
| deck | `457:87994` | `#/deck` | a new deck | 74 | 0 | 0 | 1 |
| fx | `457:89498` | `#/fx` | the torus running | 169 | 0 | 0 | 2 |
| morfx | `457:70953` | `#/morfx` | the canvas running | 146 | 0 | 0 | 0 |
<!-- /figma:screens -->

The table is written by `scripts/figma/report.mjs` from `scripts/figma/data/check-<screen>.json`; do not edit it by hand.

A zero covers only what the check can compare. A part whose whole set is missing from the published library (EditorShell, RailSwitcher, HomeRail, GlyphCell and 17 more) is left out of the count, 169 of them over the 18 screens, 60 of those the glyph cells on Type. Its inside is drawn from published parts and is checked. What the table's last column counts is in [[04-the-overrides|the overrides]].

## Where they stand

| Page | Screens |
|---|---|
| 01 Home and Library | home, home-menu, new-window, settings, library, media |
| 02 Editor | editor-frame, editor-export, lyr, deck, fx |
| 03 Labs, Morph, Randomiser | labs, morph, randomiser, morfx |
| 04 Monitor | monitor |
| 05 Write | write |
| 06 Type and Tuner | type |

Three earlier screens have no replacement among the 18 and stay on page 01, on the earlier library: Home search `351:8847`, All folders `353:9999` and Trash `354:8967`. They are under `earlier` in `scripts/figma/screens.json`. The six drawings that were replaced are on the file's `_trash` page.

## The route and state

A screen's route and state are in `scripts/figma/screens.json`, and `scripts/figma/bill.mjs` drives the built app to each one before it reads the tree. Two addresses land elsewhere: `#/randomiser` goes to `#/labs`, and `#/monitor` goes to the Patches place of Home.
