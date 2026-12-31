---
title: "Topology, Torus Knots, Links & Mapped Surfaces"
type: reference
status: archived
updated: 2026-04-24
description: "Topology: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-topology-torus
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/topology-torus.md
---

# Topology, Torus Knots, Links & Mapped Surfaces
**Research round 2 — kol-sketch generative motion**
*Date: 2026-04-24*

---

## Context

Torus knots and their relatives are inherently 3D objects being projected back into a 2D plane — which is exactly the "almost 3D" note from visual review. Every technique below is a 3D (or 4D) surface flattened by stereographic or perspective projection, and every parameter can be animated for continuous motion. The SDF mask of the TG Gullhamrar glyph provides a natural crop window; the depth-sorted line draw fills it.

---

## Technique 1 — Torus Knot Traversal (p,q)

**Description.** A parametric curve that winds p times around the longitudinal axis and q times around the meridional axis of a torus before closing. T(2,3) is the trefoil; T(2,5) is the cinquefoil; T(3,5) is more complex with 10 crossings.

**Parameterization.**
```
x(t) = (R + r·cos(q·t)) · cos(p·t)
y(t) = (R + r·cos(q·t)) · sin(p·t)
z(t) = r · sin(q·t)
t ∈ [0, 2π],  gcd(p,q) = 1
```
Project to 2D with perspective: `X = x / (d - z)`, `Y = y / (d - z)`, d = camera distance.

**In the glyph.** Render the curve as a thick stroke with depth-cued opacity (nearer = brighter). Animate `t_offset` so the curve appears to revolve inside the glyph. Mask the projected curve against the SDF. Crossing gaps (over/under breaks in the strand) read as woven depth even in flat projection.

**Implementation primitives.**
- Sample at N = 600–1200 points for smooth tube
- Depth-sort each segment by `z` value before draw
- Over/under crossing: re-draw segments with a 3–4px white gap under each crossing, then the over-strand on top
- Animate: rotate the 3D curve around Y-axis each frame (`θ += 0.003`) before projecting
- Transition (p,q) continuously by lerping R, r, and winding counts — fractional (p,q) produces intermediate, non-closing spirals useful as transition states

**Motion character.** Slow orbital rotation; the knot appears to roll inside the glyph. Crossings migrate as it rotates. At `p/q` near rational approximations to the golden ratio the curve fills the torus surface densely before closing — creates a filling, breathing texture.

**Sources.** Wolfram MathWorld — Torus Knot; blackpawn.com PQ-Torus guide; Adams, *The Knot Book* ch. 2; Rolfsen, *Knots and Links* ch. 3.

**Novelty.** Well-known knot, but animated crossing-gap depth sort inside an SDF mask is mid-obscure as a render technique.

---

## Technique 2 — Hopf Fibration Fiber Burst

**Description.** The Hopf map h: S³ → S² sends every point on the 3-sphere to a point on the 2-sphere. The pre-image of each point is a great circle (fiber). Stereographic projection of S³ → R³ maps each fiber to a perfect circle in 3-space; those circles fill all of R³ without intersecting.

**Parameterization.**
Pick a base point (θ, φ) on S²; the corresponding fiber in S³ is:
```
α(t) = (cos((t+θ)/2)·cos(φ/2), sin((t+θ)/2)·cos(φ/2),
         cos((t-θ)/2)·sin(φ/2), sin((t-θ)/2)·sin(φ/2))
t ∈ [0, 2π]
```
Stereographic projection S³ → R³ from north pole (0,0,0,1):
```
X = α₀/(1-α₃),  Y = α₁/(1-α₃),  Z = α₂/(1-α₃)
```
Then perspective project R³ → R² for canvas.

**In the glyph.** Choose 80–200 base points distributed over S² (latitude/longitude grid or Fibonacci spiral). Each base point yields one projected circle inside R³. Render those circles as strokes clipped to the SDF mask. Animate by rotating S³ — apply a 4D rotation (left-multiply by a unit quaternion) to each α(t) before projecting. The fiber circles ripple and twist through the glyph like light bending through a lens.

**Implementation primitives.**
- 4D rotation: left-multiply α by q = (cos ε, sin ε · axis) each frame
- Sample each fiber circle at 64 points
- Color by latitude of base point on S²: cool at poles, warm at equator
- Layer multiple S² rotations at different speeds for interference texture

