---
title: "Curve Flows & Active Contours — Research Round 2"
type: reference
status: archived
updated: 2026-04-24
description: "Curve flows: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-curve-flows
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/curve-flows.md
---

# Curve Flows & Active Contours — Research Round 2

*kol-sketch / TG Gullhamrar glyph prototype gallery*  
*Context: SDF-masked 2D canvas, closed or open polylines, aesthetic goal is dense fractal letterform motion.*  
*Differential growth (inconvergent/differential-line) is already implemented — no vanilla re-proposals.*

---

## 1. Curve-Shortening Flow (Gage–Hamilton–Grayson)

**Description.** Each point moves inward along the curve normal at speed equal to its signed curvature κ.

**Evolution equation.**
```
dX/dt = κ · n̂
```

**Gage & Hamilton (1986)** proved convex curves shrink to a round point. **Grayson (1987)** proved every embedded non-convex closed curve first becomes convex, then shrinks — the Gage–Hamilton–Grayson theorem. The curve remains embedded throughout.

**SDF application.** Layer a SDF-based inward drift: replace κ with `κ + λ · ∇SDF`. When λ > 0 the curve is also pulled toward the glyph boundary. This produces an "erosion" motion — loops shrink, bumps smooth, the whole curve collapses toward the medial axis unless replenished. Useful as a base decay layer over which you stack growth or repulsion.

**Implementation primitives.**
- Discretize as polyline; approximate κ at each vertex with angle-turn / segment-length.
- Explicit Euler: `Δt < 0.5 · Δs²` (parabolic CFL); use `Δt ~ 0.01` for typical segment lengths `Δs ~ 1–3px`.
- Remesh by arc-length: every N steps, redistribute vertices at uniform spacing to prevent coarsening at smooth regions and bunching at high-curvature ones.
- No self-intersection risk — the flow is embedded by theorem. No collision resolution needed.

**Motion character.** Steady, calming. Wrinkles iron out. A complex initial curve simplifies toward a smooth oval, then a dot. Dense folds do not grow — they decay. **Complexity: low → zero.** Best used in reverse (outward normal) to inflate a small seed shape outward until it hits the SDF wall.

**Novelty tier.** Well-known.

