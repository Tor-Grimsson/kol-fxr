---
title: Documentation
type: index
status: active
updated: 2026-12-31
description: The kol-fxr subject documentation, 21 numbered sections ordered as the app is met: the whole, the frame, his files, then each place.
tags:
  - project/kol-fxr
  - editor/reference
aliases:
  - documentation
related:
  - "[[00-overview/INDEX|overview]]"
  - "[[../operations/INDEX|operations]]"
---

# Documentation

What the app is and how each part works, in 21 numbered sections. Start at [[00-overview/INDEX|the overview]]. Status "written" means the section has its docs, counted with its INDEX: 156 docs in the 21 sections. The docs are kept true by `pnpm docs:check` ([[../operations/04-gates/INDEX|gates]]).

| # | Section | What it holds | Status |
|---|---|---|---|
| 00 | [[00-overview/INDEX\|Overview]] | What fxr is: the screens, the one library, the stack, how it ships, the map of the vault, each feature's names and icons, the UI fxr still draws | written, 4 docs |
| 01 | [[01-frame/INDEX\|Frame]] | What every screen shares: the switcher, the two rails, the dock, the menus under the wave mark, Cmd+K, the shortcuts sheet, windows, themes and the colour and type roles | written, 8 docs |
| 02 | [[02-home-and-library/INDEX\|Home and Library]] | Home's places, folders, Create, Open file; the Library and its tabs; cards and covers | written, 5 docs |
| 03 | [[03-files-and-accounts/INDEX\|Files and accounts]] | A file and its kinds; autosave, versions, the project file; the account and sync; settings; the one map of every storage key | written, 7 docs |
| 04 | [[04-editor/INDEX\|Editor]] | The Editor: pages and frames, layers, the tools and the dock, vector editing, paints and stroke, auto layout, booleans, the right rail | written, 10 docs |
| 05 | [[05-generative/INDEX\|Generative]] | The content hierarchy, loops and families, scoped randomise, presets, engines; Labs, the Randomiser and Morph as the screens that drive them; the Interface board | written, 11 docs |
| 06 | [[06-effects/INDEX\|Effects]] | The filter chain and its tiers, sweeps, the effects rows, Line Swell forms, the Tune effect | written, 10 docs |
| 07 | [[07-parameters-and-binding/INDEX\|Parameters and binding]] | Schema and controls, bind dots and sources, response and expressions | written, 4 docs |
| 08 | [[08-motion/INDEX\|Motion]] | Camera and orbit, per-layer duration, keyframes, the transport and the timeline dock | written, 4 docs |
| 09 | [[09-type-layers/INDEX\|Type layers]] | The text layer, kinetic type, Para Type: type as layers in the Editor | written, 4 docs |
| 10 | [[10-export/INDEX\|Export]] | Sizing, formats, batch and record, clocks, parity; the export window | written, 8 docs |
| 11 | [[11-media/INDEX\|Media]] | Photo, video and webcam sources; the Media screen and the media library | written, 5 docs |
| 12 | [[12-patches/INDEX\|Patches]] | Monitor patches as files, and how one goes to Monitor | written, 2 docs |
| 13 | [[13-write/INDEX\|Write]] | Text and Code, the page, zoom, images, fonts, a document as a file | written, 6 docs |
| 14 | [[14-type/INDEX\|Type]] | The type lab: one canvas at two depths, parameters, the nib, ends and corners, Expand, Animate, Code, Glyphs files | written, 10 docs |
| 15 | [[15-tuner/INDEX\|Generate and Tune]] | The two tools that open on a layer: System, rules from criteria with Lock, Tune on a picture; the board, the library, export; LYR files; the Tune effect on a shape and on a letter; the engine | written, 11 docs |
| 16 | [[16-construction/INDEX\|Construction]] | The six marks, their numbers and roles, how a screen draws a construction | written, 1 docs |
| 17 | [[17-phone/INDEX\|Phone]] | The phone's own screens and tabs, the landing, the view-only file | written, 4 docs |
| 18 | [[18-research/INDEX\|Research]] | The two 2026-07 decision records and the parity audit, as they are, marked archived, the 22 notes on generative motion, and the links to look at together | written, 27 docs |
| 19 | [[19-decks/INDEX\|Decks]] | Slides as a file kind: a deck as a file; the screen is a placeholder until plan 89 W2 | draft, 2 docs |
| 20 | [[20-navigation/INDEX\|Navigation]] | The app walked as a user on a phone: how each place is reached, whether its controls work, whether you see what you make; the findings by cause | written, 5 docs |
| 21 | [[21-fx/INDEX\|FX]] | A source through live effects: dither, ASCII, halftone, glitch and art, the stack, binding, Capture and Record, the fx file | written, 2 docs |

Repo machinery (build, checks, deploy, sources) is in the sibling section [[../operations/INDEX|operations]], not here. Agent state lives outside the vault in `.kol/llm-context/`.
