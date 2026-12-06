---
title: The screens
type: reference
status: active
updated: 2026-12-06
verified: 2026-12-06
description: The fxr--kol file, its nine screens with node ids, the route and state each follows, and the last check result for each.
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

The file key is `uaSKxmR49yOgWg9c3fTwpi`. Each screen is one 1440 by 900 frame. "Parts" are the library instances the built app draws on that screen, hover-only ones left out. "Misses" add up wrong set, retired or unpublished master, props, icons, colours, hand opacity and parts not found. "Boxes over 2px" are parts whose box differs from the code's by more than two pixels.

<!-- figma:screens -->
| Screen | Node | Route | State | Parts | Misses | Boxes over 2px |
|---|---|---|---|---|---|---|
| editor-frame | `317:4374` | `#/editor` | a frame and a rectangle drawn, the frame selected | 123 | 0 | 0 |
| editor-export | `339:4293` | `#/editor` | the Export overlay open over the frame screen | 141 | 0 | 0 |
| home | `347:8720` | `#/home` | Home, the table of files | 88 | 0 | 0 |
| home-menu | `350:11219` | `#/home` | the Home menu open from the top left | 111 | 0 | 0 |
| home-search | `351:8847` | `#/home` | the search field focused, its results panel open | 111 | 0 | 0 |
| all-folders | `353:9999` | `#/home` | All folders, reached from the Home menu | 67 | 0 | 0 |
| trash | `354:8967` | `#/home` | Trash, reached from the left rail | 45 | 0 | 0 |
| deck | `355:4460` | `#/deck` | a new deck | 59 | 0 | 4 |
| type | `358:4462` | `#/type` | a new Type file | 174 | 0 | 5 |
<!-- /figma:screens -->

The table is written by `scripts/figma/report.mjs` from `scripts/figma/data/check-<screen>.json`; do not edit it by hand. The nine screens read 0 misses. The boxes left on Type and Deck are Inter setting a little wider in Figma than the code's font does: the title button reads 72 wide against 69.4, and the zoom dropdown 47 against 49.1.

## The route and state

A screen's route and state are in `scripts/figma/screens.json`, and `scripts/figma/bill.mjs` drives the built app to each one before it reads the tree.
