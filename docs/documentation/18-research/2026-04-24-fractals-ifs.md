---
title: "Fractals & IFS — Research Round 2"
type: reference
status: archived
updated: 2026-04-24
description: "Fractals: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-fractals-ifs
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/fractals-ifs.md
---

# Fractals & IFS — Research Round 2

*kol-sketch prototype gallery — SDF-masked TG Gullhamrar glyph context*

---

## 1. Flame Fractals (Iterated Function System + Nonlinear Variations)

**Description.** An IFS where each affine map is followed by a nonlinear "variation" function (sinusoidal, spherical, swirl, horseshoe, etc.), rendered via log-density histogram rather than simple point plotting.

**Core iteration.**
```
pick random map Fj with probability pj
(x,y) = Fj_affine(x,y)          // standard contractive affine
(x,y) = variation_blend(x,y)     // e.g. sinusoidal: (sin x, sin y)
color = lerp(color, Cj, 0.5)     // structural blending
increment histogram[pixel(x,y)]
```
After N iterations: `alpha = log(freq) / log(freq_max)`, tone-mapped to display.

**Glyph application.** Design 4–8 contractive maps whose combined attractor sits inside the glyph bounding box. The log-density renderer naturally produces bright filaments — the glyph SDF masks the histogram accumulation buffer; only pixels inside the letterform accumulate counts.

**Implementation primitives.**
- 4–8 affine maps with probabilities summing to 1
- 49 standard variation types (Draves paper enumerates all); start with sinusoidal + spherical + swirl
- Per-frame budget: 500k–2M chaos-game iterations into a 512×512 or 1024×1024 histogram
- Tone map: `color = pow(freq/max_freq, gamma)` with gamma ~0.4
- Structural color: each map assigned a hue; point color is running lerp

**Motion character.**
- Animates well: linearly interpolate affine coefficients between two keyframe parameter sets — the attractor morphs continuously. Parameter drift (slow Perlin walk of coefficients) produces living, breathing forms.
- Zoom reward: HIGH. Log-density filaments have genuine cross-scale detail. Zoom into a tendril and sub-tendrils appear.

**Novelty tier.** Well-known in fractal art community (Apophysis/Fractorium), but rare in web generative art. In glyph context: esoteric.