**Motion character.** Extremely lush. Circles nest, link, and appear to orbit each other. The Villarceau circle structure (each fiber is simultaneously a Villarceau circle of a torus) means linked rings are always visible. Strong "depth through a porthole" feel.

**Sources.** Niles Johnson, *Hopf Fibration* video + production notes (nilesjohnson.net); Lyons, "Elementary Introduction to the Hopf Fibration" (arXiv 2212.01642); Wikipedia — Hopf fibration (Villarceau circles section).

**Novelty.** Hopf fibration itself is well-known; the SDF-masked animated fiber burst with per-fiber color mapping is mid-obscure.

---

## Technique 3 — Clifford Torus Rotation (4D → 2D)

**Description.** The Clifford torus is the flat torus sitting inside S³ as the product of two unit circles: {(cos θ, sin θ, cos φ, sin φ) / √2}. It has zero intrinsic curvature. Rotating it in 4D and projecting produces continuously morphing shapes that look like a standard torus pulsing and inverting through itself.

**Parameterization.**
```
p(θ, φ) = (cos θ, sin θ, cos φ, sin φ) · (1/√2)
θ, φ ∈ [0, 2π]
```
Apply 4D rotation matrix (e.g., rotation in the xw-plane by angle α):
```
R_xw: x' = x·cos α - w·sin α,  w' = x·sin α + w·cos α
```
Then stereographic project to R³, then perspective to 2D.

**In the glyph.** Render the torus surface as a wireframe grid (20×20 lines of constant θ or φ). Animate α — the torus appears to turn inside-out, shrink, expand, and fold. At α = π/4 the projected shape is a standard torus of revolution; at other angles it morphs continuously. Clip to SDF.

**Implementation primitives.**
- Grid of (θ_i, φ_j) samples, ~40×40
- Two families of grid lines (latitude + longitude) → two stroke passes
- 4D rotation composed from two 2D plane rotations (xw and yz, at different speeds)
- Depth sort rows by mean projected z before draw

**Motion character.** Hypnotic inside-out folding. The lattice pattern on the surface gives the impression of a fabric being wrung and unfolded. Interior and exterior of torus swap as the 4D rotation passes through the equator. Clearly "almost 3D."

**Sources.** Wolfram Demonstrations — Stereographic Projection of a 4D Clifford Torus; Brown University, Banchoff — *Beyond 3D* ch. 6; Wikipedia — Clifford torus.

**Novelty.** Mid-obscure as an animated generative element. The wrapping/inverting artifact is visually distinctive.

---

## Technique 4 — Seifert Surface Fiber Family

**Description.** Every torus knot T(p,q) is a fibered knot: its complement in S³ fibers over S¹. The fiber is a Seifert surface — a minimal-genus orientable surface spanning the knot. Animating the fiber parameter θ ∈ [0, 2π] sweeps through a continuously rotating family of these surfaces. Projected to 2D, this looks like a folded ribbon spinning through space.

**Parameterization.**
For T(2,3) trefoil, the fiber surface can be parameterized via the Milnor map:
```
f(z₁, z₂) = z₁² / |z₁² + z₂³|   (projects to angle on S¹)
Fiber_θ = f⁻¹(e^{iθ})
```
Numerically: use van Wijk & Cohen's approach — start from braid word, use a physically relaxed surface mesh. Animate θ.

**In the glyph.** Render a single fiber as a surface mesh (wireframe or filled with gradient). Animate θ → the surface rotates and folds inside the glyph. The knot boundary traces the same T(p,q) curve while the interior membrane spins. Use alpha on interior faces to show layering.

**Implementation primitives.**
- Pre-compute 30–60 fiber meshes (sample θ uniformly), cache as vertex arrays
- Interpolate between adjacent frames for smooth animation
- Depth sort triangles by centroid z for painter's algorithm
- Boundary curve drawn with thicker stroke and over/under gap rendering
- Color by signed distance from center of surface → gradient across each fiber

**Motion character.** A spinning membrane anchored to the knot boundary. The interior of the surface appears to breathe and rotate independently of the boundary. When the surface passes through its "base" orientation it looks almost like a Möbius strip.

**Sources.** van Wijk & Cohen, "Visualization of the Genus of Knots" (IEEE VIS 2006); Rolfsen, *Knots and Links* ch. 5 (Seifert surfaces); jessebett.com Torus Knot Fibration Visualization.

**Novelty.** Esoteric. Seifert fiber family animations are rare outside academic topology software.

