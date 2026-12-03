---
title: A deck as a file
type: reference
status: draft
updated: 2026-12-03
description: "A deck as a library file of kind deck: what is stored, its cover, how it saves, and where it lists (Home's Decks place)."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - deck-files
sources:
  - src/deck/deckFiles.js
  - src/deck/slideDoc.js
  - src/deck/DeckScreen.jsx
  - src/editor/pages/Home.jsx
  - src/editor/library/LibraryProvider.jsx
related:
  - "[[INDEX|Decks]]"
  - "[[03-the-slides-rail|The slides rail]]"
  - "[[04-the-stage-and-the-dock|The stage and the dock]]"
  - "[[05-the-right-rail|The right rail]]"
  - "[[06-presenter-notes|Presenter notes]]"
  - "[[02-present-and-export|Present and export]]"
  - "[[../02-home-and-library/INDEX|Home and Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
---

# A deck as a file

A deck is a file in the app's one library, of kind `deck`. It lists on Home, sits in folders, keeps versions and syncs with the account like any file ([[../03-files-and-accounts/INDEX|files and accounts]]). Opening one opens `#/deck/<id>`.

## What is stored

The file is a library item in the `preset` slot, marked `mode: 'deck'`.

| Field | Holds |
|---|---|
| `v`, `id`, `savedAt`, `updatedAt`, `name` | As every file |
| `mode` | `deck` |
| `intent`, `aspect`, `layers`, `palette` | `whole`, `16:9`, empty, none: the fields every file has, unused here |
| `coverSvg` | Slide 1 as SVG, without fonts |
| `deck.slides` | The slides in order, each `{ id, doc }`, and optionally `name`, `notes` (presenter notes) and `section` (a section starts here) |
| `deck.fonts` | Optional: Template style's two voices, `{ sans, mono }` |

A slide's `doc` is `{ bg, layers }`, every number in stage pixels of the 1920 by 1080 stage, the first layer at the bottom:

| Layer `type` | Fields |
|---|---|
| `text` | `text`, `x`, `y`, `w`, `h`, `font` (`sans`, `mono` or a web family), `size`, `weight`, `italic`, `tracking`, `lineHeight`, `case`, `align`, `valign`, `color`, `stroke`, `rotate` |
| `image` | `src`, `x`, `y`, `w`, `h`, `fit` |
| `rule` | `x`, `y`, `w`, `h`, `color`, `stroke`: a line, a box, a divider |

Every layer also has `id` and `visible`, and may carry a `role` (`deck-name`, `deck-date`, `slide-number`) for deck-wide settings. Colours are the deck's own grey ramp as `var(--grey-N)`, which the renderer defines on the slide.

## How a deck is saved

| Rule | Value |
|---|---|
| A new deck from Create | A file at once, one blank slide |
| `#/deck` with no id | Not a file until its first change; then the address names it |
| Autosave | One second after the last change |
| Versions | The copy being replaced is kept as a version first, as every file |
| Account | When signed in, each save is pushed to the account |

## Where it lists

| Place | What it shows | How you make one |
|---|---|---|
| Home, the **Decks** place (the presentation icon, between Tuner and Drafts) | Your decks; also in Recents and in folders | Create, **New deck** |

## Build notes

| File | What it holds |
|---|---|
| `src/deck/deckFiles.js` | The file's shape, `newDeck`, `fileSpec`, `saveDeck`, `findFile`, `deckOf` |
| `src/deck/slideDoc.js` | The slide model: `SLIDE_W`, `SLIDE_H`, the layer makers, `clone`, `GREYS`, `BLANK_LAYOUT` |
| `src/deck/DeckScreen.jsx` | Opening by id, the autosave |
| `src/editor/library/LibraryProvider.jsx` | Keeps `deck` whole when a file is built |
