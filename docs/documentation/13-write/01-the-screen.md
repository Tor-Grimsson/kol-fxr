---
title: The screen
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: What is where on the Write screen: the library rail, the tool row and More tools, the find row, the footer, the right rail with Document and Page, the menus and the keys.
tags:
  - project/kol-fxr
  - editor/write
aliases:
  - write-screen
  - the-screen
related:
  - "[[INDEX|Write]]"
  - "[[02-text|Text]]"
  - "[[03-code-and-markdown|Code and Markdown]]"
  - "[[04-the-page-and-zoom|the page and zoom]]"
  - "[[05-a-document-as-a-file|a document as a file]]"
  - "[[../01-frame/INDEX|the frame]]"
sources:
  - src/editor/pages/Write.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
  - node_modules/@kolkrabbi/kol-folio/src/EditorChrome.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Rich.jsx
  - src/editor/ui/RightRail.jsx
---

# The screen

Write is the kolbox frame (switcher, two rails) round one document. The left rail is the library, the right rail is Document and Page, the middle is a tool row over the page, and a footer sits under it. The same frame is worn by all formats; only the tool row and the writing surface change.

![[write-text-document.png]]
*A new Text document on a dark theme.*

## What is where

| Part | Where | What it holds |
|---|---|---|
| Library rail | left | The file's name and saved line at its head, then your folders with their documents |
| Tool row | top of the middle | The format's tools, then Undo and Redo at the right end |
| Ruler | under the tool row, Text only | The Editor's ruler with two margin markers |
| Page | middle | The writing surface |
| Find row | under the tool row, when open | Find, Replace |
| Footer | bottom of the middle | Counts at left; pickers and readouts at right |
| Right rail | right | Account and Preview and Export at its top, then Text or Code and the zoom, then Document, Details, Page |

## Library rail

| Part | What it does |
|---|---|
| File name | A split button: the file name (`untitled.html`) opens the File menu |
| Saved line | `Saved just now`, `Saved N min ago`, `Not saved yet`, or `Not saved` and the reason when a save fails |
| Hide the library | The button at the head's right; also `[` |
| Folder sections | One section for each of your folders (Drafts first), holding that folder's documents; a document in Trash is not listed |
| Filter | The magnifier in the first section's head opens a field that filters by title |
| New document | The plus in the first section's head: a new Text document |
| A document row | Opens it. Right-click gives Open and Open beside (the other document in a frame on the right) |

The folders are Home's folders, and the documents are the files of kind `write` ([[05-a-document-as-a-file|a document as a file]]).

## Tool row

A row 48 high on the panel. What is on it depends on the format: [[02-text|Text]], Markdown and the code languages ([[03-code-and-markdown|Code and Markdown]]) each have their own tools. Undo and Redo sit at the right end of every format.

Tools that do not fit on the row wrap out of sight, and a `More tools` button (three dots) appears beside Undo. It opens a menu of the same commands, so nothing is lost when the rails are wide. In a 1600 px window a new Text document already shows `More tools`: the Spacing dropdown and the `Fonts…` button have wrapped out of sight (`Fonts…` is also a row in the menu).

## Find row

Opens with `⌘F`, Edit › Find & replace or Tools › Find & replace; `Esc` closes it.

| Control | What it does |
|---|---|
| Find | The text to find. Literal text, not a pattern |
| Count | `N of M` in Markdown and Code, `N found` in Text, `none` for no match |
| Previous, Next | Arrows; `⇧Enter` and `Enter` do the same in the field |
| `Aa` | Match case on or off |
| Replace with | The replacement |
| Replace | Replaces the current match and moves on |
| Replace all | Replaces every match (in Text, at most 2000) |
| Close | The x |

## Footer

| Format | Left | Right |
|---|---|---|
| Text | `N words`, `N characters`, `N paragraphs` | Page view picker: Wrap, One up, Two up |
| Plain text | `N words`, `N characters`, `N lines` | `UTF-8` and `LF` |
| Markdown | `N words`, `N characters`, `N lines` | Language picker (Markdown), `UTF-8`, `LF` |
| Code | the same | Language picker, error and warning counts, `UTF-8`, `LF` |

