---
title: "Stochastic Growth & Random Aggregation"
type: reference
status: archived
updated: 2026-04-24
description: "Stochastic growth: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-stochastic-growth
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/stochastic-growth.md
---

# Stochastic Growth & Random Aggregation
## Research Round 2 — kol-sketch generative prototype candidates

> Context: SDF-masked TG Gullhamrar glyph canvas. Vanilla DLA already prototyped. Goal: fractal, growing, layerable, zoomable letterforms that feel alive.

---

## 1. Eden Growth Model (Variants A/B)

**One-line:** Tumor-growth model — perimeter sites chosen uniformly at random, growth is compact not fractal.

**Update rule:** Maintain a set *P* of all boundary pixels (4- or 8-connected neighbors of occupied cells that are themselves unoccupied). Each tick: pick one element of *P* uniformly at random, occupy it, update *P*. Variant B weights candidates by their local aperture angle — exposed sites grow faster, shadowed concavities slower.

**On the glyph canvas:** Seed a single pixel somewhere inside the SDF > 0 region. Restrict *P* to pixels where SDF > 0. The boundary front advances outward until it reaches the SDF zero-set, tracing the letterform silhouette as a compact blob growing from a single nucleus. Run two seeds simultaneously from opposite sides of a stroke to watch them collide.

**Implementation primitives:**
- Data structure: `Set<pixelIndex>` for the perimeter; O(1) random selection via index array kept in sync.
- Per-frame budget: ~200–500 additions at 60fps keeps it visually legible.
- Rejection rule: candidate pixel must satisfy `sdf(x,y) > 0`.
- Neighborhood: 4-connected square lattice (less anisotropy artifact than 8-connected on diagonal strokes).

**Motion character:** Compact, rounded blob — not fractal. Surface is rough with KPZ-class scaling (β = 1/3, α = 1/2). Looks like a spreading stain or tissue growing to fill a mold. Strikingly different from DLA: no branching, no voids, fills completely. The **surface** is the action — interior is featureless.

**Visual difference from DLA:** DLA is dendritic and porous; Eden is a solid advancing front with a bumpy, correlated-rough perimeter. Think "ink drop spreading" vs "frost crystal."

**Sources:**
- Eden, M. (1961). "A two-dimensional growth process." *Proc. 4th Berkeley Symposium on Mathematical Statistics and Probability*, vol. 4, pp. 223–239.
- Meakin, P. (1998). *Fractals, Scaling and Growth Far from Equilibrium*. Cambridge University Press. (Ch. 3 covers Eden variants and KPZ classification.)
- Kardar, M., Parisi, G., Zhang, Y.-C. (1986). "Dynamic Scaling of Growing Interfaces." *PRL* 56(9):889. (Eden belongs to KPZ universality class.)
- Family, F., Vicsek, T. (1985). "Scaling of the active zone in the Eden process." *J. Phys. A* 18:L75.

**Novelty tier:** Well-known in statistical physics. Rare in creative coding — most generative artists go straight to DLA and skip Eden entirely. **Mid-obscure in the creative-coding canon.**

---

## 2. Ballistic Deposition + Family-Vicsek Interface

**One-line:** Particles fall vertically and stick on first contact, building a rough surface that obeys Family-Vicsek dynamic scaling.

**Update rule:** Choose a random column x. Drop a particle from above; it sticks to the highest occupied site in column x **or** to any occupied neighbor at height h+1 that it passes (lateral overhang sticking). Height field h(x,t) grows; interface width W(L,t) ~ t^β for t < t_sat, ~ L^α for t > t_sat, with (β=1/3, α=1/2) — same KPZ class as Eden, but the morphology is porous with overhangs.

**On the glyph canvas:** Map the glyph's SDF to a deposition domain. The "fall direction" can be downward (gravity), radially inward from the glyph boundary, or along stroke normals. Height is measured inward from the SDF zero-set. The growing deposit fills the letterform from outside in, leaving a rough, stalactite-like textured interior that is visually distinct from the clean stroke outline.

