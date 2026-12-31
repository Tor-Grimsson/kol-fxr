---
title: "Spectral / Harmonic Systems"
type: reference
status: archived
updated: 2026-04-24
description: "Spectral and harmonic: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-spectral-harmonic
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/spectral-harmonic.md
---

# Spectral / Harmonic Systems
## Research Round 2 — kol-sketch generative motion

> Context: SDF-masked TG Gullhamrar glyph canvas, ~800×800 px viewport. Aesthetic target: "almost 3D" letterforms alive with layered harmonic motion. All systems below are time-traced — the curve grows into the glyph mask as t increases.

---

## 1. Damped Harmonograph (Two-Pendulum Lateral)
**Novelty: well-known — but the canonical starting point**

The original physical device: two pendulums, one driving x, one y, both losing energy over time. Nathaniel Bowditch first described the compound-pendulum curve family in his 1815 Memoirs of the American Academy of Arts and Sciences paper "On the Motion of a Pendulum Suspended from Two Points." Jules-Antoine Lissajous independently analysed the same family in 1857, which is why these are also called Bowditch curves.

**Parametric formula (Paul Bourke / Andrew Purdam form):**
```
x(t) = A₁ sin(f₁t + p₁) e^(-d₁t) + A₂ sin(f₂t + p₂) e^(-d₂t)
y(t) = A₃ sin(f₃t + p₃) e^(-d₃t) + A₄ sin(f₄t + p₄) e^(-d₄t)
```
Each axis gets two oscillating components so that even x has a cross-contamination term, producing the rotary-harmonograph effect without a second physical pendulum.

**Glyph canvas application:** SDF mask clips the spiral-in. As damping pulls the curve toward origin, the living region of the glyph shrinks inward — the letterform feels like it's breathing out. Reset on loop: re-excite with new random phases for variation without stasis.

**Implementation primitives:** `t` advances at ~0.01–0.05 per frame; `d` values 0.0002–0.002 control decay lifetime (seconds of motion before center convergence); 4–8 sinusoidal components; trail rendering via fading polyline or accumulation buffer; phase `p` offsets set per run for variety.

**Motion character:** Quasi-periodic when `f` ratios are irrational; periodic and closed when rational. Phase-locked closed figures appear suddenly as ratio approaches a rational — a visible snap. Bounded by exponential decay. Damping produces a spiral-in rather than a static closed figure: inherently motion-rich even for rational ratios.

**Sources:**
- Bowditch, N. (1815). *Memoirs of the American Academy of Arts and Sciences*, Vol. 3.
- Paul Bourke harmonograph page with Andrew Purdam equations: https://paulbourke.net/geometry/harmonograph/
- Wolfram Demonstrations "Simulating Harmonographs": https://demonstrations.wolfram.com/SimulatingHarmonographs/
- JavaScript simulator (ttencate): https://github.com/ttencate/harmonograph

---

## 2. Detuned / Phase-Drifting Lissajous
**Novelty: well-known system, detuning variant is mid-obscure**

Classic Lissajous (rational ratio) is a closed, static figure. The interesting variant is a *nearly* rational ratio — e.g., 3.002 : 4 — so the figure slowly rotates and morphs rather than closing. The phase difference δ continuously precesses, sweeping through all Lissajous topologies for that ratio family. This is quasi-periodic motion on a 2-torus in phase space.

**Parametric formula:**
```
x(t) = A sin(ωₓ t + δₓ)
y(t) = B sin(ω_y t + δ_y)
```
With `ωₓ / ω_y = (n + ε)` where ε ≪ 1. Phase precession rate: `Δω = ωₓ − (n/m)ω_y`.

**Glyph canvas application:** Run without damping; the continuously rotating figure fills the glyph with a different cross-section each loop. SDF coloration tied to instantaneous phase difference `|δₓ − δ_y|` mod 2π produces a colour that cycles slowly — slow enough to read as living, fast enough to never feel static.

