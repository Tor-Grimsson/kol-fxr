---
title: "Self-Organized Criticality & Avalanche Models"
type: reference
status: archived
updated: 2026-04-24
description: "Self-organized criticality: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-self-org-criticality
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/self-org-criticality.md
---

# Self-Organized Criticality & Avalanche Models
## Research for KOL Sketch — Round 2

**Context:** SOC systems self-tune to a critical point without parameter adjustment. Dynamics are long quiescence + sudden avalanche — exactly the motion character the glyph canvas needs. Grains accumulate; threshold crossed; cascade; settle; repeat. Scale-free avalanche size distributions (power laws) mean the same visual language works zoomed in or out.

---

## 1. Abelian Sandpile — BTW Model
**Novelty: well-known, but the identity element is esoteric gold.**

**Description:** Grains dropped randomly onto a grid; sites topple when grain count ≥ threshold, distributing to neighbors.

**Update rule:** Add one grain to a random site at each drive step.

**Toppling rule (square lattice, threshold = 4):**
- If `z[i,j] >= 4`: `z[i,j] -= 4`; each of the 4 neighbors receives +1 grain.
- Boundary sites act as **sinks** — grains leaving the boundary are lost. This is what prevents infinite growth and drives the system to criticality.
- Topplings cascade until no site has z ≥ 4 (synchronous or sequential order — result is identical due to the abelian property, Dhar 1990).

**Glyph application:** The SDF mask defines which cells are interior (active grid) vs exterior (sinks). Grains toppling at the glyph boundary are absorbed. The entire letterform becomes a finite sandpile with all edge pixels as sinks. Drive by dropping grains at random interior pixels. Avalanche shape is sculpted by the glyph's geometry — narrow strokes create bottlenecks, counters create isolated basins with distinct toppling patterns.

**Implementation primitives:**
- Grid: 2D integer array, same resolution as glyph rasterization (e.g. 512×512).
- Threshold: 4 (square), 6 (triangular), 3 (hexagonal).
- Update: sequential toppling per relaxation step is fine; synchronous is faster on GPU (ping-pong texture, see StrandedKitty WebGL implementation).
- Boundary: SDF value < 0 → sink (do not topple, absorb incoming grains).
- Color map: 0 = black, 1 = dark, 2 = mid, 3 = bright — produces the recognizable 4-color palette.

**Motion character:** Mostly static with punctuated avalanche bursts. Small avalanches are common; giant system-spanning avalanches are rare. Visually: a sleeping glyph interrupted by rippling waves of color-state changes. **High zoom-in payoff** — small-scale toppling patterns are locally coherent and beautiful at any scale.

**The identity element** (the esoteric part): The recurrent configurations form a finite abelian group. Its **identity element** — on a square grid — is a mesmerizing fractal of interlocking triangular self-similar patches, same visual language at every zoom level, connected to Apollonian circle packing (Levine-Pegden-Smart). Hexagonal lattice gives six-fold symmetry, triangular gives denser six-fold packing. Pre-compute as a **static generative texture** or as the initial state the live sandpile deforms away from.

**Sources:**
- Bak, Tang, Wiesenfeld (1987). *Self-Organized Criticality*. Physical Review Letters 59:381. The original paper.
- Bak (1996). *How Nature Works*. Springer/Copernicus. Chapter 2–4 for sandpile intuition.
- Dhar (1990). *Self-Organized Critical State of Sandpile Automaton Models*. PRL 64:1613. Proves the abelian property and group structure.
- Levine, Pegden, Smart. *Apollonian Structure in the Abelian Sandpile*. GAFA 2016. https://link.springer.com/article/10.1007/s00039-016-0358-7
- Pegden gallery of sandpile images: https://www.math.cmu.edu/~wes/sandgallery.html
- WebGL GPU implementation: https://github.com/StrandedKitty/sandpile

---

## 2. Abelian Sandpile Identity Element (Standalone Prototype)
**Novelty: esoteric — most people don't know this exists.**

**Description:** Not a dynamic simulation — a specific static fractal configuration with extraordinary visual complexity. The identity element of the sandpile group on an n×n grid.

**Computation rule:** Solve `identity + identity = identity` in the sandpile group. In practice: take any recurrent config, add the max-stable config twice and relax, repeat until fixed point. Pegden's stabilization code does this directly.

**Glyph application:** Compute the identity with sink set = glyph SDF boundary. Every glyph produces a unique fractal that perfectly fills its silhouette. Animate transitions between identities during glyph morphs for a striking effect.

