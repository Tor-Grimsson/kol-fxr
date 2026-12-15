---
title: Write
type: index
status: active
updated: 2026-12-03
description: The Write screen: a text and code writer with a page, a zoom and a ruler, where a document is a library file.
tags:
  - project/kol-fxr
  - editor/write
aliases:
  - write
  - writer
  - documentation/13-write/INDEX
related:
  - "[[01-the-screen|the screen]]"
  - "[[02-text|Text]]"
  - "[[03-code-and-markdown|Code and Markdown]]"
  - "[[04-the-page-and-zoom|the page and zoom]]"
  - "[[05-a-document-as-a-file|a document as a file]]"
  - "[[../01-frame/INDEX|the frame]]"
  - "[[../02-home-and-library/INDEX|Home and the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
  - "[[../../operations/05-sources/INDEX|sources]]"
---

# Write

Write is a document editor with two formats: Text, a word processor page saved as HTML (or plain text), and Code, a source editor whose languages are Markdown and eight programming languages. It lives at `#/write` (a new document, Text) and `#/write/<id>` (a stored one). A document is a library file of kind `write`, so it lists on Home under Documents, sits in folders and syncs with the account.

![[write-text-document.png]]
*A new Text document: library rail at left, the tool row and ruler over the page, Document and Page in the right rail, the footer under it.*

| | |
|---|---|
| Route | `#/write`, `#/write/<id>` (`#/write/new?d=<n>` is a new document before its first save) |
| Formats | Text (stored as `html` or `txt`) and Code (stored as `md`, `js`, `jsx`, `ts`, `json`, `css`, `py`, `sh` or `yaml`) |
| Page | Wrap, One up, Two up, with Paper, Ink and margins saved in the document |
| A document | `write: { ext, source, title, page }` inside a library file with `mode: 'write'` |
| Autosave | 1 second after the last keystroke |

## Docs

| Doc | What it holds |
|---|---|
| [[01-the-screen\|the screen]] | The library rail, the tool row and More tools, the find row, the footer, the right rail, the menus, the keys |
| [[02-text\|Text]] | Every tool on Text's tool row with its key, headings and lists, images, fonts, spacing, plain text |
| [[03-code-and-markdown\|Code and Markdown]] | The two formats' tools, Markdown's Write, Split and Preview, the eight languages, code editing |
| [[04-the-page-and-zoom\|the page and zoom]] | Paper, Ink, margins, Wrap, One up, Two up, the ruler, the zoom and its menu, Settings defaults |
| [[05-a-document-as-a-file\|a document as a file]] | The stored shape, creating, autosave and versions, Open file, export, the known limits |

## History

- 2026-11-28: the writer was copied in from Folio (the kol-ds-ui app of that name) and laid out again on fxr's frame. Its own frame, masthead and search were cut; its shelves and documents became fxr's folders and files.

## Build notes

### Detail moved from the text

- Entry: `src/editor/pages/Write.jsx` mounts `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx`, set up with the library as its client (`src/writer/fxrClient.js`).

### Where things are

| Path | What it holds |
|---|---|
| `src/editor/pages/Write.jsx` | The route: sets the client and the theme |
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` | The screen: formats, menus, save, convert, the right rail, Markdown's surface |
| `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx` (kol-folio's `Rich`, fxr's media, hidden ruler and kept view handed in) | Text: the tool row, the page, views, zoom, ruler, images, fonts |
| `node_modules/@kolkrabbi/kol-folio/src/CodeEditor.jsx` | Code: CodeMirror 6 with folding, a minimap and format document |
| `node_modules/@kolkrabbi/kol-folio/src/EditorChrome.jsx` | Library rail and `mainMenus`; passes on kol-folio's tool row, More tools and command list, and kol-component's find row and footer |
| `node_modules/@kolkrabbi/kol-folio/src/Media.jsx` | The image picker and Markdown's image embeds |
| `src/writer/fxrClient.js` | A document as a library file; the image buckets |
| `node_modules/@kolkrabbi/kol-folio/src/settings.js` | Per viewer settings in this browser |
| `src/writer/route.jsx` | The writer's routes on fxr's hash |
| `node_modules/@kolkrabbi/kol-folio/kol-folio.css` | The one styleset Text's page and Markdown's preview share |
