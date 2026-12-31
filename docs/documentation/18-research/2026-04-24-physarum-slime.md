---
title: "Physarum / Slime Mold Agent Models — Round 2 Research"
type: reference
status: archived
updated: 2026-04-24
description: "Physarum: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-physarum-slime
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/physarum-slime.md
---

# Physarum / Slime Mold Agent Models — Round 2 Research

**Date:** 2026-04-24  
**Context:** kol-sketch v0.2, SDF-masked Gullhamrar glyph canvas. Baseline Jones 2010 GPU physarum already shipped as v0.1. This doc covers variants, extensions, and hybrids for new prototypes — skews esoteric.

---

## 1. Multi-Species Competitive Physarum (Stigmergic Cross-Inhibition)

**Description:** Two or three independent agent populations each maintaining their own trail field, where a population's sensors read both its own trail (attract) and foreign trails (repel). Networks from competing populations form territory boundaries and interleaved vein structures.

**On the glyph:** Seed two species at different regions inside the glyph — top stroke vs descender. Their competing vein nets fill the interior from both ends, collision zones form visible seams. SDF boundary clips all trails uniformly; species war happens entirely inside the letterform.

**Implementation primitives:**
- Maintain N separate trail textures (one per species, RGBA works for 3 species on one texture)
- Sensor step: read own channel positively, sum foreign channels negatively. Weight matrix `W[i][j]` where i=own species, j=other — e.g., W[self] = +1.0, W[other] = −0.6
- Standard Jones sensor geometry: SA = 45°, SD = 9px, SS = 1px, DA = 45°
- Deposit rate per agent: 1.0 to own trail; optionally 0 or negative "bleach" to foreign trail
- Decay: 0.90–0.96 per tick, shared Gaussian blur kernel (3×3) per trail texture
- Agent count: 512×512 (262K agents) for CPU; 1M+ for GPU
- Grid: 512×512 minimum; 1024×1024 shows fine vein detail
- CPU-feasible at 200K agents + two 512×512 trail buffers if decay/diffuse on typed arrays

**Motion character:** Long transient — first 200–500 ticks species explore and collide, then territories crystallize into stable interlocking nets. High visual dynamism throughout early phase. Steady-state is relatively stable with slow boundary drift. Complexity rank: **high transient → medium steady**.

**Novelty tier:** Mid-obscure. Fogleman's Go implementation documents the interaction matrix; Tanish Makadia's Unity version supports 4 species. Not widely prototyped in creative code contexts.

**Sources:**
- Jones 2010 (PubMed 20067403) — baseline sensor geometry
- Softology blog: physarum-simulations (2019) — species repulsion formula `rtrail-gtrail-btrail`
- Tanish Makadia: plasmodial-slime-simulation (tanishmakadia.com) — Unity 4-species implementation
- fogleman/physarum (GitHub) — Go multi-variant attraction matrix

---

## 2. Directed Chemotaxis — Food-Source Gradient Physarum

**Description:** Static or decaying "food" point sources emit a diffusing attractant field on a second grid layer. Agents sense both the pheromone trail (short-range self-reinforcement) and the chemoattractant field (long-range steering). Veins grow toward food points, then stabilize into Steiner-tree-like networks between them.

**On the glyph:** Place 3–8 food nodes at stroke intersections or terminals of the glyph outline. The SDF interior becomes the growth arena. Agents flood from spawn regions, route toward food, prune dead ends over time. Result: a vascular graph whose topology mirrors the glyph's skeleton — feels like the letter is being "vascularized."

**Implementation primitives:**
- Second grid `foodField[w][h]`, initialized with Gaussian blobs at food positions; diffuses slowly each tick (kernel 5×5, decay 0.999 — nearly stable)
- Agent sensor: blended score = α * trailField[sensor_pos] + β * foodField[sensor_pos], typical α=0.7, β=0.3
- Trail deposit unchanged from Jones; food field is read-only by agents (no depletion unless you want foraging dynamics)
- Optionally: depletion model where agents consume food field on contact → forces them to retrace routes once food exhausted → branching behavior
- SA = 45°, SD = 9–15px, SS = 1px; larger SD finds food gradient more reliably
- CPU: 100K agents, 512×512 dual-field, ~25ms/tick in JS typed arrays

