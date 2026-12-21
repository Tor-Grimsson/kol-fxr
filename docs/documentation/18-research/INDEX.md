---
title: Research and decision history
type: index
status: archived
updated: 2026-12-21
description: The three 2026-07 records of the editor's early decisions, kept exactly as they were written; they may cite code that no longer exists.
aliases:
  - research
  - decision-history
  - rfcs
  - 10-research
  - documentation/10-research/INDEX
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/architecture
  - editor/rendering
  - editor/parameters
related:
  - "[[../00-overview/INDEX|overview]]"
  - "[[2026-07-01-render-fork|render-fork decision]]"
  - "[[2026-07-01-param-graph|param-graph decision]]"
  - "[[2026-07-03-labs-parity-audit|labs parity audit]]"
  - "[[2026-12-21-look-at-together|look at together]]"
---

# Research and decision history

Three records from 2026-07, kept exactly as they were written. They describe the editor as it was in July: they may cite files, packages and names that no longer exist, and the checks that guard the rest of this vault do not read them. Nothing here says how the app works today; for that, use the sections linked below.

| Record | Type | Written | What it settled |
|---|---|---|---|
| [[2026-07-01-render-fork\|Rendering fork]] | decisions | 2026-07-01 | How WebGL effects and the 3D layer sit with the DOM and SVG stack: one canvas per GL layer, placed in the page (Option A). A single GL scene was ruled out |
| [[2026-07-01-param-graph\|Parameter graph]] | decisions | 2026-07-02 | Whether controls, keyframes, modulation and effect knobs are one system or four: one schema driven graph, where a value is a constant, a track or a modulation (Option B) |
| [[2026-07-03-labs-parity-audit\|Labs parity audit]] | audit | 2026-07-03 | A preset by preset diff of the first labs tool against this editor: the families in parity, 13 gaps, the documented skips. It drove the backfill of 2026-07-08 |

Links to open together in a later session are listed in [[2026-12-21-look-at-together|Look at together]].

## Where each decision lives now

| Record | Today's section |
|---|---|
| Rendering fork | [[../06-effects/INDEX\|Effects]] (the filter chain and its three tiers) and [[../00-overview/INDEX\|the overview]] |
| Parameter graph | [[../07-parameters-and-binding/INDEX\|Parameters and binding]] |
| Labs parity audit | [[../05-generative/INDEX\|Generative]] (the loops and families) |

## Why they stay

A decision record keeps the alternatives that were rejected, which stops the same question being opened twice. The audit keeps the baseline the parity work was measured against. Neither is a reference for the code. The running architecture record is agent state, outside the vault: `.kol/llm-context/ARCHITECTURE.md`.

## Code map

None. These records point at July's code, not today's. Their current homes are in the table above.
