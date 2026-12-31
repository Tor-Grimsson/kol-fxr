---
title: "Tessellations, Aperiodic Tilings & Truchet Systems"
type: reference
status: archived
updated: 2026-04-24
description: "Tessellations: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-tessellations-aperiodic
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/tessellations-aperiodic.md
---

# Tessellations, Aperiodic Tilings & Truchet Systems
## Research Round 2 — kol-sketch

---

## 1. Penrose P2 — Kite and Dart

**Description.** Two quadrilateral tiles (kite + dart, both golden-ratio proportioned) that cover the plane without ever repeating.

**Substitution / matching rules.** Each kite deflates into 2 kites + 1 dart; each dart into 1 kite + 1 dart. Inflation factor φ = (1+√5)/2. Matching rules enforced by circular arcs drawn on tile faces — arcs must align at edges. Robinson-triangle decomposition gives the cleanest implementation: split each tile into acute and obtuse golden gnomons, recurse, reassemble.

**SDF canvas application.** Rasterize substitution tree to a vertex array (kite/dart centroids + vertices), clip entire tiling with glyph SDF. At boundary edges, check which tile vertex lies inside SDF vs outside — cull partial tiles or fade opacity by SDF value for a "dissolving" edge. Color by substitution depth for cross-scale detail.

**Implementation primitives.**
- Start from a decagon (10 kites meeting at center).
- Run deflation N times (N=6 fills a 1080px canvas comfortably).
- Store tiles as typed arrays of `{type, vertices[4], depth}`.
- SDF clip per-tile at render time via `sdf(centroid) > 0 ? draw : skip`.

**Motion character.** Static by default. Two animatable paths:
1. **Substitution-step animation** — fade each depth level in sequentially; tiles "grow" out from center.
2. **Shape-morphing** — the hat-paper discovery includes a continuous family of kite/dart deformations; interpolating the control parameter `t ∈ [0,1]` causes the tiling to morph through the continuum while preserving aperiodicity.

