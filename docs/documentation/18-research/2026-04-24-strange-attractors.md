---
title: "Strange Attractors & Dynamical Systems — Research Round 2"
type: reference
status: archived
updated: 2026-04-24
description: "Strange attractors: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-strange-attractors
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/strange-attractors.md
---

# Strange Attractors & Dynamical Systems — Research Round 2

**Context:** KOL Gullhamrar glyph canvas, SDF masking, 15 existing prototypes (Clifford attractor already built — excluded here). Goal: attractors that stay bounded within SDF-scalable regions, or project naturally onto a 2D glyph canvas, or generate per-pixel texture from iterated convergence.

---

## 1. Peter de Jong Attractor

**Description:** Four-parameter sinusoidal 2D map. Bounded within radius 2 by construction — the most naturally glyph-ready 2D attractor after Clifford.

**Formula:**
```
x_{n+1} = sin(a·y_n) − cos(b·x_n)
y_{n+1} = sin(c·x_n) − cos(d·y_n)
```

**SDF application:** Scale the attractor's native [-2, 2] domain to the glyph bounding box. SDF clips points outside the letterform. Density histogram (accumulate hits per pixel, normalize, render as luminance) fills the glyph with filigree structure that changes shape per parameter set.

**Implementation:**
- Iterate 500k–2M points per frame, accumulate into a Float32 histogram
- Parameters: a, b, c, d ∈ [-3.0, 3.0]. Good starting set: `(1.641, 1.902, 0.316, 1.525)` (produces floral lobe structure); `(-2.0, -2.0, -1.2, 2.0)` (ribbon with central void)
- Initial: `(0.1, 0.1)`; warm-up 1000 iterations discarded
- SDF gate: only accumulate if `sdf(x,y) < 0` (inside glyph)

**Motion character:** Parameter-space animation — slowly drift one parameter with `sin(t * 0.003)`. The attractor morphs continuously between forms; the dense core expands and contracts. Trails not visible (point cloud), but morphing basin boundary is readable. Use fade-buffer trick: each frame multiply histogram by 0.97 before accumulating new points — creates a luminous erosion effect where old density fades while new density builds.

**Novelty tier:** Mid-obscure (de Jong is known in generative art circles but rarely SDF-gated).