**Implementation primitives:**
- Column array `h[x]` for height field on a 1D scan-line; extend to 2D by running deposition along every normal slice of the glyph.
- Per-frame: launch N = ~300 particles, each resolved in O(1).
- Stick rule: if neighbor at h[x-1] or h[x+1] is taller than h[x]+1, stick at that neighbor height (lateral sticking creates overhangs).
- Rejection: map column index back to glyph coordinates; reject if outside SDF > threshold.

**Motion character:** Porous, columnar, with lateral overhangs and voids. Surface is rough but statistically self-affine (not self-similar). Looks like frost, sediment, or a cross-section of a coral colony. Different from Eden: **porous interior** with spires, not a solid compact blob.

**Sources:**
- Meakin (1998), *Fractals, Scaling and Growth Far from Equilibrium*, Ch. 5 — extensive ballistic deposition treatment.
- Family & Vicsek (1985), J. Phys. A 18:L75 — original scaling relation.
- Vold, M.J. (1959). *J. Colloid Sci.* 14:168 — first ballistic deposition paper.

**Novelty tier:** Model is textbook. Applying it as a stroke-filling height-field inside a glyph is novel visual territory. **Mid-obscure as a creative-coding motion primitive.**

---

## 3. Invasion Percolation (Wilkinson-Willemsen 1983)

**One-line:** Fluid invades a porous medium by always choosing the weakest next boundary bond — grows a ramified, fractal cluster without a global threshold.

**Update rule:** Assign each lattice site a uniform random weight w ∈ [0,1] at initialization. Maintain a priority queue (min-heap) of boundary sites. Each step: pop the minimum-weight site from the heap, occupy it, push its unoccupied neighbors into the heap. Cluster grows deterministically-greedy on a frozen random landscape.

**On the glyph canvas:** Pre-generate a noise field (Perlin, blue noise, or white) over the pixel lattice. Seed at a point inside the glyph. Invasion percolates outward following the noise gradient, filling the glyph from low-resistance paths first. The result is a fractal river-network / vascular tree constrained to the stroke silhouette.

**Implementation primitives:**
- Data: `Float32Array` of random weights pre-generated once; `MinHeap` for boundary sites.
- Per-frame budget: pop K = 50–200 sites from the heap per tick.
- Rejection: site must satisfy `sdf(x,y) > 0`.
- Neighborhood: 4-connected; 8-connected produces more isotropic branches.
- Noise field: swap Perlin for a correlated noise texture (fractional Brownian motion) to control branch tortuosity.

**Motion character:** Fractal, ramified, self-similar — **similar to DLA visually but fundamentally different mechanistically** (no random walker; purely greedy on a frozen field). At criticality the cluster has fractal dimension D ≈ 1.89 (bond IP on square lattice). Branches are smoother and more deterministic-looking than DLA dendrites — more "river delta" than "lightning bolt."

**Sources:**
- Wilkinson, D., Willemsen, J.F. (1983). "Invasion percolation: a new form of percolation theory." *J. Phys. A* 16:3365.
- Grimmett, G. (1999). *Percolation* (2nd ed.). Springer-Verlag. (Standard reference.)
- Meakin (1998), Ch. 6 — IP fractal geometry.
- UIUC CSE tutorial: https://uiuc-cse.github.io/2014-01-30-cse/lessons/swc-invperc/tutorial.html

**Novelty tier:** Model is mid-obscure. Applying it inside a glyph as a "vascular fill" is **esoteric in creative coding context.**

---

## 4. Wilson's Algorithm / Loop-Erased Random Walk (LERW) — Uniform Spanning Tree

**One-line:** Generate a uniform spanning tree of the glyph's pixel lattice by running loop-erased random walks that coalesce into a single connected tree — every tree is equally likely.