**Implementation primitives:** Two oscillator frequencies stored as floats; ε chosen so one full precession cycle = 5–30 seconds for visibility; trail length 1–4 full periods; no damping needed — the slow precession provides all the motion.

**Motion character:** Quasi-periodic, drifting, unbounded in time (fills torus densely for irrational ε). At ε=0 it phase-locks to a closed figure. The ε→0 transition is a bifurcation worth animating.

**Sources:**
- Wolfram MathWorld Lissajous Curve: https://mathworld.wolfram.com/LissajousCurve.html
- MIT OpenCourseWare / RELATE wiki "Lissajous Figures and the Bowditch Pendulum": https://wikis.mit.edu/confluence/display/RELATE/Lissajous+Figures+and+the+Bowditch+Pendulum
- Malin Christersson damped Lissajous demo: http://www.malinc.se/m/DampedLissajous.php
- datagenetics.com Lissajous treatment: http://datagenetics.com/blog/april22015/index.html

---

## 3. Fourier Epicycle Decomposition (DFT Path Drawing)
**Novelty: well-known — but the glyph-as-target path variant is project-specific**

Any closed path can be expressed as a sum of rotating vectors (epicycles) via the complex DFT. The path of the glyph outline itself — the TG Gullhamrar letterform — becomes the target signal. DFT of N path samples yields N frequency components; render them as a chain of rotating circles drawing the glyph from the outside in. Popularised by 3Blue1Brown's 2019 video series "But what is a Fourier series?" and the Coding Train challenge 130.

**Parametric formula:**
```
f(t) = Σₙ cₙ e^(i·n·t)   where cₙ = (1/2π) ∫ f(t) e^(−i·n·t) dt
```
Rendered as: `pos(t) = Σₙ [Rₙ cos(nωt + φₙ), Rₙ sin(nωt + φₙ)]` sorted descending by `Rₙ`.

**Glyph canvas application:** Sample the SDF boundary at 256–512 points → DFT → render epicycle chain inside the glyph mask. The tip of the chain draws the letterform. Run with only the first 8–32 terms for a fuzzy approximation that tightens over time by progressively adding more frequencies — a reconstruction animation.

**Implementation primitives:** FFT of complex path samples; sort coefficients by magnitude; `t` runs 0→2π per loop; N epicycles drawn as nested circles; trail = full path drawn so far each frame; reconstruction mode: add one frequency component per N frames.

**Motion character:** Periodic (closes exactly at t=2π per loop). Phase-locked. The visual motion comes entirely from the rotating epicycle chain; the completed curve is static. Interest: the chain itself is wildly alive even as the drawn path converges to a fixed form.

**Sources:**
- 3Blue1Brown "But what is a Fourier series?": https://www.3blue1brown.com/lessons/fourier-series/
- 3Blue1Brown "But what is the Fourier Transform?": https://www.3blue1brown.com/lessons/fourier-transforms/
- Observable notebook "Drawing Shapes with Epicycles through Complex Fourier Series": https://observablehq.com/@maddhattpatt/drawing-with-epicycles
- Coding Train challenge 130: https://thecodingtrain.com/challenges/130-drawing-with-fourier-transform-and-epicycles/
- myFourierEpicycles interactive: https://www.myfourierepicycles.com/

---

## 4. Spherical Harmonic Y_l^m Polar Contour (2D Projection)
**Novelty: mid-obscure for generative art context**

Real spherical harmonics Y_l^m(θ,φ) encode angular frequency decompositions on the sphere. Projected onto a 2D polar plane, they produce richly-lobed, rotationally-symmetric patterns. For the rendering-graphics community, SH basis functions (up to l=3 for lighting) are the standard: 9 coefficients capture most low-frequency lighting. Animating the projection angle creates the "almost 3D" sensation the project targets — a form that looks like it's slowly rotating in 3-space.

**Parametric formula (polar contour):**
```
r(θ, φ) = |Y_l^m(θ, φ)|
```
Projected flat by fixing θ=π/2 (equatorial slice):
```
x = r(φ) cos(φ),  y = r(φ) sin(φ)
```
For (l=4, m=3): 7 lobes with 3-fold azimuthal modulation. Animated by slowly rotating the polar axis: `θ(t) = π/2 + A sin(ωt)`.

