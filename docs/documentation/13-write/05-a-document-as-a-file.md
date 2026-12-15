---
title: A document as a file
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: A Write document is a library file of kind write. Its stored shape, how one is made and opened, autosave and versions, export, and the limits the code has today.
tags:
  - project/kol-fxr
  - editor/write
  - editor/persistence
aliases:
  - write-documents
  - documents
related:
  - "[[INDEX|Write]]"
  - "[[01-the-screen|the screen]]"
  - "[[02-text|Text]]"
  - "[[03-code-and-markdown|Code and Markdown]]"
  - "[[04-the-page-and-zoom|the page and zoom]]"
  - "[[../02-home-and-library/INDEX|Home and the Library]]"
  - "[[../03-files-and-accounts/INDEX|files and accounts]]"
covers:
  - the stored shape write: { ext, source, title, page }
  - creating, opening and exporting a document
  - autosave and versions
  - known limits
sources:
  - src/writer/fxrClient.js
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
  - src/editor/files/portable.js
  - src/editor/files/versions.js
  - src/editor/pages/Home.jsx
---

# A document as a file

A document is a file in fxr's one library, of kind `write`. It lists on Home under Documents, sits in folders, is renamed, starred and trashed there, and syncs with the account like any other file. The writer has no store of its own: it reads and writes the library.

## The stored shape

A document is one entry of the library's `preset` slot:

```json
{
  "v": 1, "id": "w-mx1ehtsb6e71", "savedAt": 1795930239755, "updatedAt": 1795930239755,
  "name": "Untitled", "mode": "write", "intent": "whole", "aspect": "1:1",
  "layers": [], "palette": null,
  "write": { "ext": "html", "source": "<p>The writer</p>", "title": "Untitled", "page": {} }
}
```

| Field | What it holds |
|---|---|
| `id` | `w-`, the creation time in base 36 and four random characters |
| `name` | The title; it is what Home lists |
| `mode` | `write`. It makes the file open in Write, list under Documents and show the Write mark |
| `intent`, `aspect`, `layers`, `palette` | Fixed (`whole`, `1:1`, empty, `null`) so a document is a valid library file |
| `write.ext` | The format: `html` (Text), `txt` (plain text), `md` (Markdown), or `js`, `jsx`, `ts`, `json`, `css`, `py`, `sh`, `yaml` |
| `write.source` | The text: HTML for Text, the plain source for the rest. A Text document that uses Google fonts begins with one stylesheet link for them |
| `write.title` | The title. See below |
| `write.page` | The page: `{ margins: { l, r, t, b }, paper, ink }`, each key only when set ([[04-the-page-and-zoom\|the page and zoom]]) |

The library's validator keeps `write` whole. Which folder the document is in is not in the file: it is held by file id, as for every file.

`ext` decides the format the writer opens: `md` is Markdown, `txt` plain text, `html` rich text, anything else Code. The writer's own name for the file is `write/<id>/<title as a slug>.<ext>`.

### The title

A document's title is the first `# ` heading of a Markdown source or the first `<h1>` of a Text page, else the name given with Rename…, else the stored title, else `Untitled`. Every save carries it, so the title follows the text: a Text document first saved with no heading and later given Heading 1 `Essay` is stored as `Essay`, and its file name becomes `essay.html`. Rename… in the File menu is open while the document has no heading (with one, the heading is its name).

## Making and opening one

| How | What you get |
|---|---|
| `#/write` | A new Text document. Nothing is stored until you type |
| Home, Create, New document | A Markdown document: `ext: 'md'`, empty source, title `Untitled`. It opens in Code on Markdown |
| The plus in the library rail, File › New document… | A new Text document |
| Open file… on Home, with a `.md`, `.txt` or `.html` file | A document with that file's text. `.html` keeps what is in `<body>`. The title and name are the file's name without its extension. No page is set |
| A document in a folder, Documents, Recents or the library rail | Opens at `#/write/<id>` |

The first save creates the file in the folder Drafts, or in the folder the Document section's Folder says, and the address changes from `#/write/new?d=<n>` to `#/write/<id>` without losing the caret. Back to library goes to Home.

## Autosave and versions

| Rule | Value |
|---|---|
| Autosave | 1000 ms after the last change, once the document has changed |
| Save now | `⌘S`; Back to library saves first when there are changes |
| A save | Writes the whole document in place (`save`), or the extension and source together when the format changes (`convert`) |
| Versions | Before each save and each format change, the stored copy it replaces is kept as a version: at most one every 5 minutes, the newest 30 per file, in this browser's IndexedDB. Signed in, they go up with the account's. If IndexedDB is not there (a private window) the save is made with no version |
| Sync | A save is pushed to the account when signed in |
| This session | The source, caret and undo history of each open address are kept in session storage (`folio-write`), so a reload loses nothing |

The mechanism of autosave, versions and sync is shared with every file: see [[../03-files-and-accounts/INDEX|files and accounts]]. File › Version history… (off until the first save) opens the Editor's Version history window on the document; Restore writes that version over the file, keeping the copy it replaces as a version, and the page takes its text, format and page.

## Export

Export in the right rail and File › Export `.ext` download the document as a file named from its title as a slug, with its extension.

| Format | The file |
|---|---|
| Text | A whole HTML page: `<!doctype html>`, a title, the Google fonts link if used, and a `<body>` carrying the page's Paper and Ink as its colours; type `text/html` |
| Markdown | The source, `text/markdown` |
| Plain text and Code | The source, `text/plain` |

## Known limits

Each of these is read off the code and, where marked, seen in the app.

| Limit |
|---|
| Check in Code finds syntax errors only, from the language's parser; Markdown and shell have none |
| `![[name.png]]` embeds resolve from the Media store only (by key or file name), once its list has loaded; Website and Vault are not searched |
| Images are chosen from the stores, never uploaded; Upload downloads instead |
| Two up has no pagination past two pages |
| Plain text has no zoom |

## Build notes

### Detail moved from the text

- `src/writer/fxrClient.js` is the seam between the writer and the library; it writes the stored shape in `put` (line 32) and states it in its header (lines 3 to 5). `formatOf` decides the format from `ext`.
- The validator keeps `write` whole in `src/editor/library/LibraryProvider.jsx`. The folder is held by file id in `src/editor/files/places.js`.
- Known limits, by source: Check is `parseProblems` in `node_modules/@kolkrabbi/kol-folio/src/CodeEditor.jsx`; embeds is `embeds` in `node_modules/@kolkrabbi/kol-folio/src/Media.jsx`; Upload is `upload` in `src/writer/fxrClient.js`; Two up is in `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx`; no zoom for plain is `plain` in `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx`.

### Code map

| File | What it holds |
|---|---|
| `src/writer/fxrClient.js` | `put`, `create`, `save`, `convert`, `meta`, `findDoc`, the document list, the three image stores |
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` | `save`, autosave, `convertTo`, export and preview, the document's session memory |
| `src/writer/route.jsx` | `#/write` and `#/write/<id>` for the writer's own links |
| `src/editor/files/portable.js` | `readPortable`: `.md`, `.txt`, `.html` into a document |
| `src/editor/files/versions.js` | `recordVersion`: the 5 minute gap and the 30 versions |
| `src/editor/files/places.js` | Folders and which folder a file is in |
| `src/editor/pages/Home.jsx` | `createDocument`, the Documents place, the open address |
| `src/editor/library/LibraryProvider.jsx` | Keeps `write` whole in the library |
