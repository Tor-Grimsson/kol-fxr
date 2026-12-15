---
title: Text
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: Write's Text format: every tool on its tool row with its key, headings, lists, spacing, images, fonts and the Fonts window, links, placeholder text, and plain text.
tags:
  - project/kol-fxr
  - editor/write
aliases:
  - write-text
  - rich-text
related:
  - "[[INDEX|Write]]"
  - "[[01-the-screen|the screen]]"
  - "[[03-code-and-markdown|Code and Markdown]]"
  - "[[04-the-page-and-zoom|the page and zoom]]"
  - "[[05-a-document-as-a-file|a document as a file]]"
covers:
  - the 16 controls of Text's tool row
  - heading styles and list levels
  - image placement and width
  - the Fonts window
sources:
  - node_modules/@kolkrabbi/kol-folio/src/Rich.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Media.jsx
  - node_modules/@kolkrabbi/kol-folio/kol-folio.css
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
---

# Text

Text is the word processor format: a page you type on, with fonts, sizes, headings, lists, alignment and images, saved as HTML. A new document in Write is Text. A Text document is stored as `html` (rich text) or `txt` (plain text) in the document's `ext` ([[05-a-document-as-a-file|a document as a file]]).

![[write-fonts-window.png]]
*The Fonts window over a Text document: Search fonts, Family at left, Style at right, a preview line, Done.*

The page is a contenteditable box, and formatting goes through the browser's editing commands, so Undo and Redo are the browser's own history. The text and the formatting are saved together as the page's HTML.

## The tool row

Left to right, as the tool row lays them out. 16 controls, then Undo and Redo.

| Tool | Kind | Values | Key |
|---|---|---|---|
| Paragraph style | dropdown | Body, Heading 1, Heading 2, Heading 3, Heading 4 | |
| Font | dropdown | The family at the caret, Inter, Arial, Georgia, Helvetica, Times New Roman, More fonts… | |
| Style | dropdown | The weights the family has: Regular, Italic, Bold, Bold Italic, or Thin, Extra Light, Light, Medium, Semi Bold, Extra Bold, Black with Italic | |
| Size | dropdown | 8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64, 72 pt | |
| Bold | toggle | | `⌘B` |
| Italic | toggle | | `⌘I` |
| Underline | toggle | | `⌘U` |
| Strikethrough | toggle | | none |
| Text colour | opens the one colour picker | any solid colour; the glyph's bar shows the colour | none |
| Align left, Align center, Align right, Align justify | four toggles | the paragraph's alignment | none |
| List | dropdown | `• List` (none), `• Bulleted`, `1. Numbered` | none |
| Spacing | dropdown | Spacing 1.0, 1.15, 1.5, 2.0, Custom… | none |
| Fonts… | button | opens the Fonts window | none |
| Undo, Redo | buttons at the right end | | `⌘Z`, `⇧⌘Z` |

The row follows the caret: it reads the style, family, weight, size, alignment and list of what the caret is in. Size and style apply to the selection (a span round it), or to the block the caret is in when nothing is selected.

Other keys on the page:

| Key | What it does |
|---|---|
| `Tab` | In a list, takes the item a level deeper; elsewhere types a tab stop. It never leaves the page |
| `⇧Tab` | In a list, takes the item a level back |
| `⇧⌘T` | Make Plain Text or Make Rich Text |
| `⌘S`, `⌘F` | Save now, find |
| `⌘+`, `⌘−`, `⌘0`, `⇧1` | Zoom in, out, 100 percent, fit ([[04-the-page-and-zoom\|the page and zoom]]) |

`⌘K` on a Text page runs Insert › Link…: it asks for the address and links the selection.

## More tools and the menus

Rows that are not on the tool row, or that wrap out of it, are in the Format and Insert menus and the `More tools` menu.

| Menu | Rows |
|---|---|
| Format | Bold, Italic, Underline, Strikethrough; Heading 1, Heading 2, Heading 3, Heading 4, Paragraph, Quote; Align left, center, right, justify; Paragraph spacing…, Fonts…, Clear formatting; List level deeper `⇥`, List level back `⇧⇥` |
| Insert | Link…, Image…, Image from a link…, Horizontal rule, Bulleted list, Numbered list; under Placeholder text: A sentence, A paragraph, A page |
| Edit | Cut, Copy, Select all |
| View | Wrap, One up, Two up, Zoom in, Zoom out, Actual size, then the canvas and band rows |

## Headings and body

A paragraph style is the block's tag, so it survives a save and an export. Body, Heading 1 to 4 are drawn by the one styleset `.kol-folio-write`, which Markdown's preview shares.

| Style | Tag | Size | Weight |
|---|---|---|---|
| Body | `p` | 16 px | 400 |
| Heading 4 | `h4` | 18 px | 500 |
| Heading 3 | `h3` | 21 px | 600 |
| Heading 2 | `h2` | 26 px | 700 |
| Heading 1 | `h1` | 34 px | 800 |

Format › Quote makes a `blockquote`, drawn with a rule at its left. A size set on a block with the Size tool is inline and wins over the style.

## Lists