**Glyph canvas application:** The contour traces a slowly rotating, multi-lobed figure inside the mask. SDF-masked field colouration tied to the sign of Y_l^m (positive = warm, negative = cool) produces the classic SH two-tone oscillation. High l,m values produce fine-grain petal arrays that fill the glyph densely.

**Implementation primitives:** Evaluate real SH via associated Legendre polynomials P_l^m; `φ` sweeps 0→2π in ~360 samples; `θ` parameter drifts on slow sinusoid; trail optional (the contour is drawn fresh each frame, not accumulated); animate `l` or `m` discretely to hop between harmonic orders.

**Motion character:** Periodic in φ. Quasi-periodic in time due to the θ drift. The lobe count is `2|m|` (for even m) — morphing between harmonic orders is discontinuous and dramatic.

**Sources:**
- Wikipedia Spherical harmonics: https://en.wikipedia.org/wiki/Spherical_harmonics
- Spherical Harmonic Lighting (Robin Green, Microsoft): https://3dvar.com/Green2003Spherical.pdf
- Wolfram Demonstrations "Spherical Harmonics": https://demonstrations.wolfram.com/SphericalHarmonics
- Wolfram Demonstrations "Nodal Domains of Spherical Harmonics": https://demonstrations.wolfram.com/NodalDomainsOfSphericalHarmonics/
- bfieldtools Python SH visualisation: https://bfieldtools.github.io/auto_examples/misc_examples/spherical_harmonics_example.html

---

## 5. Maurer Rose
**Novelty: mid-obscure — rose curves are known, Maurer variant less so**

A rose curve `r = cos(nθ)` is standard. The Maurer rose is the *chord diagram* overlaid on the rose: connect 360 evenly-spaced points at angular increments of d degrees. For most (n, d) pairs the chords create explosive interference patterns that look nothing like the underlying rose — a secondary structure emerges from the sampling geometry. Described by Peter M. Maurer in his 1987 American Mathematical Monthly paper "A Rose Is a Rose."

**Parametric formula:**
```
Rose:   r(θ) = sin(n θ)
Maurer chords:
  for k = 0, 1, …, 360:
    θ_k = k · d · π/180
    (x_k, y_k) = (sin(n θ_k) cos(θ_k),  sin(n θ_k) sin(θ_k))
  draw line segments (x_k, y_k)→(x_{k+1}, y_{k+1})
```

**Glyph canvas application:** The Maurer chord overlay creates dense lattice-like fills inside the glyph — high visual complexity from two integer parameters. Animate d slowly (0.01 deg/frame) to morph the interference pattern continuously. The rose envelope stays stable while the chord structure evolves.

**Implementation primitives:** `n` (integer, controls petal count), `d` (integer degrees, chord step), loop k=0..360; animate by incrementing `d` fractionally per frame; SDF mask on the chord rendering only; colour by chord index for depth cue.

**Motion character:** Periodic: the 360-step loop always closes. The *pattern* is quasi-periodic in d — small changes to d shift the chord topology dramatically. Phase-locking occurs at rational `d/360`.

**Sources:**
- Maurer, P. (1987). "A Rose Is a Rose." *American Mathematical Monthly* 94(7): 631–645.
- Wikipedia Maurer rose: https://en.wikipedia.org/wiki/Maurer_rose
- SciPython implementation: https://scipython.com/blog/maurer-roses/
- CodePen canvas implementation: https://codepen.io/alexws54tk/pen/QbwBmN
- GeeksforGeeks Rhodonea + Maurer: https://www.geeksforgeeks.org/python/rhodonea-curves-and-maurer-rose-in-python/

---

## 6. Bessel Drumhead Modes (Circular Chladni)
**Novelty: esoteric in a generative-art context**