**Motion character:** Strong directed phase (agents converge on food) then rapid vein formation between nodes, then slow pruning of redundant branches over hundreds of ticks. Visually: tentacle-like approach arcs followed by crystallization. Complexity rank: **high transient, low steady-state** (veins lock in).

**Novelty tier:** Mid-obscure. Biologically grounded in Tero 2010 (Tokyo railway experiment is exactly this with food = city nodes). Agent-level implementation with dual-field sensing is less common than the pure PDE Tero model.

**Sources:**
- Tero et al. 2010, *Science* 327:439 — "Rules for Biologically Inspired Adaptive Network Design"
- Adamatzky 2010, *Physarum Machines* (World Scientific) — chemoattractant gradient programming
- arxiv 2305.12244 — "Formation and Optimisation of Vein Networks in Physarum" (2023)
- Bottom-up foraging model: arxiv 2412.19790v1 (2024) — discrete food source + diffusive gradient comparison

---

## 3. Tero Flow-Reinforcement Network (PDE / Hydraulic Tube Model)

**Description:** Tero's 2010 model is not agent-based — it is a hydraulic PDE on a graph. Tubes carry flux between nodes; flux reinforces tube diameter; low-flux tubes thin and vanish. Implemented on a 2D grid as a resistive network updated iteratively. Produces veins, not swarms.

**On the glyph:** Pre-compute a mesh of candidate nodes inside the SDF-masked glyph (e.g., Poisson-disk sampled). Connect nodes within radius r. Run Tero iterations: pressure sources at glyph terminals, sinks at interior nodes. Watch the network self-prune from a dense mesh down to a sparse spanning tree with fault-tolerant loops.

**Implementation primitives:**
- Node graph G: ~500–2000 nodes, edges connecting neighbors within radius 40–80px
- Per edge: conductivity D_ij (initialized 0.1), radius r_ij = D_ij^(1/γ), γ=1.8–2.5
- Each tick: solve linear system (Kirchhoff) for pressures p_i given fixed source/sink nodes; compute flux Q_ij = D_ij * |p_i - p_j|
- Update: dD_ij/dt = |Q_ij|^μ - D_ij, μ=1.8 (standard); edges below threshold pruned
- Solver: conjugate gradient or sparse LU on ~1000-node system — fast even in JS
- No agents — purely graph-based. Render as variable-width edges (SVG `<line>` or Canvas with lineWidth = D_ij * scale)
- 200–400 ticks to convergence; can run at 60fps on CPU for moderate graphs

**Motion character:** Slow-burn: initially all edges equal weight; over 50–150 ticks dominant paths emerge and secondary edges thin out. Steady-state is near-static optimal network. No swarm noise — clean, architectural. Complexity rank: **medium transient, very low steady-state** (but the transient is the interesting part). Extremely legible as vector output.

**Novelty tier:** Well-known academically (Tero 2010 is a landmark paper), but rarely implemented in creative-code contexts. The agent Jones model is 10x more popular in generative art; the hydraulic Tero model is nearly absent from Shadertoy/Observable. Makes it a strong choice for differentiation.

**Sources:**
- Tero et al. 2010, *Science* 327:439
- Physarum-inspired Network Optimization: A Review — arxiv 1712.02910 (2017)
- Physarum-inspired multi-commodity flow dynamics — ResearchGate 358685482

---

## 4. Oscillatory / Peristaltic Wave Physarum

**Description:** Real Physarum pumps cytoplasm via peristaltic waves — tubes contract rhythmically, ~100s period, creating oscillating bidirectional flow. In simulation: agents carry a phase variable; deposition amplitude is modulated by sin(phase + position_hash), creating wave-like pulsing of trail density across the network.

**On the glyph:** The vein network pulses — bright nodes of trail density propagate along formed veins like a heartbeat. The glyph feels like it has a circulatory system. Phase offset by position creates traveling waves visible across the letterform.