| Thing | How |
|---|---|
| Start a list | The List dropdown, or Insert › Bulleted list, Numbered list |
| A level deeper | `Tab`, or Format › List level deeper. The item moves into a list inside the item before it, of its own kind |
| A level back | `⇧Tab`, or List level back. The items after it come with it as its own |
| Marks by level | Bullets: disc, circle, square, then round again. Numbers: `1.`, `a.`, `i.`, then round again |

The level moves are not on the browser's undo list.

## Spacing

Spacing sets a block's line height and margins. The dropdown's four values are the line height multiple. Custom… opens the Paragraph spacing window with six fields:

| Field | Unit |
|---|---|
| Line height multiple | times, step 0.05 |
| Minimum line height | pt |
| Maximum line height | pt |
| Inter-line spacing | pt |
| Paragraph spacing, Before | pt |
| Paragraph spacing, After | pt |

Line height is `multiple x size x 1.25 + inter-line spacing`, held between the minimum and the maximum (0 means none). Apply writes it to the blocks the selection touches, with the margins before and after.

## Images

Insert › Image… opens the image picker. Insert › Image from a link… asks for a link and inserts that.

| Picker part | What it is |
|---|---|
| Tabs | Media (`kol-media`, r2.kolkrabbi.io), Website (B2, b2.kolkrabbi.io), Vault (B2, b2v.kolkrabbi.io): fxr's three public stores |
| Find | `Find an image in <store>` filters the list by name |
| Tiles | 4 across, at most 120 shown, `N images` or `first 120 shown, search to narrow` in the find row |
| Pick | One click inserts it; `Esc` closes |

The picker lists images only. Nothing is uploaded from Write: the stores are read only here.

A new image comes in as part of the line, narrowed to 320 px wide when it is wider, so text has room beside it. Click an image to pick it. A picked image has a frame with a handle at its bottom right corner (the frame and handle are drawn over the page, not saved). Drag the handle to set the width, down to 40 px. The right rail shows an Image section while one is picked.

| Image row | Values |
|---|---|
| Placement | In line; Left, text wraps; Right, text wraps; Center; Full width |
| Width | A number in px, 40 to 2000, step 10 |

Placement and width are the image's own inline style, so a saved file and an export read the same with no sheet of ours. Left and Right float the image so the text wraps round it. Full width sets 100 percent width; moving off Full width puts the image back to 320 px if it is wider than that. `Delete` removes a picked image.

## Fonts

Font › More fonts…, the `Fonts…` button and Format › Fonts… open the Fonts window.

| Part | What it does |
|---|---|
| Search fonts | The search field with its glyph; filters the family list by name |
| Family | 1963 families by the window's own count: 5 system (Inter, Arial, Georgia, Helvetica, Times New Roman) and the rest from Google Fonts, each with its category in the window's type, muted; at most 200 rows show at a time |
| Style | The styles the chosen family has, each set in its own face |
| Preview | `The quick brown fox` set in the choice, and `Family Style, N pt` under it |
| Done | Applies the family and style to the selection |

The window has one edge, 16 in from each side, where its title stands: on the left the title, the search field, the Family head, the rows' names, the preview and its line; on the right the search field, the Style rows and Done. The Style head stands over its rows' names, and the line between the lists is in the middle of the gap between them. The Paragraph spacing window keeps the same 16 on both sides.

A Google family is loaded into the page when it is used. A document that uses Google families saves one stylesheet link for them at the head of its HTML, and strips it again when the document is opened, so the page's text stays clean and an exported file loads the same fonts.

## Links and placeholder text

Insert › Link… asks for an address and links the selection.

Insert › Placeholder text fills with Lorem ipsum at the caret, or over the selection, in the block the caret is in:

| Row | Words |
|---|---|
| A sentence | 8 |
| A paragraph | 69, in one block |
| A page | In Wrap, 400 words. In One up and Two up, the most words that end on the caret's own page above its foot |

## Plain text

Format › Make Plain Text (`⇧⌘T`) turns a Text document into plain text, and Make Rich Text turns it back. Plain text is a textarea with no formatting; the tool row has one button, Make Rich Text, and a line saying it is plain text with nothing to preview. The stored extension changes in place, from `html` to `txt`. Making plain text drops the formatting; making rich text puts each line in its own paragraph.

## Build notes

### Detail moved from the text

- The tool row is `toolbar` in `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx`.
- The paragraph styleset `.kol-folio-write` is in `node_modules/@kolkrabbi/kol-folio/kol-folio.css`.
- The Google family list is `node_modules/@kolkrabbi/kol-folio/src/google-fonts.json`.

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-folio/src/Rich.jsx` (kol-folio's `Rich`, fxr's media, hidden ruler and kept view handed in) | The page, the tool row, menus, the ruler, views and zoom, lists, spacing, images, the Fonts window |
| `node_modules/@kolkrabbi/kol-folio/src/Media.jsx` | `ImagePicker`, the image embeds Markdown reads |
| `node_modules/@kolkrabbi/kol-folio/kol-folio.css` | `.kol-folio-write`: Body and Heading 1 to 4, list marks, the colour glyph |
| `node_modules/@kolkrabbi/kol-folio/src/google-fonts.json` | The Google families, their category and styles |
| `node_modules/@kolkrabbi/kol-folio/src/EditorChrome.jsx` | Passes on kol-folio's `ToolRow` and More tools |