**Implementation primitives:**
- Grid: integer array with SDF-defined sinks.
- Algorithm: iterative relaxation to fixed point; typically O(n³) operations for n×n grid.
- Output: 4-valued integer image rendered with chosen color palette.
- Key reference implementation: Pegden & Smart's `sandpile` code; also `interpile` (langmo.github.io/interpile) for interactive harmonic dynamics.

**Motion character:** Static fractal. Paired with a live sandpile drive, you can show the system's gradual deformation away from the identity and back — a kind of breathing. **Maximum zoom-in payoff** — the fractal is sharp at any magnification.

**Sources:**
- Creutz (1991). *Abelian sandpile model and the Creutz identity.* Computers in Physics.
- Levine & Propp (2010). *What is a Sandpile?* AMS Notices. https://www.ams.org/notices/201008/rtx100800976p.pdf
- Harmonic dynamics / InterPile: https://langmo.github.io/interpile/
- arxiv: *Explicit characterization of the identity configuration in an Abelian Sandpile Model* (0809.3416). https://ar5iv.labs.arxiv.org/html/0809.3416

---

## 3. Manna Stochastic Sandpile
**Novelty: mid-obscure.**

**Description:** Stochastic variant of BTW. When a site with z ≥ 2 topples, it sends its 2 grains to two randomly chosen neighbors (with replacement), rather than deterministically to all 4.

**Update rule:** Add one grain to a random site.

**Toppling rule:**
- If `z[i] >= 2`: choose 2 neighbors uniformly at random (can be the same neighbor twice). Send one grain to each chosen neighbor. `z[i] -= 2`.
- Boundary sinks: same as BTW.

**Glyph application:** Identical containment strategy as BTW. The stochastic toppling creates a softer, more organic avalanche shape — rather than the crisp diamond-wave propagation of BTW, you get diffusion-like spreading. Interior strokes of the letterform influence avalanche direction through the randomness biased by available neighbors.

**Implementation primitives:**
- Grid: integer array, threshold 2 (not 4 — simpler).
- Update: sequential toppling only (not synchronous — the abelian property is lost with stochasticity).
- RNG: per-topple, lightweight.
- Boundary: SDF-defined sinks.

**Motion character:** More diffuse avalanche fronts than BTW. Less visually crisp but more naturalistic — like watching ink bleed through paper. Universality class distinct from BTW (Manna universality class with different critical exponents). Good for organic/biological aesthetic.

**Sources:**
- Manna (1991). *Two-state model of self-organized criticality.* J. Phys. A: Math. Gen. 24:L363. https://iopscience.iop.org/article/10.1088/0305-4470/24/7/009
- Frontiers in Physics review: https://www.frontiersin.org/articles/10.3389/fphy.2021.641233/full

---

## 4. Drossel-Schwabl Forest-Fire Model
**Novelty: well-known but underused in generative art.**

**Description:** Trees grow probabilistically on empty cells; lightning strikes ignite individual trees with small probability; fire spreads instantly to all connected trees.

**Update rule (synchronous, per time step):**
1. A burning cell → empty.
2. A tree catches fire if any neighbor burns.
3. A tree ignites spontaneously with probability `f` (lightning).
4. An empty cell grows a tree with probability `p`.

SOC emerges in the limit `f/p → 0` — fires are rare, so large connected clusters form, and rare lightning events produce system-spanning conflagrations.

**Glyph application:** Trees seed only inside glyph SDF; boundary is the hard edge. Narrow strokes act as firebreaks, isolating clusters. Serifs and terminals become small isolated patches that burn completely before regrowth. Counters (enclosed negative space) become separate fire zones. `p/f` ratio controls canopy density.

**Implementation primitives:**
- Grid: ternary (0=empty, 1=tree, 2=burning), same size as glyph raster.
- Update: fully synchronous cellular automaton — compute next state from current in parallel.
- Parameters: `p ≈ 0.01–0.05`, `f ≈ 0.0001–0.001`. Ratio `p/f = 50–500` for interesting dynamics.
- Boundary: cells outside glyph SDF = permanently empty (no growth, no burning).
- Flood-fill step: when a tree ignites, instantly mark all connected trees as burning (one synchronous step handles this if fire spreads to neighbors each step).

**Motion character:** Long build-up (green fills the glyph), then sudden catastrophic burns (orange/red waves sweeping through letterform), then regrowth. Highly legible as animation — the letterform is most visible during dense-forest phases, then spectacularly destroyed, then rebuilt. **Excellent motion contrast** — the fast burn is the payoff moment.

**Sources:**
- Drossel & Schwabl (1992). *Self-organized critical forest-fire model.* PRL 69:1629. https://link.aps.org/doi/10.1103/PhysRevLett.69.1629
- Wikipedia model summary: https://en.wikipedia.org/wiki/Forest-fire_model

