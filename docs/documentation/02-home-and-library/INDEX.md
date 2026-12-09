---
title: Home and Library
type: index
status: active
updated: 2026-12-03
verified: 2026-11-29
description: "Home is the screen of your own files; the Library is the examples that ship with the app. Places, folders, Create, Open file, tabs, cards and covers."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - home-and-library
related:
  - "[[01-home|home]]"
  - "[[02-folders-trash-and-search|folders, Trash and search]]"
  - "[[03-create-and-open-file|Create and Open file]]"
  - "[[04-library|the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../12-monitor/04-patches-as-files|Monitor patches]]"
  - "[[../13-write/05-a-document-as-a-file|a Write document]]"
  - "[[../14-type/08-files-glyphs-and-export|Type files]]"
  - "[[../15-tuner/08-files|Tuner files]]"
  - "[[../19-decks/01-a-deck-as-a-file|a deck]]"
  - "[[../01-frame/01-app-strip-and-addresses|switcher and addresses]]"
  - "[[../01-frame/07-themes-and-roles|themes and roles]]"
  - "[[../11-media/INDEX|Media]]"
  - "[[../17-phone/INDEX|Phone]]"
  - "[[../01-frame/INDEX|the frame]]"
sources:
  - src/editor/pages/Home.jsx
  - src/editor/pages/Library.jsx
  - src/editor/library/files.js
  - src/editor/files/kindIcon.js
---

# Home and Library

Two screens list files. **Home** (`#/home`) lists your own files: the ones you made, opened or duplicated, in this browser or your account. The **Library** (`#/library`) lists the examples the app ships with. They never mix: an example is never stored in your library and never syncs, until you Duplicate it, which makes a file of yours that Home lists.

How a file is stored, its nine kinds, versions and the account are in [[../03-files-and-accounts/INDEX|files and accounts]]. This section covers only how these two screens show and handle files. How the five newer kinds are stored and listed is in each screen's own files doc: [[../12-monitor/04-patches-as-files|Monitor's patches]], [[../13-write/05-a-document-as-a-file|a Write document]], [[../14-type/08-files-glyphs-and-export|Type's files]], [[../15-tuner/08-files|the Tuner's files]] and [[../19-decks/01-a-deck-as-a-file|a deck]]. The strip that moves between the screens is [[../01-frame/01-app-strip-and-addresses|the switcher]], and the colours of both screens are in [[../01-frame/07-themes-and-roles|themes and roles]].

![[home-recents-grid.png]]
*Home on a fresh browser, Recents in grid view: the 14 example files a new library is seeded with.*

| Doc | What it answers |
|---|---|
| [[01-home\|Home]] | The screen, its places (what each lists and the rule), the controls, the card and its cover, the landing |
| [[02-folders-trash-and-search\|Folders, Trash and search]] | Make, rename, move, star a folder or file; Trash and restore; the search field, the filter and sort controls |
| [[03-create-and-open-file\|Create and Open file]] | Every Create row and what it makes; every file type Open file accepts and what each becomes |
| [[04-library\|The Library]] | The Library against Home, its seven tabs with counts, the file page, what opening an example does |

## Build notes

### Where things are

| Path | Holds |
|---|---|
| `src/editor/pages/Home.jsx` | Home, and the landing at `#/home/start` on a desk |
| `src/editor/pages/Library.jsx` | The Library screen (and the Media screen, which lives in the same file) |
| `src/editor/home/` | Home's parts: top bar, file rail, example files, covers |
| `src/editor/library/` | The Library's lists, the stored library, the shipped files, starters |
| `src/editor/files/` | Places (folders, Trash, stars), Open file, versions, account |
| `src/editor/files/kindIcon.js` | The one list of file kind icons, read by Home, the document tab and the Library's marks |
| `node_modules/@kolkrabbi/kol-component/src/molecules/ContentCard.jsx` | The card both screens use |