**Implementation primitives:**
- Add per-agent field `phase ∈ [0, 2π]`, incremented by `ω * dt` (ω = 0.02–0.05 rad/tick)
- Deposit amount: `DA * (0.5 + 0.5 * sin(phase))` — pulsing between 0 and DA
- Optionally couple phase to local trail density: `dφ/dt = ω + k * (trailField[pos] - threshold)` — this is a Kuramoto-like coupling that can produce synchronization across the network
- Trail decay slightly faster (0.85–0.92) to prevent saturation from pulse peaks
- Otherwise identical to baseline Jones
- CPU: 100K agents, 512×512, ~30ms/tick in typed arrays
- Renders as animated shimmer / pulse propagation along formed veins

**Motion character:** Continuous, never static. Veins form normally (first 200 ticks), then persistent oscillation gives the network a living quality. The formation transient is similar to baseline; the steady-state is far more animated than standard physarum which goes static. Complexity rank: **medium transient, high steady-state animation**.

**Novelty tier:** Esoteric. The biological mechanism is well-documented (PNAS 2013, random network peristalsis) but to my knowledge has not been implemented as an agent-layer extension in the Jones framework. This is a novel synthesis.

**Sources:**
- Alim et al. 2013, PNAS 110(33):13306 — "Random network peristalsis in Physarum polycephalum"
- Kuramoto model coupling reference for phase synchronization (standard nonlinear dynamics)
- Adamatzky (ed.) 2016, *Advances in Physarum Machines* — Ch. "Physarum Wires, Sensors and Oscillators"
- arxiv 1403.7350 — "Slime mould electronic oscillators" (Adamatzky)

---

## 5. Inverse / Negative-Chemotaxis Physarum (Trail-Avoidance Mode)

**Description:** Agents steer *away* from high trail concentrations rather than toward them. Instead of reinforcing dense paths, agents flee them — filling space uniformly, creating Voronoi-like territory partitions and uniform coverage patterns. Optionally toggled per-agent or mixed with a fraction of normal-polarity agents.

**On the glyph:** Pure inverse mode produces uniform space-filling coverage of the glyph interior — every pixel eventually visited equally. Mixed populations (70% normal / 30% inverse) create a tug-of-war: normal agents form veins while inverse agents erode them, producing dynamic instability — veins form and dissolve continuously.

**Implementation primitives:**
- Sensor logic: instead of `turn toward max(L, F, R)`, turn toward `min(L, F, R)` 
- Or: negate the sensor readings before the standard argmax — one-line change
- Deposit is unchanged (agents still leave trail); only the steering is reversed
- Mixed population: assign boolean `inverse[agentIdx]` to 30% of agents at init
- Trail decay 0.80–0.88 (faster decay prevents global saturation)
- For pure inverse: interesting to use repellent = agent's own deposited trail (agents avoid their own tracks) — produces space-filling Levy-walk-like coverage
- CPU: same as baseline

**Motion character:** Pure inverse: rapid space-filling, then quasi-uniform steady state. Mixed: permanently dynamic — veins flicker in and out without ever stabilizing. Complexity rank: **low transient (fast), high steady-state complexity for mixed mode**.

**Novelty tier:** Esoteric for the mixed-population case. Pure inverse is documented in Softology's blog as "directional behavior reversal" but rarely discussed academically for the agent layer. Mixed polarity populations appear to be an open design space.

**Sources:**
- Adamatzky 2010, *Physarum Machines* — chemorepellent vs chemoattractant behavioral modes
- Softology blog (2019) — directional reversal in particle physarum
- Jones 2010 — sensor geometry baseline for the flip

---

## 6. Memory-Augmented Physarum (Temporal Trail Strata)

**Description:** Standard physarum uses a single decaying trail field. This variant maintains multiple temporal strata: a "recent" trail (fast decay) and a "long-term" trail (very slow decay). Agents weight both layers. The long-term layer acts as spatial memory — routes used repeatedly stabilize; rarely-used paths fade over geological time while new paths can still form.