**Update rule (Wilson 1996):**
1. Initialize T = {any one interior pixel}.
2. Pick any unvisited pixel v. Run a simple random walk from v.
3. Whenever the walk visits a pixel already in its own path, erase the loop formed (chronological loop erasure), continuing from the revisited point.
4. When the walk hits T, add the loop-erased path to T.
5. Repeat until all pixels are in T.

The resulting T is a spanning tree sampled uniformly from all 2^|E| spanning trees of the grid graph restricted to the SDF mask.

**On the glyph canvas:** The glyph's interior pixel graph (edges between 4-connected pixels where both satisfy SDF > 0) is the graph G. Wilson's algorithm grows a tree that fills the entire letterform — one connected root system, no cycles, guaranteed coverage. Run incrementally: add ~50–100 nodes per frame. The in-progress random walk draws a red tendril that wanders, erases loops, and suddenly snaps into the growing tree.

**Implementation primitives:**
- Graph: adjacency defined by SDF mask; no explicit edge list needed — neighbors computed on the fly.
- State: `inTree: Uint8Array`, `pathNext: Int32Array` (parent pointer for loop erasure).
- Walker: runs until it steps onto a pixel where `inTree[pixel] === 1`, then traces the path pointer chain to add to tree.
- Per-frame: complete ~5–20 full LERW paths per tick (each path terminates when it hits the tree).
- Visual: render tree edges as thin strokes; render the active random walk as a bright contrasting line.

**Motion character:** Maze-like branching tree that gradually fills the glyph. The live random walk is chaotic; the committed tree grows steadily in clean straight-ish branches. Acceleration effect: early growth is slow (tiny tree), late growth is fast (large target). **Completely different from DLA**: DLA grows from outside in and leaves fractal gaps; UST/LERW fills from inside out, covering every pixel exactly once.

**Sources:**
- Wilson, D.B. (1996). "Generating random spanning trees more quickly than the cover time." *STOC 1996*, pp. 296–303.
- Lawler, G., Schramm, O., Werner, W. (2004). "Conformal invariance of planar LERW and UST." *Ann. Prob.* 32(1B):939–995.
- Bostock, M. "Wilson's Algorithm" — https://gist.github.com/mbostock/11357811 (canonical canvas implementation)
- Bostock, M. "Visualizing Algorithms" — https://bost.ocks.org/mike/algorithms/ (animated explanation)

**Novelty tier:** LERW/UST is well-known to probabilists; **mid-obscure to unknown in creative-coding / generative-art circles.** The Bostock visualization is the only widely-shared implementation. Perfect fit for the gallery.

---

## 5. Stochastic Manna Sandpile (Self-Organized Criticality)

**One-line:** Grains drop onto a lattice; when a site accumulates ≥ 2 grains it topples stochastically to random neighbors — avalanches of all scales, power-law size distribution.

**Update rule (Manna 1991):**
- Each site stores a grain count z[i].
- Add one grain to a random interior site per time step.
- If z[i] ≥ 2 (threshold): topple. Transfer 2 grains from i to two randomly chosen neighbors (not necessarily both different). Repeat for any newly over-threshold sites until stable.
- Boundary: grains that leave the SDF mask are lost (dissipation).

**On the glyph canvas:** Drive the sandpile by dropping grains uniformly inside the glyph. Render sites as opacity proportional to grain count. When an avalanche fires, highlight the active region. Large avalanches occasionally sweep entire strokes; small ones flicker locally. The system self-organizes to criticality without tuning any parameter.

**Implementation primitives:**
- State: `Uint8Array` grain counts (0–3 sufficient; 2 triggers topple).
- Toppling queue: BFS from all active sites each frame.
- Per-frame: drop 1–5 grains, run toppling to completion (or cap at N=500 topples/frame for visual pacing).
- Rejection: toppled grains that land outside SDF > 0 are removed.
- Render: map grain count → color channel; active topple sites → bright flash.

