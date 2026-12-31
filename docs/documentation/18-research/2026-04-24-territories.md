---
title: "Round 2 Research — Generative Vector Motion, Deep Territory Sweep"
type: reference
status: archived
updated: 2026-04-24
description: "The index of the 20 territory notes and how they were made."
aliases:
  - 2026-04-24-territories
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/README.md
---

# Round 2 Research — Generative Vector Motion, Deep Territory Sweep

Fanned out 20 parallel research agents across distinct math/generative territories. Each fried the internet for their topic — from textbook-standard to arXiv preprints to niche blog posts — and logged 8-12 algorithms with sources, implementation primitives, and SDF-glyph applicability notes.

Every doc in this folder ends with a **"Top picks for prototyping"** section. The 100 round-2 prototypes in `src/squishy/prototypes/round2/` were built from those picks.

---

## Territories

| # | File | Top picks that became prototypes |
|---|---|---|
| 01 | [fluid-dynamics.md](2026-04-24-fluid-dynamics.md) | LBM D2Q9, vortex particles, Stam stable fluids + vort-conf, shallow-water resonance, SPH |
| 02 | [reaction-diffusion.md](2026-04-24-reaction-diffusion.md) | FitzHugh-Nagumo, Oregonator (BZ), Lengyel-Epstein, Meinhardt seashell scan, anisotropic Schnakenberg |
| 03 | [l-systems-advanced.md](2026-04-24-l-systems-advanced.md) | Biomechanical tropism, SDF-oracle open L-system, stochastic SDF-coupled, phyllotaxis, context-sensitive auxin signal |
| 04 | [physarum-slime.md](2026-04-24-physarum-slime.md) | Oscillatory/peristaltic, chemotaxis + food, multi-species, DLA hybrid, memory strata |
| 05 | [cellular-automata.md](2026-04-24-cellular-automata.md) | Lenia, SmoothLife, asymptotic Lenia, Flow Lenia, Glaberish |
| 06 | [active-matter.md](2026-04-24-active-matter.md) | Vicsek bands, active nematics, MIPS, chiral circle swimmers, run-and-tumble quorum |
| 07 | [strange-attractors.md](2026-04-24-strange-attractors.md) | Rössler trail, Aizawa, Standard Map KAM, Thomas, Sprott-Linz F |
| 08 | [fractals-ifs.md](2026-04-24-fractals-ifs.md) | Flame fractals, Buddhabrot, orbit traps (Julia), Kaleidoscopic IFS, bifurcation-diagram texture |
| 09 | [hyperbolic-geometry.md](2026-04-24-hyperbolic-geometry.md) | {p,q} Poincaré tiling, Schottky limit set, Droste spiral, Ford/Farey circles, Apollonian gasket |
| 10 | [computational-geometry.md](2026-04-24-computational-geometry.md) | Power diagram breathing, alpha-shape sweep, Apollonius raster, Delaunay dual BFS growth, CVT with animated density |
| 11 | [curve-flows.md](2026-04-24-curve-flows.md) | CSF (Gage-Hamilton-Grayson), Willmore, repulsive curves, tangent-angle diffusion, vortex sheet roll-up |
| 12 | [stochastic-growth.md](2026-04-24-stochastic-growth.md) | Wilson LERW/UST, invasion percolation, Gaussian free field level-set, Eden variant B, first-passage percolation |
| 13 | [wave-phenomena.md](2026-04-24-wave-phenomena.md) | CGLE, Chladni eigenmodes, FitzHugh-Nagumo spiral, Kuramoto-Sivashinsky, FDTD ripple |
| 14 | [self-org-criticality.md](2026-04-24-self-org-criticality.md) | BTW sandpile, sandpile identity, Drossel-Schwabl forest fire, OFC earthquake, Manna stochastic |
| 15 | [topology-torus.md](2026-04-24-topology-torus.md) | Torus knot (p,q), Hopf fibration, Clifford torus 4D, torus link, Dehn twist |
| 16 | [n-body-astro.md](2026-04-24-n-body-astro.md) | Chenciner-Montgomery figure-8, tidal disruption, Jeans fragmentation, Roche lobes, Plummer collapse |
| 17 | [spectral-harmonic.md](2026-04-24-spectral-harmonic.md) | Damped harmonograph, Lissajous knot shadow, Bessel drumhead, Maurer rose, detuned Lissajous |
| 18 | [tessellations-aperiodic.md](2026-04-24-tessellations-aperiodic.md) | Curved Truchet, hat monotile, quasicrystal wave, kolam, Penrose P3 rhombs |
| 19 | [network-growth.md](2026-04-24-network-growth.md) | Barabási-Albert, Watts-Strogatz sweep, Erdős-Rényi giant component, MST on medial bias, Achlioptas explosive perc. |
| 20 | [neural-ca.md](2026-04-24-neural-ca.md) | μNCA (68-param), NoiseNCA, DyNCA steerable, Steerable NCA, Isotropic NCA |

---

## How this was run

20 parallel sonnet agents, one per territory, each ran independently via WebSearch + WebFetch, synthesized 8-12 candidates with sources, and wrote their doc. Then 20 parallel build-agents read each doc and wrote 5 working CPU-2D prototype files apiece.

Total: 20 research docs (~54k words) + 100 prototype files (~17k LOC).

**Date:** 2026-04-24
