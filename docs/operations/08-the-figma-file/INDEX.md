---
title: The Figma file
type: index
status: active
updated: 2026-12-30
verified: 2026-12-30
description: The fxr--kol Figma file: its 18 screens, the library parts each one uses, how the check reads them against the built app, and where fxr departs from the library on purpose.
tags:
  - project/kol-fxr
  - domain/operations
  - integration/figma
aliases:
  - the-figma-file
related:
  - "[[../INDEX|operations]]"
  - "[[01-the-screens|the screens]]"
  - "[[02-the-parts|the parts]]"
  - "[[03-the-check|the check]]"
  - "[[04-the-overrides|the overrides]]"
sources:
  - scripts/figma/screens.json
  - scripts/figma/check.mjs
---

# The Figma file

fxr's screens are drawn in one Figma file, `fxr--kol` (`uaSKxmR49yOgWg9c3fTwpi`), out of the KOL library's published parts. The file is not the source: the built app is. A script reads the app's own React tree (the bill of parts) and the Figma file (the readback) and joins them part by part, so which set, which props, which icon and which colour stand on a screen is checked, not judged by eye (plans 96 and 119).

| # | Doc | What it holds |
|---|---|---|
| 01 | [[01-the-screens\|The screens]] | The file, the 18 screens, their node ids and the route and state each follows, and the last check result |
| 02 | [[02-the-parts\|The parts]] | The library set every part on every screen is, counted per screen |
| 03 | [[03-the-check\|The check]] | A playbook: read the 18 screens, run the check, read its numbers |
| 04 | [[04-the-overrides\|The overrides]] | Every place a screen departs from the library part on purpose, and what would remove it |

The scripts and their saved data are in `scripts/figma/`. The library itself is KOL's: a fault in a part goes to kol-ds-ui as a ticket and is never patched on a screen.