**Sources.**
- Gage, M. & Hamilton, R.S. "The heat equation shrinking convex plane curves." *J. Differential Geometry* 23 (1986) 69–96. [Project Euclid PDF](https://projecteuclid.org/journals/journal-of-differential-geometry/volume-23/issue-2/The-normalized-curve-shortening-flow-and-homothetic-solutions/10.4310/jdg/1214440025.pdf)
- Grayson, M.A. "The heat equation shrinks embedded plane curves to round points." *J. Differential Geometry* 26 (1987) 285–314.
- Interactive demo: [a.carapetis.com/csf](https://a.carapetis.com/csf/)

---

## 2. Osher–Sethian Level-Set Front Propagation

**Description.** Embed the curve as the zero-level-set φ of a scalar field; evolve φ as a Hamilton-Jacobi PDE. Topology changes are automatic.

**Evolution equation.**
```
∂φ/∂t + F · |∇φ| = 0
where F = F(κ, ∇I, ∇SDF, ...)
```
For curvature-driven speed: `F = ε·κ`. For SDF-driven inflow: `F = -c · SDF(x)`.

**SDF application.** The glyph SDF is directly wired as the speed function: `F = SDF(x)`. Outside the glyph, negative SDF pushes φ inward; at the boundary SDF ≈ 0 so the front stalls. This naturally traps the evolving curve inside the letterform without explicit clipping. Multiple disjoint loops emerge for free via topology change.

**Implementation primitives.**
- Grid-based: allocate a 2D float array at glyph-bbox resolution (e.g. 512×512).
- Upwind finite differences for spatial derivatives of φ; explicit Euler or TVD-RK2 in time.
- CFL: `Δt < Δx / max(|F|)`.
- Narrow-band optimization (Adalsteinsson & Sethian): only update cells within ±k·Δx of the zero set; cuts cost from O(N²) to O(kN).
- Reinitialization (Sussman et al. 1994) every 5–10 steps to keep φ a signed distance field.
- Extract curve by marching squares for rendering.

**Motion character.** Merging/splitting without any bookkeeping. A single loop can explode into multiple child loops that each fill a branch of a serif. High visual complexity from topology change alone. **Complexity: high, fractal topology.** Downside: grid-based, less amenable to SVG-clean polyline output; best rendered as raster overlay or converted via contour tracing.

**Novelty tier.** Well-known algorithm; less common as a generative-art primitive than differential growth.

**Sources.**
- Osher, S. & Sethian, J.A. "Fronts Propagating with Curvature-Dependent Speed." *J. Computational Physics* 79 (1988) 12–49. [PDF](https://math.berkeley.edu/~sethian/Papers/sethian.osher.88.pdf)
- Sethian, J.A. *Level Set Methods and Fast Marching Methods*, 2nd ed. Cambridge UP, 1999. [math.berkeley.edu](https://math.berkeley.edu/~sethian/2006/Publications/Book/2006/book_1999.html)

---

## 3. Geodesic Active Contours (Caselles–Kimmel–Sapiro)

**Description.** Snake-like contour that minimizes a weighted length in a Riemannian metric defined by image gradients. In the glyph context, replace image gradients with SDF gradients.

**Evolution equation.**
```
dX/dt = g(x) · κ · n̂  +  (∇g · n̂) · n̂
where g(x) = 1 / (1 + |∇SDF(x)|²)
```
The second term is a balloon force pulling toward low-g (high-gradient) loci — i.e., toward the glyph boundary.

**SDF application.** Wire `g` directly to the SDF: `g = sigmoid(-SDF / σ)` so the curve is attracted to the zero-crossing of the SDF (the glyph outline) and the curvature term smooths it. Unlike Chan-Vese, this is boundary-driven not region-driven, making it ideal for letterform edge-snapping.

**Implementation primitives.**
- Polyline or level-set; level-set handles topology.
- Polyline: explicit Euler, same CFL as CSF.
- Key addition: normalize `∇SDF` before weighting to avoid huge forces far from boundary.
- Needs reinitialization or reparametrization to prevent point clustering at concavities.

**Motion character.** Smooth convergence to glyph boundary — good for tracing the outline, not for dense interior filling. Once converged it freezes unless you add a secondary forcing term. **Complexity: low, terminal.** Pairs well as a "snap" phase after another algorithm roughens the curve.

**Novelty tier.** Mid-obscure in generative art context (well-known in CV).

**Sources.**
- Caselles, V., Kimmel, R. & Sapiro, G. "Geodesic Active Contours." *Int. J. Computer Vision* 22 (1997) 61–79. [Technion PDF](https://www.cs.technion.ac.il/wp-content/ron-kimmel/papers/CasKimSap_IJCV1997.pdf)
- Kass, M., Witkin, A. & Terzopoulos, D. "Snakes: Active contour models." *Int. J. Computer Vision* 1 (1988) 321–331. [PDF](https://www.cs.ait.ac.th/~mdailey/cvreadings/Kass-Snakes.pdf)

---

## 4. Chan–Vese Active Contours (Region-Based)

**Description.** Segments by minimizing energy based on regional intensity averages rather than edge gradients. In the glyph context, replaces image intensity with SDF-derived region labels.

**Evolution equation (level-set form).**
```
∂φ/∂t = δ(φ) [ μ·κ  -  λ₁(u - c₁)²  +  λ₂(u - c₂)² ]
```
where `c₁`, `c₂` are average values of field `u` inside/outside the zero set, `δ` is a regularized Dirac delta.

**SDF application.** Instead of an image, define `u(x) = -SDF(x)` (negative inside glyph, positive outside). `c₁` = mean inside region, `c₂` = mean outside. The curve then flows toward the glyph's interior-exterior boundary with region coherence, generating multiple disjoint sub-loops that each delineate a distinct SDF level band. Stacking multiple level-set channels gives simultaneous multi-curve segmentation of the letterform interior.

**Implementation primitives.**
- Implemented as level-set (same grid machinery as #2).
- Alternating updates: (a) update `c₁`, `c₂` from current φ; (b) evolve φ one step.
- CFL same as Osher–Sethian.
- `μ` controls curve smoothness (higher = rounder loops); `λ₁`, `λ₂` control region adherence.

**Motion character.** Stable, converging loops that collectively tile the glyph interior. Self-topologizes freely. Once converged, curve doesn't move without a perturbation stimulus. **Complexity: medium, converges to stable partition.** Interesting visual window: the transient before convergence.

**Novelty tier.** Well-known in CV; rare as a purely aesthetic generative primitive.

**Sources.**
- Chan, T.F. & Vese, L.A. "Active contours without edges." *IEEE Trans. Image Processing* 10 (2001) 266–277. [UCLA PDF](https://www.math.ucla.edu/~lvese/PAPERS/IEEEIP2001.pdf)
- scikit-image implementation: [plot_chan_vese](https://scikit-image.org/docs/stable/auto_examples/segmentation/plot_chan_vese.html)

---

## 5. Willmore Flow (L²-Gradient of Squared Curvature)

**Description.** Minimizes the integral of κ² (bending energy), fourth-order in space. Curves evolve by reducing their total bending rather than their total length.

**Evolution equation.**
```
dX/dt = -∇(∫ κ² ds)  =  -(∂²κ/∂s²  +  ½κ³) · n̂
```
(For planar curves; V = ∂ssκ + ½κ³ where ∂ss is arc-length second derivative.)

**SDF application.** A closed curve initialized as a rough, jagged letterform tracing evolves by smoothing its sharpest bends, not shrinking overall. Corners round out while the overall shape is preserved (length-penalized variant). With an added SDF confining potential, the curve oscillates inside the glyph like a rubber band seeking minimum bending — producing wiggly, organic shapes that are neither circular nor random. Initializing with many sharp folds (e.g., from a Hilbert-curve seed) produces rich transient motion.

**Implementation primitives.**
- Fourth-order PDE — explicit Euler requires `Δt < Δs⁴ / (something)`, extremely small steps.
- Use implicit or semi-implicit scheme (Rusu 2004; Barrett–Garcke–Nürnberg 2008) for stability.
- Polyline: compute κ and ∂ssκ via finite differences along arc-length parametrization. Remesh aggressively — coarsening is brutal for fourth-order flows.
- Alternatively: level-set formulation (Droske & Rumpf 2004).

**Motion character.** Slow, contemplative relaxation. Sharp features melt. The curve breathes rather than grows. **Complexity: low, visually refined.** Most interesting with a confining SDF term preventing full relaxation — the curve hunts for a minimum-bending configuration inside the glyph forever.

**Novelty tier.** Mid-obscure as a generative art algorithm.

**Sources.**
- Bobenko, A.I. & Schröder, P. "Discrete Willmore Flow." *Proc. SGP / ACM SIGGRAPH 2005 Courses*. [Caltech PDF](https://multires.caltech.edu/pubs/Willmore.pdf)
- Wardetzky, M. et al. "Discrete Quadratic Curvature Energies." [NYU PDF](https://cims.nyu.edu/gcl/papers/wardetzky2007dqb.pdf)
- JHU lecture notes on Willmore flow: [cs.jhu.edu](https://www.cs.jhu.edu/~misha/Fall09/14-willmoreflow.pdf)

---

## 6. Discrete Elastic Rod / Kirchhoff Elastica Flow

**Description.** A curve under Kirchhoff rod physics: bending stiffness resists curvature change, with optional torsional coupling (2D: just bending). The Euler elastica is the equilibrium — the variational minimum of `∫ κ² ds` at fixed length with endpoint constraints.

**Evolution equation (overdamped).**
```
dX/dt = -EI · (∂²κ/∂s² + ½κ³) · n̂  +  T · ∂²X/∂s²
```
where EI is bending stiffness and T is tension (Lagrange multiplier enforcing inextensibility).

**SDF application.** Initialize a straight or lightly curved elastic rod inside the glyph. Apply SDF boundary forces as "walls" — when the rod tries to extend through the glyph boundary, a penalty force repels it. The rod coils inside the letterform, finding a Kirchhoff equilibrium. With multiple rods stacked via repulsion (#7), the result looks like wound thread or a coiled spring letterform.

**Implementation primitives.**
- Bergou et al. (SIGGRAPH 2008) discrete elastic rods formulation: centerline as dynamic, material frame as quasistatic.
- 2D simplification: no torsion, just bending. Each vertex stores position; forces computed from discrete curvature (turn angle / segment length).
- Inextensibility via position-based constraint projection or a stiff spring.
- Timestep: `Δt ~ 0.1–1ms` for typical stiffness; implicit integration preferred.

**Motion character.** Writhing, coiling, spring-like. Can loop and self-intersect unless combined with self-repulsion. **Complexity: medium, physically plausible.** Beautiful transient snap-through behavior as the rod jumps between elastica solutions.

**Novelty tier.** Mid-obscure for 2D generative canvas use.

**Sources.**
- Bergou, M., Wardetzky, M., Robinson, S., Audoly, B. & Grinspun, E. "Discrete Elastic Rods." *ACM SIGGRAPH 2008*. [Columbia CG page](https://www.cs.columbia.edu/cg/rods/)
- Levien, R. "The elastica: a mathematical history." UC Berkeley Tech Report 2008. [PDF](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-103.pdf)

---

## 7. Repulsive Curves (Tangent-Point Energy + Sobolev Gradient)

**Description.** Global self-repulsion via the tangent-point energy: for every pair of points (x, y) on a curve, penalize `1/r(x,y)^α` where r is the radius of the circle tangent to x and passing through y. Gradient descent via fractional Sobolev inner product H_s.

**Evolution equation.**
```
dX/dt = -grad_{H_s} E_tp(X)
E_tp = ∬ r(x,y)^{-α} dx dy,  α ≥ 2
```

**SDF application.** The repulsion energy prevents the curve from crossing itself as it folds into the glyph under external forcing. Wire an external SDF attraction force: `F_ext = -∇SDF(X)` (pulls inward toward glyph boundary). Combine with an inextensibility constraint. The curve packs densely inside the glyph without any self-intersection bookkeeping — the energy handles it algebraically. This is the mathematically cleanest way to pack a curve inside a letterform.

**Implementation primitives.**
- C++ reference implementation from Crane lab (uses Polyscope for visualization).
- Core: build a bounding-volume hierarchy over (position, tangent) pairs; evaluate energy and gradient via fast multipole or BVH-accelerated quadrature.
- Sobolev solve: assemble fractional Laplacian matrix, solve linear system each step.
- Per-step cost: O(N log N) with BVH. N=1000 vertices runs real-time.
- Constraint: inextensibility enforced via projection; SDF boundary as soft penalty or hard projection.

**Motion character.** Smooth, self-avoiding coiling. Curves pack tightly into the glyph without crossing. Dense packing achievable. No messy self-intersection artifacts. **Complexity: high packing density, clean topology.** The best algorithm for "thread filling a letterform."

**Novelty tier.** Mid-obscure / esoteric for generative art (published 2021, rare outside SIGGRAPH crowd).

**Sources.**
- Yu, C., Schumacher, H. & Crane, K. "Repulsive Curves." *ACM Trans. Graphics* 40(2) 2021. [CMU project page](https://www.cs.cmu.edu/~kmcrane/Projects/RepulsiveCurves/index.html)
- arXiv preprint: [2006.07859](https://arxiv.org/abs/2006.07859)

---

## 8. Vortex Sheet / Birkhoff–Rott Evolution

**Description.** A curve is treated as a vortex sheet — a line of continuously distributed vorticity. Each point's velocity is the sum of the Biot-Savart contributions from all other points. The curve rolls up into spirals spontaneously.

**Evolution equation.**
```
dz*/dt = (1/2πi) · PV ∫ dΓ / (z(Γ,t) - z(Γ',t))
```
where z is complex position, Γ is circulation parameter, PV is Cauchy principal value.

**SDF application.** Initialize the vortex sheet as a curve following the glyph's medial axis. No SDF confinement is needed: the self-induced velocity rolls the sheet inward naturally. To confine, add image vortices (method of images) at the glyph boundary. The result is a letterform-shaped Kelvin–Helmholtz roll-up — the curve spirals into increasingly tight whorls, mimicking ink bleed or fluid flow channeled by the letterform.

**Implementation primitives.**
- Discretize as N vortex blobs: `dz_k/dt = Σ_{j≠k} Γ_j / (2πi(z_k - z_j))`.
- Desingularize with Krasny regularization: replace `|z_k - z_j|` with `sqrt(|z_k - z_j|² + δ²)` to avoid singularity.
- CFL-like constraint: `Δt · max|ω| < 0.5`.
- Self-intersection is expected and visually interesting — spiraling roll-ups are the whole point.
- No remeshing needed; point redistribution via adaptive insertion to maintain resolution near vortex cores.

**Motion character.** Explosive spiraling. Kelvin–Helmholtz instability produces increasingly fine whorls. The curve self-intersects (intentionally). **Complexity: very high, fractal spirals.** Computationally cheap O(N²) or O(N log N) with fast multipole. Visually closest to "ink dropped in water."

**Novelty tier.** Esoteric in generative art — almost unused in this context.

**Sources.**
- Birkhoff-Rott equation overview: [encyclopediaofmath.org](https://encyclopediaofmath.org/wiki/Birkhoff-Rott_equation)
- GitHub vortex sheet evolution: [flow-physics/vortex_sheet_evolution](https://github.com/flow-physics/vortex_sheet_evolution)
- Krasny, R. "A study of singularity formation in a vortex sheet by the point vortex approximation." *J. Fluid Mech.* 167 (1986) 65–93.

---

## 9. Medial-Axis Attracting Flow (Grassfire / Distance-Gradient Pull)

**Description.** Every point on the curve is pulled toward the medial axis of the glyph, defined as the locus of centers of maximal inscribed circles. Force = gradient of the "medial distance" field.

**Evolution equation.**
```
dX/dt = ∇M(X)  [+  curvature damping]
where M(x) = local maximum of distance-to-boundary field
```

**SDF application.** Compute the distance transform D(x) of the glyph interior. The medial axis is where `|∇D| ≈ 0` (away from smooth boundary sections). Drive curve points toward ridges of D: `F = ∇(∇²D)` or approximate medial axis as ridge set. A curve flowing under this force organically inhabits the skeleton of the letter — a stroke that traces the letter's inner topology. Branching of the medial axis (e.g. in an 'A', 'B', 'E') causes the curve to branch or fork as it seeks attractor lines.

**Implementation primitives.**
- Precompute glyph distance transform (e.g. EDT, exact Euclidean distance transform).
- Compute medial-axis ridge detector (local maxima of D in gradient direction, or Voronoi-based extraction).
- Polyline: per-vertex force toward nearest medial-axis point; add spring-based cohesion along curve.
- Timestep: explicit Euler, `Δt ~ 0.05`.
- No CFL singularity risk — forces are bounded by max(D).

**Motion character.** Purposeful convergence toward the letter's skeleton. Once at medial axis, the curve lies along the topological centerline of the glyph — like calligraphic pen strokes. **Complexity: low terminal, but topologically informative.** The interesting phase is the journey: a complex curve slowly simplifying to trace the letter's skeleton.

**Novelty tier.** Esoteric as a generative animation driver.

**Sources.**
- Blum, H. "A transformation for extracting new descriptors of shape." *Models for the Perception of Speech and Visual Form* (1967).
- Handwiki: [Grassfire transform](https://handwiki.org/wiki/Grassfire_transform)
- ScienceDirect medial axis overview: [link](https://www.sciencedirect.com/topics/computer-science/medial-axis)

---

## 10. Tangent-Angle Diffusion / Curve Fairing (Conformal Curvature Flow)

**Description.** Instead of moving vertices in normal direction, evolve the tangent angle θ(s) along the curve via heat equation: `∂θ/∂t = ∂²θ/∂s²`. This is equivalent to diffusing curvature along the arc, producing "fairing" — high-frequency wiggles propagate and spread rather than shrink.

**Evolution equation.**
```
∂θ/∂t = ∂²κ/∂s²   (tangent-angle diffusion = curvature diffusion along arc)
```
Positions recovered by integrating the rotated unit tangent.

**SDF application.** Initialize θ(s) as the tangent angle of a heavily noise-corrupted copy of the glyph boundary. Evolve: high-frequency oscillations propagate along the curve arc while low-frequency shape is preserved. The curve visually "shimmers" — its wiggles migrate rather than decay. Add SDF-gradient forcing to the reconstructed position to maintain glyph proximity.

**Implementation primitives.**
- Discretize: compute turn angles at each vertex, apply 1D Laplacian smoothing to the angle array.
- Reconstruct positions: `X_{k+1} = X_k + Δs · (cos θ_k, sin θ_k)`.
- Extremely cheap — O(N) per step.
- Timestep: `Δt < Δs²/2` (standard heat equation CFL).
- Accumulation of position reconstruction errors over long runs; renormalize periodically.

**Motion character.** Wiggles travel along the curve like waves. A wrinkled curve gently shimmers. **Complexity: medium, wave-like, non-shrinking.** The curve's global shape is stable; only its local texture migrates. Unique visual character among all flows listed here.

**Novelty tier.** Esoteric — rarely discussed in this form.

**Sources.**
- Crane, K. et al. "Robust fairing via conformal curvature flow." *ACM Trans. Graphics* 32(4) 2013. [ACM DL](https://dl.acm.org/doi/10.1145/2461912.2461986)
- Connection to curve shortening: any textbook on geometric flows, e.g. Huisken's lectures.

---

## 11. Chan–Vese Multiphase / Voronoi Region Partition Flow

**Description.** Extend Chan-Vese to N simultaneous level sets that compete to partition the glyph interior into N regions. Each boundary curve evolves to minimize inter-region energy. Closely related to Voronoi diagram dynamics.

**Evolution equation (per phase k).**
```
∂φ_k/∂t = δ(φ_k) [ μ·div(∇φ_k/|∇φ_k|)  -  Σ_j λ_{kj}(u - c_j)² ]
```
Phases advect simultaneously; each is attracted to the region where its mean fits best.

**SDF application.** Initialize N=6–12 level sets inside the glyph, each seeded at a different region. They compete to partition the glyph interior, with boundaries settling at equal-SDF-value level curves. The result is a Voronoi-like tessellation of the letterform, with boundaries that wobble dynamically.

**Motion character.** Organic cellular partition — looks like cell division inside the letterform. **Complexity: medium, converging but interesting transient.** N=3–5 gives readable complexity; N≥8 becomes fractal.

**Novelty tier.** Mid-obscure in generative art.

**Sources.**
- Chan, T.F. & Vese, L.A. (2001) — same as #4.
- Chan-Vese segmentation IPOL article (2012): [ipol.im PDF](https://www.ipol.im/pub/art/2012/g-cv/article.pdf)

---

## 12. Repulsive Curve Packing (Tangent-Point + SDF Confinement + Inextensibility)

**Description.** Direct extension of #7: multiple inextensible curve segments, each self-repelling and mutually repelling, confined inside the glyph SDF. Analogous to packing springs into a mold.

**Evolution equation.**
```
dX_i/dt = -grad_{H_s} [ E_tp(X_i) + Σ_{j≠i} E_tp(X_i, X_j) ]  +  F_SDF(X_i)
```

**SDF application.** Drop 3–8 inextensible arc-length-constrained curves into the glyph. They repel each other and the boundary. They organize into space-filling parallel orbits — like contour lines of the SDF itself, but self-organized. Visual result: a letterform wound with equidistant parallel threads.

**Motion character.** Slow cooperative organization. Dense packing. No crossings ever. **Complexity: high density, low topology change.** The final state is beautiful; the journey is also watchable.

**Novelty tier.** Esoteric — not seen applied to glyph rendering.

**Sources.**
- Yu, Schumacher & Crane (2021) — same as #7, §5 (curve packing application).
- [CMU project page](https://www.cs.cmu.edu/~kmcrane/Projects/RepulsiveCurves/index.html)

---

## Summary Table

| # | Algorithm | Topology change | Self-intersection | Fold density | Novelty |
|---|-----------|-----------------|-------------------|--------------|---------|
| 1 | Curve-Shortening Flow | No | Never | Low (shrinks) | Known |
| 2 | Osher-Sethian Level Set | Yes (free) | Never | High | Known |
| 3 | Geodesic Active Contours | With LS | Never | Low (terminal) | Mid |
| 4 | Chan-Vese | Yes (free) | Never | Medium | Mid |
| 5 | Willmore Flow | No | Never | Low (smooths) | Mid |
| 6 | Kirchhoff Elastic Rod | No | Unless combined | Medium (coils) | Mid |
| 7 | Repulsive Curves | No | Never | High (packing) | Mid/Esoteric |
| 8 | Vortex Sheet / Birkhoff–Rott | Yes (roll-up) | Yes (intentional) | Very high (spirals) | Esoteric |
| 9 | Medial-Axis Attracting Flow | No | No | Low (terminal) | Esoteric |
| 10 | Tangent-Angle Diffusion | No | No | Medium (wave) | Esoteric |
| 11 | Multiphase Chan-Vese | Yes | Never | Medium (cellular) | Mid |
| 12 | Multi-Curve Repulsive Packing | No | Never | Very high | Esoteric |

---

## Top Picks for Prototyping

**1. Repulsive Curve Packing (#12 / #7).** The strongest candidate. A single curve — or 3–5 curves — confined inside the glyph by SDF walls, self-repelling via tangent-point energy, inextensible. Produces the densely packed thread-in-letterform aesthetic at any zoom level. The Crane lab has open-source C++ to cannibalize. Implement in TypeScript by replacing the Sobolev solve with L-BFGS on a simplified energy.

**2. Vortex Sheet Roll-up (#8).** Completely unused in this domain, extremely cheap to implement (O(N²) with Krasny blobs), and produces fractal spiral patterns that look like ink dropped inside a glyph. Seed a vortex sheet along the glyph medial axis and watch it roll up. The self-intersecting spirals are the aesthetic.

**3. Willmore Flow + SDF confinement (#5).** Initialize a jagged high-curvature curve (e.g., from the existing differential-growth output) and let it relax via bending-energy gradient with an SDF spring term preventing escape. The curve hunts for its minimum-bending configuration inside the glyph forever — slow, contemplative, breathing motion unlike any of the existing 15 prototypes.

**4. Tangent-Angle Diffusion (#10).** The simplest to implement (O(N), 30 lines of code), and the most visually distinct: wiggles travel along the curve arc rather than growing or shrinking. Layer it on top of the existing differential-growth output as a post-process oscillation pass.

---

*Research compiled April 2026 for kol-sketch prototype gallery.*