---

## Technique 5 — Torus Link Multi-Strand (gcd(p,q) > 1)

**Description.** When p and q share a common factor d = gcd(p,q), the torus knot formula produces d separate closed curves — a torus link. T(2,2) = Hopf link (2 components); T(3,3) = three interlocked trefoils; T(4,6) = two interlocked cinquefoils. Each component is a shifted copy of the same curve.

**Parameterization.**
```
For component k = 0, …, d-1:
x_k(t) = (R + r·cos(q·t)) · cos(p·t + 2πk/d)
y_k(t) = (R + r·cos(q·t)) · sin(p·t + 2πk/d)
z_k(t) = r · sin(q·t)
```

**In the glyph.** Each component rendered as a separate colored stroke. Phase-offset the orbital rotation per component so they appear to chase each other around the torus surface. Color by component index. The linking number between each pair of components is p·q/d² — encodes as visual interweaving density.

**Implementation primitives.**
- d strokes, each with N/d sample points
- Over/under crossings between different components require sorting all segments globally by z before draw
- Animate global rotation plus per-component phase drift

**Motion character.** Multiple interlocked loops orbiting each other. Strong sense of mutual constraint — the strands can't pass through each other, so their motion is always coupled. Feels like a machine.

**Sources.** Wikipedia — Torus knot (torus link section); Adams, *The Knot Book* ch. 5 (links); Rolfsen, *Knots and Links* table of links.

**Novelty.** Mid-obscure. Torus links are less covered than knots in visualization work.

---

## Technique 6 — Dehn Twist Lattice Shear

**Description.** A Dehn twist along a curve γ on a surface is a homeomorphism: cut along γ, rotate one side by 2π, reglue. On the flat torus T² = R²/Z², the longitude Dehn twist is the shear map (x,y) → (x+y, y). Iterated Dehn twists generate the mapping class group of the torus, which is SL₂(Z). Applying a continuous family of SL₂(R) matrices to a lattice/foliation draws a visually continuous shearing and stretching motion.

**Parameterization.**
```
M(t) = [ [1, t], [0, 1] ]   (Dehn twist interpolation, t ∈ [0, 1])
Apply to a set of lines/curves on the square [0,1]²:
  P' = M(t) · P  mod 1
```
For genus-g: compose g pairs of Dehn twists to produce higher-genus shearing.

**In the glyph.** Tile the glyph with a fine grid or foliation lines on the flat torus fundamental domain. Apply the shear matrix continuously — lines slant, wrap around, create diagonal banding patterns that shift. The SDF mask clips the flat torus to the glyph shape, giving the illusion of a distorted grid seen through the letterform.

**Implementation primitives.**
- Draw 20–40 horizontal and vertical lines mod 1 on a [0,1]² domain mapped to canvas
- Each frame apply M(t) with t incrementing — lines shift diagonally
- When a line exits at x=1 it wraps to x=0 — the periodic boundary is the torus identification
- Animate t continuously; at t=1 the shear has completed one full twist

**Motion character.** Smooth, almost geological shearing. The lattice lines drift diagonally across the glyph, creating moiré-like interference as they periodically wrap. At irrational shear rates, lines never repeat and the torus is filled densely — gives an almost organic density buildup.

**Sources.** Thurston, *Three-Dimensional Geometry and Topology* vol. 1, ch. 2 (mapping class groups); Wikipedia — Dehn twist; Rieder, "Finitely Generating the Mapping Class Group with Dehn Twists" (UChicago REU 2017).

**Novelty.** Esoteric as a visual system. SL₂(Z) lattice shear as generative animation is essentially unseen in design tooling.

---

## Technique 7 — Lorenz Knot Orbit Tracing

**Description.** Periodic orbits of the Lorenz system are knots — and they're all Lorenz knots (a strict subset: only 8 of the first 250 prime knots appear). Each orbit is encoded by a binary itinerary (L/R symbol sequence) determining how the trajectory moves through the left and right wings of the butterfly attractor. The template is a branched surface; the orbit traces a specific path on it.

**Parameterization.**
Lorenz system:
```
dx/dt = σ(y-x)        σ = 10
dy/dt = x(ρ-z) - y    ρ = 28
dz/dt = xy - βz       β = 8/3
```
Integrate numerically with RK4; project the attractor's (x,y) directly to canvas for a flat 2D projection, or use (x,z) for the classic butterfly view. For specific periodic orbits, encode the itinerary and follow only that sub-orbit.