Chladni figures on a circular membrane are solved by Bessel functions of order m times an angular factor. The vibration mode (m, n) — m nodal diameters, n nodal circles — produces a specific spatial pattern that can be rendered as a scalar field and time-animated by adding phase. This is the mathematical description of what happens when you vibrate a circular plate with sand — the sand collects at nodes.

**Parametric formula:**
```
u(r, θ, t) = J_m(k_mn · r) · cos(m θ) · cos(ω_mn t)
```
where `J_m` is the Bessel function of order m, `k_mn = Z_mn / R` (Z_mn = mth zero of J_m), `ω_mn = c · k_mn`. Rendered as a contour or colouration of the scalar field over the glyph disk.

**Glyph canvas application:** The SDF mask *is* the disk boundary (radius R = glyph inscribed circle). Evaluate u(r, θ, t) at every pixel; colour by sign (nodal lines appear as zero-crossings). Animate t → standing wave oscillation. Mix two modes (m₁,n₁) and (m₂,n₂) at slightly detuned frequencies for a beating interference pattern that slowly drifts between topologies.

**Implementation primitives:** Precomputed Bessel zero table (Z_mn for m=0..6, n=1..4); per-pixel evaluation in a fragment shader or canvas ImageData loop; t increments by ω_mn dt per frame; mode-mixing by summing two terms with amplitude weights.

**Motion character:** Periodic for a single mode. Quasi-periodic (beating) when two modes are mixed. Bounded — amplitude oscillates ±1 forever. The *phase transition* between topologies as beat progresses is the visual payoff.

**Sources:**
- Wikipedia "Vibrations of a circular membrane": https://en.wikipedia.org/wiki/Vibrations_of_a_circular_membrane
- Paul Bourke Chladni interference surfaces: https://paulbourke.net/geometry/chladni/
- Wolfram Demonstrations "Chladni Figures": https://demonstrations.wolfram.com/ChladniFigures/
- Wolfram MathWorld "Bessel Function": https://mathworld.wolfram.com/BesselFunction.html
- dynamicmath.xyz Chladni patterns: https://www.dynamicmath.xyz/chladni-patterns/

---

## 7. Lissajous Knot Shadow (3D→2D Projection)
**Novelty: esoteric**

A Lissajous knot is a curve in 3-space where `x=cos(nₓt+φₓ)`, `y=cos(n_yt+φ_y)`, `z=cos(n_zt+φ_z)` with pairwise coprime (nₓ,n_y,n_z). Its projection onto any coordinate plane is a Lissajous figure — but as the *viewpoint rotates* around the knot, the 2D shadow changes topology: crossings appear and vanish, the apparent curve type morphs. Rotating the projection plane continuously is a natural animation that looks like genuine 3D rotation of a complex curve.

**Parametric formula:**
```
x(t) = cos(nₓ t + φₓ)
y(t) = cos(n_y t + φ_y)
z(t) = cos(n_z t + φ_z)

Projected shadow onto rotating plane:
x'(t) = x cos(α) + z sin(α)
y'(t) = y
```
where `α = α₀ + Ω·time` (slow viewpoint rotation).

**Glyph canvas application:** The shadow fills the glyph with a figure-eight-like tangle. As α rotates, the shadow changes — new crossings appear, the curve folds and unfolds. This is the "almost 3D" motion directly. Trail: accumulate ~3 full periods with fade.

**Implementation primitives:** Three integer frequencies, e.g., (3,5,7) for a trefoil-class knot; phase shifts chosen to avoid self-tangency in initial projection; Ω ≈ 0.002 rad/frame; project (x,z) onto rotated axis per frame; draw full 2π period of the curve.

**Motion character:** Periodic per loop (closes at t=2π). The *shadow* changes quasi-continuously with α. Phase-locked spatial curve, drifting projection.

