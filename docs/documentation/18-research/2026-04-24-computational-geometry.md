---
title: "Computational Geometry: Advanced Techniques for SDF-Masked Glyph Animation"
type: reference
status: archived
updated: 2026-04-24
description: "Computational geometry: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-computational-geometry
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/computational-geometry.md
---

# Computational Geometry: Advanced Techniques for SDF-Masked Glyph Animation

**Context:** kol-sketch — generative vector motion inside an SDF-masked TG Gullhamrar glyph. Existing prototypes cover vanilla Lloyd/CVT, quadtree subdivision, DLA, space colonization, Boids, front-pack, d3-force/SDF, Gray-Scott, L-systems, Clifford, Hobbs flow, and differential curve growth. This round targets esoteric CG variants with strong time-evolution potential.

---

## 1. Straight Skeleton + Animated Inward Offsetting

**Description:** The straight skeleton of a polygon is the locus of wavefront vertices as polygon edges shrink inward at unit speed — a tree-like structure of straight-line segments encoding the shape's "roof plan."

**Core definition:** Simulate simultaneous inward edge motion. Vertices trace angular bisectors; when two wavefront edges collide, a skeleton arc is emitted. Result: a planar straight-line graph inscribed in the polygon, with faces in bijection with input edges.

**Glyph application:** Compute the straight skeleton of the SDF-masked glyph outline. Replay the shrinking wavefront over time — the glyph collapses inward along its own geometry, emitting skeleton arcs as visual trails. At t=0 you see the full letterform; at t=1 only the skeleton spine remains. The offset polygons at each timestep form the animated contours. Weighted straight skeleton (per-edge speeds) lets thick strokes shrink faster than thin ones — differentiated collapse matching the glyph's stroke weight.

**Implementation primitives:**
- Data structure: halfedge DCEL for skeleton faces; priority queue of collapse events (O(n log n) average for simple polygons, O(n²) worst case for polygons with many reflex vertices)
- JS: `straight-skeleton` npm (CGAL WASM wrapper, MIT). API: `SkeletonBuilder.buildFromGeoJSON(geoJsonPolygon)` → `{ vertices, polygons }`. Vertices carry a `time` field — replay by filtering `t < tCurrent`.
- For animated offsetting: pre-compute full skeleton, then step `t` each frame and clip skeleton faces at `t`. Or use CGAL's `Polygon_offset_builder_2` at multiple `t` values offline, import as SVG path sequence.
- Relationship to SDF: the skeleton is the *ridgeline* of the SDF surface (where the SDF gradient is discontinuous). Not the same as the medial axis — skeleton uses straight bisectors; medial axis uses parabolic arcs for curved boundaries.

**Motion character:** Inherently time-evolving. The offset parameter `t` drives continuous inward collapse. The skeleton tree is a static structure; *traversal* order of its arcs (root→leaves or leaves→root) gives different growth/decay feels. Driving `t` forward = glyph consuming itself. Reversing = glyph crystallizing from its spine outward.

**Novelty tier:** Mid-obscure in CG, essentially unknown in creative coding. No existing kol-sketch prototype touches it.

