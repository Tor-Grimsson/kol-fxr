---
title: "Reaction-Diffusion Beyond Gray-Scott"
type: reference
status: archived
updated: 2026-04-24
description: "Reaction and diffusion: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-reaction-diffusion
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/reaction-diffusion.md
---

# Reaction-Diffusion Beyond Gray-Scott
**Research round 2 · kol-sketch prototype gallery**
_Target: SDF-masked TG Gullhamrar glyph, 2D canvas, generative vector motion_

Gray-Scott is already built. This doc covers 10 distinct RD systems worth prototyping next, ranked by novelty and fit for the glyph canvas aesthetic.

---

## 1. FitzHugh-Nagumo (FHN)

**Description.** A two-variable excitable/oscillatory system originally derived as a simplification of the Hodgkin-Huxley neuron model. Produces spiral waves, target patterns, and traveling pulses — not static Turing spots.

**Equations**
```
∂u/∂t = Dᵤ∇²u − u³ + u − v
∂v/∂t = Dᵥ∇²v + ε(u − bv + a)
```
`u` = fast excitation variable; `v` = slow recovery; `ε ≈ 0.01–0.05` creates timescale separation; `a, b` control excitability threshold. Typically `Dᵤ ≫ Dᵥ` (often `Dᵥ = 0` in neural contexts, but non-zero gives richer 2D patterns).

**On the glyph canvas.** Rotating spiral arms confined inside the SDF-masked letterform. Initialize with a broken wavefront (half the domain elevated) and the system self-organizes spirals that rotate continuously. The SDF boundary acts as a no-flux wall — spirals anchor to concave corners and curve tips. Aesthetic: **living cardiac tissue** inside a letter. Stripes and spirals are never static; they rotate and breathe indefinitely.

**Implementation primitives.** 256–512² grid. Explicit forward-Euler at `dt ≈ 0.05` is stable for small D. 5-point Laplacian is sufficient; 9-point gives smoother spiral arms at lower resolution. Semi-implicit (Crank-Nicolson for diffusion, explicit for reaction) allows `dt ≈ 0.5` without instability — worth it above 256². No-flux BC at SDF boundary enforced by zeroing flux across masked cells.

**Motion character.** **Perpetually dynamic** — spirals rotate indefinitely; no equilibrium. Extremely interesting transient: upon initialization, competing spirals nucleate and annihilate until one or a few dominate. Domain size controls how many spirals fit. Cross-scale detail is modest but the rotational motion is hypnotic.

**Novelty tier.** Well-known in cardiology/neuroscience, but rare as a glyph animation. The spiral rotation makes it visually distinct from all static Turing systems.