## Right rail

| Row or section | What it holds |
|---|---|
| Account | The account chip, as on every screen |
| Preview | A split button. In Markdown it flips the surface to Preview and back to Split; in Text and Code it opens the exported file in a new tab |
| Export | Downloads the document as its own file (see [[05-a-document-as-a-file\|a document as a file]]) |
| Text and Code | The two formats as tabs. Pressing the other converts the document in place |
| Zoom | The zoom field and its menu. [[04-the-page-and-zoom\|The page and zoom]] |
| Document | Folder (a dropdown of your folders, ending in New folder…), Format, File, Length (`N words, N lines`) |
| Details | Markdown only: Date, Language (IS, EN, DE) and Description, written into the file's frontmatter |
| Image | Only while an image is picked in Text: Placement and Width |
| Page | Paper, Ink; in Text the four margins and a reset |

## Menus

The seven menus are under the wave mark, with the app's own rows after them.

| Menu | Rows |
|---|---|
| File | New document…, Rename… (while the document has no heading), Save `⌘S`, Export `.ext`, Version history… (after the first save), Back to library |
| Edit | Undo, Redo, Cut, Copy, Select all and Find & replace `⌘F`; Markdown and Code also have Paste |
| Insert | By format: see [[02-text\|Text]] and [[03-code-and-markdown\|Code and Markdown]] |
| Format | Text and Code, Make Plain Text or Make Rich Text `⇧⌘T`, then the format's own rows |
| View | The format's views and zoom, Canvas matches the theme, Light canvas, Dark canvas, then Writing mode, Toolbar, Footer, Library, Rail, Ruler |
| Tools | Word and character count, Find & replace, Code's tools, Command list… `⇧⌘P` |
| Help | The keys that format has |

Back to library saves a document that has changes, then goes to Home.

The command list (`⇧⌘P` or `F1`) is every menu row by name in a search overlay, filtered as you type. A row under a titled group is named with it (`Insert: Placeholder text, A page`).

## Keys

| Key | What it does |
|---|---|
| `⌘S` | Saves now |
| `⌘Z`, `⇧⌘Z` | Undo, redo |
| `⌘F` | Find and replace |
| `⇧⌘P` or `F1` | Command list |
| `S` or `⌥S` | The shortcuts sheet, with the keys of the open format |
| `B` | Toolbar on or off |
| `F` | Footer on or off |
| `[` | Library rail on or off |
| `]` | Right rail on or off |
| `R` | Ruler on or off (Text only) |
| `W` | Writing mode: closes both rails; again puts them back |

The bare letter works outside a field; `⌥` and the letter works while writing. The page also has its own right-click menu in place of the browser's: Undo, Redo, the Edit rows, the Format rows and Find & replace. Right-click outside the page gives New document…, Back to library and the same on and off rows.

## Build notes

### Code map

| File | What it holds |
|---|---|
| `src/editor/pages/Write.jsx` | The route; sets the client and follows the app's theme |
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` | The screen: the menus, the bands and their keys, the right rail, find, save |
| `node_modules/@kolkrabbi/kol-folio/src/EditorChrome.jsx` | `LibraryTree` and `mainMenus` (a `{ label, items }` row becomes a submenu); `ToolRow`, `menuItems` and `CommandPalette` are kol-folio's, `FindBar` and `StatusBar` kol-component's |
| `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx` (kol-folio's `Rich`, fxr's media, hidden ruler and kept view handed in) | Text's tool row, page and ruler |
| `node_modules/@kolkrabbi/kol-folio/src/CodeEditor.jsx` | Code's surface |
| `src/editor/ui/RightRail.jsx` | `RightRailTop`: account, Preview, Export |
| `src/editor/shell/windows/WindowShortcuts.jsx` | The shortcuts sheet |