**In the glyph.** Render the full Lorenz attractor as a faint background trace (thin strokes, low alpha), then overlay a specific periodic orbit as a bright highlighted knot. Animate the integration in real time — the trace builds up, loops, and fills the glyph. The SDF mask clips the attractor to the letterform. Switch between different periodic orbits (different itineraries) to show different knot types emerging from the same dynamical system.

**Implementation primitives.**
- RK4 integration at dt = 0.005, ~50,000 steps for full attractor
- Normalize to canvas bounds; the attractor fills roughly [-20,20]³
- Periodic orbits: search for orbits that return to within ε of start after n steps
- Highlight with heavier stroke and depth-coded color (z → hue)

**Motion character.** Organic, fractal. The attractor never repeats, but the overall shape is stable. Switching to a periodic orbit gives a sudden moment of order inside the chaos — the knot "crystallizes" from the noise.

**Sources.** Ghys & Leys, "Lorenz and Modular Flows: A Visual Introduction" (josleys.com); Wikipedia — Lorenz system; Birman & Williams, "Knotted Periodic Orbits in Dynamical Systems I" (1983).

**Novelty.** Esoteric. Lorenz knots as visual elements are almost entirely absent from design practice.

---

## Technique 8 — Flat Torus Foliation

**Description.** A foliation of the torus by lines of slope p/q (rational) produces a finite set of closed curves — exactly a T(p,q) torus link projected flat. An irrational slope produces a single non-closing curve that densely fills the torus. Animating the slope from rational to irrational to rational creates a continuous transition from closed loops to space-filling to different closed loops.

**Parameterization.**
```
Line through (0, s) on T² = [0,1]²/~ with slope m = p/q:
y = m·x + s  mod 1
Animate m from p₁/q₁ → irrational → p₂/q₂
```
At rational slope: finitely many closed curves. At irrational (e.g. golden ratio): single dense curve.

**In the glyph.** Draw 40–80 parallel lines at slope m on the flat torus, clipped to the SDF mask. Animate m slowly. The lines drift and reorganize — at irrational slopes they fill the glyph evenly; at rational slopes they lock into discrete bundles. The glyph appears to be made of oriented grain that rotates and restructures.

**Implementation primitives.**
- For each line: start at (0, s_i), step by (dx, m·dx) with wraparound at boundaries
- Step size dx = 0.002 for smooth curves, 2000 steps max
- Animate m = golden_ratio + A·sin(ωt) to oscillate around irrational center
- Color by distance from nearest rational approximant (Farey sequence proximity)

**Motion character.** Meditative, crystalline. The transition from irrational (uniform fill) to rational (ordered stripes) looks like a material undergoing a phase transition. The glyph reads as structured at rational slopes and as textured grain at irrational ones.

**Sources.** Thurston, *Three-Dimensional Geometry and Topology* ch. 4 (foliations); Wikipedia — Irrational rotation; Adams, *The Knot Book* ch. 1 (rational tangles and slopes).

**Novelty.** Esoteric. Irrational foliation as animated design element is essentially novel.

---

## Technique 9 — Stereographic Knot Diagram (Rotating 3D → 2D)

**Description.** Take any 3D knot (not necessarily on a torus), apply a continuous 3D rotation, and re-project. The 2D diagram changes continuously — crossings appear and disappear, the topology is invariant but the diagram morphs. This is literally Reidemeister move territory: at singular projection angles two crossings merge or split (Reidemeister I/II/III). Animating the rotation produces a drawing that rewrites itself.

**Parameterization.**
```
Knot curve K(t) ∈ R³, t ∈ [0, 2π]
Rotation: R(θ,φ) applied to each K(t)
Project: X = K_x, Y = K_y  (orthographic)
         or X = K_x/(d - K_z), Y = K_y/(d - K_z)  (perspective)
Crossings: pairs (t₁, t₂) where projected X,Y match
```

**In the glyph.** Draw the knot as a continuous stroke with over/under gap rendering at each crossing. Rotate slowly — at generic angles the diagram is stable; near singular angles a crossing vanishes or doubles. The SDF clips to the glyph outline. The "rewriting" of the diagram at singular angles is a visual event: strands pass through each other's projections.

**Implementation primitives.**
- Sample knot at N = 400 points
- Detect crossings: O(N²) segment-segment intersection check, amortized with spatial grid
- Gap rendering: at each crossing, blank 4–6px on the under-strand, redraw over-strand
- Rotate by (dθ, dφ) per frame — keep dθ/dφ irrational to avoid periodicity