---

## 5. Olami-Feder-Christensen (OFC) Earthquake Model
**Novelty: mid-obscure.**

**Description:** Spring-block model of fault dynamics. Each site stores accumulated stress (real-valued, not integer). When stress exceeds threshold, site relaxes and transfers fraction α of its stress to each neighbor.

**Update rule:** Uniformly increase all sites by a small increment δ until some site reaches threshold F_th = 1.

**Toppling rule:**
- If `F[i,j] >= 1`: set `F[i,j] = 0`; each of the 4 neighbors gets `+α * F_old[i,j]`.
- `α ∈ (0, 0.25]`. At α = 0.25 (conservative): total stress conserved, clearly SOC. At α < 0.25 (dissipative): non-conservative, debated whether truly SOC.
- Cascade: after redistribution, check neighbors for new threshold violations, continue until none.

**Glyph application:** Real-valued stress field confined to glyph interior; boundary pixels lose stress to the void. Continuous heat-map texture lights up near-threshold sites. The real-valued field maps to smooth color gradients — far more aesthetically flexible than the integer sandpile's 4-color palette.

**Implementation primitives:**
- Grid: 2D float array (0.0–1.0 range), same resolution as glyph raster.
- Update: sequential cascading (find max-stress site, topple, repeat) OR parallel relaxation per step.
- Boundary: SDF defines which sites have < 4 neighbors; stress that would go to exterior is dissipated.
- Visual: map stress value to color (e.g. deep blue → cyan → white for near-threshold).

**Motion character:** Slow tectonic loading (smooth gradient intensification), punctuated by sharp stress-release cascades that leave visible stress shadows. The real-valued field produces much smoother, more cinematic transitions than the integer sandpile. Excellent for a "breathing tension" aesthetic — the glyph slowly lights up, then releases.

**Sources:**
- Olami, Feder, Christensen (1992). *Self-organized criticality in a continuous, nonconservative cellular automaton.* PRL 68:1244.
- Wikipedia: https://en.wikipedia.org/wiki/Olami%E2%80%93Feder%E2%80%93Christensen_model
- SocSim docs: https://socsim.readthedocs.io/en/latest/OFC.html

---

## 6. Bak-Sneppen Evolution Model
**Novelty: mid-obscure.**

**Description:** Species arranged on a ring, each with a random fitness value in [0,1]. At each step, find the minimum-fitness species, replace it and its two neighbors with new random values. System self-organizes so all fitness values eventually exceed a critical threshold (~0.667 in 1D).

**Update rule:** Find `i* = argmin(fitness)`. Set `fitness[i*]`, `fitness[i*-1]`, `fitness[i*+1]` to uniform random values in [0,1].

**Toppling rule:** No threshold in the usual sense — the "weakest link" always topples. The system reaches SOC when the minimum fitness converges near the critical value.

**Glyph application:** Each pixel = one species, fitness = scalar. Find minimum-fitness pixel inside glyph, replace it and its 4-neighbors with new random values. "Co-evolutionary avalanches" — cascades of below-threshold replacements shaped by the glyph's geometry.

**Implementation primitives:**
- Grid: 2D float array, values in [0,1].
- Update: find global minimum inside glyph mask, update it + k neighbors (k=2 for ring, k=4 for 2D grid).
- No threshold parameter — minimum is always replaced. SOC emerges automatically.
- Visual: color map fitness values; bright = high fitness (stable), dark = low fitness (vulnerable).

**Motion character:** Quiet phases where the landscape is mostly bright (near-critical), interrupted by sudden avalanches of dark pixels sweeping across connected low-fitness regions. Less visually dramatic than sandpile or forest-fire, but the global minimum hunt creates interesting non-local dynamics — a pixel on one end of the glyph suddenly disturbs the other end via cascading replacement.

**Sources:**
- Bak & Sneppen (1993). *Punctuated equilibrium and criticality in a simple model of evolution.* PRL 71:4083.
- Wikipedia: https://en.wikipedia.org/wiki/Bak%E2%80%93Sneppen_model
- Bak (1996). *How Nature Works.* Chapter 8.

---

## 7. Invasion Percolation
**Novelty: mid-obscure — rarely used in generative art.**

**Description:** Cluster growth algorithm that spontaneously finds the percolation threshold without parameter tuning. Each site has a random weight. Starting from a seed, always invade the boundary site with the smallest weight.

**Update rule:** Assign uniform random weight `w[i,j] ∈ [0,1]` to all sites. Starting from seed set S, at each step: add to S the boundary neighbor with minimum weight.