**On the glyph:** Initial exploration phase identical to baseline. Over hundreds of ticks, heavily-trafficked veins burn permanent paths into the long-term layer; those paths become highways. New food sources or agent spawns then trigger fresh exploration from stable highways. The glyph gains stratified vascular history.

**Implementation primitives:**
- Two trail fields: `recentTrail[w][h]` (decay 0.90/tick) and `longTrail[w][h]` (decay 0.9995/tick — ~2000 tick half-life)
- Deposit: `recentTrail += DA; longTrail += DA * 0.1`
- Sensor blend: `score = 0.6 * recent[pos] + 0.4 * long[pos]`
- Optional: agents read long-term as pure navigation bias, recent as trail-following — `score = recent + γ * long`, γ = 0.3–1.0
- Diffusion: apply Gaussian blur to recent only; long-term spreads very slowly (1-px kernel, 0.01 weight)
- Memory wipe: long-term can be reset via interaction → visual "forgetting" event
- CPU cost: ~1.5x baseline (double trail fields)

**Motion character:** Long evolution arc — first 500 ticks look like baseline; after that, stable paths emerge and new agents path-find differently from those that came before. Never fully static. Complexity rank: **medium transient expanding into rich long-run dynamics**.

**Novelty tier:** Esoteric. Biologically motivated by Boussard et al. 2019 (slime mould habituation / memory paper in Phil Trans Roy Soc B 374:20180368). Agent-layer implementation with dual temporal fields is not in any physarum codebase I found.

**Sources:**
- Boussard et al. 2019, *Phil Trans Roy Soc B* 374:20180368 — "Memory inception and preservation in slime moulds"
- Wu et al. 2012 (via survey arxiv 2103.00172) — memory module extension to Jones multi-agent model
- Aeon essay: "What can slime mould teach us about biological memory?" (lay overview)

---

## 7. Physarum + Skeletonization Error Drive (Adaptive Repair)

**Description:** Run physarum normally until it reaches steady state; extract the skeleton of the trail field (Zhang-Suen or morphological thinning); inject new agents specifically at skeleton "errors" (dead ends, over-thick junctions, disconnected fragments). Agent injection is topology-driven, not random.

**On the glyph:** Physarum forms its initial vein structure. The skeleton is extracted, analyzed for topological defects inside the SDF mask. New agents flood in at error points. This drives continuous structural repair — the network perpetually self-corrects its own topology. Feels like scar-tissue growth.

**Implementation primitives:**
- Run standard physarum for N ticks (200–400) to form initial network
- Threshold trail field → binary occupancy map
- Apply Zhang-Suen thinning (standard algorithm, ~50 lines JS)
- Detect endpoints (1 neighbor) and junctions (3+ neighbors) in skeleton
- Spawn new agents at endpoint positions with heading toward nearest junction
- Repeat every 100–200 ticks (periodic skeleton re-analysis)
- CPU: skeletonization once per interval is cheap (~5ms for 512×512)

**Motion character:** Episodic — bursts of targeted repair activity after quiet steady-state phases. Skeleton analysis adds a deliberate rhythmic quality. Complexity rank: **episodic medium complexity, interesting qualitative transitions**.

**Novelty tier:** Esoteric. Sourced from Adamatzky's group: "A Slime Mould System Driven by Skeletonization Errors" (SpringerLink, 2022). Appears to be largely unexplored in generative art contexts.

**Sources:**
- Adamatzky (ed.) 2022, SpringerLink: "A Slime Mould System Driven by Skeletonization Errors"
- Zhang-Suen thinning algorithm (1984) — standard, widely implemented
- Jones 2010 — underlying agent model

---

## 8. Physarum as Voronoi/Spatial Partition Engine

**Description:** Agents are distributed at initialization on a Voronoi seed grid inside the glyph. Each seed group has a unique "species ID" (colored trail channel). The resulting growth partitions the glyph interior into organic cells defined by interspecies boundaries — a living Voronoi diagram with fuzzy, biological seams.

**On the glyph:** Interior of the glyph becomes partitioned into 6–20 cells with organic walls between them. Cells grow, merge, or split over time. Each cell is a coherent physarum colony. Boundary walls are zones of mutual trail-repulsion — thin, dynamic, and visually compelling.