**Sources.** Grünbaum & Shephard, *Tilings and Patterns* (1987), Ch. 10. Tilings Encyclopedia, [Penrose Kite Dart](https://tilings.math.uni-bielefeld.de/substitution/penrose-kite-dart/). Rosetta Code Penrose tiling implementations.

**Novelty tier.** Well-known. The golden standard — still worth doing because it reads as unmistakably letterform-organic.

---

## 2. Penrose P3 — Thin and Thick Rhombs

**Description.** Two rhombi (36°/144° thin + 72°/108° thick) with matching-rule arrows; the simplest Penrose variant to implement and the one used in physical quasicrystal models.

**Substitution / matching rules.** Thick rhombus → 1 thick + 2 thin; thin rhombus → 1 thick + 1 thin. Same inflation factor φ. De Bruijn's pentagrid duality: project a 2D window from a 5D cubic lattice onto a plane at slope (1, φ, φ², φ³, φ⁴); every grid intersection inside the window becomes a tile vertex. This gives exact coordinates without recursion.

**SDF canvas application.** De Bruijn approach is GPU-friendly — compute tile membership per pixel in a fragment shader using five dot products. SDF mask layered on top as a discard condition. Near-boundary tiles can render a "cut" effect: tile interior is filled, but the edge arc-decorations are clipped by SDF, making the boundary look like the tile was sliced.

**Implementation primitives.**
- Fragment shader: for pixel `p`, compute `g_k(p) = floor(p·e_k + γ_k)` for k=0..4; tile type from parity of sum.
- Alternatively: CPU substitution tree, serialize to GPU buffer, draw quads.
- Color by thin/thick + one noise layer for micro-variation.

**Motion character.**
- **Phason flip animation**: continuously shift one pentagrid offset `γ_k` — tiles flip in "worm" patterns propagating across the canvas. Visually arresting, physically accurate (quasicrystal phason strain).
- GPU fragment shader makes real-time phason drift trivial: animate `γ_k` as a uniform.

**Sources.** N.G. de Bruijn, "Algebraic theory of Penrose's non-periodic tilings" (1981). Cut-and-project interactive demo: [gglouser.github.io/cut-and-project-tiling](https://gglouser.github.io/cut-and-project-tiling/docs/intro.html). Shadertoy: [Aperiodic Penrose Tiling](https://www.shadertoy.com/view/WtXBRl).

**Novelty tier.** Well-known, but phason-drift animation is mid-obscure in the generative-art context.

---

## 3. The Hat — Einstein Aperiodic Monotile (Smith et al. 2023)

**Description.** A 13-sided polykite — the first proven aperiodic monotile. One shape, no matching rules, covers the plane non-periodically; uses a mix of unreflected (H) and reflected (H-mirror) copies.

**Substitution / matching rules.** Tiles cluster into "metatiles" H7 (7 hats) and H8 (8 hats). The metatile substitution rule is: H7 → H7·H7·H7·H7·H8 arrangement per Figure 2.11 in the paper. Four metatile types (T, P, F, H) form a higher-level substitution with inflation factor √(2+φ) ≈ 1.93.

**SDF canvas application.** Build metatile hierarchy CPU-side; each tile is a polygon defined by 13 vertices. Clip by glyph SDF. The mix of H and H-mirror gives a natural dark/light duality — assign fill color by chirality. Near-boundary, half-tiles that cross the SDF edge are partially visible, creating an organic fraying effect.

**Implementation primitives.**
- Reference implementation: [cs.uwaterloo.ca/~csk/hat/](https://cs.uwaterloo.ca/~csk/hat/) — Python code, BSD 3-clause license, outputs SVG.
- Port to JS: start from one metatile, expand via substitution 4–5 times, flatten to polygon array.
- Store `chirality ∈ {1, -1}` per tile for color mapping.

**Motion character.** Most compelling option:
1. **Substitution-step reveal** — each generation fades in, tiles appear to subdivide and grow.
2. **Shape-parameter animation** — the hat belongs to a continuous 1-parameter family of aperiodic polykites; animate the edge-length ratio `t` and the tiling morphs in real time. Official animation exists as MP4 on the project site.
3. **Chirality pulse** — animate fill opacity of H vs H-mirror tiles in counterphase.

**Sources.** Smith, Myers, Kaplan, Goodman-Strauss, "An aperiodic monotile," *Combinatorial Theory* 4(1), June 2024. arXiv: [2303.10798](https://arxiv.org/abs/2303.10798). Official project: [cs.uwaterloo.ca/~csk/hat/](https://cs.uwaterloo.ca/~csk/hat/).

**Novelty tier.** Esoteric / current. Still not widely implemented in generative-art contexts. High novelty value.

---

## 4. The Spectre — Chiral Aperiodic Monotile (Smith et al. 2023)

**Description.** A strictly chiral aperiodic monotile derived from Tile(1,1): an equilateral 14-sided polygon. Unlike the hat, it tiles using only rotations and translations — no reflections needed, no mirror copies.

**Substitution / matching rules.** Five generations of Spectre clusters built from a hierarchical substitution. The substitution system is equivalent to composite hat-turtle metatiles but forced into a single chirality. Inflation structure similar to the hat.

**SDF canvas application.** Same approach as the hat, but the single-chirality property means the tiling has a definite "handedness." Fill color by rotational angle of each tile (12 possible orientations × 30°) gives an angular hue wheel across the glyph. SDF clipping creates a clean-edged chiral letterform.

**Implementation primitives.**
- Reference JS app: [cs.uwaterloo.ca/~csk/spectre/](https://cs.uwaterloo.ca/~csk/spectre/) — browser-based, SVG export.
- All 14 vertices are equilateral-polygon vertices; can be parameterized by a single angle offset per tile placement.

**Motion character.**
- **Rotation drift** — slowly increment all tile orientations by a shared offset; the tiling rotates like a quasicrystal diffraction pattern, but the SDF mask stays fixed, so the letterform appears to "spin" internally.
- **Substitution reveal** same as hat.

**Sources.** Smith, Myers, Kaplan, Goodman-Strauss, "A chiral aperiodic monotile," *Combinatorial Theory* 4(2), September 2024. arXiv: [2305.17743](https://arxiv.org/abs/2305.17743). Official: [cs.uwaterloo.ca/~csk/spectre/](https://cs.uwaterloo.ca/~csk/spectre/). Simon Tatham's coordinate analysis: [chiark.greenend.org.uk/~sgtatham/quasiblog/aperiodic-spectre/](https://www.chiark.greenend.org.uk/~sgtatham/quasiblog/aperiodic-spectre/).

**Novelty tier.** Esoteric / cutting-edge. Published mid-2023, barely in generative-art circulation.

---

## 5. Truchet Tiles — Classical + Smith Curved Variant

**Description.** Square tiles split diagonally (Truchet 1704) or decorated with two quarter-circle arcs (Smith 1987). Randomly orient each tile; the arcs join to form a single meandering closed curve across the grid.

**Substitution / matching rules.** No substitution — pure random orientation. Two states per tile (rotate 90°). Matching rules implicit: arc endpoints always fall at edge midpoints, so any random orientation creates valid continuity. Extended variants: half-tiles, triangular grids, hexagonal grids; B parameter controls whether the diagonal is a line, arc, or Bézier.

**SDF canvas application.** Extremely SDF-compatible. Grid resolution scales with SDF gradient magnitude — fine tiles near the letterform boundary, coarser tiles in the interior. Stroke weight of arcs varies with `sdf(p)` for a tapering effect. Curve continuity across the whole glyph reads as a single unbroken thread inside the letterform.

**Implementation primitives.**
- Generate grid of `(i,j)` cells within SDF bounding box.
- For each cell: `if sdf(center) > threshold: skip`. For boundary cells: force orientation so the arc stays inside SDF.
- Draw two quarter-circle arcs per cell using `quadraticCurveTo`.
- Parametric: `b ∈ [0,1]` controls arc radius (0 = diagonal line, 0.5 = quarter circle, 1 = near-square arc).

**Motion character.**
- **Parameter drift** — animate `b` per cell with slow noise offset; arcs fatten and thin, the continuous curve morphs.
- **Random re-orientation** — periodically flip individual tiles; the connected-curve topology changes in local pops. At low frame rate this looks like a cellular update.
- **Grid-resolution animation** — zoom continuously; as resolution doubles, new tiles subdivide existing ones.

**Sources.** S. Smith, "Penrose tiles to trapdoor ciphers" commentary (1987). Wikipedia: [Truchet tiles](https://en.wikipedia.org/wiki/Truchet_tiles). Nexus Network Journal: [Truchet Tile Grammar (2024)](https://link.springer.com/article/10.1007/s00004-024-00779-8). Generalizations: Bridges 2020, Kerry Mitchell, [bridges2020-191.pdf](https://archive.bridgesmathart.org/2020/bridges2020-191.pdf).

**Novelty tier.** Well-known but parametric-b variant + SDF-aware grid resolution is mid-obscure. Heavy generative-art workhorse for good reason.

---

## 6. Wang Tiles — Programmable Matching Rules

**Description.** Unit squares with colored edges; adjacent tiles must share edge colors. Hao Wang 1961. A set of 11 tiles (Jeandel-Rao 2015) is the smallest known aperiodic Wang set. In generative art, Wang tiles are used for non-repeating texture synthesis.

**Substitution / matching rules.** No substitution — greedy row-by-row placement with backtracking, or stochastic. Aperiodic sets have no periodic valid tiling, so any valid placement is necessarily non-periodic. Color constraint: `tile[x,y].right == tile[x+1,y].left` and `tile[x,y].top == tile[x,y+1].bottom`.

**SDF canvas application.** Each tile carries a custom pattern (SVG, raster, or procedural shader) instead of a flat color. Replace edge "colors" with SDF-compatible stroke patterns that align at tile boundaries. Inside glyph SDF: render full tile pattern. At boundary: partial tile visible through SDF mask. This gives a patchwork of distinct micro-patterns that form a seamless macro-texture.

**Implementation primitives.**
- Greedy scan-line fill: for each `(x,y)` pick any tile from set that satisfies constraints with already-placed neighbors.
- Use Jeandel-Rao 11-tile set for provable aperiodicity, or custom 4-color set for visual control.
- Assign each tile a unique SVG path or shader snippet as its fill.

**Motion character.**
- **Tile swap animation** — periodically replace a tile with a compatible alternative (same edge colors, different pattern). Pattern changes propagate locally.
- **Edge-color drift** — slowly cycle the color assignments; tiles swap in a cascade. Surreal, morphic feel.

**Sources.** H. Wang, "Proving theorems by pattern recognition II," *Bell System Technical Journal* 40(1), 1961. Jeandel & Rao, "An aperiodic set of 11 Wang tiles," arXiv [1506.06492](https://arxiv.org/pdf/1506.06492). Cohen et al., "Wang Tiles for Image and Texture Generation," SIGGRAPH 2003.

**Novelty tier.** Mid-obscure in generative art. Well-known in theory; underused for visual pattern work.

---

## 7. Girih Tiles — Islamic Quasiperiodic Geometry

**Description.** Five polygons (regular decagon, elongated hexagon, bow-tie, rhombus, regular pentagon) used in Islamic architecture from ~1200 CE. Peter Lu & Paul Steinhardt showed in 2007 that 15th-century craftsmen used quasi-crystalline subdivision rules 500 years before Penrose.

**Substitution / matching rules.** Each tile is decorated with a strap line (girih line) that crosses each edge at 54°. Subdivision: decagon → 1 decagon + 10 pentagons + 10 bow-ties. Rhombus → 2 pentagons. Inflation factor φ² ≈ 2.618. Full quasi-crystalline behavior emerges after 2 subdivision steps.

**SDF canvas application.** The strap lines (not the tile outlines) are the visual element — thin lines connecting edge midpoints. SDF-clip the strap network; at the boundary the straps appear cut, making the letterform look incised from a larger geometric wall. Add stroke taper: strap lines thin toward the SDF edge.

**Implementation primitives.**
- Define 5 tile polygons in local coordinates with strap-line decoration.
- Place tiles greedily starting from center decagon, or generate via Penrose-rhomb duality (girih ≈ P3 variant).
- Extract strap midpoints, build a graph, render as strokes (not filled polygons).

**Motion character.**
- **Strap rotation** — slowly rotate the `54°` strap angle; geometry evolves through near-Islamic → non-Islamic forms.
- **Subdivision reveal** — each substitution step fades in, zooming out as the pattern scales up.

**Sources.** Lu & Steinhardt, "Decagonal and Quasi-Crystalline Tilings in Medieval Islamic Architecture," *Science* 315 (2007). Wikipedia: [Girih tiles](https://en.wikipedia.org/wiki/Girih_tiles). Bridges 2020: [3D Aperiodic Girih Tiles](https://archive.bridgesmathart.org/2020/bridges2020-35.pdf).

**Novelty tier.** Mid-obscure. Visually distinctive; the strap-line aesthetic is immediately recognizable and very different from Penrose rhombs.

---

## 8. Ammann-Beenker Tiling — 8-Fold Quasicrystal

**Description.** Square + 45° rhombus, 8-fold symmetry, inflation factor 1+√2 (silver ratio). The octagonal counterpart to Penrose's pentagonal 5-fold. Discovered independently by Robert Ammann and F.P.M. Beenker.

**Substitution / matching rules.** Square → 1 square + 4 rhombi. Rhombus → 1 square + 2 rhombi. Ammann bars: draw lines on each tile face; bars must be collinear across edges. Two line orientations at 45° spacing. Cut-and-project from 4D Z⁴ lattice onto a plane at slope (1, √2+1, ...).

**SDF canvas application.** 8-fold symmetry pairs naturally with octagonal or diamond-like letterforms. Tile the canvas; SDF clip. Ammann bars (the alignment lines) can be drawn as a separate layer — thin parallel lines crossing tile boundaries, creating a plaid-like quasicrystal diffraction pattern inside the glyph.

**Implementation primitives.**
- Substitution method: start from 1 square, deflate 5–6 times, collect `{type, position, rotation}` records.
- Rotation set: 8 discrete values (k × 45°).
- GPU-friendly: 4D cut-and-project in fragment shader, 4 dot products per pixel.

**Motion character.**
- **4D rotation animation** — slowly rotate the 4D lattice; the 2D projection shifts and tiles flip. Equivalent to phason drift for 5-fold but simpler to implement.
- Ammann bars make the drift visually legible as sliding grid lines.

**Sources.** Tilings Encyclopedia: [Ammann-Beenker](https://tilings.math.uni-bielefeld.de/substitution/ammann-beenker/). Grünbaum & Shephard, *Tilings and Patterns* (1987). arXiv: [2308.07701](https://arxiv.org/abs/2308.07701) (properties of Ammann-Beenker and square approximants, 2023).

**Novelty tier.** Mid-obscure. Less commonly seen in generative art than Penrose; 8-fold symmetry reads differently (more architectural).

---

## 9. Chair Tiling (Ammann L-Chair)

**Description.** A non-periodic substitution tiling using a single L-shaped tromino ("chair"). Not aperiodic by itself — tiles can also tile periodically — but the substitution rule forces a hierarchical, fractal non-periodic structure.

**Substitution / matching rules.** One L-tromino decomposes into 4 smaller L-trominoes of half the size, one of which is rotated 180°. Recursion produces a fractal self-similar structure with 4-fold symmetry at every scale. Inflation factor 2.

**SDF canvas application.** Perfect fractal zoom prototype: run substitution to depth 7, render tiles colored by depth. The self-similar structure means zooming in reveals identical structure — zoom animation is trivial. SDF clip; near boundary, partial L-shapes appear cut, giving the letterform a stepped, architectural edge.

**Implementation primitives.**
- Single recursive function: `drawChair(x, y, size, rotation, depth)` → 4 recursive calls.
- Each tile is 3 axis-aligned squares; draw as a single L-polygon.
- Depth-based color: HSL hue cycles through depth levels.

**Motion character.**
- **Infinite zoom** — continuously scale in; new subdivisions appear as tiles split. The structure never repeats.
- **Depth-reveal** — fade in each depth level sequentially; reads as fractal growth.

**Sources.** Grünbaum & Shephard, *Tilings and Patterns* (1987), §1.4. Wikipedia: [Chair tiling](https://en.wikipedia.org/wiki/Chair_tiling). Goodman-Strauss, "Aperiodic Hierarchical Tilings," [strauss.hosted.uark.edu](https://strauss.hosted.uark.edu/distribution/talks/aperiodicity.pdf).

**Novelty tier.** Mid-obscure. Simple to implement; fractal zoom behavior is a strong selling point.

---

## 10. Robinson Tiles

**Description.** Six aperiodic tiles (modified Wang tiles with notches/bumps enforcing matching geometrically rather than by color convention), discovered by Raphael M. Robinson 1971. Any valid tiling produces a hierarchy of nested squares, growing by factor 2 at each scale.

**Substitution / matching rules.** Tiles are unit squares with bumps and notches on edges; geometric fitting enforces the only valid placements. The hierarchy of orange square centers forms larger squares, ad infinitum — no translational period can exist because any period smaller than the largest visible square is ruled out.

**SDF canvas application.** The nested-square hierarchy creates a strong recursive grid structure inside the glyph. Render each square frame at a different stroke weight and color. SDF clips the outer rings, leaving an incomplete nested-square pattern that looks like a letterform seen through a tiling lattice.

**Implementation primitives.**
- Greedy placement: maintain a 2D grid, place tiles satisfying bump/notch constraints.
- Or: generate the square hierarchy directly (centers at `(2^k * m, 2^k * n)` for each level k) and infer tiles.
- Render only the hierarchy lines, not tile outlines, for a clean look.

**Motion character.**
- **Hierarchy zoom** — zoom into the nested squares; each scale level fades in at a logarithmically timed interval.
- Static otherwise. The nested-square structure is more interesting as a still.

**Sources.** R.M. Robinson, "Undecidability and nonperiodicity for tilings of the plane," *Inventiones Mathematicae* 12 (1971). Grünbaum & Shephard, *Tilings and Patterns* (1987). Wikipedia: [Aperiodic tiling](https://en.wikipedia.org/wiki/Aperiodic_tiling).

**Novelty tier.** Mid-obscure. Less visually rich than Penrose but historically significant; nested-square structure has a distinct graphic character.

---

## 11. Kolam / Sona / Lusona — Mirror-Curve Patterns

**Description.** Traditional South Indian (kolam) and Central African (sona/lusona) sand-drawing traditions. A single continuous curve threads through a dot lattice by bouncing off mirrors at each dot, forming closed loops. Mathematically: a graph traversal problem generating Eulerian paths on a grid graph with diagonal mirrors at nodes.

**Rules / structure.** Place dots on a grid. At each dot, the path bends 90° or continues straight based on a "mirror" orientation (/ or \\ at each cell). A valid kolam uses every edge exactly once (Eulerian), forming one or more closed loops. Single-loop kolams are most valued. Loop count is determined by GCD of grid dimensions.

**SDF canvas application.** Generate a kolam path on a rectangular grid, then warp the grid to fit inside the glyph SDF using a coordinate transform. The single closed curve fills the letterform; stroke weight varies with `sdf(p)` for a tapering calligraphic effect. The organic looping path looks completely different from geometric tiling — biomorphic, almost hand-drawn.

**Implementation primitives.**
- Grid of `(i,j)` dots; assign mirror orientation per cell (random or algorithmic).
- Trace path: from start edge, follow mirror-reflection rule until loop closes.
- For single-loop guarantee: use grid dimensions where `gcd(m,n) = 1` and specific mirror patterns.
- Render path as a smooth Catmull-Rom spline for fluidity.

**Motion character.**
- **Mirror-flip animation** — flip one mirror at a time; the path locally rewires. Topology changes (loop merges/splits) happen in discrete pops.
- **Path draw-on animation** — trace the Eulerian path progressively at constant speed. The curve grows until it closes on itself. Hypnotic.
- **Grid warp** — slowly distort the dot grid using a noise field; the path follows, creating organic morphing.

**Sources.** Grünbaum & Shephard, *Tilings and Patterns* (1987), §Ch. 12 (celtic knotwork connection). Bridges 2009: Darrah Chavey, [Mathematical Experiments with African Sona Designs](https://archive.bridgesmathart.org/2009/bridges2009-305.pdf). Medium: [Mathematics of kolam: folkloric graph theory](https://liubauer.medium.com/mathematics-of-kolam-folkloric-graph-theory-4b3acc79d5cb).

**Novelty tier.** Esoteric. Essentially absent from mainstream generative art despite rich mathematical structure. High differentiation value.

---

## 12. Quasicrystal Wave Interference (de Bruijn / Pentagrid)

**Description.** Not a named tiling per se, but the wave-superposition interpretation of quasicrystals: sum N sinusoidal waves at angles `k * π/N` (N=5 for pentagonal, N=7 for heptagonal). Threshold the result to get a tiling-like pattern. Fragment-shader native.

**Rules / structure.** `f(x,y) = Σ cos(x·cos(kπ/N) + y·sin(kπ/N) + φ_k)` for k=0..N-1. Threshold `f > 0` → tile type A, `f < 0` → tile type B. Phase offsets `φ_k` control the tiling offset; animating them produces phason drift.

**SDF canvas application.** Evaluate per-pixel in a fragment shader; SDF discard replaces explicit tile clipping. Near-boundary: blend between two threshold values for a smooth edge. No polygon geometry at all — pure pixel math. Scales to any resolution.

**Implementation primitives.**
- Fragment shader: 5 dot products + cosine sum + threshold.
- `N` controls symmetry order; `N=5` → Penrose-like, `N=7` → 7-fold exotic.
- `φ_k` as uniforms → animate at 60fps trivially.

**Motion character.**
- **Phase drift** — animate `φ_k`; tiles visibly shift and flip in quasicrystal worm patterns.
- **Symmetry order morph** — cross-fade between N=5 and N=7 for a topological phase transition.
- **Zoom** — multiply `(x,y)` by a scale uniform; the pattern zooms without loss of detail.

**Sources.** de Bruijn, "Algebraic theory of Penrose's non-periodic tilings" (1981). GitHub: [makeyourownmaker/QuasicrystalGifs](https://github.com/makeyourownmaker/QuasicrystalGifs). Cut-and-project interactive: [gglouser.github.io/cut-and-project-tiling](https://gglouser.github.io/cut-and-project-tiling/docs/intro.html).

**Novelty tier.** Mid-obscure in generative art. The shader approach is known in demoscene circles but not widely in design systems / letterform work.

---

## Top Picks for Prototyping

**1. Truchet (Smith curved variant, SDF-aware grid resolution)** — lowest implementation cost, highest motion richness. The arc-parameter drift and SDF-scaled grid resolution both work out of the box with existing canvas infrastructure. Build this first.

**2. Hat monotile (Smith et al. 2023)** — the cultural moment is now. Reference Python code is available; port to JS in a day. Shape-morphing animation is unique to this system and visually spectacular. The chirality duality (H vs H-mirror, dark vs light fill) maps cleanly to the dual-ink aesthetic of Gullhamrar glyphs.

**3. Quasicrystal wave interference (fragment shader)** — no geometry, pure math, 60fps phason drift, trivial SDF integration. Best prototype-to-visual-payoff ratio of anything on this list. Goes from zero to animated aperiodic tiling in ~40 lines of GLSL.

**4. Kolam / Sona (mirror-curve path tracing)** — the single-continuous-curve output is maximally different from everything in the existing 15 prototypes. The path-draw-on animation inside the SDF-masked glyph is a strong standalone concept. Esoteric enough to be genuinely novel; mathematically clean enough to implement reliably.

---

*Sources cited inline above. Primary references: Grünbaum & Shephard (1987); Smith et al. arXiv 2303.10798 and 2305.17743; de Bruijn (1981); Lu & Steinhardt, Science (2007); Wang (1961); Jeandel & Rao arXiv 1506.06492; Bridges conference proceedings 2009/2020.*