**Toppling rule:** No toppling — growth is greedy minimum-weight selection. The cluster's perimeter evolves to maintain itself near the critical percolation threshold p_c.

**Glyph application:** Seed from a point inside the glyph (stroke endpoint, centroid, etc.). The invasion traces a fractal MST-like structure shaped by the letterform — narrow passages create bottlenecks. No reset: one irreversible slow revelation of the glyph's internal topology.

**Implementation primitives:**
- Grid: float array of random weights, pre-assigned once.
- Data structure: priority queue (min-heap) of boundary sites by weight.
- Growth: pop minimum-weight boundary site, add to cluster, push its glyph-interior neighbors onto heap.
- Visual: color sites by order of invasion (time of joining cluster) — produces beautiful layered color bands.

**Motion character:** Slow, meditative, deterministic-looking (despite random weights). No avalanches — steady creep punctuated by occasional "gap jumps" where the invasion bridges across a narrow passage. Fractal cluster boundary, self-similar at all scales. Very different energy from sandpile — contemplative rather than explosive. **Unique in this list for producing a single unrepeated process** rather than a steady-state system.

**Sources:**
- Wilkinson & Willemsen (1983). *Invasion percolation: a new form of percolation theory.* J. Phys. A 16:3365. Original paper.
- Self-organized criticality connection: https://en.wikipedia.org/wiki/Self-organized_criticality
- Research survey: https://www.researchgate.net/publication/357499284_Some_toy_models_of_self-organized_criticality_in_percolation

---

## 8. Oslo Rice Pile (Slope-Driven Sandpile)
**Novelty: esoteric.**

**Description:** 1D (or 2D generalization) sandpile driven by adding grains to the top. Each site has a *randomly assigned local slope threshold* that is resampled every time the site topples. Models experimental rice pile data.

**Update rule:** Add one grain to site 0 (top of pile). Compute local slopes `s[i] = h[i] - h[i+1]`.

**Toppling rule:**
- If `s[i] >= z_th[i]` (local random threshold): move one grain from site i to site i+1. `h[i] -= 1`, `h[i+1] += 1`. Resample `z_th[i]` from {1, 2} with probability (1-p, p).
- Grains falling off the bottom are lost (sink).
- Cascade until no site exceeds its threshold.

**Glyph application:** Generalize to 2D. Each pixel gets a randomly initialized threshold from {1, 2, 3}, resampled after each topple. Confined to glyph interior. More heterogeneous texture than BTW — each zone has different activity based on threshold history. Best for letterforms with strong directionality (diagonal strokes, slanted serifs).

**Implementation primitives:**
- Grid: integer height array + per-site integer threshold array.
- Threshold per site: sampled from small set (e.g. {1,2}) at initialization and after each topple.
- Update: sequential toppling, propagate downhill.
- Boundary: glyph SDF — out-of-glyph sites are sinks.

**Motion character:** Steadier avalanche distribution than BTW — the quenched disorder of random thresholds smooths out the extreme spikes. Produces a more uniform texture with less dramatic individual events but persistent low-level activity. Closer to the actual physics of granular materials.

**Sources:**
- Christensen et al. (1996). *Avalanche dynamics in a pile of rice.* Nature 379:49. https://www.nature.com/articles/379049a0
- Oslo model paper: https://arxiv.org/abs/cond-mat/0209531
- Hyperuniformity connection: https://arxiv.org/abs/1606.02553

---

## 9. Self-Organized Branching Process
**Novelty: esoteric — rarely implemented visually.**

**Description:** Mean-field SOC. Each "activity event" at a site can trigger k offspring events at neighboring sites, where k is drawn from a distribution with mean σ (branching ratio). The system self-organizes to σ → 1 (critical branching) via slow dissipation and drive.

**Update rule:** Add one activation event to a random site. Each active site independently activates each neighbor with probability σ/4 (for 4-connected grid).

**Toppling rule:**
- Active site fires, then becomes quiescent.
- Each neighbor independently becomes active with probability σ/4.
- Cascade until no active sites remain. Measure cascade size.
- After each cascade: increment σ slightly (drive). After each fired event: decrement σ slightly (dissipation). System equilibrates at σ ≈ 1.

**Glyph application:** Events confined to glyph interior. σ self-regulates — glyph "winds up" as drive accumulates, then cascades sweep through. Active-site count maps to brightness; large cascades illuminate the whole letterform. Narrow passages act as low-conductance bottlenecks.

**Implementation primitives:**
- Grid: binary active/quiescent array.
- Global parameter σ, updated each step: σ += ε (drive), σ -= δ * (cascade_size) (dissipation).
- Per activation: fire each glyph-interior neighbor with probability σ/4.
- Visual: map current active-site density to luminance; accumulate over time for afterglow effect.

