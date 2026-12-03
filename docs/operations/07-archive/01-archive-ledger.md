---
title: Archive ledger
type: reference
status: active
updated: 2026-12-03
description: Every archive taken off this machine, with what is in it and where it is kept, plus where files that are not in git live.
tags:
  - project/kol-fxr
  - domain/operations
aliases:
  - archive ledger
  - archives
related:
  - "[[INDEX|archive]]"
  - "[[02-kol-fxr-retired-001-084-2026-12-02|kol-fxr-retired-001-084-2026-12-02]]"
  - "[[03-kol-fxr-retired-001-036-2026-12-03|kol-fxr-retired-001-036-2026-12-03]]"
  - "[[../04-gates/INDEX|gates]]"
---

# Archive ledger

| Date | Archive | Holds | Size | Kept on |
|---|---|---|---|---|
| 2026-12-02 | [[02-kol-fxr-retired-001-084-2026-12-02\|kol-fxr-retired-001-084-2026-12-02]] | `_local/retired/` 001 to 084 (82 folders): code, assets and docs taken out of the tree, 2026-09-04 to 2026-11-29. | 124 MB | `/Volumes/dev/_local-dev-archive/` |
| 2026-12-03 | [[03-kol-fxr-retired-001-036-2026-12-03\|kol-fxr-retired-001-036-2026-12-03]] | `_local/retired/` 001 to 036 (36 folders) with its `INDEX.md`: source taken out of the tree in plans 85 to 90, and the scripts and measurements of those tasks | 6 MB | `/Volumes/dev/_local-dev-archive/` |

Add a row each time an archive leaves this machine, and beside it a list of what the archive holds, named after the zip.

Both archives start at 001, because `_local/retired/` started again at 001 after the first. A path to `_local/retired/001` to `036` written on 2026-12-03 means the second archive; an older path means the first. The next retired folder takes 085, clear of both.

## Where files outside git live

| Folder | Holds | Rule |
|---|---|---|
| `_local/retired/` | Code, assets and docs taken out of the tree. `INDEX.md` lists each folder. | The archive. Zipped and moved off the machine as a batch. |
| `_local/tmp/` | A task's scratch. | Purgatory. Nothing is emptied from here. What can go moves to `trash/` first. |
| `_local/trash/` | What can be deleted. | A thing goes in only on his word. Emptying it is his. |
| `_local/screenshots/` | Pictures shown to him. | His. |

`_local/SORTED.md` records where each folder of the old `_tmp/` went on 2026-11-29. Its paths to `_local/retired/001` to `084` now point inside the archive.