**Motion character:** Mostly quiet with sudden cascading avalanches of power-law-distributed size. The glyph's silhouette acts as the boundary that causes non-trivial dissipation geometry — strokes feel like "drainage basins" for the sand. Nothing like DLA or Eden: **spatially punctuated rather than growing**.

**Sources:**
- Manna, S.S. (1991). "Two-state model of self-organized criticality." *J. Phys. A* 24:L363.
- Dhar, D. (1999). "The Abelian sandpile and related models." *Physica A* 263:4–25.
- Bak, P., Tang, C., Wiesenfeld, K. (1987). "Self-organized criticality." *PRL* 59:381.

**Novelty tier:** Sandpile SOC is moderately well-known. Manna's stochastic variant and its abelian structure is **mid-obscure. Using it as a glyph-driven animation primitive is genuinely esoteric.**

---

## 6. First-Passage Percolation (FPP) Geodesic Frontiers

**One-line:** Random edge weights on the lattice define a random metric; the ball of all points within time t from the seed grows as a fractal KPZ wavefront.

**Update rule (Hammersley-Welsh 1965):**
- Assign each edge (bond) of the pixel lattice an i.i.d. random weight τ_e ~ Exp(1) (or Uniform[0,1]).
- `T(x)` = minimum passage time from the seed to pixel x = length of the minimum-weight path.
- The FPP ball B(t) = {x : T(x) ≤ t} grows over time. Its boundary ∂B(t) is the "wavefront."
- Compute via Dijkstra from the seed (priority queue on T values).

**On the glyph canvas:** Seed at a glyph interior point. Restrict Dijkstra to pixels with SDF > 0. Animate B(t) as a flood-fill where the wavefront's shape is dictated entirely by the frozen random edge weights. Use SDF-modulated weights (lighter near stroke center, heavier near edges) to produce strokes that "fill from the spine outward" with a jagged, KPZ-rough wavefront.

**Implementation primitives:**
- Pre-generate: `Float32Array passageTime` via Dijkstra on the glyph graph; this runs once in O(N log N).
- Animate: each frame increment t by Δt, paint all pixels where `passageTime[i] ≤ t` as filled. The wavefront is the set of pixels where passageTime ∈ [t, t+Δt].
- Edge weights: resample per prototype instance for variety; or use fBm-correlated weights for smoother branching.
- Render: color by arrival time (heat map) or by local gradient direction (flow lines).

**Motion character:** The wavefront is a KPZ-class rough front (same universality, different provenance than Eden). Geodesics form a tree structure of "fastest paths" — visually like a time-lapse of wildfire spreading through irregular terrain. **Different from DLA**: continuous wavefront rather than isolated dendrites; different from Eden: wavefront shape is dictated by the pre-frozen random landscape, not by fresh randomness at each step.

**Sources:**
- Hammersley, J.M., Welsh, D.J.A. (1965). "First passage percolation." *J. Royal Stat. Soc. B* 27:305–315.
- Auffinger, A., Damron, M., Hanson, J. (2017). *50 Years of First-Passage Percolation*. AMS University Lecture Series 68.
- Meakin (1998), Ch. 6.

**Novelty tier:** FPP is a major research area in probability. Animating FPP geodesics on a glyph lattice as a growth visualization is **esoteric — no known prior art in creative coding.**

---

## 7. Lévy-Flight Aggregation (Generalized DLA)

**One-line:** Replace Brownian walkers in DLA with Lévy-flight walkers (step lengths drawn from a power-law distribution) — tunes the fractal dimension of the aggregate continuously.

**Update rule:**
- Like DLA but: at each step, the walker draws a jump length L from P(L) ~ L^{-α} (α ∈ (1,3)).
- The jump direction is uniform random. Jump to the landing site directly (teleport, not path-traced).
- On landing: if any 4-neighbor of the landing site is occupied AND the landing site is unoccupied → stick and spawn next walker. Otherwise continue walking.
- For α → 2: Lévy flight → Brownian motion → classical DLA (D_f ≈ 1.71).
- For α → 1: very long jumps; walkers bypass gaps; aggregate becomes denser, D_f increases toward 2.

