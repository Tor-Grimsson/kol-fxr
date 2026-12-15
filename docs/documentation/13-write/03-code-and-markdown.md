---
title: Code and Markdown
type: reference
status: active
updated: 2026-12-03
verified: 2026-11-29
description: Write's Code format: Markdown with Write, Split and Preview, the eight programming languages in CodeMirror, every tool on their tool rows with its key, and how a format is switched.
tags:
  - project/kol-fxr
  - editor/write
aliases:
  - write-code
  - markdown
related:
  - "[[INDEX|Write]]"
  - "[[01-the-screen|the screen]]"
  - "[[02-text|Text]]"
  - "[[04-the-page-and-zoom|the page and zoom]]"
  - "[[05-a-document-as-a-file|a document as a file]]"
covers:
  - the 9 languages of Code
  - Markdown's three views and its tool row
  - Code's tool row and keys
  - switching format
sources:
  - node_modules/@kolkrabbi/kol-folio/src/Writer.jsx
  - node_modules/@kolkrabbi/kol-folio/src/CodeEditor.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Fence.jsx
  - node_modules/@kolkrabbi/kol-folio/src/Media.jsx
  - src/writer/fxrClient.js
---

# Code and Markdown

There are two formats, Text and Code (the tabs at the top of the right rail). Markdown is not a third format: it is the first language in Code's list. Pick Code and you are in Markdown; pick another language in the footer's language picker and the surface changes.

![[write-markdown-split.png]]
*Markdown in Split: source with line numbers at left, the preview at right, Write, Split and Preview on the tool row.*

## The languages

| Language | Stored `ext` | Surface | A new, empty file starts with |
|---|---|---|---|
| Markdown | `md` | A source field with line numbers and the preview | `# Untitled`, a blank line, `A first line.` |
| JavaScript | `js` | CodeMirror 6 | a first line naming the file `untitled` |
| JSX | `jsx` | CodeMirror 6 | a component `Untitled` returning `<div />` |
| TypeScript | `ts` | CodeMirror 6 | `// untitled.ts` |
| JSON | `json` | CodeMirror 6 | `{`, an indented blank line, `}` |
| CSS | `css` | CodeMirror 6 | a first line naming the file `untitled` |
| Python | `py` | CodeMirror 6 | `# untitled.py` |
| Shell | `sh` | CodeMirror 6 | `#!/usr/bin/env bash` |
| YAML | `yaml` | CodeMirror 6 | `# untitled.yaml` |

The list is the footer's Language picker and Format's rows, Markdown first, in that order. A starter replaces an empty document or another format's starter; text you have written is kept.

## Switching format

| From, to | What happens |
|---|---|
| Text to Code | Opens on the language Code had last, or on Markdown if this document never was code. The text becomes the source |
| Code to Text | The source becomes a page, each line a paragraph |
| Code language to another | The stored extension changes in place; the text stays |

A switch is one write: the file's extension and source change together, and a saved document keeps its place in the library. Text to Markdown writes Markdown: a heading takes its `#` marks, paragraphs stand a blank line apart, list items become `- ` or `1. `, and bold, italic, inline code, links and images take their marks. Text to another language keeps the words only.

## Markdown

Markdown has no zoom of its own and no ruler. The page is a source field with the Markdown marks in the accent colour (headings, quotes, fences, links), line numbers at left, and the preview.

| View | What it shows |
|---|---|
| Write | The source only |
| Split | Source at left, preview at right (the default) |
| Preview | The preview only |

They are the tabs at the left of the tool row, and View › Write, Split, Preview. Preview in the right rail's split button flips between Preview and Split.

### Markdown tool row

| Tool | What it does | Key |
|---|---|---|
| Write, Split, Preview | The three views | |
| Heading | Dropdown: Heading 1 to Heading 6, Body text. Replaces the line's own `#` marks | |
| Bold | Wraps the selection in `**` | `⌘B` |
| Italic | Wraps in `*` | `⌘I` |
| Link | Wraps in `[` and `](https://)` | `⌘K` |
| List | Starts the line with `- ` | |
| Code | Wraps in a backtick; a selection of several lines becomes a fence | |
| Code block | A fence with the caret after the opening three backticks to type the language | |
| Image | Opens the image picker ([[02-text\|Text]] has the picker) | |
| Undo, Redo | Write's own history, 300 steps; typing joins the step before it until an 800 ms pause | `⌘Z`, `⇧⌘Z` |

Format menu in Markdown: Heading 1 to 6, Body text, Bold, Italic, Inline code, List, Quote. Insert: Image…, Link, Code block, Horizontal rule, Date, then Placeholder text with A sentence (8 words), A paragraph (69) and A page (400), inserted as plain lines.

Other behaviour:

| Behaviour | How |
|---|---|
| `Tab`, `⇧Tab` | Indent and outdent by two spaces; a selection indents every line. On a list line, `Tab` nests the item by the width its parent's marker needs (2 for a bullet, 3 for `1. `) |
| Paste an image link | A pasted address of an image, or of one of the three stores, becomes `![](address)` |
| Image from the picker | Public images insert as `![](address)` |
| Details | The right rail's Details section (Date, Language IS, EN, DE, Description) writes a `---` frontmatter block at the top and leaves other lines in it as they were |
| Find | Literal text, with each match marked in the source |

The preview is `react-markdown` with `remark-gfm` (GitHub flavoured Markdown, tables among it), set with the same styleset as Text's page: Body, Heading 1 to 4 as in [[02-text|Text]]. A fenced block with a language is drawn as a code block with a header, Copy and syntax colours; a fence with no language stays plain. An image is drawn as a figure with its caption from the alt text, and a width from a `"w=300"` title.

## Code

The eight programming languages (JavaScript, JSX, TypeScript, JSON, CSS, Python, Shell, YAML) are written in CodeMirror 6. It has line numbers, folding with a gutter, a lint gutter, the active line marked, bracket matching, auto-closing of brackets and quotes, indent on typing, a tab of 2 spaces, and its own history. Colours follow the page: a dark paper uses the dark syntax colours, a light paper the light ones.

![[write-code-javascript.png]]
*A JavaScript document: the Code tool row, line numbers and fold gutter, the footer with the language, problem counts, `UTF-8` and `LF`.*

### Code tool row

| Tool | What it does | Key |
|---|---|---|
| Format document | Re-indents every line, strips trailing spaces, turns leading tabs into two spaces, folds runs of blank lines to one, and ends the file on one newline | `⇧⌥F` |
| Check | Opens the problems list and goes to the next problem | `F8` for the next problem, `⇧⌘M` for the list |
| Comment line | Toggles a line comment | `⌘/` |
| Fold all | Folds every foldable block | `⌃⌥[` |
| Unfold all | Unfolds every block | `⌃⌥]` |
| Commands | Opens the command list | `⇧⌘P` or `F1` |
| Undo, Redo | CodeMirror's history | `⌘Z`, `⇧⌘Z` |

The same tools are in the Tools menu and the right-click menu. View has Minimap (off at first, a toggle), Zoom in, Zoom out and Actual size. The right rail's zoom field (50, 75, 100, 125, 150, 200 percent) sets the code's type size; Zoom in and out step by 10, held between 50 and 200 percent.

The footer reads the Language picker, `ⓧ N` errors, `⚠ N` warnings, `UTF-8` and `LF`. Pressing the counts goes to the next problem.

The keys the shortcuts sheet (`S`) lists for Code:

| Group | Keys |
|---|---|
| Indent | `Tab`, `⇧Tab`; `⌘]`, `⌘[` indent the lines; `⌥⌘\` re-indents the selection |
| Comments | `⌘/` comment line; `⇧⌥A` block comment |
| Folding | `⌥⌘[`, `⌥⌘]` fold, unfold here; `⌃⌥[`, `⌃⌥]` fold all, unfold all |
| Lines | `⌥↑`, `⌥↓` move; `⇧⌥↑`, `⇧⌥↓` copy; `⇧⌘K` delete; `⌘↩` new line below |
| Selection | `⇧⌘\` matching bracket; `⌘I` the enclosing block; `⌘U` undo the last selection |
| Problems | `F8` next problem; `⇧⌘M` list of problems |

Check is the language's own parser: every syntax error it finds is a problem, marked in the gutter and counted in the footer. Markdown and shell have no parser, so they show none.

## Build notes

### Detail moved from the text

- The starters begin `// untitled.js` and `/* untitled.css */`.
- The language list is `CODE_LANGS` in `node_modules/@kolkrabbi/kol-folio/src/Fence.jsx`.
- The CodeMirror editor is `node_modules/@kolkrabbi/kol-folio/src/CodeEditor.jsx`; Check is `parseProblems` there. fxr's client has no check of its own.

### Code map

| File | What it holds |
|---|---|
| `node_modules/@kolkrabbi/kol-folio/src/Writer.jsx` | Formats and languages, Markdown's tool row and surface, converting between formats, find |
| `node_modules/@kolkrabbi/kol-folio/src/CodeEditor.jsx` | The CodeMirror editor, the languages' parsers, `formatDocument`, the minimap |
| `node_modules/@kolkrabbi/kol-folio/src/Fence.jsx` | `CODE_LANGS`, the syntax colours, `fenceOf` for the preview |
| `node_modules/@kolkrabbi/kol-folio/src/Media.jsx` | The image picker, Markdown's image embeds, `pastedImage` |
| `node_modules/@kolkrabbi/kol-folio/kol-folio.css` | The styleset the preview shares with Text |
