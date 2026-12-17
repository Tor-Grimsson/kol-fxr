---
title: Morph and the Randomiser
type: guide
status: active
updated: 2026-12-17
verified: 2026-12-17
description: Morph and the Randomiser on a phone since plan 102. Morph runs on Labs' phone layout with its timeline in the rail; the Randomiser keeps its own panel, with the picture held in place and the bar gone while it is live.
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
  - src/editor/phone/PhoneRail.jsx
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
| Rail's head | Play, the loop length, Undo, Redo; Back to Morph while a step is edited |
| Settings tab | Mode (Shape, Blend, Crossfade), Steps with their plus, Curve, Cycle, Sync loop, Resolution, Save |
| Timeline tab | The timeline, without its own Play and Loop (the head's) |
| A step pressed | The rail edits that step: its name at the top, Generate, Style and Animation as tabs |

On a phone the rail has no Type, Category or Preset rows: the name and its catalog do that.

## The Randomiser

The Randomiser keeps its own flow and panel (Generate or Effects, then a generator, then the live panel with Generate, Effects, Transport and Output). On a phone:

| You do | You get |
|---|---|
| Open it | The picture full width from the top; the entry card under it, the bar below |
| Go live (pick a generator) | The panel takes the foot to the glass and the bar goes; the way out is the mark at the top left (the main menu) or Start over |
| Drag the panel | It covers the picture; the picture keeps its size and place |

A tap on the picture rolls, as before.