**On the glyph canvas:** Walkers launch from the glyph boundary (SDF ≈ 0) and walk inward. Long Lévy jumps can skip over narrow strokes and land deep inside the glyph, producing a qualitatively different texture than standard DLA. Use α as an interactive parameter — drag to morph between "fractal dendrites" (α=2) and "filled crystalline" (α=1.2).

**Implementation primitives:**
- Draw Lévy step: `L = 1/pow(Math.random(), 1/(alpha-1))` clamped to canvas.
- Reject steps that land outside SDF > 0 (re-draw step direction, not length).
- Per-frame: 50–200 walker steps.
- Sticking: same bitmap check as DLA.

**Motion character:** Dendritic like DLA but with a tunable density. Low α → clusters have filled cores with fractal periphery. High α → sparser, longer-range branching. The teleportation property creates occasional "long-range infection" that jumps to far parts of the glyph, giving the growth an unnerving non-local quality. **Genuinely different from vanilla DLA** in both mechanism and result.

**Sources:**
- Meakin (1998), Ch. 4 — generalized DLA with non-Brownian walkers.
- Lévy, P. (1937). *Théorie de l'addition des variables aléatoires*. Gauthier-Villars.
- Brockmann, D. (2006). "Lévy flights in complex environments." *Supplement*.

**Novelty tier:** DLA variant — **mid-obscure to esoteric** depending on audience. Tunable α as an interactive control makes it novel as a generative primitive.

---

## 8. Fortuin-Kasteleyn Random Cluster Growth (Wolff Algorithm)

**One-line:** Grow a random cluster by adding neighbors with probability p = 1 - e^{-2J/kT} — the FK representation unifies Ising ferromagnetism, Potts, and bond percolation in one growth process.

**Update rule (Wolff 1989 single-cluster version):**
1. Pick a random seed pixel s inside the glyph.
2. Push s onto a stack. Mark s as "in cluster."
3. Pop a site x. For each 4-neighbor y: if y has the same "spin" (or in a pure percolation version: unconditionally), add bond (x,y) with probability p = 1 - exp(-2β). If the bond is added and y is not yet in cluster, push y.
4. Repeat until stack empty. The cluster is one FK cluster — flip all its spins / change its color.
5. Repeat from step 1 each frame to grow the colored cluster aggregate.

**On the glyph canvas:** Map glyph pixels to an Ising lattice. Initialize random ±1 spins. Each frame, grow one Wolff cluster (restricted to SDF > 0 pixels). Animate the cluster flipping — at T < T_c (below critical temperature), large correlated clusters span the glyph producing coherent domain stripes; at T = T_c, clusters are fractal (D_f = 91/48 in 2D Ising). The letterform becomes a dynamic magnetic domain map.

**Implementation primitives:**
- State: `Int8Array spin` (±1 per pixel).
- BFS/DFS stack for cluster growth.
- Bond probability p set by temperature parameter β.
- Per-frame: grow and flip 1–3 clusters; or grow continuously from multiple seeds.
- Render: map spin → two contrasting colors; cluster boundary → highlight.

**Motion character:** Correlated blob dynamics — not fractal at high temperature, fractal at criticality, striped at low temperature. At criticality the clusters are **statistically identical to percolation clusters at threshold** — scale-free, with a rough self-similar boundary. Different from all prior models: this is a thermodynamic equilibrium process (detailed balance satisfied), not a purely growth process.

**Sources:**
- Wolff, U. (1989). "Collective Monte Carlo updating for spin systems." *PRL* 62:361.
- Fortuin, C.M., Kasteleyn, P.W. (1972). "On the random-cluster model." *Physica* 57:536.
- Grimmett, G. (2006). *The Random-Cluster Model*. Springer. (Definitive reference.)
- Swendsen, R.H., Wang, J.-S. (1987). "Nonuniversal critical dynamics in Monte Carlo simulations." *PRL* 58:86.

