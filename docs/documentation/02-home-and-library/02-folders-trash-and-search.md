---
title: Folders, Trash and search
type: reference
status: active
updated: 2026-12-29
verified: 2026-11-29
description: "Home's folders (make, rename, move, delete), starred files, Trash and restore, and the search, filter and sort controls."
tags:
  - project/kol-fxr
  - editor/persistence
aliases:
  - folders-trash-and-search
related:
  - "[[INDEX|Home and Library]]"
  - "[[01-home|home]]"
  - "[[03-create-and-open-file|Create and Open file]]"
  - "[[04-library|the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
sources:
  - src/editor/files/places.js
  - src/editor/pages/Home.jsx
  - node_modules/@kolkrabbi/kol-component/src/organisms/HomeRail.jsx
---

# Folders, Trash and search

How Home organises files: one folder per file, Trash, stars, and how you find a file. All of it acts on [[01-home|Home]]'s files; the Library has none of it (see [[04-library|the Library]]).

Where it is kept: folders, each file's folder, Trash and stars live in this browser only. The library's sync never reads them, so folders, Trash and stars are not sent to the account. How the files themselves sync is in [[../03-files-and-accounts/INDEX|files and accounts]].

## Folders

A file is in exactly one folder. **Drafts** is the built-in one and cannot be renamed or deleted: a file with no folder, or whose folder was deleted, is in Drafts. A folder can hold folders (as Figma's): All folders lists the ones at the top, in the order made, and a folder's page lists the folders inside it first, then its files.

| Do | How | What happens |
|---|---|---|
| Make | Create, New folder...; or a file's Move to, New folder... | Asks "New folder" (field "Folder name", button Create). The new folder opens. Made on a folder's page, it is made inside that folder; anywhere else, at the top. A name is trimmed; an empty name makes nothing; a name equal to an existing folder's, ignoring case, returns that folder instead of a second one |
| Open | All folders, double click a folder card (or Enter); or its row in Starred | The place becomes the folder; its folders and files list. A folder in a folder's list opens the same way. The bar names the way to it: Home, then each folder above it, each a press away |
| Rename | The chevron beside the folder's title, Rename; or right click the folder card | Asks "Rename:" with the current name |
| Delete | The same menu, Delete | Asks `Delete "name"?` (button Delete). The folder, the folders inside it and every file in any of them go to Trash, and their stars go. Restore the folder from Trash's Folders tab and it comes back with those files; a file restored on its own while its folder is in Trash lands in Drafts |
| Move a file | Right click, Move to, a folder (the current one is ticked), or New folder... | The file's folder changes. Acts on the whole selection |
| Move by drag | Drag a file or the selection onto Drafts or Trash in the rail, or onto a folder card in All folders | A folder drags too: onto another folder it moves inside it, onto Drafts it goes back to the top. It cannot go into itself or into a folder inside it. The card is lit while it is over the target. Your own folders are not rows in the rail, so only Drafts takes a drag there |
| Duplicate | Right click, Duplicate | The copy stays in the original's folder |
| Colour | The folder glyph beside the folder's title (Folder colour) | Opens the colour picker (Custom, the hex field and the swatches). The picked colour is the folder's: its glyph on the title row, its row in Starred, its card and its list row in All folders are drawn in it, as the solid folder. Unpicked, the glyph is the outline folder in the rail's ink |

The colour is kept on the folder. A folder card in All folders (grid view) shows the covers of the three newest files in it, 16:9 and 10 apart, an empty tile where there is none, then the folder's glyph, its name and "Updated" with its age (plan 94 1.2, as Figma's). A list row still draws the plain folder icon. Your icons have no solid folder, so the glyph is the outline one. A folder has no nesting.

A new file (Create, or Open file) lands in the folder on screen. From Recents it lands in Drafts; from All folders or Trash it lands in Drafts too, because those are not folders a file can live in. See [[03-create-and-open-file|Create and Open file]].

## Starred