**Sources:** [paulbourke.net/fractals/peterdejong](https://paulbourke.net/fractals/peterdejong/) · [Algosome — de Jong](https://www.algosome.com/articles/strange-attractors-de-jong.html) · [Dewdney, Scientific American, July 1987]

---

## 2. Gumowski-Mira Attractor

**Description:** Developed at CERN in 1980 to model subatomic particle trajectories. Produces galactic-spiral structures, closed orbits, and chaotic sea in the same parameter family — extraordinary range of visual output.

**Formula:**
```
G(x) = μx + 2(1−μ)·x² / (1 + x²)
x_{n+1} = y_n + α·y_n·(1 − β·y_n²) + G(x_n)
y_{n+1} = −x_n + G(x_{n+1})
```

**SDF application:** The attractor can produce shapes spanning [-20, 20] but many parameter sets produce tight spiral/orbital forms easily scaled to a glyph. Map the attractor's tight-orbit regime into glyph space. The spiral arms naturally fill letterform curves.

**Implementation:**
- Parameters: α ∈ [-1, 1], β ∈ [-1, 1], μ ∈ [-1, 1]. Tight galactic spirals near `α=0.008, μ=0.008`; chaotic cloud at `μ=-0.48, α=0.05`
- Initial: `(x₀=0, y₀=0.5)` — sensitive to IC
- 200k–500k iterations per frame
- Pre-normalize to glyph bounding box after computing trajectory range from warmup run

**Motion character:** The transition from closed orbit (KAM tori) to chaotic sea as α increases is visually spectacular — rings dissolve into noise. Animate α slowly across this transition. Highly readable.

**Novelty tier:** Esoteric (almost never seen in generative art despite extraordinary visual variety).

**Sources:** [paulbourke.net/fractals/GumowskiMira](https://paulbourke.net/fractals/GumowskiMira/) · [Wolfram Demonstrations: Gumowski-Mira](https://demonstrations.wolfram.com/StrangeAttractorOfGumowskiMira/) · [WorldScientific: Improved Gumowski-Mira Map, 2022](https://www.worldscientific.com/doi/10.1142/S0218127422500997)

---

## 3. Ikeda Map

**Description:** 1979 model of light cycling in a nonlinear optical ring resonator. 2D complex-plane map. Produces a twisted, layered attractor with baroque internal structure.

**Formula:**
```
t_n = 0.4 − 6/(1 + x_n² + y_n²)
x_{n+1} = 1 + u·(x_n·cos(t_n) − y_n·sin(t_n))
y_{n+1} = u·(x_n·sin(t_n) + y_n·cos(t_n))
```

**SDF application:** At `u=0.9`, the attractor is naturally bounded within roughly [-2, 3] × [-2, 2]. Scale to glyph. The attractor has pronounced layering — density rings that suggest depth without being 3D.

**Implementation:**
- Parameter `u`: chaos onset at u ≈ 0.6; rich structure at `u = 0.85–0.918`; `u=0.9` is classic
- Initial: `(0.0, 0.0)`; discard first 200 iterations
- 1M iterations per frame for full density fill
- Self-similar shrimp structures in parameter space — scanning u from 0.8 to 0.95 animates bifurcation cascade

**Motion character:** At `u` near a period-doubling bifurcation, two sub-attractors suddenly split or merge — a hard visual event. Slow scan of `u` across this range creates a readable metamorphosis. The "twist" rotation at each iteration is visible in partial-iteration renders.

**Novelty tier:** Mid-obscure.

**Sources:** [Wikipedia: Ikeda map](https://en.wikipedia.org/wiki/Ikeda_map) · [rreusser.github.io/ikeda](https://rreusser.github.io/ikeda/) · [arXiv:2408.11254 — Bifurcation Patterns in Ikeda Map](https://arxiv.org/html/2408.11254v1)

---

## 4. Hénon Map (and Generalized Family)

**Description:** Simplest 2D quadratic map with a strange attractor. Thin parabolic arms with Cantor-set transverse structure. The generalized version allows a richer family of forms.

**Formula:**
```
x_{n+1} = 1 − a·x_n² + y_n
y_{n+1} = b·x_n
```

**SDF application:** Classic parameters `a=1.4, b=0.3` produce an attractor spanning approximately [-1.5, 1.5] × [-0.5, 0.5]. Scale to glyph. The thin banana-like arms sit inside a letterform cleanly. Vary `a` continuously for a visible bifurcation animation — the arm structure thickens/splits.

**Implementation:**
- Classic: `a=1.4, b=0.3`. Period-doubling cascade begins near `a=1.07`; richest structure between `a=1.25–1.4`
- Initial: `(0.0, 0.0)`, discard first 1000 iterations
- 500k iterations; render as density histogram
- Generalized variant: replace `x²` with `|x|^(1+ε)` for smoother morphing

**Motion character:** Parameter-scan of `a` from ~1.0 upward shows the attractor born via period doubling — completely readable. The Cantor-transverse structure is elegant but needs a zoom-in to read at glyph scale; works better as a thin-line texture than a filled mass.

**Novelty tier:** Well-known, but the bifurcation animation reading is underused in generative art.

**Sources:** [Wikipedia: Hénon map](https://en.wikipedia.org/wiki/H%C3%A9non_map) · [Fractal Foundation: Henon Attractor](https://fractalfoundation.org/OFC/OFC-7-3.html) · [Sprott SABOOK Chapter 3](https://sprott.physics.wisc.edu/fractals/booktext/SABOOK.HTM)

---

## 5. Thomas' Cyclically Symmetric Attractor

**Description:** Introduced by René Thomas (1999). Fully cyclic symmetry: each axis depends on the sine of the next. Parameter `b` controls dissipation — single knob from chaos to fixed point.

**Formula:**
```
dx/dt = sin(y) − b·x
dy/dt = sin(z) − b·y
dz/dt = sin(x) − b·z
```

**SDF application:** Project 3D trajectory to 2D using a fixed orthographic camera looking down the [1,1,1] axis (preserves cyclic symmetry). The projection naturally produces a three-fold symmetric shape that fills glyph strokes evenly. Render as animated trail: keep last N=1000–5000 points, draw with opacity falloff.

**Implementation:**
- `b=0.19`: canonical Thomas attractor, moderately chaotic, three-lobe structure
- `b=0.15`: wilder, larger extent; `b=0.208`: near-periodic, visible loops
- dt=0.05, RK4; total 200k–500k integration steps accumulated as density
- Camera: rotate orbit angle slowly over time for parallax effect — the 3-fold symmetry is preserved under [1,1,1]-axis rotation

**Motion character:** Excellent. The three-lobe structure of Thomas is visually interpretable as a rotating object. Near `b=0.208` the trajectory traces visible loops before losing periodicity — a clean "breathing" motion. Trail mode (last N points) shows the attractor as a moving worm.

**Novelty tier:** Mid-obscure (cited in dynamical systems literature but rare in generative art).

**Sources:** [Medium: Thomas Attractor](https://medium.com/@rh.h.rad/thomas-attractor-exploring-the-beauty-of-chaotic-dynamics-169208a7dcab) · [dynamicmath.xyz/strange-attractors](https://www.dynamicmath.xyz/strange-attractors/) · [arXiv:2408.09525 — Thomas Attractor](https://arxiv.org/html/2408.09525v1)

---

## 6. Halvorsen Attractor

**Description:** Cyclically symmetric 3D system, similar topology to Thomas but quadratic nonlinearity instead of sinusoidal. Denser, more tangled structure. Single free parameter.

**Formula:**
```
dx/dt = −a·x − 4·y − 4·z − y²
dy/dt = −a·y − 4·z − 4·x − z²
dz/dt = −a·z − 4·x − 4·y − x²
```

**SDF application:** Same projection strategy as Thomas: orthographic camera on [1,1,1] axis. The Halvorsen attractor is denser and more "braided" — at glyph scale it fills the interior more uniformly than Thomas, better for a filled-glyph look. Animate by precessing the camera.

**Implementation:**
- `a=1.4`, initial `(0.1, 0, 0)`, dt=0.01, RK4
- Attractor spans roughly [-8, 8] in each axis; normalize to glyph bounds
- Density accumulation with 1M+ integration steps gives rich fill
- `a` range 1.0–1.8 stays chaotic; lower `a` → wilder orbits

**Motion character:** Dense braid — individual trails are harder to read than Thomas, but total density evolves smoothly. Best used as a texture layer rather than a trail. Animating camera rotation reveals the 3-fold braided tube structure.

**Novelty tier:** Esoteric in generative art contexts.

**Sources:** [dynamicmath.xyz: Halvorsen](https://www.dynamicmath.xyz/calculus/velfields/Halvorsen/) · [vorillaz.com/halvorsen-attractor](https://www.vorillaz.com/halvorsen-attractor/) · [ResearchGate: Halvorsen numerical integration](https://www.researchgate.net/figure/Numerical-integration-process-typical-chaotic-attractors-for-Halvorsen-s-dynamical_fig4_228831061)

---

## 7. Aizawa Attractor

**Description:** 6-parameter 3D system discovered by Yoji Aizawa. Produces a distinctive toroidal structure — a "sphere threaded by a tube." The most sculptural of the standard attractor set.

**Formula:**
```
dx/dt = (z − b)·x − d·y
dy/dt = d·x + (z − b)·y
dz/dt = c + a·z − z³/3 − (x² + y²)·(1 + e·z) + f·z·x³
```

**SDF application:** The torus-sphere shape has a hollow interior, meaning a projection along z produces an annular density distribution — naturally mimics the enclosed interior of letters like O, D, P. Project to the xy-plane; density outside the ring is low, which fits inside a filled glyph stroke. Animate by slowly rotating the projection axis.

**Implementation:**
- `a=0.95, b=0.7, c=0.6, d=3.5, e=0.25, f=0.1`; initial `(0.1, 0, 0)`, dt=0.01, RK4
- xy projection spans roughly [-1.5, 1.5]; scales directly to glyph
- Trail mode (last 2000 points, alpha falloff) shows the orbital precession beautifully
- Varying `c` from 0.4 to 0.8 morphs the tube thickness

**Motion character:** The torus orbits are visually readable as a spinning ring. At standard parameters the trajectory precesses around the torus — in trail mode this looks like a glowing ring being continuously traced. High motion readability.

**Novelty tier:** Mid-obscure.

**Sources:** [algosome.com: Aizawa](https://www.algosome.com/articles/aizawa-attractor-chaos.html) · [strange-attractors.jujiplay.com/aizawa](https://strange-attractors.jujiplay.com/aizawa) · [ResearchGate: Aizawa 3D behavior](https://www.researchgate.net/figure/3D-Chaotic-behavior-for-the-Aizawa-attractor-given-by-Eq46-for-several_fig24_346489971)

---

## 8. Newton Fractal Basin Map

**Description:** Per-pixel convergence: each pixel is a starting point for Newton's method on a complex polynomial. Pixels are colored by which root they converge to and how fast. Boundaries between basins are fractal and infinitely detailed.

**Formula (Newton iteration for z³ − 1 = 0):**
```
z_{n+1} = z_n − f(z_n)/f'(z_n)
         = z_n − (z_n³ − 1)/(3·z_n²)
         = (2·z_n³ + 1)/(3·z_n²)
```
Three roots: `1, e^(2πi/3), e^(4πi/3)`

**SDF application:** The glyph defines the viewport region in the complex plane. Each pixel inside the SDF-masked glyph computes Newton iteration; color encodes which root it reached (3-color palette) and iteration count (luminance). The glyph letterform becomes a window into an infinite fractal texture. Pan/zoom parameters can be animated to fly through the fractal at glyph scale.

**Implementation:**
- Per-pixel, runs entirely on GPU (fragment shader or compute shader)
- Complex plane window: center near `(0, 0)`, width ~3.0; zoom in 2× per second for fractal flythrough
- Max iterations: 64–128; convergence threshold: `|z_n³ − 1| < 0.001`
- Richer polynomials: `z⁴ − 1` (4 roots, more complex boundaries), `z⁵ − z` (mixed poles)
- SDF masks which pixels to compute; outside pixels are background

**Motion character:** Static at fixed zoom, but animated zoom/pan creates an infinite-depth flythrough that never repeats. Boundary filaments appear to grow and branch as zoom level changes. The 3-fold or 4-fold color symmetry maps naturally onto letterform symmetry.

**Novelty tier:** Mid-obscure as a generative art technique; the SDF-masked viewport framing is novel.

**Sources:** [Wikipedia: Newton fractal](https://en.wikipedia.org/wiki/Newton_fractal) · [malinc.se/m/NewtonFractals.php](http://www.malinc.se/m/NewtonFractals.php) · [softologyblog: Root-Finding Fractals](https://softologyblog.wordpress.com/2011/01/20/root-finding-fractals/)

---

## 9. Lyapunov Fractal (Markus-Hildebrand)

**Description:** 2D parameter-space map of stability vs. chaos in the logistic map under alternating growth parameters. Discovered by Mario Markus and Benno Hess at Max Planck Institute, late 1980s. Produces organic, visceral imagery — looks like cross-sections of biological tissue.

**Formula:**
```
r_n cycles through sequence string S (e.g., "AABAB")
  where A maps to parameter a, B maps to parameter b
For each pixel (a, b):
  iterate logistic map x_{n+1} = r_n · x_n · (1 − x_n) starting at x=0.5
  compute Lyapunov exponent λ = (1/N) Σ ln|r_n(1 − 2x_n)|
Color by: λ < 0 (stable, cool color), λ > 0 (chaotic, warm color)
```

**SDF application:** The glyph masks the (a, b) parameter plane. Each pixel inside the SDF computes λ for its coordinate. The resulting image fills the letterform with a organic stability/chaos texture. The string S and the parameter range window can be animated — shifting window center pans through the fractal at glyph scale.

**Implementation:**
- Parameter range: a, b ∈ [2.0, 4.0] (logistic map chaos regime)
- Sequence strings: "AB" (produces classic Markus-Lyapunov image), "AABAB", "BBBBA" (each gives different organic shape)
- N=1000 warmup + 1000 measurement iterations per pixel
- Runs per-frame on GPU; animate by shifting the window center by `0.001·sin(t)`
- Color map: map λ to blue (−2 to 0) → black (0) → yellow (+0.5 to +2)

**Motion character:** Static image at fixed parameters. Animates best as a slow fractal zoom/pan — the organic boundary detail appears and recedes. The stability boundary (λ=0 contour) can be extracted and animated as a moving line through the glyph, which is visually dramatic.

**Novelty tier:** Esoteric. Markus-Lyapunov is rarely used in generative art and almost never SDF-masked.

**Sources:** [Wikipedia: Lyapunov fractal](https://en.wikipedia.org/wiki/Lyapunov_fractal) · [Fractview: Lyapunov Fractals](https://fractview.wordpress.com/2018/02/21/lyapunov-fractals/) · [mathimages.swarthmore.edu: Markus-Lyapunov](https://mathimages.swarthmore.edu/index.php/Markus-Lyapunov_Fractals)

---

## 10. Standard Map (Chirikov-Taylor)

**Description:** The canonical area-preserving map. At low K: concentric invariant tori (KAM theory). At K > 0.9716: last torus breaks, global chaos begins. At high K: "stochastic sea" with embedded islands. The coexistence of ordered islands and chaotic sea is unique.

**Formula:**
```
p_{n+1} = p_n + K·sin(x_n)    (mod 2π)
x_{n+1} = x_n + p_{n+1}       (mod 2π)
```

**SDF application:** Map the torus [0, 2π] × [0, 2π] to the glyph bounding box. SDF clips the periodic domain. Each trajectory is seeded from a different initial condition — render 50–200 trajectories simultaneously with different hue, all clipped by SDF. At K ≈ 0.7, the invariant curves produce concentric ring topology; at K ≈ 1.2, the stochastic sea dominates with visible islands.

**Implementation:**
- `K=0.5`: mostly ordered (beautiful nested rings); `K=0.9716`: critical (last KAM torus); `K=1.5`: mixed sea+islands
- 200 seed points distributed across the torus; each iterated 10k steps per frame
- Color each orbit by seed hue; opacity by local density
- Animate K from 0.3 to 2.0 over ~300 frames to show KAM breakdown

**Motion character:** At K near the critical value, individual orbits can be traced as smooth curves that suddenly "escape" into the stochastic sea — this transition is one of the most visually readable events in all of dynamical systems. Excellent motion narrative.

**Novelty tier:** Well-known in physics, esoteric in generative art.

**Sources:** [Wikipedia: Standard map](https://en.wikipedia.org/wiki/Standard_map) · [Scholarpedia: Chirikov standard map](http://www.scholarpedia.org/article/Chirikov_standard_map) · [ibiblio.org: Standard Map interactive](https://ibiblio.org/e-notes/Chaos/stdmap.htm)

---

## 11. Sprott-Linz F (Simplest Chaotic Jerk System)

**Description:** Algebraically the simplest known 3D chaotic ODE — only 5 terms. A "jerk" system (third-order in one variable). Single parameter. Produces a scroll-type attractor similar to Rössler but starker.

**Formula (as coupled system):**
```
dx/dt = y
dy/dt = z
dz/dt = −a·z + y² − x
```
`a = 0.5`

**SDF application:** Project 3D trajectory to 2D (xz plane or xy plane — both give different character). The xz projection produces a single scroll with visible spiraling inward. Trail mode (last 3000 points) shows the trajectory as a continuous moving curve. The simplicity of the equations means the motion is clean and readable — not a tangled hairball.

**Implementation:**
- `a=0.5`, initial `(0.1, 0, 0)`, dt=0.05, RK4
- xz projection: spans roughly [-2.5, 2.5] × [-5, 5]; normalize to glyph
- Trail: last 2000–4000 points with alpha `(i/N)^1.5`; animated continuously
- Perturb initial condition by ε=0.001 each restart to show sensitivity

**Motion character:** The single-scroll roll is highly readable — the trail appears to continuously wrap around a central region. Near `a=0.5` the motion has a clear orbital rhythm interrupted by chaotic jumps. Good for a "living letterform" effect where motion is always visible but never predictable.

**Novelty tier:** Esoteric. Almost no generative art uses this despite its ideal properties.

**Sources:** [Sprott pubs: Paper229](https://sprott.physics.wisc.edu/pubs/PAPER229.HTM) · [Sprott: Algebraically Simple Chaotic Flows](https://wippl.wisc.edu/pub_files/journal/Sprott126.pdf) · [YouTube: Sprott Linz F Attractor](https://www.youtube.com/watch?v=oYWJplOlN_w)

---

## 12. Rössler Attractor (3D Trail Projection)

**Description:** Classic 1976 system — only one nonlinear term. Produces a ribbon-like scroll that is the clearest, most readable 3D attractor for trail-based animation.

**Formula:**
```
dx/dt = −y − z
dy/dt = x + a·y
dz/dt = b + z·(x − c)
```

**SDF application:** Project xy plane (the "flat" scroll plane) directly to the glyph. The trajectory stays within a donut-like region in xy — visually a spiral that occasionally "pops up" via the z-term and resets. Trail animation: last 2000–6000 points with opacity falloff. The ribbon structure is clearly visible at glyph scale.

**Implementation:**
- Classic: `a=b=0.2, c=5.7`; initial `(0.1, 0, 0)`, dt=0.05, RK4
- xy extent: roughly [-11, 13] × [-10, 12] at these parameters; normalize
- `c` parameter controls complexity: `c=4.0` period-2 orbit, `c=5.7` chaotic, `c=14` strongly chaotic with visible spiral density bands
- Trail: 3000 points minimum for the ribbon structure to be visible

**Motion character:** Excellent. The xy-projected Rössler ribbon is the most legible continuous-trail attractor — the "arm" sweeps outward then contracts, producing rhythmic motion. The z-pop reset is visible as a sudden trail discontinuity. Well-known but the SDF-trail framing hasn't been done.

**Novelty tier:** Well-known equation, novel in trail-mode SDF context.

**Sources:** [Wikipedia: Rössler attractor](https://en.wikipedia.org/wiki/R%C3%B6ssler_attractor) · [Scholarpedia: Rossler attractor](http://www.scholarpedia.org/article/Rossler_attractor) · [fabriziomusacchio.com: Rössler](https://www.fabriziomusacchio.com/blog/2024-03-10-roessler_attractor/)

---

## Top Picks for Prototyping

Ordered by motion readability and prototyping payoff — not visual complexity.

### 1. Rössler Trail (build first)
The xy ribbon projection is the fastest path to a "living letterform." Trail mode, 3000–6000 points, RK4 integration running continuously. Motion is immediately readable — the sweeping arm and the z-reset create a visible rhythm. One JS file, no shader needed, ~50 lines of logic.

### 2. Aizawa Trail
The precessing torus is the most sculptural motion in this list. Trail mode shows a glowing ring being continuously redrawn. Slightly harder to tune than Rössler (6 parameters vs. 3), but the visual payoff is higher — the toroidal structure fills letterform interiors naturally. Also ~50 lines of RK4 + projection.

### 3. Standard Map (KAM Breakdown)
The most conceptually unique in the set. 200 seed points, each traced as a colored orbit, all clipped by SDF. Animate K from 0.5 to 1.5 over time. The moment the last KAM torus breaks is one of the most dramatic transitions in dynamical systems — and it's completely visible. Requires multi-orbit management but no 3D integration.

### 4. Newton Fractal Basin
Only viable as a GPU shader (fragment shader per pixel). But if the codebase already has a canvas shader pipeline (Gray-Scott does), this slots in cleanly. The SDF viewport framing of a per-pixel fractal texture is the most architecturally novel of these — it's not a point cloud or a trail but a fundamentally different rendering mode. `z³ − 1` is the right starting polynomial (3-fold symmetry matches many letterforms).

---

*Gumowski-Mira is the sleeper pick if motion-readability is less critical — the galactic-spiral forms are extraordinary and the KAM-transition animation is comparable to the Standard Map. Save for round 3.*
