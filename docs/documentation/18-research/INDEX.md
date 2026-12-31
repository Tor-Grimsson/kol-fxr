---
title: Research and decision history
type: index
status: archived
updated: 2026-12-30
description: The three 2026-07 records of the editor's early decisions and the 22 notes on generative motion of 2026-04-24, kept as they were written; they may cite code that no longer exists.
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
  - domain/generative
  - editor/rendering
  - editor/parameters
related:
  - "[[../00-overview/INDEX|overview]]"
  - "[[2026-07-01-render-fork|render-fork decision]]"
  - "[[2026-07-01-param-graph|param-graph decision]]"
  - "[[2026-07-03-labs-parity-audit|labs parity audit]]"
  - "[[2026-12-21-look-at-together|look at together]]"
  - "[[2026-04-24-fluid-dynamics|Fluid dynamics]]"
  - "[[2026-04-24-reaction-diffusion|Reaction and diffusion]]"
  - "[[2026-04-24-l-systems-advanced|L-systems]]"
  - "[[2026-04-24-physarum-slime|Physarum]]"
  - "[[2026-04-24-cellular-automata|Cellular automata]]"
  - "[[2026-04-24-active-matter|Active matter]]"
  - "[[2026-04-24-strange-attractors|Strange attractors]]"
  - "[[2026-04-24-fractals-ifs|Fractals]]"
  - "[[2026-04-24-hyperbolic-geometry|Hyperbolic geometry]]"
  - "[[2026-04-24-computational-geometry|Computational geometry]]"
  - "[[2026-04-24-curve-flows|Curve flows]]"
  - "[[2026-04-24-stochastic-growth|Stochastic growth]]"
  - "[[2026-04-24-wave-phenomena|Waves]]"
  - "[[2026-04-24-self-org-criticality|Self-organized criticality]]"
  - "[[2026-04-24-topology-torus|Topology]]"
  - "[[2026-04-24-n-body-astro|N-body]]"
  - "[[2026-04-24-spectral-harmonic|Spectral and harmonic]]"
  - "[[2026-04-24-tessellations-aperiodic|Tessellations]]"
  - "[[2026-04-24-network-growth|Networks]]"
  - "[[2026-04-24-neural-ca|Neural cellular automata]]"
  - "[[2026-04-24-territories|The 20 territories]]"
  - "[[2026-04-24-generative-vector-motion|Generative vector motion]]"
---

# Research and decision history

Three records from 2026-07, kept exactly as they were written. They describe the editor as it was in July: they may cite files, packages and names that no longer exist, and the checks that guard the rest of this vault do not read them. Nothing here says how the app works today; for that, use the sections linked below.

| Record | Type | Written | What it settled |
|---|---|---|---|
| [[2026-07-01-render-fork\|Rendering fork]] | decisions | 2026-07-01 | How WebGL effects and the 3D layer sit with the DOM and SVG stack: one canvas per GL layer, placed in the page (Option A). A single GL scene was ruled out |
| [[2026-07-01-param-graph\|Parameter graph]] | decisions | 2026-07-02 | Whether controls, keyframes, modulation and effect knobs are one system or four: one schema driven graph, where a value is a constant, a track or a modulation (Option B) |
| [[2026-07-03-labs-parity-audit\|Labs parity audit]] | audit | 2026-07-03 | A preset by preset diff of the first labs tool against this editor: the families in parity, 13 gaps, the documented skips. It drove the backfill of 2026-07-08 |

Links to open together in a later session are listed in [[2026-12-21-look-at-together|Look at together]].

## The generative motion notes

Twenty notes of 2026-04-24, one a territory, each with eight to twelve methods, their sources and how they sit in a letter. They came from kol-lofi-ani with its prototypes. Every territory runs in fxr: five simulations each, in the Penrose family ([[../05-generative/01-loops-and-families|loops and families]]).

| Note | Its simulations | Category |
|---|---|---|
| [[2026-04-24-fluid-dynamics\|Fluid dynamics]] | `round2/fluid-01` to `05` | Flow and Dynamics |
| [[2026-04-24-reaction-diffusion\|Reaction and diffusion]] | `round2/rd-01` to `05` | Reaction and Life |
| [[2026-04-24-l-systems-advanced\|L-systems]] | `round2/lsys-01` to `05` | Reaction and Life |
| [[2026-04-24-physarum-slime\|Physarum]] | `round2/phys-01` to `05` | Flow and Dynamics |
| [[2026-04-24-cellular-automata\|Cellular automata]] | `round2/ca-01` to `05` | Reaction and Life |
| [[2026-04-24-active-matter\|Active matter]] | `round2/act-01` to `05` | Pattern and Signal |
| [[2026-04-24-strange-attractors\|Strange attractors]] | `round2/attr-01` to `05` | Flow and Dynamics |
| [[2026-04-24-fractals-ifs\|Fractals]] | `round2/frac-01` to `05` | Pattern and Signal |
| [[2026-04-24-hyperbolic-geometry\|Hyperbolic geometry]] | `round2/hyp-01` to `05` | Form and Geometry |
| [[2026-04-24-computational-geometry\|Computational geometry]] | `round2/geom-01` to `05` | Form and Geometry |
| [[2026-04-24-curve-flows\|Curve flows]] | `round2/curve-01` to `05` | Form and Geometry |
| [[2026-04-24-stochastic-growth\|Stochastic growth]] | `round2/stoch-01` to `05` | Pattern and Signal |
| [[2026-04-24-wave-phenomena\|Waves]] | `round2/wave-01` to `05` | Flow and Dynamics |
| [[2026-04-24-self-org-criticality\|Self-organized criticality]] | `round2/soc-01` to `05` | Reaction and Life |
| [[2026-04-24-topology-torus\|Topology]] | `round2/topo-01` to `05` | Form and Geometry |
| [[2026-04-24-n-body-astro\|N-body]] | `round2/nbody-01` to `05` | Flow and Dynamics |
| [[2026-04-24-spectral-harmonic\|Spectral and harmonic]] | `round2/spec-01` to `05` | Pattern and Signal |
| [[2026-04-24-tessellations-aperiodic\|Tessellations]] | `round2/tile-01` to `05` | Form and Geometry |
| [[2026-04-24-network-growth\|Networks]] | `round2/net-01` to `05` | Pattern and Signal |
| [[2026-04-24-neural-ca\|Neural cellular automata]] | `round2/nca-01` to `05` | Reaction and Life |

[[2026-04-24-territories|The 20 territories]] says which methods were picked from each. [[2026-04-24-generative-vector-motion|Generative vector motion]] is the first log, from before the twenty. Physarum also runs on the graphics card, and the first log's node graph is the simulation Node graph.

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
