---
title: "Generative Vector Motion Graphics — Letterform-Constrained Fills"
type: reference
status: archived
updated: 2026-04-24
description: "The first research log of the letterform piece, from which the 20 territory notes followed."
aliases:
  - 2026-04-24-generative-vector-motion
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/2026-04-24-generative-vector-motion.md
---

# Generative Vector Motion Graphics — Letterform-Constrained Fills

Research log, 2026-04-24. Foundation doc for the interactive letterform piece: a single glyph sits in an infinite canvas, orbits/rotates, and on trigger gets progressively filled with evolving vector geometry trapped inside the SDF-defined silhouette. Multiple triggers stack as layers that interact (additive, subtractive, life/death).

Reference aesthetic: David Jonathan Johnston's "Squishy Type" — Voronoi-ish cellular packing, central nodes, radial spokes, dotted boundary ring, dotted outline tracing the glyph. We already have a static one-frame proof using Felzenszwalb-Huttenlocher EDT + greedy variable-radius dart-throwing + sub-pixel SDF=0 sampling. The question now is: what lives and breathes inside the shape, and how do layers talk to each other?

## Table of Contents

1. [Vector generative algorithms, surveyed](#1-vector-generative-algorithms-surveyed)
   - 1.1 [Poisson-disc sampling (Bridson, variable-radius)](#11-poisson-disc-sampling-bridson-variable-radius)
   - 1.2 [Lloyd relaxation / Voronoi evolution](#12-lloyd-relaxation--voronoi-evolution)
   - 1.3 [Diffusion-limited aggregation (DLA)](#13-diffusion-limited-aggregation-dla)
   - 1.4 [Reaction-diffusion (Gray-Scott, FitzHugh-Nagumo)](#14-reaction-diffusion-gray-scott-fitzhugh-nagumo)
   - 1.5 [Differential growth / differential curve growth](#15-differential-growth--differential-curve-growth)
   - 1.6 [Space colonization (Runions)](#16-space-colonization-runions)
   - 1.7 [L-systems](#17-l-systems)
   - 1.8 [Lenia / Smoothlife / continuous CA](#18-lenia--smoothlife--continuous-ca)
   - 1.9 [Flow fields + particle advection](#19-flow-fields--particle-advection)
   - 1.10 [Strange attractors rendered as point clouds](#110-strange-attractors-rendered-as-point-clouds)
   - 1.11 [Quadtree / k-d-tree subdivision](#111-quadtree--k-d-tree-subdivision)
   - 1.12 [Superformula (Gielis)](#112-superformula-gielis)
   - 1.13 [Wang tiles and aperiodic tiling](#113-wang-tiles-and-aperiodic-tiling)
   - 1.14 [Boids / flocking](#114-boids--flocking)
   - 1.15 [Circle packing — front-propagation and gap-filling](#115-circle-packing--front-propagation-and-gap-filling)
2. [Generative fill inside a closed shape — who actually ships this](#2-generative-fill-inside-a-closed-shape--who-actually-ships-this)
3. [Multi-layer interaction — how composed behavior actually works](#3-multi-layer-interaction--how-composed-behavior-actually-works)
4. [Tech stack tradeoffs](#4-tech-stack-tradeoffs)
5. [Shortlist — ranked candidates for this project](#5-shortlist--ranked-candidates-for-this-project)
6. [Sources](#6-sources)

---

## 1. Vector generative algorithms, surveyed

For each: (a) what it does, (b) typical visual output, (c) fit for being masked/trapped inside a closed SDF-defined shape, (d) implementation complexity in JS/Canvas, (e) whether it supports "layers that interact".

The SDF we already have is the key primitive. Every algorithm below is evaluated on whether it can cheaply ask "am I still inside?" at every step, which is what `sdf(x,y) <= 0` gives us in O(1) with a precomputed EDT grid plus bilinear sampling.

### 1.1 Poisson-disc sampling (Bridson, variable-radius)

**What**: Bridson's 2007 algorithm produces a maximal set of points where no two are closer than `r`. It maintains an "active list" of recently-placed samples and, at each step, picks one at random and tries `k` candidates in an annulus between `r` and `2r`. A background grid of cell size `r/√2` makes the distance query O(1). Variable-radius variants replace the scalar `r` with a function `r(x,y)` — the density field. For our case, `r(x,y) = max(rMin, min(rMax, alpha * sdf(x,y)))` gives tighter packing toward thin parts of the glyph, looser toward the center. See Bridson SIGGRAPH 2007 and the Tulleken variable-radius adaptation.

**Typical output**: Blue-noise point patterns; stipple-like; no visible grid artefacts; cells are implicitly triangular (Delaunay dual) when meshed.

**SDF fit**: Excellent. Rejection is literally `if (sdf(candidate) > 0) continue`. Already proven in the v0 static frame.

**JS complexity**: Low. ~60 lines. `fast-2d-poisson-disk-sampling` (Kevin Chapelier) gives Bridson directly. Variable radius adds another 20 lines.

**Layer interaction**: Strong. Treat each layer as a separate point set; cross-layer rules read neighbor distances against points from other layers. Subtractive layer = treat its points as forbidden zones (increase local `r` in the density field).

### 1.2 Lloyd relaxation / Voronoi evolution

**What**: Iteratively move each site to the centroid of its Voronoi cell. After N iterations (usually 5–20) you get a Centroidal Voronoi Tessellation — the canonical "organic mesh" look. Weighted Lloyd (weight-by-image or weight-by-SDF) biases where mass accumulates. Can be computed incrementally with a Delaunay update (d3-delaunay is fast enough for ~2k sites at 60fps).

**Typical output**: Biology. Giraffe skin, soap foam, dried mud cracks, plant cells. This IS the Squishy Type aesthetic — Johnston's cellular look is either explicit Voronoi or very close behavior extracted from a point set.

**SDF fit**: Good, with caveats. The bounded Voronoi of points inside the glyph is mathematically well defined, but edge cells near the silhouette want to escape. Two options: (i) clip each cell polygon against the glyph path (paper.js boolean intersection works, slow), or (ii) seed a ring of "ghost sites" along `sdf=0` to trap the cells (faster, looks natural). A dotted boundary ring in the reference image is almost certainly this second option.

**JS complexity**: Medium. d3-delaunay (`d3-delaunay` NPM package, Vladimir Agafonkin's Delaunator underneath) does sub-ms Voronoi for a few thousand points. Lloyd relaxation is a `for site in sites: site = centroid(voronoiCell(site))` loop. Polygon-clipping against a glyph path pushes it into medium-hard.

**Layer interaction**: Very strong. Each layer is a set of sites. Distance queries between sites across layers drive predicates. Two trigger layers can merge their site sets before tessellation for a unified mesh, or tessellate independently and overlay.

### 1.3 Diffusion-limited aggregation (DLA)

**What**: A seed particle is placed. More particles random-walk from far away; when one touches the existing cluster it sticks. Over time you get fractal dendrites with Hausdorff dimension ~1.71 in 2D.

**Typical output**: Frost on glass, lichen, lightning, manganese dendrites. Strongly branched, high fractal dimension.

**SDF fit**: Works naturally. Bound the random walk to `sdf <= 0`. Walkers that drift out can either bounce or respawn. Easy.

**JS complexity**: Low-medium. Jason Webb's `2d-diffusion-limited-aggregation-experiments` shows on-lattice (fast, 8-neighbor grid) and off-lattice (prettier, slower) versions.

**Layer interaction**: Good. Each layer's cluster can attract or repel the other's walkers. Cross-layer sticking rules (layer A only sticks to layer A, layer B sticks to either) produce interesting interleaved growth.

### 1.4 Reaction-diffusion (Gray-Scott, FitzHugh-Nagumo)

**What**: Two chemicals `A` and `B` on a grid. `A` is fed uniformly; `A + 2B → 3B`; `B` decays. Diffuse each with `∇²` per timestep. Different `feed/kill` parameters produce spots, stripes, worms, mitosis, coral.

**Typical output**: Raster patterns — NOT vector. Zebra stripes, coral bifurcation, spotted animals, brain folds. Unless you post-process (marching squares for contour extraction) it's pixels, not paths.

**SDF fit**: Native. A mask that zeros out `A` and `B` outside the glyph gives automatic domain restriction. Gray-Scott on a letterform mask is a known exercise in the Karl Sims tutorial tradition.

**JS complexity**: Medium-high for a CPU version, low on GPU. Jason Webb's `reaction-diffusion-playground` is Three.js + fragment shaders ping-ponging between two textures. WebGL is the right answer. A CPU Gray-Scott at 400x400 is maybe 10–20 ms/frame, tolerable but heavy.

**Layer interaction**: Two chemicals already; adding a third set `(C, D)` for a second layer and coupling them via a term in the reaction gives emergent cross-layer behavior. Subtle to tune, powerful when it works.

**Vector caveat**: This is a raster technique. To stay inside a "vector motion graphics" pipeline you need a contour pass (marching squares) per frame, which adds cost and kills the vector purity. Keep in mind but demote.

### 1.5 Differential growth / differential curve growth

**What**: A closed polyline with per-node repulsion (nodes repel others within some radius) and per-edge spring force (attract or repel to maintain target segment length). When edges become too long, insert a new node; prioritize insertion where curvature is highest. See Anders Hoff's `differential-line` repo and CodePlastic's Processing walkthrough. Surfaces that fold in on themselves — walnuts, cabbage, intestines.

**Typical output**: Intricate organic folds that never self-intersect. Very "Inconvergent-core".

**SDF fit**: Good but nuanced. Add a boundary force that pushes nodes toward `sdf < 0` — `force += -sdfGradient * max(0, sdf) * k`. The curve then hugs the inside of the glyph as it grows and starts folding inward. You're effectively packing a space-filling curve into the letter interior.

**JS complexity**: Medium. Requires a spatial index (quadtree or uniform grid) for the repulsion lookup, else you're O(n²) and die at n=2000 nodes. Adaptive subdivision (insert where curvature is high) is ~20 lines.

**Layer interaction**: Each layer = separate curve. Curves can repel each other (like two expanding foams finding equilibrium), be attracted (braiding), or one can "eat" the other (nodes deleted on overlap).

### 1.6 Space colonization (Runions)

**What**: Runions et al. 2007. Scatter "auxin" attractor points in the domain. Iteratively grow nodes toward their nearest attractors. When a node reaches an attractor, the attractor is killed (open venation, tree-like) or recycled (closed venation, leaf vein network with loops). Originally for trees and leaf venation, adapts to 2D.

**Typical output**: Branching vein networks, tree skeletons, coral fans, leaf venation with closed loops. Precisely the radial-spoke vocabulary in the Squishy Type reference.

**SDF fit**: Native — the domain IS the glyph, just scatter auxin points where `sdf <= 0`. Jason Webb's `2d-space-colonization-experiments` explicitly supports Bounds and Obstacles. Demonstrating growth inside letterforms is a natural extension.

**JS complexity**: Medium. Needs a spatial index for "for each attractor, find nearest node" — but that's a small grid or k-d tree. A working 2D implementation is ~200 LOC.

**Layer interaction**: Strong. Two layers with different seed points grow independently; they can share the attractor pool (competitive: first to reach an attractor claims it) or each have their own. Layered auxin fields make the most natural-looking cross-layer behavior.

### 1.7 L-systems

String-rewriting grammar. Axiom like `F`, rules like `F → F[+F]F[-F]F`. Render via turtle graphics. Good for trees, ferns, Koch-ish curves; the result looks authored, not emergent. Weak SDF fit — you'd clip turtle output post-hoc, which breaks the recursive purity and looks like pruning. L-systems don't naturally talk to a global state, so layer interaction is weak. Poor fit.

### 1.8 Lenia / Smoothlife / continuous CA

Bert Chan's Lenia is Conway's Game of Life generalized to continuous space, time, and state via smooth convolution kernels. Emergent "lifeforms" arise. Typically FFT-convolved on GPU. Blobby petri-dish aesthetic, raster not vector, tuned for toroidal topology so boundaries behave weirdly. Cool, overqualified, wrong aesthetic. Skip.

### 1.9 Flow fields + particle advection

**What**: Tyler Hobbs' canonical essay. Build a grid of angles (usually Perlin noise, sometimes quantized or row-random for sculptural effects). At each step, a particle reads its cell's angle and takes a small step. Optionally enforce minimum spacing between paths via a "do not draw if near an existing curve" check. Hobbs recommends grid res ~0.5% of image width and step ~0.1–0.5%.

**Typical output**: Swept hair-like curves; Fidenza-style ribbons if you thicken. Strongly directional.

**SDF fit**: Good. Particle dies or reflects when `sdf > 0`. The field itself is defined across the whole canvas; only the particle seeds and the rendering are glyph-restricted.

**JS complexity**: Low. A 2D noise library (`simplex-noise` by Jonas Wagner), a grid, a particle list. ~80 LOC.

**Layer interaction**: Medium. Two layers can share the same field but collide (curve-curve min-distance across layers). Or have different fields that push against each other.

### 1.10 Strange attractors rendered as point clouds

Iterate `(x,y) = f(x,y)` for a chaotic 2D map. Clifford: `x' = sin(a·y) + c·cos(a·x); y' = sin(b·x) + d·cos(b·y)`. Millions of iterations accumulate into a histogram. Ethereal, lacy clouds — but the attractor lives in its own phase space and won't respect the glyph silhouette; masking post-hoc destroys the structure. Gorgeous as a standalone piece, wrong for the brief. Skip.

### 1.11 Quadtree / k-d-tree subdivision

**What**: Recursively split cells until a stop criterion (cell below a size threshold; variance of underlying signal below a threshold; random chance weighted by depth). Each subdivision is axis-aligned. K-d trees alternate axes; BSP trees allow arbitrary split orientations.

**Typical output**: Mondrian-ish rectilinear partitions. With circular shapes inscribed in cells, you get Michael Fogleman's "Quads" aesthetic.

**SDF fit**: Medium. Prune subtrees that lie fully outside the glyph (any corner test). Cells straddling the boundary need decisions — draw only the interior fragment (polygon clip, slow), or skip (ugly), or inscribe a circle clipped to SDF (Squishy-type friendly).

**JS complexity**: Low. Recursive function, 40 LOC.

**Layer interaction**: Medium. Layers can subdivide at different rates; shared cell-state can drive cross-layer rules (if cell depth in layer A > depth in layer B, do X).

### 1.12 Superformula (Gielis)

Single polar equation `r(φ) = (|cos(mφ/4)/a|^n₂ + |sin(mφ/4)/b|^n₃)^(-1/n₁)`. Produces radially symmetric shapes (flower, star, petal) by varying six parameters. It's a shape generator, not a fill system — wrong abstraction level for this brief. Skip.

### 1.13 Wang tiles and aperiodic tiling

Square tiles with colored edges that must match at shared borders; aperiodic sets (Jeandel & Rao's 11 tiles / 4 colors is minimal) tile the plane with no periodic unit. Static — tiling doesn't animate. Could work as a background layer but isn't the evolving fill the brief asks for. Skip.

### 1.14 Boids / flocking

**What**: Craig Reynolds 1987. Three rules per agent: separation (avoid crowding), alignment (steer toward average heading of neighbors), cohesion (steer toward average position of neighbors). Confining to a region is a standard extension — add a gentle bounding force.

**Typical output**: Coherent flowing flocks. If you draw trails, you get streaky calligraphy.

**SDF fit**: Strong. Boundary force is `-sdfGradient * max(0, sdf + margin)`. Keeps the flock trapped naturally. This is essentially what Manoloide-style "dot flows" do.

**JS complexity**: Low-medium. The neighbor lookup needs a spatial grid for large flocks (500+ boids). Nature of Code chapter 6 is the canonical implementation.

**Layer interaction**: Strong. Predator/prey: layer A boids flee layer B boids. Food/eater: layer B consumes layer A on contact. Different species with different parameters share the domain.

### 1.15 Circle packing — front-propagation and gap-filling

**What**: Beyond dart-throwing (the current v0 method), two higher-quality alternatives.

*Front-propagation*: Start from one seed circle. Maintain a "front" — the set of gaps adjacent to placed circles. At each step, fit the largest possible circle tangent to two existing circles and update the front. See Gorilla Sun's "Recursive Circle Packing Algorithm for Organic Growth Patterns" for a walkthrough.

*Gap-filling*: After an initial packing, compute residual gaps (Apollonian-like) and inscribe smaller circles in each. Iterate to any desired density.

**Typical output**: Tight, non-uniform circle packings. Apollonian gasket when iterated.

**SDF fit**: Excellent — candidate circles test `sdf(center) + radius < 0`. Maximum radius at a candidate point is bounded by `|sdf(center)|`.

**JS complexity**: Front-propagation is medium (needs a good front data structure). Recursive gap-filling is low.

**Layer interaction**: Strong. Layer A's circles are obstacles to layer B's growth. Shrinking layer A frees space for layer B.

---

## 2. Generative fill inside a closed shape — who actually ships this

Artists to study directly, with verified URLs and what they appear to do.

**David Jonathan Johnston (@_th.gb)** — Searches for the handle and "Squishy Type" didn't return search hits; the `davidjonathanjohnston.com` domain refused connection at fetch time. Treat the reference as visual-only. The vocabulary (Voronoi cells, central nodes, radial spokes from node to cell vertices, dotted boundary rings, dotted SDF=0 outlines) reads as: variable-radius Poisson-disc inside the SDF for dot positions, Delaunay/Voronoi on those points, spokes drawn centroid-to-cell-vertices, a ring of ghost sites at `sdf ≈ 0` to trap boundary cells, dotted outline via marching squares or gradient-walking along `sdf = 0`. This matches the v0 proof exactly; what's missing is evolution and layering.

**Inconvergent / Anders Hoff** — https://inconvergent.net, the canonical open-source generative vector artist. `differential-line` (https://github.com/inconvergent/differential-line, archived): initial closed circular polyline, per-node repulsion, per-edge spring, curvature-prioritized insertion. Python + Cairo for plotting; algorithms port cleanly. `sand-spline` is particle-along-spline. For this project the differential-line approach is the most directly transplantable.

**Tyler Hobbs** — https://tylerxhobbs.com. The 2020 "Flow Fields" essay is the standard reference. Fidenza uses a flow-field algorithm with thick curved rectangles and collision avoidance. His essay contains no discussion of constraining fields to shapes — we'd be extending.

**Kjetil Golid** — https://generated.space, https://github.com/kgolid. L-systems, 1D cellular automata, noise fields, grid extrusions. His Generative Artistry tutorials give canonical walk-throughs including circle-packing.

**Manolo Gamboa Naon (Manoloide)** — https://github.com/manoloide/AllSketchs. Processing sketches. Vibrant color; circle-packing and "dotting" aesthetics.

**Matt DesLauriers** — https://www.mattdesl.com, `canvas-sketch` framework. Meridian (Art Blocks) uses thousands of small strokes. The framework is the right starting scaffold here.

**Jason Webb** — https://jasonwebb.io. Reference implementations for 2D DLA, 2D space colonization, reaction-diffusion. All MIT-licensed, directly portable.

**Zach Lieberman** — http://zach.li, daily sketches since 2016. A 2017 piece wrapped Margaret Atwood's words around her silhouette — canonical "text-inside-shape" motif. openFrameworks-first (C++), code doesn't port, aesthetic patterns do.

**Memo Akten** — https://www.memo.tv. Particle systems in openFrameworks, recently ML/GAN work. Good reference for particle physics on a constrained domain.

**Type + motion studios** — Velvetyne (https://velvetyne.fr), Pangram Pangram (https://pangrampangram.com), Phase by Elias Hanzer (https://www.itsnicethat.com/articles/elias-hanzer-phase-variable-font-graphic-design-280119), Anna Carreras's generative typography course (https://www.annacarreras.com/generative-typography/).

---

## 3. Multi-layer interaction — how composed behavior actually works

Four viable architectures, plus what the field actually uses.

### 3.1 Particle-system approach

Each layer is a list of elements `{ x, y, r, age, type, layerId, ...custom }`. Cross-layer rules are distance-based predicates evaluated at each tick. Pseudocode:

```js
for (const a of allElements()) {
  for (const b of spatialIndex.near(a, interactionRadius)) {
    if (a.layerId === b.layerId) continue;
    const d = dist(a, b);
    const rule = rules[a.layerId][b.layerId];
    rule(a, b, d); // e.g. a.vx += -(b.x - a.x) / d * repel
  }
}
```

d3-force is essentially this architecture with built-in forces (https://d3js.org/d3-force/simulation). `forceCollide` prevents overlap; custom forces are drop-in. `d3-force-container` shows bounding-box confinement. For our case, an SDF-based force is one extra custom force: `a.vx += -gx * max(0, sdf(a)); a.vy += -gy * max(0, sdf(a));` where `(gx,gy)` is the precomputed SDF gradient. This is the most flexible architecture for our brief and the easiest to reason about.

### 3.2 Grid / cellular-automaton approach

Each cell holds a vector of per-layer states: `cell[i][j] = { layers: [{ active, age, data }, ...] }`. Transition rules read multi-layer neighborhoods. Lenia with multiple channels is exactly this. Growing Neural Cellular Automata (https://distill.pub/2020/growing-ca/) shows morphogenetic behavior driven by a learned rule — overkill for us but aesthetically proves the model.

Strong for raster techniques (reaction-diffusion, DLA-on-lattice). Weak for truly vector output — you're drawing a raster and tracing contours per frame.

### 3.3 Signed distance field composition

Each layer is an SDF. Composition algebra (Quilez, https://iquilezles.org/articles/distfunctions/): union = `min(a,b)`, intersection = `max(a,b)`, subtraction = `max(a,-b)`, smooth-min = `-log(exp(-a)+exp(-b))/k`. Glyph SDF `G`. L1 places points with density growing toward `sdf=0` inside `G`. L2 subtracts via `G' = max(G,-L2)` — becomes a hole puncher. Clean and mathematically precise but constrains you to SDF-compatible layers; not every algorithm produces an SDF naturally. Booleans give distance estimators, not exact SDFs — harmless for masking, broken for outline-stroking.

### 3.4 Shader-based / render-target composition

Each layer renders to a framebuffer. A fragment shader composites them (additive, min/max, multiply, custom). Reaction-diffusion playgrounds use exactly this with ping-pong buffers. Fast. Heavy ceremony in vanilla WebGL; regl or twgl cut it by ~5x.

### What the literature actually uses

Most generative vector artists use (3.1) — particle lists with distance predicates — because it's the most legible. Reaction-diffusion uses (3.4). Shader-only pipelines use (3.4). (3.3) is the clean option that's underused because composing SDFs from arbitrary algorithms is annoying.

**For this project: start with (3.1).** The glyph SDF is a boundary force. Each layer is a typed particle list. Cross-layer rules are lookup-table predicates.

---

## 4. Tech stack tradeoffs

Vector-heavy generative, thousands of nodes, real-time animated.

**Canvas 2D (DPR-scaled)** — Ceiling ~5k circles/frame with stroke+fill at 60fps on a mid laptop. Path2D caching helps. Batch `ctx.save`/`restore` and `setLineDash` — they're expensive. Zero ceremony, perfect text, easy to do exactly what v0 does. CPU-bound; fine lines alias slightly without DPR>1 offscreen + downscale.

**SVG** — Ceiling ~2k DOM elements before layout thrash. Above that, render to a single `<path>` with accumulated `d`. Crisp at any zoom, CSS-styleable, accessibility-friendly. Good for the static glyph + sparse overlay; animating thousands of independent nodes is infeasible.

**WebGL via regl / twgl** — Ceiling 100k+ instanced points and lines smoothly. `regl-gpu-lines` does screen-projected lines with proper joins/caps at scale. Instanced rendering is the killer feature. Shader boilerplate and harder debugging are the tax.

**three.js for 2D** — Real thing. `OrthographicCamera` + `InstancedMesh` + `Points`. Nicer API than raw WebGL. ~50kB gzipped overhead. Worth it if you want orbit controls (we do!), post-processing, or a 3D upgrade path.

**p5.js** — Ergonomics, `createGraphics` for offscreen masking, `mask()`. Canvas 2D under the hood — no perf win. Great for sketching, wrong for a tuned interactive piece.

**Hybrid: Canvas 2D presentation + offscreen WebGL simulation** — Pragmatic sweet spot. Simulate heavy fields on GPU; sample into JS; draw clean strokes on Canvas 2D. `canvas-sketch` supports this out of the box.

### Libraries worth knowing

- **d3-force** (https://d3js.org/d3-force) — velocity-Verlet particle sim with pluggable forces. Best fit for (3.1) above.
- **d3-delaunay** (https://github.com/d3/d3-delaunay) — fast Delaunay/Voronoi for ~10k points.
- **paper.js** (http://paperjs.org) — scriptographer-lineage; vector booleans, path ops. Slower than Canvas 2D, richer API. Good for the static glyph path + boolean clips.
- **fabric.js** — interactive canvas scene graph, wrong tool here (built for editable diagrams).
- **flubber** (https://github.com/veltman/flubber) — path interpolation. Relevant if the letterform morphs.
- **two.js** (https://two.js.org) — renderer-agnostic 2D API (SVG/canvas/WebGL). Unique for that flexibility.
- **rough.js** (https://roughjs.com) — hand-drawn look. Off-aesthetic for Squishy Type but cheap to try.
- **regl** (https://github.com/regl-project/regl) — declarative WebGL wrapper. Standard for WebGL-heavy generative.
- **twgl** — thinner WebGL helper.
- **simplex-noise** (Jonas Wagner) — Perlin/Simplex noise.
- **fast-2d-poisson-disk-sampling** (Kevin Chapelier) — Bridson out of the box.
- **canvas-sketch** (Matt DesLauriers) — scaffold for generative sketches; export to PNG/SVG/MP4; known convention for print-quality renders.

---

## 5. Shortlist — ranked candidates for this project

Letterform interior fill + animated + layerable. My ranking, with one-sentence rationale each.

1. **Variable-radius Poisson-disc + Delaunay/Voronoi + Lloyd relaxation.** Directly produces the Squishy Type aesthetic, re-uses the existing SDF, trivially layerable (each layer is a point set), and animation comes free from Lloyd iterations.
2. **Differential curve growth (Hoff-style).** A single closed curve growing and folding inside the glyph is the most "alive" visual the reference hints at; SDF becomes a soft boundary force; two layers = two curves that repel or braid.
3. **Space colonization (Runions).** Radial-spoke/venation vocabulary maps directly onto what the reference aesthetic shows at cell level; auxin scatter is SDF-trivial; layers compete for attractors for natural cross-layer dynamics.
4. **Constrained boids / flocking.** Great for a motion layer that reads as "life" on top of a structural layer; SDF boundary force keeps them in; predator/prey across layers.
5. **Front-propagation circle packing.** Higher-quality packings than dart-throwing; animates naturally as circles "grow" from seeds; layer interaction via obstacle masking.
6. **DLA (on-lattice or off-lattice).** Strong branching aesthetic, cheap to implement, SDF bounding is one line; layers can sticky-couple.
7. **Flow fields with SDF confinement.** Tyler-Hobbs-grade motion ribbons bounded to the glyph; not the primary aesthetic but a great optional layer.
8. **Quadtree subdivision (with circles inscribed).** Supports the rectilinear-with-circles Squishy variant; animates by progressive subdivision or by per-cell state aging.

Algorithms I'd deprioritize for this project: L-systems (don't respect domain naturally), superformula (wrong level of abstraction), strange attractors (ignore the mask), Wang tiles (static), Lenia and reaction-diffusion (raster, overqualified for the visual language).

Stack recommendation: Canvas 2D for presentation, `canvas-sketch` scaffold, `d3-force` for layered particle sims, `d3-delaunay` for Voronoi, existing EDT for SDF. WebGL becomes optional later if any single algorithm demands it — the primary visual is achievable in pure Canvas 2D.

---

## 6. Sources

Primary sources verified via WebSearch/WebFetch during this research pass.

**Algorithms**
- Felzenszwalb & Huttenlocher, "Distance Transforms of Sampled Functions": https://cs.brown.edu/people/pfelzens/papers/dt-final.pdf
- Bridson, "Fast Poisson Disk Sampling": https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf
- Improved Bridson: https://extremelearning.com.au/an-improved-version-of-bridsons-algorithm-n-for-poisson-disc-sampling/
- Runions et al., "Modeling Trees with a Space Colonization Algorithm": https://algorithmicbotany.org/papers/colonization.egwnp2007.pdf
- Quilez, "Signed Distance Functions": https://iquilezles.org/articles/distfunctions/
- 2D SDF Combination: https://www.ronja-tutorials.com/post/035-2d-sdf-combination/
- Lloyd's algorithm: https://en.wikipedia.org/wiki/Lloyd's_algorithm
- Karl Sims reaction-diffusion: https://www.karlsims.com/rd.html
- Gray-Scott at MROB: http://www.mrob.com/pub/comp/xmorphia/index.html
- Lenia: https://chakazul.github.io/lenia.html
- Growing Neural CA (Distill): https://distill.pub/2020/growing-ca/
- Wang tiles: https://en.wikipedia.org/wiki/Wang_tile
- Reynolds, Boids: https://www.red3d.com/cwr/boids/
- Clifford/de Jong attractors (Reusser): https://observablehq.com/@rreusser/clifford-and-de-jong-attractors

**Artists and references**
- Tyler Hobbs, Flow Fields: https://tylerxhobbs.com/essays/2020/flow-fields
- Tyler Hobbs, Fidenza: https://www.tylerxhobbs.com/words/fidenza
- Inconvergent: https://inconvergent.net
- inconvergent/differential-line: https://github.com/inconvergent/differential-line
- Kjetil Golid: https://generated.space/about/ and https://github.com/kgolid
- Jason Webb, 2D space colonization: https://jasonwebb.github.io/2d-space-colonization-experiments/
- Jason Webb, 2D DLA: https://jasonwebb.github.io/2d-diffusion-limited-aggregation-experiments/
- Jason Webb, reaction-diffusion playground: https://jasonwebb.github.io/reaction-diffusion-playground/
- Matt DesLauriers: https://www.mattdesl.com/ and https://github.com/mattdesl/canvas-sketch
- Zach Lieberman: http://zach.li/
- Memo Akten: https://www.memo.tv/
- Manoloide AllSketchs: https://github.com/manoloide/AllSketchs
- Generative Artistry — Circle Packing: https://generativeartistry.com/tutorials/circle-packing/
- Voronoi fonts (Demaine): https://erikdemaine.org/fonts/voronoi/
- Gorilla Sun, recursive circle packing: https://www.gorillasun.de/blog/a-recursive-circle-packing-strategy-for-organic-growth-patterns/
- CodePlastic, differential line growth: http://www.codeplastic.com/2017/07/22/differential-line-growth-with-processing/

**Libraries**
- d3-force: https://d3js.org/d3-force
- d3-delaunay: https://github.com/d3/d3-delaunay
- d3-force-container: https://github.com/1wheel/d3-force-container
- paper.js: http://paperjs.org/
- two.js: https://two.js.org/
- rough.js: https://roughjs.com/
- regl: https://github.com/regl-project/regl
- regl-gpu-lines: https://github.com/rreusser/regl-gpu-lines
- fast-2d-poisson-disk-sampling: https://github.com/kchapelier/fast-2d-poisson-disk-sampling
- Nature of Code: https://natureofcode.com/

Designer's Instagram (`@_th.gb`) and portfolio (davidjonathanjohnston.com) could not be verified during this pass — Instagram is SEO-opaque and the domain refused connection. The technique inference in Section 2 is visual pattern-matching to the v0 proof, not primary-source confirmation.

— Grim
