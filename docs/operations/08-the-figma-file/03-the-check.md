---
title: The check
type: playbook
status: active
updated: 2026-12-06
verified: 2026-12-06
description: How to read the nine fxr--kol screens against the built app: the bill of parts, the Figma readback, the join, and what each number means.
tags:
  - project/kol-fxr
  - domain/operations
  - integration/figma
aliases:
  - the-check
related:
  - "[[INDEX|the Figma file]]"
  - "[[01-the-screens|the screens]]"
  - "[[02-the-parts|the parts]]"
  - "[[04-the-overrides|the overrides]]"
sources:
  - scripts/figma/bill.mjs
  - scripts/figma/readback.figma.js
  - scripts/figma/grab-multi.py
  - scripts/figma/compact2readback.mjs
  - scripts/figma/check.mjs
  - scripts/figma/report.mjs
---

# The check

Run it when a screen in the file or the code behind it changes. It never edits the file.

## 0. Prerequisites

- The dev server is running (`pnpm dev`), and Chrome is on the machine. `bill.mjs` takes Playwright from `npx -p playwright-core`, as `pnpm stills` does.
- A Figma session on the file: create one with the file key from [[01-the-screens|the screens]] and pass its id to every call.

## 1. Read the code: the bill of parts

For each screen name in `scripts/figma/screens.json`:

```
DEV=http://localhost:5173 npx -y -p playwright-core@1.64.1 node scripts/figma/bill.mjs home
```

This writes `scripts/figma/data/bill-home.json`: every KOL part in React's own tree with its props, box, ink and opacity.

## 2. Read Figma: the readback

Paste `scripts/figma/readback.figma.js` into a read-only `use_figma` call, with `SCREENS` set to two or three screens. A call returns at most 48 KB, and the script answers `TOO BIG` past 47000, so a call that big is split. Save the returned text to a file, then:

```
python3 scripts/figma/grab-multi.py /path/to/returned.txt
for s in home; do node scripts/figma/compact2readback.mjs $s; done
```

## 3. Join

```
for s in editor-frame editor-export type deck home home-menu home-search all-folders trash; do node scripts/figma/check.mjs $s; done
```

Each line reads: parts, then wrong set, retired or unpublished, props, icons, colours, hand opacity, boxes over 2px and not found. It writes `scripts/figma/data/check-<screen>.json` with the lines behind every number.

## 4. Read the numbers

| Number | It means | The fix |
|---|---|---|
| wrong set | the code's part is another set in Figma | swap the instance to the code's set |
| retired or unpublished | the master is on `_trash` or not published | swap to the published set; if there is none, it is a library ticket |
| props | a look prop differs from the code's | set the prop to the code's value |
| icons | a glyph has another name than the code's | swap the glyph; ink bindings do not survive a swap, so rebind it |
| colours | an icon's ink or alpha differs by more than 0.02 | bind the ink variable the code uses |
| hand opacity | an opacity typed on a node rather than bound to a variable | bind it to the variable, or clear it |
| boxes over 2px | a part sits more than 2px from the code | find the layout cause; font width is not one to chase |
| not found | the code draws a part that Figma does not | add the part |

## 5. Write the doc tables

```
node scripts/figma/report.mjs
```

This rewrites the tables in [[01-the-screens|the screens]] and [[02-the-parts|the parts]]. Run twice, it writes the same files.

## 6. Verification

- All nine lines read 0 in every column but boxes.
- Boxes are named in [[04-the-overrides|the overrides]] when they are font width.
- `pnpm docs:check` is green.
