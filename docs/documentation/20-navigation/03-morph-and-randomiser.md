---
title: Morph and the Randomiser
type: guide
status: active
updated: 2026-12-17
verified: 2026-12-17
description: Morph and the Randomiser on a phone since plans 102 and 103. Morph runs on Labs' phone layout with its timeline in the rail; the Randomiser is a tab in Labs, and its own screen stays for a saved Randomiser file and the Effects door.
tags:
  - project/kol-fxr
  - editor/mobile
  - domain/responsive
aliases:
  - phone-morph-walk
  - phone-randomiser-walk
sources:
  - src/editor/pages/Morph.jsx
  - src/editor/pages/Randomiser.jsx
  - src/editor/randomiser/WorkRandomiser.jsx
related:
  - "[[INDEX|Navigation]]"
  - "[[02-making-in-labs|Making in Labs]]"
  - "[[04-findings|Findings]]"
---

# Morph and the Randomiser

## Morph

Morph has Labs' phone layout ([[02-making-in-labs|Making in Labs]]): the picture is the screen, the top bar names the morph, one rail with three rests.

| Part | Holds |
|---|---|
| Top bar | The morph's name (its type and category under it; a tap opens the morph catalog: Shape, Blend, Crossfade, then their categories), the previous and next morph in the category, Export, More |
| Rail's head | Play, the loop length, Undo, Redo |
| Settings tab | Mode (Shape, Blend, Crossfade), Steps with their plus, Curve, Cycle, Sync loop, Resolution, Save |
| Timeline tab | The timeline, without its own Play and Loop (the head's) |
| A step pressed | The rail edits that step: its name at the top, Generate, Style and Animation as tabs; the arrow at the top left goes back to the morph |

On a phone the rail has no Type, Category or Preset rows: the name and its catalog do that. The catalog closes with Done or a swipe down, as in Labs.

## The Randomiser

On a phone, as on a desk, the Randomiser is a tab in Labs' rail ([[02-making-in-labs|Making in Labs]]): its address, the bar's Chrome and the rows in Labs' and Morph's More open Labs there. A saved Randomiser file and the Effects door (an address with `open` or `start`) still open its own screen, with its own flow and panel (Generate or Effects, then a generator, then the live panel with Generate, Effects, Transport and Output):

| You do | You get |
|---|---|
| Open it | The picture under the top bar; the entry card under it, the bar below |
| Go live (pick a generator) | Labs' mobile layout: the name opens the generator list, Download at the top, one Roll in the rail (Randomize all; a hold lists the rest), Save…, Hide UI, Start over and Main menu in More |
| Move the rail | Three rests, as in Labs; the picture keeps its size and place |

A tap on the picture plays and pauses it.