**Implementation primitives:**
- Initialize K species (6–20), each seeded from a Poisson-disk point inside the SDF
- RGBA trail textures encode up to 4 species (or use 3 textures for 12 species)
- Sensor score for species i: `ownTrail[pos] - Σ(otherTrail[pos])`, normalized
- Voronoi partitioning emerges from cross-inhibition without explicit geometry computation
- Boundary width controlled by inhibition strength: stronger inhibition → sharper walls
- CUP: 8 species + 3 RGBA trail textures, 512×512 — feasible on CPU at ~40ms/tick
- Visual output: color each pixel by dominant trail species → organic stained-glass appearance

**Motion character:** Rapid partitioning (first 100–200 ticks), then stable cell boundaries with slow boundary drift. Cells occasionally "capture" contested territory in long runs. Complexity rank: **high transient, medium steady-state**.

**Novelty tier:** Mid-obscure. Referenced in the eCAADe 2018 paper "Biological Computation of Physarum From DLA to spatial adaptive Voronoi." Not a widely implemented generative art technique.

**Sources:**
- eCAADe 2018 paper: "Biological Computation of Physarum From DLA to spatial adaptive Voronoi" (papers.cumincad.org)
- Softology blog (2019) — multi-species physarum with per-species trail channels
- Jones 2010 — sensor geometry and agent model

---

## 9. Physarum-Inspired Hydraulic Graph with Fault-Tolerance Stress Test