**Sources:**
- [CGAL 2D Straight Skeleton User Manual](https://doc.cgal.org/latest/Straight_skeleton_2/index.html)
- [straight-skeleton npm / GitHub (CGAL WASM)](https://github.com/StrandedKitty/straight-skeleton)
- [New in CGAL: Weighted Straight Skeletons (2023)](https://www.cgal.org/2023/05/09/improved_straight_skeleton/)
- de Berg et al., *Computational Geometry* 3rd ed., Ch. 7 (Voronoi + bisectors background)

---

## 2. Medial Axis as Animated Growth Skeleton

**Description:** The medial axis of a shape is the set of centers of all maximally inscribed discs. It is the exact ridgeline of the SDF surface — the set of points where the SDF gradient field is multi-valued.

**Core definition:** For polygon P, the medial axis is a subset of the generalized Voronoi diagram of the boundary curves (edges and vertices). Interior medial axis branches correspond to disc centers touching two boundary features simultaneously.

**Glyph application:** The SDF of the glyph is already computed per-pixel in the shader. The medial axis lives exactly where the pixel's nearest boundary point is non-unique. Extract it via Voronoi of densely sampled boundary points, pruning short branches by inscribed-disc radius threshold. Animate growth from the skeleton outward: seed particles on the medial axis, let them diffuse outward constrained by `SDF(x,y) > r` — organic cell-fill radiating from the letterform's spine. Alternatively, animate the inscription radius `r` from 0 → max, revealing the skeleton as a progressive "peeling" of the shape.

**Implementation primitives:**
- Approximate extraction: sample glyph boundary at ~500 points, run `d3-delaunay` Delaunay triangulation on samples + interior random points, filter Voronoi edges whose dual Delaunay edge straddles the boundary → medial axis approximation. O(n log n).
- Better: discrete GPU approach — for each pixel, find 2 nearest boundary samples; pixels with tied distances land on the medial axis (within 1px).
- SDF relationship: MAT radius function r(x) = SDF(x). The shape is fully reconstructable from MAT + radii. Pruning branches where r is small relative to branch length removes noise from discretization.
- For animation: parameterize skeleton nodes by their `r` value (time of creation in a ball-growing process). Reveal nodes in order of increasing `r`.

**Motion character:** Time-evolving via the `r` sweep or particle diffusion. Distinct from space colonization: growth is structurally predetermined by the shape, not stochastic.

**Novelty tier:** The SDF–MAT relationship is well-known in academia; the animated extraction-as-motion approach is mid-obscure in creative coding.

**Sources:**
- [Quasi-Medial Distance Field (Q-MDF), arXiv 2410.17774](https://arxiv.org/html/2410.17774v1)
- [Voronoi-Based Medial Axis Approximation (Springer)](https://link.springer.com/chapter/10.1007/978-3-642-41905-8_9)
- [d3-delaunay GitHub](https://github.com/d3/d3-delaunay) — Voronoi extraction primitives
- de Berg et al., Ch. 7 — Voronoi of line segments as medial axis

---

## 3. Power Diagram (Laguerre–Voronoi) with Animating Weights

**Description:** Replace Euclidean distance with *power distance* `pow(d(x,c),2) − r²`. Each site `(c, r)` is a weighted circle; cells are the regions of minimal power distance. Cell boundaries are straight lines (unlike Apollonius curves), making it a practical weighted tessellation.

**Core definition:** Site `i` owns point `x` if `|x−cᵢ|² − rᵢ² < |x−cⱼ|² − rⱼ²` for all `j≠i`. Dual = weighted Delaunay triangulation. Reduces to standard Voronoi when all `rᵢ = 0`.

**Glyph application:** Seed ~80 sites randomly inside the SDF mask. Animate `rᵢ(t)` independently — sinusoidal, noise-driven, or coupled to neighbor distances. Cells breathe, expand, collapse as weights shift. Sites whose circles overlap produce smaller cells; dominant sites swallow neighbors. Constrain rendering to `SDF(x,y) > 0`. At steady state this resembles a living tissue cross-section. Can model competitive growth: cells with high `rᵢ` are "stronger" and expand.

**Implementation primitives:**
- Data structure: lift each 2D site `(cᵢ, rᵢ)` to 3D point `(cᵢ.x, cᵢ.y, |cᵢ|² − rᵢ²)`, compute 3D convex hull, project lower envelope back to 2D → power diagram. O(n log n).
- JS: [`d3-weighted-voronoi`](https://github.com/Kcnarf/d3-weighted-voronoi) — direct 2D additive weighted Voronoi (power diagram). Companion [`d3-voronoi-map`](https://github.com/Kcnarf/d3-voronoi-map) adds area-targeting Lloyd iterations.
- Alternatively: [Jason Davies interactive demo](https://www.jasondavies.com/power-diagram/) source as reference implementation.
- Per-frame: recompute diagram with updated `rᵢ` values. At 80 sites this is sub-millisecond.

**Motion character:** Continuously time-evolving. Drive `rᵢ` with simplex noise per site, or couple weight to local SDF value (thicker glyph regions get larger cells), or use Lotka–Volterra dynamics between adjacent cell weights. Intrinsically smooth if weights change smoothly; topology changes (cell birth/death) produce visible discontinuities that read as dramatic events.

**Novelty tier:** Mid-obscure. Power diagrams appear in materials science and logistics; animated weight-driven variants in creative coding are rare.

**Sources:**
- [Aurenhammer 1987 — Power Diagrams: Properties, Algorithms and Applications (JHU)](https://www.cs.jhu.edu/~misha/Spring16/Aurenhammer87.pdf)
- [d3-weighted-voronoi GitHub](https://github.com/Kcnarf/d3-weighted-voronoi)
- [Jason Davies interactive power diagram](https://www.jasondavies.com/power-diagram/)
- de Berg et al., Ch. 7, §7.4 — weighted Voronoi background

---

## 4. Alpha-Shape Parameter Sweep (Contraction / Crystallization)

**Description:** An α-shape is a piecewise-linear curve bounding the "α-complex" — the subcomplex of the Delaunay triangulation retaining only simplices whose circumradius ≤ 1/α. At α→0, the alpha shape is the convex hull; at α→∞, it degenerates to the point set itself.

**Core definition:** For a Delaunay triangulation of point set S, include triangle T in the α-complex iff its circumradius ≤ 1/α. The boundary of the resulting simplicial complex is the α-shape.

**Glyph application:** Fill the SDF mask with ~300 random interior points. Compute their Delaunay triangulation (one-time). Animate `α` from 0 (convex hull enclosing all points) upward — the shape contracts, holes appear, the boundary shreds into archipelagos, then dissolves to isolated points. The glyph *erodes* from the outside in. Reverse sweep (high→low α) = glyph crystallizing from discrete particles. The Delaunay structure can be pre-computed; each frame just re-evaluates the circumradius threshold.

**Implementation primitives:**
- One Delaunay triangulation (O(n log n) via `d3-delaunay`) then per-frame filter edges by circumradius vs current `1/α`.
- JS: [`alpha-complex`](https://github.com/mikolalysenko/alpha-complex) (Mikola Lysenko, npm `alpha-complex`) — returns the filtered edge list directly.
- Animation loop: each frame, increment `α`, recompute filtered edge set, render. ~60fps feasible at n=500.
- For SDF masking: after computing alpha-complex edges, clip against `SDF(x,y) > 0` before rendering.

**Motion character:** Time-evolving via `α` sweep. Static single-pass per α value, but the sweep across frames is the animation. Combine with particle drift (jitter point positions slowly) for organic texture on top of the topological evolution.

**Novelty tier:** Well-known in computational geometry; essentially unseen in creative coding / generative art despite the obvious animation affordance.

**Sources:**
- [CGAL 2D Alpha Shapes User Manual](https://doc.cgal.org/latest/Alpha_shapes_2/index.html)
- [Edelsbrunner et al. 2010 Alpha Shapes Survey (Stanford)](http://scroll.stanford.edu/courses/cs268-11-spring/handouts/AlphaShapes/2010-B-01-AlphaShapes.pdf)
- [alpha-complex npm / GitHub](https://github.com/mikolalysenko/alpha-complex)
- [CGAL alpha_shapes_2 reference](https://doc.cgal.org/latest/Alpha_shapes_2/)

---

## 5. Apollonius Diagram (Additively Weighted Voronoi)

**Description:** Voronoi diagram where the distance from a point to a site is `|x−cᵢ| − wᵢ` (Euclidean distance *minus* additive weight). Unlike power diagrams, cell boundaries are arcs of hyperbolas and parabolas — genuinely curved.

**Core definition:** Site `i` owns point `x` if `|x−cᵢ| − wᵢ < |x−cⱼ| − wⱼ` for all `j≠i`. If `wᵢ = rᵢ`, this is the Voronoi diagram of circles — equivalent to the wavefront distance. A site with large weight `wᵢ` "starts closer" and claims more territory.

**Glyph application:** Sites with weights growing over time simulate expanding circular wavefronts from seed points inside the glyph. The Apollonius diagram shows *who owns what territory* at each instant in a multi-source wave propagation. Sites near thick glyph regions can be seeded with higher initial weights. The parabolic/hyperbolic cell boundaries produce markedly different visual texture than the straight-edged power diagram — organic, lens-shaped cells.

**Implementation primitives:**
- CGAL C++ `Apollonius_graph_2` — dynamic insertions/deletions, O(n log n) expected. No production JS port exists; must either use CGAL via WASM compilation or approximate with a rasterized distance-field approach (compute per-pixel `|x−cᵢ| − wᵢ` for each site, take argmin).
- Raster approximation: GPU fragment shader or CPU ImageData loop at canvas resolution. For n≤50 sites and 800px canvas: ~3M comparisons per frame, feasible in a worker thread or WebGL.
- Alternative: treat as multi-source BFS on a grid where each source `i` starts at wave time `−wᵢ`. Use a priority queue (Dijkstra-style). O(W·H·log(W·H)) for WxH canvas.

**Motion character:** Time-evolving when weights `wᵢ(t)` animate. The wavefront interpretation maps directly onto a physical simulation: seed points ignite at different times, expand at unit speed, compete for glyph interior. Terminal state = a partitioning of the glyph; the *process* = the animation.

**Novelty tier:** Esoteric in creative coding. CGAL documents it; essentially no JS creative-coding prior art.

**Sources:**
- [CGAL 2D Apollonius Graphs User Manual](https://doc.cgal.org/latest/Apollonius_graph_2/index.html)
- [Degeneracy Proof Predicates for Additively Weighted Voronoi (NYU)](https://cs.nyu.edu/media/publications/millman_david.pdf)
- [stla/Apollonius on GitHub](https://github.com/stla/Apollonius)
- de Berg et al., Ch. 7 — generalized Voronoi diagrams section

---

## 6. Hyperbolic Voronoi (Poincaré Disk Model)

**Description:** Voronoi diagram computed in the hyperbolic plane, visualized via the Poincaré disk conformal model. Bisectors are circular arcs orthogonal to the unit circle; cells near the disk boundary are exponentially compressed.

**Core definition:** In the Klein model, hyperbolic bisectors are straight lines (Euclidean hyperplanes), enabling reduction to a power diagram computation. Map Klein → Poincaré afterward. Cell boundaries in Poincaré coordinates become circular arcs.

**Glyph application:** Place the SDF-masked canvas inside the Poincaré disk. Seed sites with a Möbius-transformed grid. As sites drift toward the disk boundary, their cells compress dramatically — glyph strokes near the mask edge develop fractal-like pinching. Drive Möbius transform parameters over time: the entire tessellation flows hyperbolicly, creating non-Euclidean drift that no affine transform can replicate. The logarithmic compression near the boundary can be tuned to align with the glyph's thin strokes.

**Implementation primitives:**
- Key reduction: compute power diagram in Klein model (standard `d3-weighted-voronoi` or lifted convex hull), then apply the Klein→Poincaré mapping `(x,y) → (x,y)/(1+√(1−|p|²))`.
- Per frame: transform site positions by animated Möbius transform `f(z) = (az+b)/(cz+d)` with `|ad−bc|=1`, recompute power diagram, map to screen.
- Frank Nielsen's 2012 paper (arXiv 1210.8234) provides exact predicates.
- No ready JS library for hyperbolic Voronoi; composition of `d3-weighted-voronoi` + Möbius coordinate transforms is tractable.

**Motion character:** Time-evolving when Möbius parameters animate. The non-Euclidean geometry means small parameter changes produce dramatic visual flow near the disk boundary — high visual reward per parameter degree of freedom.

**Novelty tier:** Esoteric. Published algorithm exists but no creative-coding prior art in JS found.

**Sources:**
- [Nielsen & Nock 2009 — Hyperbolic Voronoi Diagrams Made Easy (arXiv:0903.3287)](https://arxiv.org/abs/0903.3287)
- [Nielsen 2012 — Hyperbolic Voronoi in Arbitrary Dimension (arXiv:1210.8234)](https://arxiv.org/pdf/1210.8234)
- [Hyperbolic Voronoi Poincaré Disk demo (YouTube)](https://www.youtube.com/watch?v=yejJS5lWGws)
- [d3-geo-voronoi](https://github.com/Fil/d3-geo-voronoi) — spherical Voronoi on S² as structural reference

---

## 7. Farthest-Point Voronoi Diagram

**Description:** The (n−1)th-order Voronoi diagram: each cell contains points for which a specific site is the *farthest* among all sites, not the nearest. Only convex-hull vertices of the site set have non-empty farthest-point cells.

**Core definition:** Site `i`'s farthest-point cell = `{x : |x−cᵢ| ≥ |x−cⱼ| ∀j≠i}`. The diagram is the dual of the farthest-point Delaunay triangulation (circumcircles contain all points). Only O(n) cells; the structure is sparse and convex.

**Glyph application:** Seed sites densely along the SDF boundary contour. Farthest-point cells expand *inward* from each boundary point, meeting at a spine that approximates the medial axis. Animate sites drifting along the boundary (parameterized arc-length motion): the internal spine topology changes combinatorially as sites cross each other. Each topological flip = a visible structural rearrangement of the interior. Encodes boundary-relative depth in a purely geometric way.

**Implementation primitives:**
- Compute farthest-point Delaunay triangulation by negating all coordinates and computing standard Delaunay on the convex hull sites. `d3-delaunay` wraps Delaunator, which gives the standard DT; farthest-point requires the upper convex hull of the lifted paraboloid.
- Alternative: use `d3-delaunay`'s `.hull` and invert the lifting step manually.
- O(n log n) construction. For n=200 boundary samples, near-instant per frame if sites move slowly.
- Render the dual edges of farthest-point DT as the diagram skeleton.

**Motion character:** Time-evolving when boundary sites animate along the glyph contour. Topology of the interior spine changes discretely as sites pass each other — a stochastic rearrangement engine driven by boundary motion.

**Novelty tier:** Esoteric in creative coding. de Berg et al. covers it; near-zero creative-coding prior art.

**Sources:**
- de Berg et al., *Computational Geometry* 3rd ed., Ch. 7 §7.4 — farthest-point Voronoi
- [Mastering Farthest-Point Voronoi Diagrams (numberanalytics.com)](https://www.numberanalytics.com/blog/farthest-point-voronoi-diagram-ultimate-guide)
- [d3-delaunay source — voronoi.js](https://github.com/d3/d3-delaunay/blob/main/src/voronoi.js) — nearest-point reference; farthest-point is the upper paraboloid dual
- [Voronoi Diagram Wikipedia §Farthest-point](https://en.wikipedia.org/wiki/Voronoi_diagram)

---

## 8. Delaunay-Dual Growth Skeleton (Circumcenter Traversal)

**Description:** Use the Delaunay triangulation's circumcenter graph as a spatial scaffold. Animate particle or signal propagation *along the dual Voronoi edges* from a seed point, simulating branching growth through the triangulation's topology.

**Core definition:** Given a Delaunay triangulation DT(S), each triangle's circumcenter is a Voronoi vertex. Adjacent triangles share a Voronoi edge. Propagate a BFS/DFS wavefront across triangles in circumcenter order, constrained to `SDF(circumcenter) > 0`. The traversal order defines a branching skeleton embedded in the glyph.

**Glyph application:** Scatter ~200 points inside the glyph mask. Triangulate. Pick one interior triangle as root; BFS outward, adding circumcenter edges to a visible skeleton one step per frame. The graph slowly fills the letterform with a vascular-looking tree. Because Delaunay maximizes minimum angles, the branches tend to be well-spaced and organic. Re-seeding from multiple roots (one per stroke of the letterform) produces parallel growth fronts that eventually merge.

**Implementation primitives:**
- `d3-delaunay`: `Delaunay.from(points)` → `.triangles` (triangle vertex indices), `.circumcenters` (Float64Array of circumcenter coords). BFS over triangle adjacency via `.neighbors(i)`.
- Per-frame: advance BFS by N steps, append new edges to a rendered path.
- O(n log n) construction; O(n) traversal total. Entirely in-browser.
- SDF gate: reject any circumcenter where `SDF(x,y) < threshold` — keeps growth inside the glyph.

**Motion character:** Continuously time-evolving. The BFS rate controls growth speed. Stochastic variant: weighted BFS (priority queue, weight = some noise function on each triangle) produces irregular branching patterns instead of wavefront-like rings.

**Novelty tier:** Mid-obscure. The dual traversal approach as animation primitive is not a standard technique; it emerges from combining known data structures creatively.

**Sources:**
- [d3-delaunay GitHub + API docs](https://github.com/d3/d3-delaunay)
- [The Delaunay's Dual — Mike Bostock Observable](https://observablehq.com/@mbostock/the-delaunays-dual)
- [Voronoi Skeletons: Theory and Applications (Utah SCI)](https://www.sci.utah.edu/~gerig/CS7960-S2010/handouts/voronoi.pdf)
- de Berg et al., Ch. 9 — Delaunay triangulations and their duals

---

## 9. CVT with Time-Varying Density Field

**Description:** Centroidal Voronoi Tessellation where the density function `ρ(x,y,t)` evolves over time. Lloyd iterations drive sites toward density-weighted centroids of their cells — but as `ρ` shifts, the steady-state target moves, producing continuous site drift.

**Core definition:** Minimize energy `E = Σᵢ ∫_{Vᵢ} ρ(x) |x−cᵢ|² dx`. Lloyd step: move each site to the density-weighted centroid of its cell. Iterate. With static `ρ`, converges to CVT. With animated `ρ`, sites chase a moving target — never converging, perpetually reorganizing.

**Glyph application:** Use `SDF(x,y)` as a base density (high density inside the glyph, zero outside — sites stay masked). Layer a travelling wave or a perlin-noise density field on top. As the wave sweeps through, sites cluster in high-density regions, producing visible ripple bands of cell-size variation. The Voronoi tessellation visibly tracks the density wave. This is distinct from vanilla Lloyd because the density field itself is the animation driver.

**Implementation primitives:**
- Existing prototype covers vanilla Lloyd — this extension requires a non-uniform density evaluator in the centroid computation step.
- Centroid integral approximated by Monte Carlo: for each Voronoi cell, sample M random interior points, weight by `ρ(x,y,t)`, compute weighted mean. O(M·n) per Lloyd step.
- Or: rasterize `ρ` to canvas, use pixel-level centroid accumulation (as in Bostock's stippling notebook).
- Density field: animate Perlin noise octaves with `z = t * speed` as the time input.

**Motion character:** Continuously time-evolving, non-converging. The dynamic density field prevents stabilization — sites perpetually reorganize, producing fluid collective motion.

**Novelty tier:** Well-known CVT algorithm; animated density field as driver is mid-obscure and not in kol-sketch yet.

**Sources:**
- [Fast Methods for Computing CVT (UCI)](https://www.math.uci.edu/~chenlong/Papers/CVT.pdf)
- [Voronoi Stippling — Mike Bostock Observable](https://observablehq.com/@mbostock/voronoi-stippling) (density-weighted Lloyd implementation)
- [CVT Wikipedia](https://en.wikipedia.org/wiki/Centroidal_Voronoi_tessellation)
- [Centroidal Voronoi Tessellations intro (USC Burkardt)](https://people.math.sc.edu/Burkardt/classes/urop_2016/burns.pdf)

---

## 10. Minkowski Sum Offset Morphology

**Description:** The Minkowski sum `P ⊕ D` of polygon `P` and structuring element `D` computes the offset of `P` by `D`. Animating the shape of `D` over time morphs the offset contour — not a uniform expansion but a directional, shape-dependent dilation.

**Core definition:** `P ⊕ D = {p+d | p∈P, d∈D}`. For convex `D`, the boundary of `P⊕D` is the Minkowski sum of the boundary edges, sorted by normal direction. For non-convex `D`, decompose into convex pieces and union.

**Glyph application:** Take the SDF glyph outline as `P`. Animate `D` as a small rotating ellipse, star, or fractal boundary. Each frame, `P ⊕ D(t)` produces a different offset contour with directional "fins" or "spikes" that rotate as `D` rotates. The offset sequences produce pulsing, asymmetric halos around the letterform. Inward Minkowski difference (`P ⊖ D`) erodes the glyph. Alternating dilation and erosion = morphological oscillation.

**Implementation primitives:**
- For convex `D`: merge boundary edge vectors of P and D sorted by angle, run Graham scan. O((m+n)log(m+n)).
- JS: `polybooljs` for polygon union after decomposition; or use `flatten-js` (npm `@flatten-js/core`) for segment-level geometry.
- Simpler: approximate with SDF dilation — `P⊕disk(r)` = `{x : SDF_P(x) > -r}`. For non-circular `D`, convolve SDF with `D`'s indicator function (expensive but correct).
- CGAL `Minkowski_sum_2` via WASM for exact computation.

**Motion character:** Time-evolving when `D` shape/orientation/size animates. Morphological oscillation (erode/dilate cycle) is a natural animation loop. The non-uniform offset produces qualitatively different motion than Lloyd or DLA.

**Novelty tier:** Mid-obscure as animation primitive. Minkowski sums are textbook but animated morphological sequences in creative coding are rare.

**Sources:**
- [CGAL 2D Minkowski Sums User Manual](https://doc.cgal.org/latest/Minkowski_sum_2/index.html)
- [Minkowski sum of convex polygons (cp-algorithms.com)](https://cp-algorithms.com/geometry/minkowski.html)
- [Exact and approximate construction of offset polygons (ScienceDirect)](https://www.sciencedirect.com/science/article/abs/pii/S0010448507000279)
- de Berg et al., Ch. 13 — robot motion planning via Minkowski sums

---

## Top Picks for Prototyping

Ranked by time-evolution quality, implementation tractability in JS, and visual distinctiveness from existing kol-sketch prototypes.

### 1. Straight Skeleton + Inward Wavefront (Technique 1)
The collapse-and-crystallize motion is structurally bound to the glyph's exact geometry. The `straight-skeleton` npm (CGAL WASM) means no algorithm implementation required. Drive `t` forward/backward for opposite aesthetics. The weighted variant ties shrink rate to stroke weight — directly relevant to TG Gullhamrar's variable-width strokes. Build this first.

### 2. Power Diagram with Noise-Driven Weight Animation (Technique 3)
Straight-line cells, no curved arcs, so `d3-weighted-voronoi` handles it entirely. Wire each site's weight to a Simplex noise value that evolves over time. The resulting cellular breathing is visually distinct from anything in kol-sketch. Mask to SDF. Build this second — it's the fastest to prototype.

### 3. Alpha-Shape Sweep (Technique 4)
Single Delaunay triangulation up front; each frame is just a threshold filter. The topological erosion — convex hull shredding down to a point cloud — is cinematically clean and conceptually simple. Reverse the sweep for particle-to-glyph crystallization. Build third.

### 4. Apollonius Diagram (Multi-Source Wavefront Competition) (Technique 5)
Highest visual novelty: curved cell boundaries, competitive wavefront dynamics. No JS library, but a raster GPU implementation is a WebGL fragment shader of ~30 lines. Four or five competing sources inside the glyph create dramatic territorial competition. Most work of the four picks, but the most exotic result.