**Motion character.** The diagram feels alive, rewriting itself. Crossing count changes at singular angles (a topological event visible in the drawing). The underlying invariance — the knot type never changes — gives it a sense of hidden order.

**Sources.** Adams, *The Knot Book* ch. 1 (Reidemeister moves); Rolfsen, *Knots and Links* ch. 1; prideout.net — Generating SVG for Prime Knots.

**Novelty.** Well-known technique in knot theory education; as an animated generative element inside an SDF glyph it's mid-obscure.

---

## Technique 10 — Fox n-Coloring as Depth Field

**Description.** Fox n-coloring assigns a color from Z/nZ to each arc of a knot diagram such that at every crossing, twice the over-arc color equals the sum of the two under-arc colors (mod n). The trefoil is 3-colorable (exactly 9 valid colorings); higher-order knots have richer coloring structure. Use the coloring label as a depth proxy: arc color → z-height → rendering order and luminosity.

**Parameterization.**
```
At each crossing c: 2·b ≡ a + d (mod n)
where b = over-arc label, a,d = under-arc labels
Valid colorings: solve the linear system over Z/nZ
Map label l → depth z_l = l/n · z_range
```

**In the glyph.** Render a static or slowly rotating knot diagram with arcs colored by their Fox label. Use label → luminosity (higher label = brighter), giving natural depth stratification without full 3D computation. Animate by slowly cycling through all valid colorings — the arcs shift in depth, creating a pulsing rearrangement.

**Implementation primitives.**
- Enumerate Fox n-colorings: solve linear system mod n for small n (3, 5, 7)
- Map coloring to stroke weight + opacity + hue
- Cycle between valid colorings over T = 3–5s with smooth interpolation on the color values

**Motion character.** Subtle. The knot diagram appears stable but its depth field slowly breathes — arcs exchange prominence. Reads as a living diagram rather than a static mathematical illustration.

**Sources.** Adams, *The Knot Book* ch. 6 (colorings and invariants); Wikipedia — Fox n-coloring; Kauffman, *Knots and Physics* (coloring as algebraic invariant).

**Novelty.** Esoteric as a visual design system. Fox coloring is standard in knot theory courses but has never appeared as a generative animation technique in design work.

---

## Technique 11 — Torus Knot Complement (Seifert-Fibered Structure)

**Description.** The complement S³ \ T(p,q) is a Seifert-fibered space. It decomposes into a family of circles (generic fibers and two exceptional fibers of multiplicities p and q). Visualizing this decomposition inside the glyph — drawing the fibers as circles of varying size, packed into the complement — produces a circle-packing / inversion-like image related to Kleinian groups (per Mumford's *Indra's Pearls*).

**Parameterization.**
The exceptional fibers have multiplicities α₁ = p, α₂ = q. Generic fibers: a 1-parameter family of circles, parameterized by position in the orbifold base (a disk with two cone points). Near the exceptional fibers the circles shrink to the cone point.

**In the glyph.** Render concentric circle families emanating from two focal points (the projections of the two exceptional fibers). Use Möbius transforms to deform the packing continuously. The result looks like an Apollonian gasket variant — recursive circle packing that fills the glyph. Animate the transform parameter.

**Implementation primitives.**
- Two focus points; each fiber is a circle whose radius is determined by position along the base orbifold
- Compute circles via inversive geometry: given two foci f₁, f₂ and a parameter s, the orthogonal circle family is standard Möbius pencil geometry
- Animate the transform: apply a Möbius transform M(t) to the entire pencil

**Motion character.** Fractal-adjacent. The packing shifts and breathes; circles near the exceptional fibers approach zero size asymptotically. Closely related to the Kleinian limit-set imagery of *Indra's Pearls* but grounded in knot topology.

**Sources.** Mumford, Series & Wright, *Indra's Pearls* (Möbius transforms and circle packings); Thurston, *Three-Dimensional Geometry and Topology* ch. 3 (Seifert-fibered spaces); Wikipedia — Seifert-fibered space.

**Novelty.** Esoteric. Seifert-fibered complement circle packing as a design element is essentially original.

---

## Technique 12 — Holonomy Loop on Torus