**Sources:**
- Wikipedia "Lissajous knot": https://en.wikipedia.org/wiki/Lissajous_knot
- John D. Cook "Lissajous curves and knots" blog: https://www.johndcook.com/blog/2019/10/08/lissajous-curves-and-knots/
- Wolfram Demonstrations "3D Lissajous Figures": https://demonstrations.wolfram.com/3DLissajousFigures
- Research diagram with (3,5,7) phases: https://www.researchgate.net/figure/A-Lissajous-knot-with-frequencies-3-5-7-and-corresponding-phase-shifts-0-p-4_fig1_1757802

---

## 8. Guilloché / Epitrochoid Lattice
**Novelty: mid-obscure (known toy, rarely used as animated generative)**

Guilloché engine-turning is hypotrochoid / epitrochoid plotting used in banknote engraving since the 17th century. The generative pattern is a sum of nested sinusoidal modulations: `r(θ) = R + a·sin(n₁θ) + b·sin(n₂θ + φ)`. Multiple frequency layers stack to produce the characteristic dense-field interference unique to currency printing.

**Parametric formula:**
```
r(θ) = R + Σᵢ aᵢ sin(nᵢ θ + φᵢ)
x(θ) = r(θ) cos(θ),  y(θ) = r(θ) sin(θ)
```
For epitrochoid form: `x = (R+r)cos θ − d cos((R+r)/r · θ)`, `y = (R+r)sin θ − d sin((R+r)/r · θ)`.

**Glyph canvas application:** The dense looping roulette fills the glyph with concentric interference rings. Animate by slowly incrementing φᵢ per frame → the rings ripple outward like a moiré. SDF mask clips the outer extent; the interior fills with a continuously-writhing lattice.

**Implementation primitives:** 2–4 frequency layers; R=0.8·(glyph radius); draw θ=0→N·2π, N chosen so curve closes; animate φᵢ at different rates for beats; trail is the full closed curve drawn fresh each frame.

**Motion character:** Periodic (closes when frequency ratios are rational). Phase animation makes it feel quasi-periodic. Bounded. The moiré beat between layers is the primary motion signal.

**Sources:**
- Wikipedia Guilloché: https://en.wikipedia.org/wiki/Guilloch%C3%A9
- BIT-101 coding curves 12 "Guilloche Patterns": https://www.bit-101.com/2017/2023/01/coding-curves-12-guilloche-patterns/
- Wolfram MathWorld Guilloché Pattern: https://mathworld.wolfram.com/GuillochePattern.html
- Bank of Canada Museum guilloché explainer: https://www.bankofcanadamuseum.ca/2020/07/the-art-of-guilloche/
- guillocheJS canvas implementation: https://github.com/stabla/guillocheJS

---