A star marks a file or a folder. The star button is on a card, a list row, and the top bar (folders only). In the top bar it is yellow and solid only while the folder is starred, else the outline. On a card or a list row it shows only when starred (solid, yellow), or as the outline on hover and on keyboard focus; on a touch screen the outline always shows. The right-click menu says Star or Unstar. Starred items are listed in the rail's Starred group in the order starred. Trashing a file removes its star. Deleting a folder removes its star.

## Trash

| Do | How | What happens |
|---|---|---|
| Delete a file | The Delete key or Backspace, Delete in the menu, or (touch screens) the card's trash button | Moves it to Trash. No confirm. It keeps its folder and loses its star |
| See Trash | Rail, Trash | Two tabs at the left of the row under the bar: **Files** lists trashed files, **Folders** lists deleted folders. The sort control's first choice here is Date trashed (the default), then Last modified, Created and Name |
| Restore a folder | Trash, Folders, right click a folder, Restore | The folder is back under All folders with the folders and files that went to Trash with it. A folder that went with its parent is not listed on its own |
| Delete a folder for good | Trash, Folders, right click, Permanently delete | Asks `Permanently delete "name"?`, button Delete. The folder and the folders that went with it are removed; its files stay in Trash and land in Drafts if restored |
| Restore | Right click a file in Trash, Restore | Back to its folder (Drafts when that folder is gone). Acts on the selection |
| Delete for good | Right click, Permanently delete, or (touch screens) the card's trash button in Trash | Asks `Permanently delete "name"?` (or "N files" for a selection), button Delete. The file, its folder entry, its star and its Trash entry are removed from the library |

Trash empties itself of old files: a file trashed over 30 days ago is deleted for good when Home opens (`TRASH_DAYS` and `expiredTrash()` in `src/editor/files/places.js`). A file trashed 29 days ago is kept. Folders in Trash are not emptied by age.

Trash and All folders have no Delete key action. Trash's cards cannot be dragged; All folders' can, onto another folder.

## Search

| Where | What it does |
|---|---|
| The rail's search field | Filters the list on screen by name, as you type (case ignored, substring) |
| The search panel (a press on the field opens it over the rail's top) | 380 wide. Its own field, three filters (rows 40 tall, each a chip 24 tall), and a Recent list (a search is one line, a file two lines in a row 48 tall with its kind's tile). Enter keeps the search; up to 5 recent searches are kept in this browser, newest first |
| Type: | Sets Home's Type filter, kind by kind, or All types |
| By: | Lists the signed-in account only; "Not signed in" when signed out |
| In: | Sets the place: Recents, Drafts or one of your folders |
| Recent files | The 5 newest files that the type, the place and the query leave, each with its folder and "Edited" age; a press opens it |
| Cmd or Ctrl + K | The search window for all screens, see [[../01-frame/INDEX\|frame]] |

## Filter and sort

| Control | Options | Default |
|---|---|---|
| Type (title row) | All types, then each kind your files have (labels as on the card: Editor, Labs, Monitor, Write, Type, Deck, FX, LYR; Morph and Randomiser files show as Labs) | All types |
| Tags | All tags, then each tag set this session; shown only when one exists | All tags |
| Sort | Last modified, Created, Name | Last modified |
| View | Grid view, List view | List view |

Last modified and Created sort newest first; Name sorts A to Z. The view, the sort and the filters reset when you leave Home.

## Build notes

Folders, each file's folder, Trash and stars live in the browser under the key `kolbox.places.v1`, written by `src/editor/files/places.js`; the folder colour is set by `setFolderColor` and drawn as `folder-solid`. The sync code (`src/editor/library/libraryApi.js`, `src/editor/library/mergeRemote.js`) never reads that key. Recent searches are kept under `kol.editor.home.searches`. The verbs, selection and drag and drop are in `src/editor/pages/Home.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/editor/files/places.js` | Folders, each file's folder, Trash, stars, the `kolbox.places.v1` store |
| `src/editor/pages/Home.jsx` | The verbs, the selection, drag and drop, the filters and sorts |
| `node_modules/@kolkrabbi/kol-component/src/organisms/HomeRail.jsx` | The rail, the Starred group, the search panel and its saved searches |
| `src/editor/ui/ask.js` | The prompts and confirms: New folder, Rename, Delete, Permanently delete |