**Novelty tier:** Well-known in statistical mechanics. **Esoteric in generative/creative-coding context.** Nobody is using Wolff cluster dynamics as a letterform animation.

---

## 9. Gaussian Free Field as Height Field — Contour Level Animation

**One-line:** Sample a discrete GFF on the glyph's pixel lattice; animate by sweeping a height threshold — contour lines are SLE(4) curves, level sets are conformally invariant.

**Update rule (GFF sampling):**
- The discrete GFF h: V → ℝ on graph G is the multivariate Gaussian with covariance matrix equal to the Green's function of the graph Laplacian: h ~ N(0, Δ_G^{-1}).
- In practice: solve Δ_G h = ξ where ξ ~ N(0,1) per vertex, using a sparse Cholesky factorization or iterative Gauss-Seidel.
- Animation: no per-frame stochastic update needed — sample h once. Then sweep a threshold θ from min(h) to max(h) over time, revealing the contour lines sequentially.
- For a growing-field version: add a drift h(t) = h_0 + t*grad to simulate the height field "rising."

**On the glyph canvas:** Glyph boundary (SDF = 0 pixels) provides Dirichlet boundary conditions (h = 0 on boundary). Interior is sampled from the GFF. The resulting height field has long-range correlations (log-covariance) producing large-scale undulations with fine-scale roughness. Contour lines at any level are fractal (Hausdorff dimension 3/2).

**Implementation primitives:**
- Solver: sparse conjugate gradient on the Laplacian restricted to glyph interior pixels.
- One-time cost: ~50–200ms for a 400×400 glyph; then pure texture animation.
- Animate: each frame, update threshold θ; recolor pixels by sign(h - θ).
- Enhance: sum multiple independent GFF samples at different scales for multi-scale roughness.

**Motion character:** Unlike all previous models, this is **not an iterative growth process** — it's a static field being revealed. The animation is a smooth scan through nested fractal level sets. Visually: ink washing up through a textured surface. The conformally-invariant property means the pattern respects the glyph's geometry naturally. **Nothing like DLA or Eden.**

**Sources:**
- Sheffield, S. (2007). "Gaussian free fields for mathematicians." *Probability Theory and Related Fields* 139:521–541.
- Schramm, O., Sheffield, S. (2009). "SLE and the free field: partition functions and couplings." *JAMS* 22(4):995–1054.
- Biskup, M. (2009). "Discrete Gaussian Free Field & scaling limits." UCLA PIMS lecture notes. https://www.math.ucla.edu/~biskup/PIMS/PDFs/lecture1.pdf

**Novelty tier:** GFF as a visual/animation primitive is **highly esoteric outside probability theory.** No known use in generative art. Highest research-to-implementation novelty ratio on this list.

---

## 10. Brownian Web — Coalescing Random Walk Forest

**One-line:** Launch one random walker per pixel (or per time step from every position); walkers coalesce on contact, forming a space-filling directed forest — the continuum limit is the Brownian web.

**Update rule:**
- Initialize N walkers, one per column (or sampled from interior pixels), each at position (x_i, 0) (or (x_i, y_i) for 2D spatial start).
- Each tick: each walker takes one step left or right with probability 1/2.
- If two walkers occupy the same site, they merge into one — one is killed, one continues.
- The aggregate of all paths (including merged histories) forms a directed forest.
- In the glyph version: walkers move along stroke normals or downward, merging on contact.

**On the glyph canvas:** Initialize one walker per pixel column of each stroke. Walkers drift across the stroke width, coalescing into a branching/merging river network. The resulting structure: many thin threads that merge into a few thick trunks — naturally traces the medial axis structure of the letterform. Render live paths as lines of decreasing opacity over time.