## 9. Three-Pendulum Rotary Harmonograph
**Novelty: mid-obscure (variant of #1, distinct enough for its own entry)**

A third pendulum rotates the drawing platform (or provides a z-axis tilt), adding a rotational frequency that makes the Lissajous pattern itself precess. The figure traces a flower-like envelope rather than a simple closed curve. The three-frequency system is generically quasi-periodic and never exactly closes — it fills a torus in phase space, producing a continuously-developing web of curves over many minutes.

**Parametric formula (rotary extension):**
```
x(t) = [A₁ sin(f₁t + p₁) e^(-d₁t)] cos(f₃t) − [A₂ sin(f₂t + p₂) e^(-d₂t)] sin(f₃t)
y(t) = [A₁ sin(f₁t + p₁) e^(-d₁t)] sin(f₃t) + [A₂ sin(f₂t + p₂) e^(-d₂t)] cos(f₃t)
```

**Glyph canvas application:** Long accumulation run with opacity ~0.05 per stroke builds up a web of overlapping Lissajous-like arcs — the glyph fills with a dense, layered texture over 10–60 second traces. Works well as a slow-build prototype where the image emerges over time.

**Implementation primitives:** f₃ ≈ 0.1·f₁ for slow rotation; damping on f₁,f₂ channels only; t up to ~2000 time units; render as thin semi-transparent strokes; accumulation buffer preserves history.

**Motion character:** Quasi-periodic, generically non-closing. Bounded by damping. The rotary platform contribution creates a spiral layering effect unique to this form.

**Sources:**
- BIT-101 coding curves 05 "Harmonographs": https://www.bit-101.com/2017/2022/11/coding-curves-05-harmonographs/
- Excel Unusual three-pendulum harmonograph tutorial: https://excelunusual.com/modeling-a-three-pendulum-harmonograph-tutorial-part-1/
- Harmonographs academic paper (Missouri State): https://bearworks.missouristate.edu/cgi/viewcontent.cgi?article=4355&context=articles-cnas

---

## 10. Superposed Beat Harmonograph (3:4:5 Multi-Frequency)
**Novelty: esoteric variant**

Instead of two frequencies per axis, use three — each at a different amplitude — chosen so they produce audible-style beat patterns at the 3:4:5 ratio. The compound motion traces a curve that never exactly closes and exhibits periodic amplitude modulation (the "beat") as the three components cycle in and out of phase. The visual is a harmonograph that pulses: it expands and contracts rhythmically.

**Parametric formula:**
```
x(t) = A sin(3ωt + φ₁) + B sin(4ωt + φ₂) + C sin(5ωt + φ₃)
y(t) = A sin(4ωt + φ₄) + B sin(5ωt + φ₅) + C sin(3ωt + φ₆)
```
Beat frequency between components i and j: `f_beat = |fᵢ − fⱼ|`.

**Glyph canvas application:** The pulsing amplitude is directly visible as the curve swells and contracts within the glyph mask. SDF colouration tied to instantaneous amplitude `||(x,y)||` maps the beat rhythm to colour. At beat minima the curve collapses toward center; at maxima it fills the glyph.

**Implementation primitives:** ω = base frequency ~0.02 rad/frame; trail 2–4 beat periods long; amplitude envelope computed analytically as `|Σ Aᵢ e^(iωᵢt)|` for real-time colour mapping; no damping needed.

**Motion character:** Quasi-periodic. The beat envelope is periodic with period `1/f_beat`. The curve itself quasi-periodic — never closes exactly. Bounded. Phase locking at integer ratios produces visible envelope stillness.

**Sources:**
- Wolfram Demonstrations "Damped 3D Lissajous Figures": https://demonstrations.wolfram.com/Damped3DLissajousFigures/
- PocketLab "Damped Lissajous Figures": https://archive.thepocketlab.com/educators/lesson/pocketlabphyphox-damped-lissajous-figures
- ResearchGate Lissajous figure frequency ratios diagram: https://www.researchgate.net/figure/Lissajous-figures-generated-by-frequency-ratios-1-2-2-3-and-3-5_fig1_1757802

---

## 11. Complex Fourier Transform Sweep (Frequency-Space Drawing)
**Novelty: esoteric — distinct from epicycle decomposition**

Rather than decomposing a known path, sweep a signal through the frequency domain and visualise the complex Fourier integral directly: `F(ξ) = ∫ f(t) e^(−i·2π·ξ·t) dt`. As ξ increases, the signal is wrapped around the complex plane at increasing speeds. The centroid of the wrapped signal traces a path in the complex plane. For a signal with a strong frequency component at ξ₀, the centroid bulges outward at ξ=ξ₀ — the frequency is visible as a spatial excursion of the centroid path.

**Parametric formula:**
```
F(ξ) = Σₜ f(tₖ) e^(−i·2π·ξ·tₖ) · Δt   (discrete sum over N samples)
Centroid path: (Re F(ξ), Im F(ξ)) for ξ = 0 → ξ_max
```

**Glyph canvas application:** Use the glyph's SDF as the signal: `f(t) = SDF(x(t), y(t))` sampled along a polar scan. Plot the centroid path inside the glyph as ξ sweeps. The path reacts to the symmetries of the letterform — a glyph with n-fold rotational symmetry produces an n-fold star in frequency space.

**Implementation primitives:** N=256 samples; ξ sweeps 0→N/2 over ~5 seconds; compute centroid incrementally each frame; draw centroid path as a growing polyline inside the mask; animate by repeating the sweep.

**Motion character:** Non-periodic. The centroid path traces once and repeats. Bounded (centroid radius ≤ mean |f|). Not phase-locked — the sweep direction can be reversed for palindromic motion.

**Sources:**
- 3Blue1Brown "But what is the Fourier Transform?": https://www.3blue1brown.com/lessons/fourier-transforms/
- Jezzamon "An Interactive Introduction to Fourier Transforms": https://www.jezzamon.com/fourier/
- Prajwal Souza Fourier Transform Visualization: https://prajwalsouza.github.io/Experiments/Fourier-Transform-Visualization.html
- 2D Inverse FFT Playground (monman53): https://monman53.github.io/2dfft/

---

## 12. Prolate Spheroidal Harmonic Contour
**Novelty: esoteric**

Prolate spheroidal coordinates are the natural system for elongated objects (think: footballs, ellipsoids). The spheroidal harmonics — solutions to Laplace's equation in these coordinates — generalise spherical harmonics with an additional shape parameter (the focal separation c). Projected to 2D polar contours, they produce ellipse-stretched SH-like lobes that deform and stretch depending on the eccentricity. The glyph letterform itself is elongated — using prolate harmonics whose eccentricity matches the glyph aspect ratio creates a natural resonance.

**Parametric formula:**
```
S_mn(η, φ; c) = P_n^m(cosh η) · cos(mφ)   [prolate interior harmonic]
Contour r(φ): solve S_mn(η₀, φ, c) = level for varying φ
```
where P_n^m are associated Legendre functions, η₀ = arctanh(r/c), and c is the focal half-distance.

**Glyph canvas application:** Choose c = half the glyph height (matching the letterform's long axis). Animate by drifting the contour level — the lobed shape inflates and deflates. High (n,m) orders produce intricate petal arrays stretched along the glyph's vertical axis, filling the mask with orientation-aware density.

**Implementation primitives:** Numerically evaluate P_n^m(cosh η) via recurrence; φ sweeps 0→2π; animate contour level 0.1→0.9 and back; trial implementations in spheroidal Python library; the `c` parameter is the key knob — sweep it for dramatic shape transitions.

**Motion character:** Periodic in φ. Level-set animation is quasi-periodic. Bounded. The c-sweep produces a topological bifurcation (lobes merge/split) — the most visually interesting motion for this system.

**Sources:**
- Wikipedia "Prolate spheroidal coordinates": https://en.wikipedia.org/wiki/Prolate_spheroidal_coordinates
- arXiv "Spheroidal harmonics for generalizing morphological decomposition" (2407.03350): https://arxiv.org/abs/2407.03350
- NIST DLMF §14.30 Spherical and Spheroidal Harmonics: https://dlmf.nist.gov/14.30
- spheroidal Python library: https://spheroidal.readthedocs.io/

---

## Top Picks for Prototyping

**1. Lissajous Knot Shadow** — highest immediate return. The rotating-projection trick delivers genuine "almost 3D" motion without any 3D pipeline. Two integer parameters drive the topology; one float (α) drives the animation. Very low implementation cost, very high visual payoff. Build this first.

**2. Bessel Drumhead Modes** — most novel for a design-system gallery. Per-pixel field evaluation is standard canvas ImageData work; the Chladni nodal patterns are visually distinctive and unlike anything in the existing 15 prototypes. Mode-mixing produces beating that feels organic without being chaotic.

**3. Damped Harmonograph** — the historical anchor of the whole research area; straightforward to implement and immediately legible to a technically-curious audience. The spiral-in motion maps perfectly to the glyph-as-living-thing aesthetic. Essential for the gallery.

**4. Maurer Rose** — extremely high complexity-to-code ratio. Two integer parameters (n, d) yield wildly different outputs. Animating d fractionally per frame produces smooth morphing between explosive interference geometries. The rose envelope stays constant while the chord lattice evolves — perfect for layering.

---

*Research compiled 2026-04-24 for kol-sketch round 2.*