**Sources**
- Arxiv survey: [Six decades of the FitzHugh-Nagumo model (2024)](https://arxiv.org/html/2404.11403v2)
- Interactive demo: [VisualPDE — FitzHugh-Nagumo](https://visualpde.com/mathematical-biology/fitzhugh-nagumo.html)
- Murray, J.D. *Mathematical Biology II*, Ch. 1–2 (Springer, 2003)

---

## 2. Oregonator / Belousov-Zhabotinsky (BZ)

**Description.** The Oregonator (Field & Noyes, 1974) is the minimal realistic model of the BZ chemical oscillator — the canonical excitable spiral-wave system from wet chemistry.

**Equations (2-variable reduced form)**
```
∂u/∂t = Dᵤ∇²u + (1/ε)[u(1−u) − (fv(u−q))/(u+q)]
∂v/∂t = Dᵥ∇²v + u − v
```
`u` = HBrO₂ (bromous acid, activator); `v` = Ce⁴⁺ (oxidized catalyst); `ε ≈ 0.01`; `f ∈ [1,3]` stoichiometry; `q ≈ 0.002` threshold.

**On the glyph canvas.** Near-identical aesthetic to FHN spirals but with sharper, higher-contrast wavefronts — the BZ reaction is famously photogenic. The thin reaction front sweeps through the letter, leaving a wake of "refractory" state before re-excitation. Add parameter `f` as a slow slider to watch spirals break into spatiotemporal chaos at `f > 2.5`. SDF mask creates wave reflections off glyph walls.

**Implementation primitives.** 256² minimum (spirals need room to rotate). Explicit Euler requires very small `dt ≈ 0.001` due to stiffness; use operator splitting — implicit diffusion (Thomas algorithm per row/column) + explicit reaction. 5-point Laplacian. Periodic or no-flux BC.

**Motion character.** **Perpetually dynamic.** Richer transients than FHN: waves nucleate from random noise, collide and annihilate, then one spiral typically dominates. Near the Hopf bifurcation (`ε` large) the spiral tip meanders — producing complex flower-shaped tip trajectories (meandering spirals). That meandering is visually distinct from FHN's cleaner rotation.

**Novelty tier.** Well-known in chemistry, rarely prototyped in generative art contexts vs. Gray-Scott.

**Sources**
- Scholarpedia: [Oregonator](http://www.scholarpedia.org/article/Oregonator)
- Wikipedia: [Belousov-Zhabotinsky reaction](https://en.wikipedia.org/wiki/Belousov%E2%80%93Zhabotinsky_reaction)
- Winfree, A.T. *When Time Breaks Down* (Princeton, 1987)
- MDPI simulation study: [Chemical Waveforms by Different Computational Methods](https://www.mdpi.com/2227-9717/8/4/393)

---

## 3. Gierer-Meinhardt (GM)

**Description.** The 1972 activator-inhibitor model that formalized Turing's morphogenetic idea for biological tissues. The canonical animal-coat-pattern model. Distinct from Gray-Scott in mechanism: autocatalytic activator + long-range inhibitor (not substrate depletion).

**Equations**
```
∂a/∂t = Dₐ∇²a + ρ(a²/h) − μa + ρ₀
∂h/∂t = Dₕ∇²h + ρa² − νh
```
`a` = activator; `h` = inhibitor; `Dₐ ≪ Dₕ` (ratio 1:100 typical); `μ, ν` decay rates; `ρ₀` small baseline production.

**On the glyph canvas.** Classic hexagonal spot arrays (leopard-style) at intermediate diffusion ratios; stripes at anisotropic or domain-elongated configurations; labyrinthine mazes near bifurcation boundaries. The activator maxima form **within** the masked region, so the pattern is inherently contained. Use SDF gradient to bias `ρ₀` spatially (higher near glyph interior) → patterns nucleate from center outward, giving a **growth-from-seed** transient.

**Implementation primitives.** 256² grid. Explicit Euler stable at small `dt`; alternatively semi-implicit. 9-point Laplacian reduces grid artifacts. The `1/h` denominator requires clamping `h > h_min` to avoid division-by-zero blow-up. No-flux BC.

**Motion character.** **Settles to equilibrium** but the transient spot-nucleation and coarsening are beautiful — spots appear, drift, merge, and split over ~1000 steps before stabilizing. At parameter values near the Turing-Hopf co-dimension-2 point, the system oscillates permanently (oscillating spots). Cross-scale: spot size is set by diffusion ratio, so two-tier patterns (large spots + fine substructure) require a 3-species extension.

**Novelty tier.** Mid-obscure in generative art (Turing patterns are common, but GM specifically less so).

**Sources**
- Gierer, A. & Meinhardt, H. (1972) *Kybernetik* 12:30–39
- Scholarpedia: [Gierer-Meinhardt model](http://www.scholarpedia.org/article/Gierer-Meinhardt_model)
- PMC review: [Pattern formation mechanisms of self-organizing RD systems](https://pmc.ncbi.nlm.nih.gov/articles/PMC7154499/)
- Morpheus model gallery: [2D Activator-Inhibitor](https://morpheus.gitlab.io/model/m0012/)

---

## 4. Schnakenberg (Activator-Depleted Substrate)

**Description.** A minimal two-species system where the activator autocatalyzes itself by consuming a substrate — the substrate-depletion topology. The inverse spatial phase relationship (activator and substrate anti-correlated) produces subtly different patterns from GM: broader maxima, more regular spacing.

**Equations**
```
∂u/∂t = Dᵤ∇²u + a − u + u²v
∂v/∂t = Dᵥ∇²v + b − u²v
```
`u` = activator; `v` = substrate; `a, b > 0` feed/decay.

**On the glyph canvas.** Hexagonal spots (low `D` ratio) and stripes (high `D` ratio, thin domain). The spots are rounder and more uniform than GM, giving a **halftone dot** aesthetic. With `D = 100`, dense fine spots fill the letter. Reduce `D` to 30 → spontaneous stripe formation. The substrate-depletion mechanism means spots tend to self-space very evenly — ideal for a grid-like texture inside a letterform.

**Implementation primitives.** Same as GM. 5-point Laplacian fine for this system. Important: pattern wavelength is `λ ≈ 2π√(Dᵤ/k)` where `k` is the dominant wavenumber — tune resolution so `λ` spans ~8-12 px.

**Motion character.** Settles to equilibrium. Transient: spot insertion and competition events while the pattern coarsens to final wavelength. Notably, the Schnakenberg system on shrinking/growing domains can cause stripes to repeatedly split — relevant if you want time-evolving patterns.

**Novelty tier.** Mid-obscure.

**Sources**
- Schnakenberg, J. (1979) *J. Theoretical Biology* 81:389–400
- VisualPDE: [Schnakenberg pattern formation](https://visualpde.com/mathematical-biology/schnakenberg.html)
- Springer: [Cross-diffusion in Schnakenberg model](https://link.springer.com/article/10.1007/s11071-022-07691-1)

---

## 5. Lengyel-Epstein (CIMA/CDIMA)

**Description.** The first RD system to produce experimentally confirmed Turing patterns in a real chemical reaction (chlorite-iodide-malonic acid, early 1990s). Produces labyrinths, spots, and a unique **maze-to-bubble transition** by varying a single parameter.

**Equations**
```
∂U/∂t = ΔU + a − U − 4UV/(1+U²)
∂V/∂t = σ[cΔV + b(U − UV/(1+U²))]
```
`U` = iodide (activator); `V` = chlorite (inhibitor); `σ, a, b, c` control. Parameter `w` (coupling/thickness analog) tunes between maze and bubble morphologies: `w ∈ [4,6]` sweeps from labyrinthine stripes → mixed → clean bubbles.

**On the glyph canvas.** The maze-labyrinth regime is particularly striking inside a letter: sinuous connected corridors that follow the glyph's negative space. The bubble regime gives uniform hexagonal dots. The **single-parameter sweep from maze to dots** means you can animate a continuous metamorphosis of the letterform texture. The rational nonlinearity `4UV/(1+U²)` gives a softer activation curve than Gray-Scott's quadratic, producing rounder features.

**Implementation primitives.** 256–512² grid. Explicit Euler. The rational term needs clamping. 5-point Laplacian. Key: `σ` scales the V dynamics — set `σ ≈ 50` for stable Turing patterns.

**Motion character.** **Settles to equilibrium** but the transient coarsening from random initial conditions is particularly long and rich — maze corridors grow, merge, and reorganize over thousands of steps. Near the Hopf-Turing codimension-2 line, oscillating labyrinths are possible (mazes that breathe).

**Novelty tier.** Mid-obscure in generative art.

**Sources**
- Lengyel, I. & Epstein, I.R. (1991) *Science* 251:650–652
- Arxiv: [Maze-Bubble Pattern Magnetic Domain via Lengyel-Epstein (2025)](https://arxiv.org/html/2504.13967)
- AMS Transactions: [Turing patterns in the LE system for CIMA](https://www.ams.org/tran/2005-357-10/S0002-9947-05-04010-9/)
- PubMed: [3D Turing patterns in the LE model](https://pubmed.ncbi.nlm.nih.gov/25871178/)

---

## 6. Anisotropic Reaction-Diffusion (Tensor-Diffusion)

**Description.** Replace the scalar diffusion coefficient with a 2×2 positive-definite tensor **D** per grid cell, making diffusion faster along a preferred direction at each point. Produces oriented textures: wood grain, fingerprints, muscle fiber. Not a single RD system — an **extension** applicable to any two-species system (Gray-Scott, Schnakenberg, etc.).

**Equations**
Any RD system with `D∇²u` replaced by `∇·(D(x)∇u)` where:
```
D(x) = λ₁ ê₁ê₁ᵀ + λ₂ ê₂ê₂ᵀ
```
`ê₁` = primary diffusion direction at pixel `x`; `λ₁ ≫ λ₂`. The direction field `ê₁(x)` is precomputed — either from a flow field, the SDF gradient, or procedural noise.

**On the glyph canvas.** Wire the direction field to the SDF gradient of the glyph outline → diffusion flows **along the letterform contours**, producing stripes that run parallel to the glyph edges (like wood grain following the letter shape, or fingerprint ridges conforming to the glyph). This is architecturally unique: the letter's own geometry sculpts the internal texture. Combine with Schnakenberg kinetics for oriented spots that elongate into dashes along contours.

**Implementation primitives.** Anisotropic Laplacian on a regular grid:
```
∇·(D∇u) ≈ Dxx·(u_{i+1,j} + u_{i-1,j} − 2u_{i,j})/h²
          + Dyy·(u_{i,j+1} + u_{i,j-1} − 2u_{i,j})/h²
          + Dxy·(u_{i+1,j+1} + u_{i-1,j-1} − u_{i+1,j-1} − u_{i-1,j+1})/(4h²)
```
Precompute the tensor field once from SDF. Crank-Nicolson implicit solve per species. 9-point stencil required.

**Motion character.** Same as base kinetics (Schnakenberg → static equilibrium; FHN → perpetual spirals), but all patterns are **directionally oriented by the letter shape**. This is the most architecturally interesting system here because the glyph's geometry is directly encoded in the pattern.

**Novelty tier.** **Esoteric** in generative art contexts.

**Sources**
- Sanderson et al. (2006) *Journal of Graphics Tools* 11(3) — [Advanced RD Models for Texture Synthesis](https://www.tandfonline.com/doi/abs/10.1080/2151237X.2006.10129222)
- Witkin & Kass (1991) SIGGRAPH — [Reaction-Diffusion Textures](https://dl.acm.org/doi/10.1145/127719.122750)
- Turk (1991) SIGGRAPH — [Generating Textures on Arbitrary Surfaces Using RD](https://faculty.cc.gatech.edu/~turk/my_papers/reaction_diffusion.pdf)
- Springer: [Synthesis and Validation of Virtual Woodcuts with RD](https://link.springer.com/chapter/10.1007/978-3-030-41590-7_1)

---

## 7. Meinhardt's Sea-Shell Pigmentation Model

**Description.** Meinhardt's 1995 book-length elaboration of 1D RD along a growth front to explain shell cone patterns. The key insight: a lateral-inhibition wave moves along a 1D strip (the mantle), with each row's output feeding the next row as an initial condition. The result is 2D patterns from a cascade of 1D states.

**Equations (one of several variants — the "oblique stripe" model)**
```
∂a/∂t = Dₐ∇²a + ca²b/(1+κa²) − μa + ρ
∂b/∂t = Dᵦ∇²b + ca² − νb
∂y/∂t = ε(a − y)    [slow modulator — optional third species]
```
`a` = activator (pigment trigger); `b` = inhibitor; `y` = slow adaptive variable. Adding `y` shifts patterns between zigzag diagonal lines, chevrons, dotted oblique rows, and "tent" patterns — all seen on real shells.

**On the glyph canvas.** Run the 1D growth front across the glyph height, treating each scanline as one time step. The resulting 2D pattern fills the letter with diagonal stripes, chevrons, or dotted grids that feel **hand-drawn and organic** — resembling cross-hatching or engraving patterns. Because the "time" axis maps to vertical position inside the glyph, the pattern changes character as you move up the letterform. Animated: scroll the growth front continuously for a growing-stripe effect.

**Implementation primitives.** Run 1D RD per row, feeding output into the next row's initial state. `Δt = 1` per row (the "time" maps to growth). Pure explicit Euler. Very low computational cost. The third species `y` adds memory — oblique patterns require it.

**Motion character.** **Genuinely dynamic in the generative sense** — the growth front can be animated as a live process scrolling through the letter. Transients include wavefront competition and direction reversals (chevrons). No equilibrium in the traditional sense.

**Novelty tier.** **Esoteric** — almost no one has used this for glyph animation.

**Sources**
- Meinhardt, H. *The Algorithmic Beauty of Sea Shells* (Springer, 4th ed. 2009) — [Springer](https://link.springer.com/book/10.1007/978-3-540-92142-4)
- Meinhardt, H. & Gierer, A. (1974) *J. Cell Sci.* 15:321–346
- PMC: [Turing's theory and the role of local self-enhancement and lateral inhibition](https://pmc.ncbi.nlm.nih.gov/articles/PMC3363033/)

---

## 8. Brusselator

**Description.** Prigogine & Lefever's 1968 theoretical autocatalytic oscillator. One of the cleanest systems for demonstrating both Turing instability and temporal oscillations in the same equation set — the bifurcation parameter `b` continuously transitions between the two regimes.

**Equations**
```
∂u/∂t = ∇²u + a − (b+1)u + u²v
∂v/∂t = D∇²v + bu − u²v
```
Turing instability condition: `D > a²/(√b − 1)²`. At `a=2, b=3`, critical `D_c ≈ 7.4`.

**On the glyph canvas.** Below `D_c`: spatially uniform oscillations (the whole letter pulses). Above `D_c`: Turing spots. Near `D_c`: **spatio-temporal intermittency** where some regions are patterned and others oscillate — a heterogeneous, glitchy appearance ideal for a letterform that feels partially alive. The **hyperbolic Brusselator** variant (adding `τ∂²u/∂t²` terms) produces traveling wave patterns distinct from standard Turing.

**Implementation primitives.** 256² grid, explicit Euler. For the hyperbolic variant, store second time derivatives. 5-point Laplacian. Key stability: explicit `dt < h²/(2D_max)`.

**Motion character.** **Near-critical regime is perpetually dynamic** — spots nucleate and dissolve. Below threshold, the whole domain oscillates in synchrony. The transition region has the most interesting behavior: competing oscillation and pattern formation.

**Novelty tier.** Well-known model, but the hyperbolic variant and the oscillation↔Turing transition are mid-obscure.

**Sources**
- Prigogine, I. & Lefever, R. (1968) *J. Chemical Physics* 48:1695
- VisualPDE Canary: [Brusselator pattern formation](https://canary.visualpde.com/mathematical-biology/brusselator.html)
- ResearchGate: [Stability of Turing patterns in the Brusselator](https://www.researchgate.net/publication/11620469_Stability_of_Turing_patterns_in_the_Brusselator_model)
- Rochester lecture notes: [Reaction-Diffusion and Pattern Formation](https://astro.pas.rochester.edu/~aquillen/phy411/Turing.pdf)

---

## 9. Three-Species Cyclic Competition (Rock-Paper-Scissors RD)

**Description.** Three species `u₁, u₂, u₃` with cyclic dominance (`u₁` eats `u₂`, `u₂` eats `u₃`, `u₃` eats `u₁`) and equal diffusion. No Turing instability — spiral waves emerge purely from the cyclic dynamics. Related to: Lotka-Volterra cyclic competition, zebrafish chromatophore models.

**Equations**
```
∂uᵢ/∂t = D∇²uᵢ + uᵢ(1 − u₁ − u₂ − u₃) − σuᵢuᵢ₋₁ + σuᵢ₊₁uᵢ
```
(indices cyclic mod 3). `σ` = competition rate.

**On the glyph canvas.** Three-color rotating spiral turbulence. Unlike FHN spirals (two variables), the three-color version produces **domain spirals** where whole regions cycle through RGB-like states — the letter appears to breathe through three distinct "phases". Equal diffusion means no Turing condition to satisfy — just set `D` and go. The SDF mask clips the spiral domains to the glyph shape, giving organic color-phase regions bounded by the letterform.

**Implementation primitives.** 256–512² grid. Equal `D` for all species. Forward Euler. The constraint `u₁ + u₂ + u₃ ≤ 1` requires renormalization per step or a Lotka-Volterra formulation with carrying capacity. 5-point Laplacian.

**Motion character.** **Perpetually dynamic.** Spiral domain coarsening over hundreds of steps, then stable rotating turbulence. No equilibrium. Cross-scale: spiral domains can be large or fragmented depending on `σ/D` ratio.

**Novelty tier.** **Esoteric** for generative art — extremely rare as a letterform prototype.

**Sources**
- VisualPDE: [Cyclic Competition model](https://visualpde.com/visual-stories/turing-morphogenesis.html)
- Nature Comms: [Widespread biochemical reaction networks enable Turing patterns without feedback (2024)](https://www.nature.com/articles/s41467-024-52591-0)
- ScienceDirect: [Spatiotemporal chaos and quasipatterns in coupled RD systems](https://www.sciencedirect.com/science/article/pii/S0167278920300580)

---

## 10. RD on a Growing Domain (Murray-Maini)

**Description.** A standard RD system (Schnakenberg or GM) solved on a **domain that grows in time** — the glyph canvas expands. As the domain doubles in size, new Turing modes become unstable and spot-doubling events occur: one spot → two → four. Each doubling is a discrete morphological event.

**Equations.** Any standard two-species system with an additional dilution term from domain growth:
```
∂u/∂t = Dᵤ∇²u + f(u,v) − αu
∂v/∂t = Dᵥ∇²v + g(u,v) − αv
```
`α = (1/L)(dL/dt)` where `L(t) = L₀·exp(rt)` is the domain scale factor.

**On the glyph canvas.** Start with a glyph-shaped domain at 25% canvas size with 2–3 spots. Let the domain expand to full size over 2000 steps: spots divide from 2 → 4 → 8 → 16, filling the letter with a halftone-like regular grid of dots. The sequential **spot-splitting events** are visually dramatic — a dot suddenly pulls apart into two, stabilizes, then the process repeats. Reverse the growth direction and spots merge (coarsening). Loop forward+backward for an endless pulsating fill.

**Implementation primitives.** Re-scale the grid or update diffusion coefficients at each step to simulate growth. The Maini group (Oxford) uses the substitution `∇²_scaled = (1/L²)∇²_ref` on a fixed reference grid — no actual grid resizing needed. Standard explicit Euler otherwise.

**Motion character.** **Transient-rich** — the spot-doubling events are the whole show. After growth stops, the system settles. The transient is the art.

**Novelty tier.** Mid-obscure.

**Sources**
- Maini et al. (1997) *Bulletin of Mathematical Biology* — [Reaction and diffusion on growing domains](https://link.springer.com/article/10.1006/bulm.1999.0131)
- PNAS: [Interactions between zebrafish pigment cells and Turing patterns](https://www.pnas.org/doi/10.1073/pnas.0808622106)
- ACM ToG: [The leopard never changes its spots — tissue growth + RD (2020)](https://dl.acm.org/doi/abs/10.1145/3386569.3392478)

---

## Top Picks for Prototyping

**1. Anisotropic RD (Tensor-Diffusion) on Schnakenberg** — build first. The glyph's SDF gradient drives the diffusion tensor, making the letterform geometry directly responsible for the internal texture. Architecturally unique; nothing in the existing 15 prototypes touches this. The oriented stripe/dash patterns look like engraving or wood grain following the letter contours.

**2. FitzHugh-Nagumo** — spirals confined inside the masked glyph. Perpetually animated, visually compelling, architecturally simple to implement on top of the existing Gray-Scott grid scaffold. The rotating spiral arms inside a letterform are immediately striking.

**3. Lengyel-Epstein** — the maze↔bubble single-parameter sweep makes it ideal for interactive demos (one slider transforms the letter texture from labyrinthine corridors to clean dots). The long coarsening transient is also richer than Gray-Scott.

**4. Meinhardt Sea-Shell Growth Front** — the orthogonal creative choice. Feed a 1D RD system scanline-by-scanline through the glyph to produce diagonal engraving patterns, chevrons, or zigzags. Computationally trivial. Produces textures that look nothing like the other RD systems here — closer to hand-drawn cross-hatching or a woodcut print.
