---
title: Files and accounts
type: index
status: active
updated: 2026-12-03
verified: 2026-11-29
description: What a file is, how it is saved, kept in versions and written out, how an account syncs it, the settings and theme, and the one map of every browser storage key.
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - files-and-accounts
  - persistence
  - storage
  - 11-persistence
  - documentation/11-persistence/INDEX
related:
  - "[[01-a-file|a file]]"
  - "[[02-saving-and-versions|saving and versions]]"
  - "[[03-the-portable-file|the portable file]]"
  - "[[04-the-account|the account]]"
  - "[[05-settings-and-theme|settings and theme]]"
  - "[[06-storage-map|the storage map]]"
  - "[[../02-home-and-library/INDEX|Home and the Library]]"
  - "[[../00-overview/INDEX|overview]]"
  - "[[../12-monitor/04-patches-as-files|Monitor patches]]"
  - "[[../13-write/05-a-document-as-a-file|a Write document]]"
  - "[[../14-type/08-files-glyphs-and-export|Type files]]"
  - "[[../15-tuner/08-files|Tuner files]]"
  - "[[../19-decks/01-a-deck-as-a-file|a deck]]"
  - "[[../01-frame/07-themes-and-roles|themes and roles]]"
  - "[[../01-frame/01-app-strip-and-addresses|app strip and addresses]]"
sources:
  - src/editor/library/
  - src/editor/files/
  - src/editor/lib/appSettings.js
  - api/src/index.js
---

# Files and accounts

Everything you make in fxr is a file in one library. The library is kept in this browser; signed in, it is also kept on an account so a second browser sees it. This section says what a file is, how the screens save it, what leaves the browser and what does not, and where every setting lives.

The library is kept in the browser's own storage. The server is one Cloudflare worker with one database. Home and the Library, which show the files, are in [[../02-home-and-library/INDEX|Home and the Library]]; deploying the worker is in the operations docs (services and accounts rollout). Each screen with a file of its own has a doc on it: [[../12-monitor/04-patches-as-files|Monitor]], [[../13-write/05-a-document-as-a-file|Write]], [[../14-type/08-files-glyphs-and-export|Type]], [[../15-tuner/08-files|the Tuner]] and [[../19-decks/01-a-deck-as-a-file|Decks]]. The theme keys are shown in [[../01-frame/07-themes-and-roles|themes and roles]].

| Doc | What it answers |
|---|---|
| [[01-a-file\|A file]] | What a file is; the 8 kinds with screen, body and cover; the four slots; examples, samples and shipped files |
| [[02-saving-and-versions\|Saving and versions]] | The draft and each screen's autosave with its timing; versions (one every 5 minutes, 30 a file); every restore prompt |
| [[03-the-portable-file\|The portable file]] | The portable envelope and its tag, file names, what Open file reads back and refuses |
| [[04-the-account\|The account]] | Signing in and joining by invite; what syncs and when; the merge rule; what never syncs; signed out; the worker's routes and tables |
| [[05-settings-and-theme\|Settings and theme]] | The Settings window, every app setting and default, the two theme keys |
| [[06-storage-map\|Storage map]] | All 35 `localStorage` keys, 5 `sessionStorage` keys and 2 IndexedDB databases with their status |

## Quick facts

| Fact | Value | Read in |
|---|---|---|
| File kinds | 9: editor, labs, morph, randomiser, monitor, write, type, tune, deck | [[01-a-file\|A file]] |
| Editor draft | 500 ms after a change | [[02-saving-and-versions\|Saving and versions]] |
| Editor autosave | 3,000 ms after the last edit, once saved | same |
| Write, Type, Tuner, Deck autosave | 1,000 ms | same |
| Versions | 1 every 5 minutes, newest 30 a file | same |
| Portable file | the portable file, tag `kol-design-editor`, version 1 | [[03-the-portable-file\|The portable file]] |
| Session | 90 days | [[04-the-account\|The account]] |
| Invite link | 7 days, one use | same |

## Build notes

The library is `kol.editor.library.v3` in `localStorage`. The server is `api/`. Deploying the worker is in `docs/operations/` (`01-services`, `03-accounts-rollout`). The portable file is `.kol.json`.

### Where things are

| Path | Holds |
|---|---|
| `src/editor/library/` | The store and its sync (`LibraryProvider.jsx`, `libraryApi.js`, `mergeRemote.js`), shipped files, what the Library lists |
| `src/editor/files/` | Autosave and versions, places (folders, Trash, stars), the portable file, the file verbs |
| `src/editor/lib/appSettings.js` | The app settings |
| `src/editor/shell/windows/` | The Settings, Save as, Profile and Version history windows |
| `src/editor/app/WindowSignIn.jsx` | The Sign in window |
| `src/writer/fxrClient.js`, `src/typelab/typeFiles.js`, `src/tune/tunerFiles.js`, `src/deck/deckFiles.js`, `src/monitor/hooks/useLibraryStore.js` | How Write, Type, the Tuner, Decks and Monitor store their files |
| `api/` | The worker: `api/src/index.js`, `api/schema.sql`, `api/migrations/`, `api/wrangler.toml` |