**Sources.**
- Scott Draves & Erik Reckase, [The Fractal Flame Algorithm](https://flam3.com/flame_draves.pdf) (2008)
- [Fractal flame — Wikipedia](https://en.wikipedia.org/wiki/Fractal_flame)
- [Fractorium — Algorithm](http://fractorium.com/?page_id=35)

---

## 2. Buddhabrot / Nebulabrot (Escape-Orbit Density)

**Description.** Instead of coloring by escape time, sample random candidate points, keep only those that escape, then accumulate every visited pixel along each escaping orbit into a density histogram. The result looks like a luminous figure — reversed probability distribution over Mandelbrot trajectories.

**Core iteration.**
```
for each random c in sampling region:
    run z = z^2 + c up to max_iter
    if escapes:
        re-run orbit, increment histogram[pixel(z)] for each step
```
Nebulabrot: generate three grayscale histograms at max_iter = {2000, 200, 20}, map to RGB channels.

**Glyph application.** Sample `c` values uniformly from the glyph SDF interior (rejection-sample against SDF). Orbits escape outward but the histogram accumulation is global — the density painting naturally concentrates along the glyph boundary's Mandelbrot-adjacent structure. Alternatively, accumulate only iterations that land inside the glyph SDF, creating a density portrait of the orbit structure within the letterform.

**Implementation primitives.**
- Offline pre-render into a Float32 density buffer (CPU or WebWorker)
- 10M–100M sample points for a clean image; progressive refinement works well
- Display via log-tone-map and optional Gaussian blur pass
- No per-frame realtime iteration needed — animate by drifting the sampling region or the max_iter parameter

**Motion character.**
- Direct animation is expensive. Best approach: pre-render a sequence with slowly drifting max_iter or sampling window, scrub in display. Alternatively, animate via progressive accumulation (run 50k samples/frame, accumulate additively — the image coalesces live).
- Zoom reward: HIGH for the full render. Zoomed crop is effectively just a crop of a high-resolution precomputed buffer — plan for 4K output.

**Novelty tier.** Mid-obscure. Melinda Green's 1993 technique; most web devs have never implemented it.

**Sources.**
- [Buddhabrot — Wikipedia](https://en.wikipedia.org/wiki/Buddhabrot)
- Melinda Green, [Buddhabrot rendering method](https://superliminal.com/fractals/bbrot/)
- [Softology's Buddhabrot post](https://softologyblog.wordpress.com/2011/06/26/buddhabrot-fractals/)

---

## 3. Orbit Traps on Julia/Mandelbrot (Geometric + Procedural)

**Description.** During standard escape-time iteration, instead of coloring by escape count, record the minimum distance from the orbit to a "trap" shape (point, cross, ring, procedural function). That minimum distance becomes the color.

**Core iteration.**
```
trap_dist = INF
for each iteration of z = z^2 + c:
    trap_dist = min(trap_dist, dist(z, trap_shape))
    if |z| > bailout: break
color = palette(trap_dist)
```
Trap shape can be a point, a cross (`min(|Re(z)|, |Im(z)|)`), a ring (`|abs(z) - r|`), or a procedural function (another IFS, fbm noise, Pickover popcorn: `x -= h*sin(y + tan(3y)); y -= h*sin(x + tan(3x))`).

**Glyph application.** Compute the Julia set on a viewport centered inside the glyph. Use the glyph SDF itself as the trap shape — `dist(z, glyph_SDF)` — so the fractal filaments literally emanate from the letterform edges. Restrict iteration domain to the glyph interior via SDF early-exit.

**Implementation primitives.**
- Per-pixel fragment shader (WebGL); trivially parallelizable
- Smooth iteration count for anti-banding: `n + 1 - log(log(|z|))/log(2)`
- Trap types to try first: cross trap, ring trap, bitmap trap (use glyph outline as bitmap)
- Frame cost: 512×512 at 256 iterations = ~67M ops, GPU handles this at 60fps

**Motion character.**
- Animate c parameter along a path in the c-plane — Julia morphs continuously.
- Animate trap position or trap type blend.
- Zoom reward: VERY HIGH. Every zoom level reveals new filament structure. The canonical zoom-rewarding fractal.

**Novelty tier.** Orbit traps themselves are mid-obscure to practitioners. Using the glyph SDF as a trap is novel.

**Sources.**
- Inigo Quilez, [Geometric Orbit Traps](https://iquilezles.org/www/articles/ftrapsgeometric/ftrapsgeometric.htm)
- Inigo Quilez, [Procedural Orbit Traps](https://iquilezles.org/articles/ftrapsprocedural/)
- Paul Bourke, [Fractal Popcorn](https://paulbourke.net/fractals/popcorn/)
- [Orbit trap — Wikipedia](https://en.wikipedia.org/wiki/Orbit_trap)

---

## 4. Chaos Game on Polygon Lattices (Generalized Sierpinski)

**Description.** Pick a random vertex of a polygon; move a fraction of the distance toward it; plot the point. Varies the fraction and vertex-selection rules to produce different attractors — triangle at 1/2 gives Sierpinski, pentagon with restricted rules gives Pentaflake, random weighted maps give Barnsley fern variants.

**Core iteration.**
```
p = random_point_in_domain
for N steps:
    v = choose_vertex(weighted_random, optional: not same as last)
    p = lerp(p, v, reduction_factor)  // typically 0.5 for triangle, ~0.618 for pentagon
    plot(p)
```

**Glyph application.** Seed the vertex set from the glyph's skeleton control points or the SDF's curvature maxima. The attractor naturally fills between those anchor points. Reduction factor tuned so attractor bounding box matches glyph metrics. 6–12 anchor points derived from the letterform give a unique per-glyph fractal signature.

**Implementation primitives.**
- Pure JS: 500k iterations/frame at 60fps is trivial
- Canvas 2D with `globalAlpha=0.05` additive dots, or ImageData pixel accumulation
- No WebGL required
- Weighted probabilities per vertex for biased attractors
- Vertex restriction rules (no repeat, no adjacent) shift the attractor topology

**Motion character.**
- Animate by slowly drifting vertex positions (they slide along the glyph path). The attractor reshapes continuously — very smooth morphing.
- Zoom reward: MODERATE. Sierpinski-type fractals have self-similar detail but it's relatively sparse compared to escape-time types.

**Novelty tier.** Well-known (Barnsley 1988). Novel only in glyph-vertex-seeding approach.

**Sources.**
- Michael Barnsley, *Fractals Everywhere* (Academic Press, 1988) — definitive IFS text
- [Chaos game — Wikipedia](https://en.wikipedia.org/wiki/Chaos_game)
- [The Barnsley Fern — Arcane Algorithm Archive](https://www.algorithm-archive.org/contents/barnsley/barnsley.html)
- [IFS — Arcane Algorithm Archive](https://www.algorithm-archive.org/contents/IFS/IFS.html)

---

## 5. Apollonian Gasket (Recursive Circle Packing via Descartes' Theorem)

**Description.** Start with three mutually tangent circles. Repeatedly fill every interstice with the unique circle tangent to all three surrounding it (Soddy circle). The limit set is a fractal of Hausdorff dimension ~1.3057.

**Core iteration.**
```
// Descartes' theorem: (k1+k2+k3+k4)^2 = 2*(k1^2+k2^2+k3^2+k4^2)
// where k = 1/radius (curvature)
k4 = k1+k2+k3 + 2*sqrt(k1*k2 + k2*k3 + k3*k1)
// Compute center using complex Descartes:
z4 = (z1*k1 + z2*k2 + z3*k3 ± 2*sqrt(k1*k2*z1*z2 + k2*k3*z2*z3 + k3*k1*z3*z1)) / k4
```
Recurse BFS-style, stopping when `r < pixel_size`.

**Glyph application.** Inscribe the initial three circles inside the glyph SDF — place them by maximizing inscribed radius at three SDF local maxima (medial axis points). The gasket fills the glyph interior; prune any circle whose center falls outside the SDF. Result: a circle packing whose structure mirrors the glyph topology.

**Implementation primitives.**
- BFS queue of circle triples; prune when `r < threshold`
- At glyph scale (~500px): typically 5–8 recursion levels before circles become sub-pixel
- Render as stroked SVG circles or Canvas arcs
- Progressive reveal: render level by level, animate each level's circles fading in

**Motion character.**
- Static structure — does not animate naturally.
- Best motion: progressive unfold animation (depth-first circle birth), or slow scale-zoom into a deep interstice revealing self-similar sub-packings.
- Zoom reward: HIGH. Each interstice contains a complete smaller gasket.

**Novelty tier.** Mid-obscure in generative art. Esoteric in glyph-topology context.

**Sources.**
- [Apollonian gasket — Wikipedia](https://en.wikipedia.org/wiki/Apollonian_gasket)
- Frank Nielsen, [Building an Apollonian circle packing](https://franknielsen.github.io/blog/ApollonianGasket/ApollonianGasket2D.pdf)
- [Apollonian gasket — Wikibooks](https://en.wikibooks.org/wiki/Fractals/Apollonian_fractals)
- Springer, [Hausdorff dimension of the Apollonian gasket](https://link.springer.com/article/10.1007/s00222-024-01311-y)

---

## 6. Kaleidoscopic IFS (Plane Folds + Scale)

**Description.** Apply a sequence of conditional reflections (folds) in predefined mirror planes, then scale and translate. Repeat. The result is a 2D (or 3D) fractal with deep kaleidoscopic symmetry — Menger sponge and Sierpinski tetrahedron are special cases. Niels Thrane Hvidtfeldt's Syntopia blog popularized these as "folded space" fractals.

**Core iteration (2D).**
```
for N iterations:
    // fold across each mirror line in sequence
    if dot(p, n1) < 0: p = reflect(p, n1)
    if dot(p, n2) < 0: p = reflect(p, n2)
    if dot(p, n3) < 0: p = reflect(p, n3)
    // scale + translate
    p = scale * p + offset
// distance estimator: d = (|p| - r) / accumulated_scale
```

**Glyph application.** Choose fold planes aligned with the glyph's bilateral symmetry axes. The 2D KIFS attractor naturally inherits the glyph's reflection symmetry, producing fractal structure that echoes the letterform's geometry. Run as a fragment shader — each pixel asks "does this point orbit to the attractor?"

**Implementation primitives.**
- 3–6 fold planes; more = denser symmetry
- Fragment shader per-pixel: 50–200 iterations sufficient
- Distance estimator for anti-aliasing along attractor boundary
- Scale parameter 2.0 typical; offset controls which Platonic solid variant

**Motion character.**
- Animate by slowly rotating fold plane normals — the fractal "breathes" symmetry changes.
- Zoom reward: VERY HIGH. Kaleidoscopic self-similarity at every scale. One of the premier zoom-rewarding 2D structures.

**Novelty tier.** Esoteric. Almost entirely a 3D technique; 2D KIFS in glyph context is genuinely novel.

**Sources.**
- Niels Hvidtfeldt Thrane (Syntopia), [Folding Space II: Kaleidoscopic Fractals](http://blog.hvidtfeldts.net/index.php/2010/06/folding-space-ii-kaleidoscopic-fractals/)
- Niels Hvidtfeldt Thrane, [Distance Estimated 3D Fractals III: Folding Space](http://blog.hvidtfeldts.net/index.php/2011/08/distance-estimated-3d-fractals-iii-folding-space/)
- [Kaleidoscopic IFS — Syntopia category](http://blog.hvidtfeldts.net/index.php/category/kaleidoscopic-ifs/)
- McGraw et al., [Interactive Procedural Building Generation Using KIFS](https://web.ics.purdue.edu/~tmcgraw/papers/kifs_mcgraw_2015.pdf)

---

## 7. Lévy C Curve / Dragon Curve IFS (Two-Map IFS, Continuous Morphing Angle)

**Description.** A two-map IFS where each map is a scaled rotation by ±45°. The Lévy C curve is the attractor; the Dragon curve uses a different rotation sign convention. Key property: animating the rotation angle from 0° to 45° shows the attractor being "born" from a line.

**Core iteration.**
```
// Two contractive maps:
F1: scale=1/√2, rotate +theta, translate (0,0)
F2: scale=1/√2, rotate -theta, translate (1,0)
// Chaos game: pick F1 or F2 with p=0.5 each
```

**Glyph application.** Fit the two anchor points of the IFS to the glyph's widest span (e.g., the two endpoints of the crossbar in 'H'). The attractor fills the interior in a space-filling tiling. Animate theta from 0 → 45° for a structured unfold.

**Implementation primitives.**
- 2 affine maps; 200k chaos-game iterations/frame
- Canvas 2D with `globalAlpha` accumulation
- Deterministic subdivision also possible: subdivide line segments 15 times → 32768 points

**Motion character.**
- Excellent angle-animation: smooth continuous deformation as theta varies.
- Zoom reward: MODERATE. Space-filling in the limit but the intermediate stages have elegant sparse structure.

**Novelty tier.** Well-known mathematically; rarely used in interactive glyph art.

**Sources.**
- [Lévy C curve — Wikipedia](https://en.wikipedia.org/wiki/L%C3%A9vy_C_curve)
- Larry Riddle, [Levy Dragon IFS](https://larryriddle.agnesscott.org/ifs/levy/levy.htm)
- GitHub, [IFS Animator](https://sirxemic.github.io/ifs-animator/)
- Michael Barnsley, *Fractals Everywhere* (as above)

---

## 8. Bifurcation Diagram as Texture (Logistic Map / Parameter Space Scan)

**Description.** For each x-coordinate, run the logistic map `x_{n+1} = r*x_n*(1-x_n)` to steady state, plot the attractor values as dots at that x. The result is the canonical period-doubling cascade ending in chaos — a fractal in parameter space with Hausdorff dimension and self-similar sub-cascades at every zoom level.

**Core iteration (per column x=r).**
```
x = 0.5
for 1000 warmup steps: x = r*x*(1-x)
for 200 display steps: x = r*x*(1-x); plot(r, x)
```

**Glyph application.** Map the r-axis (typically 2.5–4.0) horizontally across the glyph width. Map the x-axis vertically across glyph height. Accumulate dot density into a histogram, render with log-density tone mapping. The SDF masks the output. The resulting texture has a diagonal branching structure that feels organic and fractal without being immediately recognizable.

**Implementation primitives.**
- CPU or compute shader; trivially parallelizable per column
- 512 columns × 1200 iterations = 614k ops — realtime in JS
- Animate by drifting the r range window (zoom into the bifurcation), or by time-varying the initial condition seed
- Color: density-based, or color by period (assign hue based on detected period length)

**Motion character.**
- Zoom into the bifurcation diagram reveals infinite self-similar sub-cascades. Zoom reward: VERY HIGH.
- Animate by slow horizontal pan across r-space or zoom into a sub-cascade — mesmerizing.

**Novelty tier.** Esoteric as a glyph texture. The diagram is famous in chaos theory but no one uses it as a letterform fill.

**Sources.**
- [Logistic map — Wikipedia](https://en.wikipedia.org/wiki/Logistic_map)
- Geoff Boeing, [Chaos Theory and the Logistic Map](https://geoffboeing.com/2015/03/chaos-theory-logistic-map/)
- YouTube, [Mandelbrot + Bifurcation diagram zoom](https://www.youtube.com/watch?v=gaOKAtlukNM)

---

## 9. IFS Parameter Morphing (Seeded Affine Attractor with Drifting Maps)

**Description.** Define an IFS by N affine maps encoded as a flat parameter vector. Linearly interpolate (or Perlin-walk) the parameter vector between two valid IFS configurations. The attractor continuously morphs between two fractal shapes. Key insight from ScienceDirect paper (2003): direct linear interpolation of affine parameters produces smooth intermediate attractors when maps are sorted by correspondence.

**Core iteration.**
```
// Per-frame: lerp parameter vectors
params = lerp(params_A, params_B, t)  // or += perlin_noise(t) * step
// Chaos game with current params
for N_pts:
    apply random map from current IFS
    plot point
```

**Glyph application.** Derive `params_A` from an IFS fit to the glyph outline (collage theorem: choose maps so their union approximates the glyph shape). `params_B` is a different organic IFS (fern, spiral). The animation morphs from glyph-shaped attractor → organic fractal → back, all while the SDF mask clips to the letterform.

**Implementation primitives.**
- 4–6 affine maps; 300k chaos-game iterations/frame
- Perlin noise walk of coefficients: keep within contractive range by clamping singular values to < 1
- Progressive density: additive alpha with decay per frame (`alpha *= 0.98`) creates motion trails

**Motion character.**
- Designed for animation — continuous morphing is the entire point.
- Zoom reward: MODERATE. Depends heavily on the chosen IFS; fern-type maps give rich detail, geometric maps give sparser structure.

**Novelty tier.** Esoteric. IFS morphing is a niche research area; real-time interactive version in a glyph is novel.

**Sources.**
- ScienceDirect, [A new approach to morphing 2D affine IFS fractals](https://www.sciencedirect.com/science/article/abs/pii/S0097849303002784)
- GitHub, [IFS Animator (sirxemic)](https://sirxemic.github.io/ifs-animator/)
- [Iterated function system — Wikipedia](https://en.wikipedia.org/wiki/Iterated_function_system)
- University of Waterloo, [IFS lecture notes](https://www.math.uwaterloo.ca/~ervrscay/courses/amath343docs/week12.pdf)

---

## 10. Cantor Dust / 2D Recursive Subdivision Painter

**Description.** Divide a rectangle into a 3×3 (or arbitrary) grid; remove the center and cross cells; recurse into the four corner cells. The Cantor dust is the limit — a 2D product of Cantor sets with fractal dimension ~1.26. Generalized: remove different subsets of the grid to produce varied dust topologies.

**Core iteration.**
```
function subdivide(rect, depth):
    if depth == 0: paint(rect); return
    cells = grid(rect, 3, 3)
    for cell in [keep_mask]:  // e.g., corners only
        subdivide(cell, depth-1)
```

**Glyph application.** Initial rectangle = glyph bounding box. Apply SDF mask to prune cells that fall outside the letterform. The dust naturally respects the glyph boundary while filling interior space. Animate by progressively revealing depth levels, or by animating the keep_mask (slowly remove/restore cells to morph between grid topologies).

**Implementation primitives.**
- Depth 8 at 3×3 grid = 6561 terminal cells; negligible compute
- SVG rects or Canvas fillRect — no shader needed
- Color by depth level for clear self-similarity visualization
- Animate: `requestAnimationFrame` adding one depth level per few frames

**Motion character.**
- Progressive reveal is compelling. Direct zoom into a subdivision corner is zoom-rewarding.
- Zoom reward: MODERATE. Self-similar but visually sparse at deep zoom.

**Novelty tier.** Well-known. Novel only in glyph-masked application.

**Sources.**
- [Cantor dust — Wolfram MathWorld](https://mathworld.wolfram.com/CantorDust.html)
- [Cantor dust — 2dcurves.com](https://www.2dcurves.com/fractal/fractald.html)
- Robert Dickau, [Cantor Dust](https://www.robertdickau.com/cantor.html)

---

## 11. Pickover Popcorn Orbit Fractal

**Description.** A 2D dynamical system (not escape-time, not IFS) where every point in the plane is iterated by coupled transcendental equations, and the trajectory is plotted. Dense regions near attracting cycles form the image. Clifford Pickover's 1986 formulation: `x -= h*sin(y + tan(a*y)); y -= h*sin(x + tan(b*x))`.

**Core iteration.**
```
for each point (x, y) in grid:
    for N steps:
        x_new = x - h*sin(y + tan(a*y))
        y_new = y - h*sin(x + tan(b*x))
        x = x_new; y = y_new
        plot(x, y)
```
Parameters: h~0.01, a=b=3.0. Replace sin/tan with other trig combos for variation.

**Glyph application.** Seed points from a regular grid covering the glyph interior (SDF filter). Let orbits run 200–500 steps each. Orbit density accumulates into a histogram. The resulting texture has correlated, organic grain that follows the initial seed distribution — so glyph-seeded orbits produce a glyph-shaped density cloud with fractal substructure.

**Implementation primitives.**
- 100k seed points × 300 iterations = 30M ops; WebWorker + ImageData
- Histogram accumulation with log-density tone map
- Animate by slowly drifting a or b parameters — the entire texture shifts and swirls

**Motion character.**
- Excellent for parameter animation; smooth morphing of the attractor basin.
- Zoom reward: MODERATE-HIGH. Genuine fine structure but not infinitely deep like escape-time fractals.

**Novelty tier.** Esoteric outside specialist fractal art communities.

**Sources.**
- Paul Bourke, [Fractal Popcorn](https://paulbourke.net/fractals/popcorn/)
- [Pickover Popcorn — fractalforums.com thread](http://www.fractalforums.com/other-types/pickover-popcorn/)
- [Element90 Fractals — Pickover Popcorn](https://element90.wordpress.com/2012/01/10/pickover-popcorn/)

---

## 12. Mandelbrot Smooth Escape-Time with SDF-Restricted Domain

**Description.** Standard Mandelbrot/Julia escape-time, but: (a) viewport centered on a region of high filament density, (b) smooth iteration count eliminates banding, (c) the bailout region outside the glyph SDF is colored transparent, so only the glyph interior contributes to the visible image. The glyph SDF is the canvas; the fractal is the paint.

**Core iteration (fragment shader).**
```
// per pixel: map to c-plane
z = (0,0); c = pixel_to_complex(uv)
n = 0
while |z| < bailout and n < max_iter:
    z = z*z + c; n++
// smooth count
smooth_n = n - log2(log2(|z|))
// mask
alpha = smoothstep(0, 1, -sdf_glyph(uv))
color = palette(smooth_n / max_iter) * alpha
```

**Glyph application.** Most direct: the glyph SDF is the alpha mask applied to the fractal render. Choose the viewport so a visually interesting Mandelbrot region (e.g., the seahorse valley at ~(-0.75, 0.1)) aligns with the glyph's dense strokes. The letterform reveals fractal structure beneath it — as if cut from the fractal plane.

**Implementation primitives.**
- WebGL fragment shader; 60fps at 512 iterations/pixel
- Animate: slow zoom toward a Misiurewicz point, or animate c along a path for Julia morphing
- Palette: smooth cosine palette `0.5 + 0.5*cos(2pi*(t*vec3 + phase))`

**Motion character.**
- Zoom: the canonical infinitely-zoomable fractal. Zoom reward: MAXIMUM.
- Animation: Julia c-parameter path animation is smooth and continuous.

**Novelty tier.** Escape-time Mandelbrot is well-known; using glyph SDF as the domain mask is novel execution.

**Sources.**
- Inigo Quilez, [Smooth iteration count for Mandelbrot](https://iquilezles.org/articles/msetsmooth/)
- [Plotting algorithms for the Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Plotting_algorithms_for_the_Mandelbrot_set)
- [WebGL Mandelbrot rendering — gpfault.net](https://gpfault.net/posts/mandelbrot-webgl.txt.html)

---

## Top Picks for Prototyping

These four score highest on both zoom-reward and time-animability:

### 1. Orbit Traps (Julia / Mandelbrot) — build first
WebGL fragment shader, 60fps, infinite zoom, Julia c-parameter animation is trivial. Use glyph SDF as the trap shape. Highest bang-per-line-of-code ratio. The zoom-in experience is exactly what this project needs.

### 2. Flame Fractals (IFS + Variations)
Chaos game + log-density + nonlinear variations. Animate by drifting affine coefficients. Produces the richest visual language of any IFS technique — luminous filaments, cross-scale detail, unique per-configuration character. CPU-renderable in a WebWorker at interactive rate.

### 3. Buddhabrot / Nebulabrot
Hardest to implement but most visually surprising. Pre-render into a density buffer; display progressively. Nebulabrot's RGB channel separation gives a cosmic nebula look that no other technique produces. Works beautifully as a slow background accumulation while the user watches.

### 4. Kaleidoscopic IFS (2D fold variant)
Fragment shader, real-time, deep zoom. The fold-plane normals animate smoothly. The least-tried of the four in web generative art — highest novelty inside the kol-sketch gallery.

**Skip for now:** Cantor dust (too sparse), Lévy curve (limited zoom reward), Apollonian gasket (static, harder to motivate motion). Re-evaluate if a static architectural composition prototype is wanted.