**Description.** Parallel transport of a tangent vector around a closed loop on the flat torus accumulates zero holonomy (the torus has zero Gaussian curvature). But on a curved torus of revolution, holonomy is non-trivial and depends on the loop. Animating a vector being parallel-transported around shrinking/growing loops on the projected torus surface produces a subtle, physics-grounded motion: the vector rotates as the loop changes, tracking the intrinsic curvature.

**Parameterization.**
Flat torus: zero holonomy, vector returns to itself.
Embedded torus (major radius R, minor radius r):
```
K(θ, φ) = cos(θ) / (R + r·cos(θ))   (Gaussian curvature at point)
Holonomy angle for a loop γ: Ω = ∬_{interior} K dA  (Gauss-Bonnet)
```

**In the glyph.** Draw a vector field on the torus surface (projected to 2D). Animate a single highlighted vector being transported around a family of loops. The vector rotates by the holonomy angle — on a standard torus this can be non-trivial for loops linking the hole. The background vector field provides texture; the animated vector provides the focal motion.

**Implementation primitives.**
- Discretize the torus surface as above; compute K at each point
- Numerically parallel-transport: at each step, subtract the component of dv along the surface normal
- Draw as oriented arrow or flow line on the projected surface

**Motion character.** Quiet, precise. The transported vector rotates steadily as the loop grows. Pairs well as a secondary layer under a more dramatic primary (e.g., layered under the Hopf burst).

**Sources.** Wikipedia — Parallel transport; Thurston, *Three-Dimensional Geometry and Topology* ch. 1; do Carmo, *Differential Geometry of Curves and Surfaces* (standard holonomy reference).

**Novelty.** Esoteric. Parallel transport animation on a projected torus surface is unexplored in generative design.

---

## Top Picks for Prototyping

These four maximize the "almost 3D" feedback while staying buildable in a single canvas prototype session.

**1. Hopf Fibration Fiber Burst (Technique 2)** — highest visual impact. Linked Villarceau circles rotating in the glyph read as definitively 3D. The quaternion rotation is simple to implement and the coloring by fiber latitude gives immediate visual structure. Build this first.

**2. Clifford Torus 4D Rotation (Technique 3)** — the inside-out folding motion is unlike anything else in the gallery. The 4D rotation math is four lines of matrix multiply. The wireframe grid gives strong depth cues. Builds in under a day.

**3. Seifert Surface Fiber Family (Technique 4)** — the spinning membrane anchored to the trefoil boundary is the most conceptually distinctive. Pre-compute ~60 fiber meshes offline, then animate by cycling through them. The boundary knot curve acts as a persistent anchor for the viewer.

**4. Torus Knot Traversal with Live (p,q) Morphing (Technique 1)** — the most direct implementation, but the continuous (p,q) morphing (fractional winding as transition state) and the depth-sorted crossing render are what make it interesting beyond a standard Three.js demo. The foundation layer everything else can reference.

---

*Sources consulted: [Wolfram MathWorld — Torus Knot](https://mathworld.wolfram.com/TorusKnot.html) · [blackpawn.com — PQ-Torus](https://blackpawn.com/texts/pqtorus/default.html) · [Niles Johnson — Hopf Fibration](https://nilesjohnson.net/hopf.html) · [Wikipedia — Hopf fibration](https://en.wikipedia.org/wiki/Hopf_fibration) · [Wikipedia — Clifford torus](https://en.wikipedia.org/wiki/Clifford_torus) · [Wikipedia — Villarceau circles](https://en.wikipedia.org/wiki/Villarceau_circles) · [Wolfram Demonstrations — Clifford Torus Stereographic Projection](https://demonstrations.wolfram.com/StereographicProjectionOfA4DCliffordTorus/) · [van Wijk & Cohen — Visualization of the Genus of Knots](https://vanwijk.win.tue.nl/knot.pdf) · [Wikipedia — Seifert surface](https://en.wikipedia.org/wiki/Seifert_surface) · [Ghys & Leys — Lorenz and Modular Flows](https://www.josleys.com/articles/ams_article/Lorenz3.htm) · [Wikipedia — Dehn twist](https://en.wikipedia.org/wiki/Dehn_twist) · [arXiv — Lyons, Elementary Introduction to Hopf Fibration](https://arxiv.org/pdf/2212.01642) · [prideout.net — SVG for Prime Knots](https://prideout.net/blog/svg_knots/) · [Wikipedia — Fox n-coloring](https://en.wikipedia.org/wiki/Fox_n-coloring)*