**Motion character:** Highly cinematic — the self-regulation of σ means the system periodically "winds up" and releases. Large cascades are visually unmistakable. The afterglow accumulation produces a memory effect — recent activity leaves visible traces. **Best for conveying the "alive" quality** — feels like neural firing or bioluminescence.

**Sources:**
- Zapperi, Lauritsen, Stanley (1995). *Self-Organized Branching Processes: A Mean-Field Theory for Avalanches.* PRL 75:4071. https://arxiv.org/abs/cond-mat/9509161
- Vespignani & Zapperi (1998). *How SOC works: a unified mean-field picture.* https://arxiv.org/abs/cond-mat/9709192
- Neural avalanche connection: https://pmc.ncbi.nlm.nih.gov/articles/PMC6871218/

---

## 10. Chip-Firing Game on Arbitrary Graph
**Novelty: esoteric — generative art application unexplored.**

**Description:** Chips on graph vertices. Any vertex with chips ≥ its degree fires, sending one chip along each incident edge. The glyph outline is the graph — pixels are nodes, edges connect 4-neighbors inside the glyph. The sandpile group structure depends entirely on graph topology.

**Update rule:** Add chips to a designated "source" vertex.

**Toppling rule (general graph):**
- If `chips[v] >= degree(v)`: `chips[v] -= degree(v)`; for each neighbor u: `chips[u] += 1`.
- Sink vertex (can be the glyph boundary pixels as a single merged sink): absorbs chips, never fires.
- Dhar's Burning Algorithm: efficient test for whether a configuration is recurrent (stable + will be revisited).

**Glyph application:** Glyph raster defines the graph. Stroke pixels have degree 2 (fire at threshold 2); stroke junctions have degree 3–4. Crossbars in H, T, X become natural cascade junctions. Chip-firing literally expresses the letter's combinatorial topology.

**Implementation primitives:**
- Graph: sparse adjacency list extracted from glyph raster (8-connected or 4-connected).
- Threshold per node: its degree in the graph.
- Update: BFS/queue-based toppling of all unstable nodes.
- Sink: boundary nodes merged into single sink.

**Motion character:** Similar to BTW but with explicit graph awareness. Junctions create complex interference patterns in cascades. The combinatorial structure of the letterform becomes sonically audible — if you sonify chip counts, each letter produces a distinct rhythm.

**Sources:**
- Biggs (1999). *Chip-Firing and the Critical Group of a Graph.* J. Algebraic Combinatorics. https://link.springer.com/article/10.1023/A:1018611014097
- Textbook: *Divisors and Sandpiles* (Corry & Perkinson). http://people.reed.edu/~davidp/divisors_and_sandpiles/mbk_draft.pdf
- Wikipedia: https://en.wikipedia.org/wiki/Chip-firing_game

---

## Top Picks for Prototyping

**1. Abelian Sandpile Identity Element (Static Fractal)**
Build this first. Pre-compute the identity for the glyph's SDF-defined domain. The output is a ready-made zoomable fractal that exactly fills the letterform. No animation required for the first pass. Implementation: ~100 lines of integer array operations. Zoom-in payoff is exceptional — the self-similar patches are mathematically guaranteed to be interesting at every scale.

**2. Abelian Sandpile Live Drive (BTW, Dynamic)**
The natural companion to the identity. Run the active sandpile starting from the identity configuration, continuously driving with random grain drops. The system never settles — it circulates through recurrent configurations, producing perpetual low-level toppling with occasional large avalanches. This is the "letterform as living system" prototype. GPU implementation (WebGL ping-pong) runs at 60fps even at 512×512.

**3. Drossel-Schwabl Forest-Fire**
The most immediately legible motion for non-technical viewers. Growth → catastrophic burn → regrowth cycle is viscerally clear. The color states (green/orange/black) map directly to visual states of the letterform. Most cinematic payoff of the group — the burn sweep is spectacular. Start with `p=0.02, f=0.0002` and adjust from there.

**4. OFC Earthquake (Stress Field)**
The continuous real-valued stress field is the most aesthetically flexible of the group. The slow gradient buildup and sharp stress-release cascades produce a "tectonic breathing" that feels distinct from the integer models. The smooth color gradients (unlike BTW's 4-color quantization) sit more naturally inside a typography context. Prototype after forest-fire — it needs slightly more tuning to find the right α.

---

*Bak (1996) p.1: "The theory of self-organized criticality is the theory that nature operates at the border between order and chaos."*