**Description:** Extends the Tero model (variant 3) with active fault injection: after the network converges, edges are randomly removed (simulating Adamatzky's illuminated-obstacle reprogramming). The network reroutes. Watching it repair around a blocked stroke of the glyph produces a visually coherent narrative.

**On the glyph:** Run Tero model to convergence. Then "injure" the glyph — kill all edges inside a rectangular sub-region (simulating a broken stroke). The network dynamically reroutes around the obstacle. If μ (tube reinforcement exponent) is tuned for fault tolerance (μ < 2), alternative paths remain viable and activate after the injury.

**Implementation primitives:**
- Same as Tero (variant 3) plus: periodic random edge removal at rate 0.5% per 50 ticks
- Or: user-interactive fault injection (click to kill a zone)
- Fault-tolerant tuning: μ = 1.5–1.8 preserves redundant paths vs. μ = 2.5+ produces Steiner minimum tree (zero redundancy, maximum efficiency, no rerouting)
- Observable metric: count connected components after fault → display graph health
- Render: edge width = D_ij, animate changes as smooth width interpolation over 10 ticks

**Motion character:** Static periods punctuated by dynamic rerouting events. High drama when fault is injected. Complexity rank: **event-driven, high drama on fault, quiet otherwise**.

**Novelty tier:** Mid-obscure. Tero's original paper discusses fault-tolerance analysis; adaptive repair after fault injection is documented in design applications (fault-tolerant network design via physarum, ResearchGate 221007530) but not widely prototyped as a generative animation.

**Sources:**
- Tero et al. 2010, *Science* 327:439
- ResearchGate 221007530: "Design of fault tolerant networks with agent-based simulation of Physarum polycephalum"
- Physarum machines imitating Roman road network: *Scientific Reports* (2017)

---

## 10. Contagion / Infection Wave Physarum

**Description:** Sage Jenson's experimental extension: a subset of agents become "infected" and lay a second-channel trail. Any normal agent whose sensor samples high infected-trail concentration becomes infected itself. The infection front propagates through the network like a phase transition.

**On the glyph:** Start with 0.1% infected agents seeded at one terminal. Watch the infection wave travel through formed veins — it follows the physarum network exactly, revealing its topology. The wave speed reveals structural information about vein connectivity. Can be made cyclic: infected agents recover after N ticks, producing repeating wave pulses.

**Implementation primitives:**
- Boolean `infected[agentIdx]` (or float for gradual infection)
- Infected agents deposit to both normal trail and infected trail channel
- Infection check per tick: `if (infectedTrail[sensorPos] > threshold) { infected[i] = true }`
- Recovery: after `infectionDuration` ticks, agents revert to normal (cyclic waves)
- Infected trail decays faster (0.80) than normal trail (0.90) → wave front is sharp, not diffuse
- No additional grid cost if using spare trail texture channels
- CPU: identical to baseline plus one boolean array

**Motion character:** Traveling wave with sharp front. After initial network forms, infection propagates in ~50–100 ticks, then recovers. With cycling, produces repeating pulse waves with period = recovery_duration + propagation_time. Complexity rank: **low individual tick complexity, high narrative drama**.

**Novelty tier:** Mid-obscure. Documented by Sage Jenson as an experimental extension ("contagion behavior" in her writeup) but not widely replicated or extended. Cyclic recovery variant appears to be original.

**Sources:**
- Sage Jenson physarum writeup (cargocollective.com/sagejenson/physarum) — contagion mechanism
- Jones 2010 — underlying model
- Adamatzky's slime mold electronic oscillators (arxiv 1403.7350) — conceptual inspiration for cyclic wave behavior

---

## 11. Physarum with Position-Dependent Parameter Fields

**Description:** Instead of global uniform parameters, the simulation environment carries spatial fields that modulate agent behavior: a "viscosity" map (slows step size), a "diffusion" map (local decay rate), and/or a "deposit" map. These fields can be initialized from the SDF gradient, from the glyph's stroke weight, or from a procedural noise field.

**On the glyph:** Map SDF distance to viscosity: agents near the glyph boundary move slower, agents in open interior move fast. Or map a noise texture to local decay rates — creating patches of "sticky" and "slippery" territory. Veins concentrate in sticky zones and avoid slippery ones, generating asymmetric, non-uniform networks that respect the glyph's local geometry.

**Implementation primitives:**
- `viscosityField[w][h]`: step_size_i = SS * viscosityField[agent_pos], initialized from noise or SDF
- `decayField[w][h]`: per-pixel decay applied during trail update instead of global decay constant
- `depositField[w][h]`: deposit_amount_i = DA * depositField[agent_pos]
- All three fields are pre-computed once; no per-tick overhead beyond a field lookup
- SDF-derived viscosity: `v = 0.3 + 0.7 * (sdf[x][y] / maxSdfDist)` — faster in center
- Noise-derived decay: Perlin noise mapped to range [0.85, 0.97]
- CPU cost: negligible additional cost vs. baseline

**Motion character:** Similar formation trajectory to baseline, but resulting networks reflect the spatial heterogeneity of the parameter fields. Visually richer vein distributions. Complexity rank: **medium transient, low steady-state** but spatially more interesting than baseline.

**Novelty tier:** Mid-obscure. Jones 2010 mentions parameter-dependent behavior; variable-decay environments are referenced in implementation writeups (decay field from greyscale image). Applying SDF-gradient-derived parameter fields to a glyph canvas is novel application.

**Sources:**
- Jones 2010 (PubMed 20067403) — parameter-dependent variants section
- jbaker.graphics physarum writeup — variable environment discussion
- Sage Jenson writeup — configurable parameter space

---

## 12. Physarum + DLA Hybrid (Diffusion-Limited Aggregation Seeding)

**Description:** Run DLA inside the SDF-masked glyph first, producing a fractal tree aggregate. Then seed physarum agents along the DLA cluster boundary. The DLA skeleton acts as a pre-built highway infrastructure; physarum agents connect DLA branch tips with dynamic vein networks, bridging the fractal structure.

**On the glyph:** DLA produces a fractal branching tree filling the glyph. Physarum agents, seeded on the DLA surface, form organic vein connections between DLA terminals — creating a two-scale structure: DLA's crisp fractal backbone + physarum's soft, dynamic vein mesh. Since kol-sketch already has DLA as a prototype, this is a composition primitive.

**Implementation primitives:**
- Run DLA to ~10,000 particles inside SDF mask (existing prototype)
- Extract DLA cluster boundary pixels: all particles with at least one non-DLA neighbor
- Seed physarum agents on boundary pixels with random headings
- Pre-deposit trail at DLA particle positions: `trailField[DLA_x][DLA_y] = MAX_TRAIL`
- Run physarum normally — agents are attracted to the DLA-seeded trail from the start
- DLA structure acts as permanent high-trail scaffold; physarum builds bridges between branches
- The DLA layer can fade (slow decay) while physarum layer evolves — transition from fractal to organic

**Motion character:** Two-phase: DLA phase (crisp, geometric, branching) followed by physarum phase (soft, organic, networking). The handoff between phases is visually dramatic. Complexity rank: **very high transient, medium steady-state**.

**Novelty tier:** Esoteric. eCAADe 2018 paper references physarum+DLA as a hybrid strategy; explicit implementation in a glyph canvas appears to be unexplored. Direct composition with an existing DLA prototype makes this immediately tractable.

**Sources:**
- eCAADe 2018: "Biological Computation of Physarum From DLA to spatial adaptive Voronoi"
- Jones 2010 — physarum agent layer
- jasonwebb/morphogenesis-resources (GitHub) — DLA and physarum as adjacent morphogenesis techniques

---

## Top Picks for Prototyping

**Build these first, in this order:**

1. **Oscillatory Peristaltic Physarum (variant 4)** — one-line change to baseline deposits (`DA * (0.5 + 0.5 * sin(phase))`), near-zero implementation cost, adds permanent animation to an otherwise static steady-state. Highest aesthetic payoff per line of code. Phase coupling → synchronization → traveling wave across the glyph. Nothing like it in the existing 15 prototypes.

2. **Directed Chemotaxis / Food-Source Physarum (variant 2)** — adds a second grid layer and a blended sensor; ~50 lines of new code on top of the existing GPU physarum base. Produces topologically meaningful veins that mirror the glyph skeleton — strong narrative connection between algorithm behavior and letterform. Directly inspired by the Tero 2010 Tokyo railway result.

3. **Multi-Species Competitive Physarum (variant 1)** — requires N trail textures but reuses all agent logic. The competing-species territorial dynamics are visually distinct from anything in the current prototype gallery. The interspecies boundary behavior at SDF edges is genuinely novel territory.

4. **Physarum + DLA Hybrid (variant 12)** — highest uniqueness, builds directly on the existing DLA prototype. The two-phase transition (DLA → physarum bridging) would be the most visually dramatic prototype in the gallery. Implementation is compositional: seed physarum trail field from DLA output and run.

---

*Sources referenced throughout:*
- [Jones 2010 — PubMed 20067403](https://pubmed.ncbi.nlm.nih.gov/20067403/)
- [Tero et al. 2010 — Science 327:439](https://www.science.org/doi/10.1126/science.1177894)
- [Sage Jenson physarum writeup](https://cargocollective.com/sagejenson/physarum)
- [Adamatzky 2010, Physarum Machines](https://www.amazon.com/Physarum-Machines-Computers-Scientific-Nonlinear/dp/9814327581)
- [Adamatzky (ed.) 2016, Advances in Physarum Machines](https://gwern.net/doc/cs/computable/2016-adamatzky-advancesinphysarummachines.pdf)
- [fogleman/physarum — GitHub](https://github.com/fogleman/physarum)
- [jbaker.graphics physarum writeup](https://jbaker.graphics/writings/physarum.html)
- [Softology blog — Physarum Simulations (2019)](https://softologyblog.wordpress.com/2019/04/11/physarum-simulations/)
- [Alim et al. 2013 PNAS — peristalsis](https://pmc.ncbi.nlm.nih.gov/articles/PMC3746869/)
- [Boussard et al. 2019 — slime mould memory](https://royalsocietypublishing.org/doi/10.1098/rstb.2018.0368)
- [arxiv 2305.12244 — Vein Networks in Physarum](https://arxiv.org/abs/2305.12244)
- [arxiv 2103.00172 — Survey on Physarum intelligent behaviour](https://arxiv.org/pdf/2103.00172)
- [jasonwebb/morphogenesis-resources](https://github.com/jasonwebb/morphogenesis-resources)