**Implementation primitives:**
- Walker array: `Float32Array x, y` for ~200–1000 walkers.
- Coalesce: each tick, after stepping, check if any two walkers are within 1px; merge by removing one.
- Per-frame: one step per walker; coalesce check O(N log N) with spatial hash.
- Visual: draw each walker's current segment; fade old segments.

**Motion character:** Converging threads forming a dendritic network — **visually opposite to DLA** (DLA diverges from a seed; Brownian web converges to coalescence nodes). The result looks like a river delta or neural branching. Long-range correlations from the coalescing dynamics produce macro-scale structure even from purely local rules.

**Sources:**
- Fontes, L.R.G., Isopi, M., Newman, C.M., Ravishankar, K. (2004). "The Brownian web: characterization and convergence." *Ann. Prob.* 32(4):2857–2883.
- Schertzer, E., Sun, R., Swart, J. (2017). "The Brownian web, the Brownian net, and their universality." https://arxiv.org/abs/1506.00724
- Tóth, B., Werner, W. (1998). "The true self-repelling motion." *Prob. Theory Rel. Fields* 111:375–452.

**Novelty tier:** Brownian web is a deep probabilistic object, nearly unknown outside research mathematics. **Fully esoteric as a creative-coding primitive.** Very high payoff if executed well.

---

## Top Picks for Prototyping

These four give maximal visual variety, zero overlap with existing prototypes, and have clear, manageable implementations:

### 1. Wilson's Algorithm / LERW → UST (Priority #1)
Best single prototype on the list. The live random walk + loop erasure + tree commitment is genuinely dramatic to watch. Bostock's gist is a working reference implementation. SDF masking is a one-line modification. Canvas fills with a perfect spanning tree of the glyph interior — every pixel visited exactly once. Build this first.

### 2. Invasion Percolation
Pre-generate a noise texture, run a min-heap flood from a seed. Visual result: fractal vascular branching that fills the glyph in a river-delta pattern. Mechanistically pure (no random walker at runtime), fast (O(N log N) total), and produces a different aesthetic from DLA (smoother, more deterministic-looking branches). SDF rejection is trivial.

### 3. Gaussian Free Field Level-Set Animation
Solve the Laplacian once (can be pre-baked offline), then animate a threshold sweep. The contour lines respect the glyph geometry due to Dirichlet BCs at the SDF boundary. Produces something that looks like iridescent interference fringes traveling through the letterform. Completely unlike all 15 existing prototypes in character.

### 4. Eden Model (Variant B with aperture weighting)
The compact-blob-growing-to-fill-the-glyph is a deceptively simple but visually compelling prototype. Seed from the stroke spines (SDF local maxima), watch the growth front advance to the glyph boundary. Add Variant B's aperture weighting to produce slightly irregular, tissue-like surfaces rather than perfectly smooth rounds. Fast, well-understood, and nothing in the current gallery looks like it.

---

*Sources consolidated:*
- Eden (1961), Eden growth model paper
- Meakin, P. (1998), *Fractals, Scaling and Growth Far from Equilibrium*, Cambridge UP
- Kardar, Parisi, Zhang (1986), PRL 56:889
- Family & Vicsek (1985), J. Phys. A 18:L75
- Wilson, D.B. (1996), STOC '96 pp. 296–303
- Wilkinson & Willemsen (1983), J. Phys. A 16:3365
- Grimmett, G. (1999), *Percolation*, Springer; (2006), *The Random-Cluster Model*, Springer
- Hammersley & Welsh (1965), J. Royal Stat. Soc. B 27:305
- Manna, S.S. (1991), J. Phys. A 24:L363
- Sheffield, S. (2007), Prob. Theory Rel. Fields 139:521
- Fontes et al. (2004), Ann. Prob. 32:2857
- Bostock, M., Wilson's Algorithm gist: https://gist.github.com/mbostock/11357811
- Bostock, M., Visualizing Algorithms: https://bost.ocks.org/mike/algorithms/
- Auffinger, Damron, Hanson (2017), *50 Years of First-Passage Percolation*, AMS
