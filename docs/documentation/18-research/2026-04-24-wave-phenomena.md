---
title: "Wave Phenomena & Phase Fields — Research Round 2"
type: reference
status: archived
updated: 2026-04-24
description: "Waves: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-wave-phenomena
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/wave-phenomena.md
---

# Wave Phenomena & Phase Fields — Research Round 2

> Context: kol-sketch prototype gallery. The glyph IS the domain. Waves propagate, interfere, and find eigenmodes inside the SDF-masked letterform. Dirichlet BC (u=0) on the glyph boundary walls; free/Neumann or periodic inside. The aesthetic target is "letterforms that feel alive."

---

## 1. Classical 2D Wave Equation (FDTD Ripple Tank)

**PDE:** ∂²u/∂t² = c² ∇²u

The scalar wave equation solved with leapfrog finite differences. Two point sources inside the glyph produce interference fringes; the glyph walls reflect and the standing-wave pattern is set by the glyph geometry.

**Glyph application:** Place 1–3 oscillating point sources inside the letterform. Dirichlet zero on the SDF boundary. Interference fringes fill the interior; curved strokes act as curved reflectors, producing caustics where the glyph wall curves sharply. Absorbing (Mur) BC on the outer canvas edge prevents energy pileup.

**Implementation:**
- Grid: 512×512, Δx = 1 px.
- Timestep: Δt ≤ Δx / (c√2) — **CFL is strict**. With c=0.5, Δt=0.7 is unstable; use Δt=0.35.
- Scheme: explicit leapfrog, 5-point Laplacian stencil. Three time-level storage (u_past, u_now, u_next).
- BC: read SDF texture each step; zero out u at pixels where SDF < 0.
- Update: `u_next = 2*u_now - u_past + (c*dt/dx)² * laplacian(u_now)`
- Mur ABC on canvas edges for open feel.
- Shadertoy refs: [Documented Wave Equation Sim](https://www.shadertoy.com/view/DsKBRw), [2D Wave Equation](https://www.shadertoy.com/view/NlySz3).

**Motion character:** Transient at first (wavefronts spreading), then quasi-steady if driven continuously. Whole-domain. Fast, visually legible.

**Novelty tier:** Well-known. Entry-level — but it is the cleanest proof that the glyph IS the cavity.

**Sources:**
- Strang, G. (2006) "The Wave Equation and Staggered Leapfrog" — MIT 18.086 notes: [PDF](https://math.mit.edu/classes/18.086/2006/am53.pdf)
- Beltoforion 2D wave equation tutorial with full FD equations: [link](https://beltoforion.de/en/recreational_mathematics/2d-wave-equation.php)

---

## 2. Chladni Eigenmode Plate (Glyph-Shaped Membrane)

**PDE (eigenvalue form):** ∇²u + λu = 0, u = 0 on ∂Ω

Not a time-stepper but an eigenvalue solve. The eigenmodes of the Laplacian on the glyph domain are the drumhead modes. Nodal lines (where u = 0) produce the Chladni figure — sand accumulates there in physical experiments.

**Glyph application:** Discretize the glyph interior as a sparse matrix Laplacian (finite difference or FEM), solve for eigenvectors 1–N. Each eigenvector is a mode; render iso-zero contours as the nodal network. Superpose two modes of similar eigenvalue to produce rotating nodal patterns over time: u(t) = cos(ω₁t)·φ₁ + cos(ω₂t)·φ₂. The glyph letterform completely controls which mode shapes are possible — oblique strokes produce asymmetric nodal nets; circular bowls produce ring + radial patterns.

**Implementation:**
- Build NxN sparse matrix L from 5-point Laplacian restricted to glyph interior pixels.
- Solve with ARPACK/scipy `eigs` for first 20–50 eigenpairs. One-time offline precompute.
- At runtime: interpolate between modes with a sinusoidal mix: u(t) = Σ aₙ cos(ωₙt + φₙ) φₙ.
- Grid: 256×256 interior pixels → matrix is 65k×65k sparse, but only 50 eigenvectors needed. Runs in seconds on CPU; eigenvectors stored as textures.
- No CFL concern — purely spatial, time enters only in the mixing coefficients.

**Motion character:** Steady-state eigenmode structure with slow modulation. Nodal lines crawl/split/reconnect as mode mix changes. Mesmerizing, low-frequency motion.

**Novelty tier:** Mid-obscure for interactive graphics. Classical physics (Chladni 1787), modern computation since 1990s.

**Sources:**
- Chladni, E.F.F. (1787) *Entdeckungen über die Theorie des Klanges*. Historical foundation.
- Müller, T. (2013) "Numerical Chladni Figures" arXiv:1308.5523: [link](https://arxiv.org/pdf/1308.5523)
- Resonant Modes for Circular and Polygonal Chladni Plates (PMC 2024): [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC10969725/)
- SIAM Review: Chladni Figures and Tacoma Bridge: [link](https://epubs.siam.org/doi/abs/10.1137/10081931X)

---

## 3. Complex Ginzburg-Landau Equation (CGLE) — Spiral Waves & Defect Turbulence

**PDE:** ∂A/∂t = A + (1+ib₁)∇²A − (1+ib₃)|A|²A

A is complex-valued. The two real parameters b₁ (linear dispersion) and b₃ (nonlinear frequency shift) control everything. In the phase diagram:
- b₁·b₃ < −1: Benjamin-Feir unstable. Enter phase turbulence, then defect turbulence.
- |b₁| small, |b₃| small: stable plane waves and spiral defects (topological charge ±1 vortices in the phase field).
- Large parameter regimes: defect turbulence — spirals proliferate and annihilate chaotically.

**Glyph application:** The phase field arg(A) and amplitude |A| are two separate visual channels. Render hue from phase, luminance from amplitude. Vortex cores (|A|=0) appear as black puncture points; phase winds 2π around each one. Inside the glyph, spiral arms self-organize to fill the domain. The SDF boundary imposes |A|=0 or Neumann; Neumann is more natural and lets spirals reflect from strokes.

For defect turbulence: set b₁≈−1.5, b₃≈0.5 (in the chaotic zone). Spiral pairs spontaneously nucleate, orbit, and annihilate. The glyph letterform becomes a vortex gas aquarium.

**Implementation:**
- Grid: 256×256 to 512×512. Complex field = 2 float channels per cell.
- Scheme: explicit Euler (fast to code) or ETD (exponential time differencing — far more stable for stiff modes). Time step Δt ≈ 0.05–0.1 for explicit; up to 0.5 for ETD.
- Spatial: 5-point finite-difference Laplacian on Re(A) and Im(A) separately. Or pseudo-spectral with FFT (periodized domain).
- Boundary: Neumann (zero-gradient) at glyph wall is cleanest; hard Dirichlet |A|=0 produces wall-anchored spirals.
- Two passes per step: diffusion then reaction. Can run on GPU trivially — two float textures ping-pong.
- CFL-like: explicit stability requires Δt < Δx²/2 (diffusion CFL). ETD bypasses this.

**Motion character:** Intrinsically dynamic. Spirals rotate at angular velocity ω ∝ b₃. Defect turbulence is whole-domain, never settles. One of the richest continuous-motion systems available.

**Novelty tier:** Esoteric. Not seen in generative art often. Visually wild.

**Sources:**
- Aranson & Kramer (2002) "The world of the complex Ginzburg-Landau equation" *Rev. Mod. Phys.* 74:99: [arXiv](https://arxiv.org/abs/cond-mat/0106115) / [journal](https://link.aps.org/doi/10.1103/RevModPhys.74.99)
- Phase diagram paper: [arXiv:1608.07519](https://arxiv.org/pdf/1608.07519)
- Chaos control in CGLE: [ResearchGate](https://www.researchgate.net/publication/228870383_Control_of_defect-mediated_turbulence_in_the_complex_Ginzburg-Landau_equation_via_ordered_waves)

---

## 4. FitzHugh-Nagumo Excitable Medium — Spiral Waves

**PDE:**
- ∂u/∂t = D∇²u + u − u³/3 − v + I
- ∂v/∂t = ε(u + β − γv)

u = fast activator (membrane voltage analog); v = slow inhibitor (recovery). ε controls timescale separation. I = external current.

**Glyph application:** This is a two-variable excitable medium. A broken wavefront inside the glyph spontaneously curls into a spiral. One spiral fills the whole interior with rotating arms of excited/refractory tissue. The geometry of the glyph controls how many spirals fit and how they anchor. Narrow strokes constrain wavetrains to travel longitudinally; open bowls allow full spiral rotation.

Initialize with a asymmetric perturbation — a step function corner near the glyph centroid — and spirals form within ~50 timesteps. Visually: the glyph's interior lights up in alternating waves of activation (bright) and refractoriness (dark), rotating at ~0.1–0.5 Hz.

**Implementation:**
- Grid: 256×256 or 512×512.
- Explicit Euler forward differences. Δt ≈ 0.01; Δx = 0.1–0.3. CFL: Δt < Δx²/(2D).
- Two float textures (u, v). GPU-friendly: each pixel updates independently except Laplacian (requires 4-neighbor read).
- Parameters for spirals: ε=0.08, β=0.7, γ=0.5, D=1.0. Vary ε to change spiral rotation speed.
- BC: Neumann at glyph walls; spirals reflect and reorganize organically.
- GPU CUDA implementation achieves 12× speedup at 2048×2048 vs CPU.

**Motion character:** Quasi-periodic rotating spiral. Whole-domain but spatially organized. Spiral core drifts slowly if domain is not symmetric. Can break into multiple spirals.

**Novelty tier:** Mid-obscure in generative graphics, well-known in mathematical biology.

**Sources:**
- FitzHugh-Nagumo Wikipedia: [link](https://en.wikipedia.org/wiki/FitzHugh%E2%80%93Nagumo_model)
- Scholarpedia article: [link](http://www.scholarpedia.org/article/FitzHugh-Nagumo_model)
- GPU CUDA parallel simulation paper: [ResearchGate](https://www.researchgate.net/publication/340641416_Parallel_simulation_of_pattern_formation_in_a_reaction-diffusion_system_of_FitzHugh-Nagumo_using_GPU_CUDA)
- Frankfurt university interactive demo: [link](https://itp.uni-frankfurt.de/~gros/StudentProjects/Projects_2020/projekt_vasilios_mitsiioannus/)

---

## 5. Cahn-Hilliard Spinodal Decomposition

**PDE:** ∂φ/∂t = ∇²(φ³ − φ − γ∇²φ)

A fourth-order conserved gradient flow. φ ∈ [−1, +1] is the order parameter (e.g., concentration of two fluids). Starting from a slightly noisy homogeneous state, the field spontaneously separates into macroscopic φ=+1 and φ=−1 domains, which then coarsen over time.

**Glyph application:** Fill the glyph interior with φ near zero + small noise. The phase-separation coarsening is confined to the glyph shape — blob patterns nucleate and grow inside the letterform, following the glyph's topology. Counter and bowl regions determine where large domains can form. Narrow strokes force the phase-boundary (the diffuse interface) to align along the stroke direction. Visually: the glyph slowly develops a living marble texture that migrates and coarsens.

**Implementation:**
- Grid: 256×256. Periodic BC inside glyph interior (or zero-flux Neumann at glyph wall).
- Explicit time stepping is conditionally stable only for very small Δt (due to ∇⁴ term). Prefer operator-splitting: split into two coupled 2nd-order equations w = φ³−φ−γ∇²φ, ∂φ/∂t = ∇²w.
- Semi-implicit (linear part implicit, nonlinear explicit): Δt up to 0.1 viable.
- Spectral method (FFT-based): near-exact Laplacians, trivially unconditionally stable for linear term. Pseudo-spectral is fastest for this system.
- γ = 0.5–2 controls interface width. Larger γ → thicker, smoother interfaces.

**Motion character:** Initially fast (spinodal growth), then slow coarsening (Ostwald ripening, ~t^1/3 growth law). Whole-domain. Eventually reaches a near-static two-domain state unless re-perturbed.

**Novelty tier:** Mid-obscure as generative art. Well-studied in materials science since Cahn & Hilliard (1958).

**Sources:**
- Cahn-Hilliard Wikipedia: [link](https://en.wikipedia.org/wiki/Cahn%E2%80%93Hilliard_equation)
- 2D Cahn-Hilliard FD tutorial (Yamanaka lab): [link](https://web.tuat.ac.jp/~yamanaka/pcoms2019/Cahn-Hilliard-2d.html)
- RSC 2D Cahn-Hilliard coarsening kinetics: [link](https://pubs.rsc.org/en/content/articlehtml/2021/cp/d1cp03229a)
- Adaptive explicit FD method (PMC): [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC9444276/)

---

## 6. Allen-Cahn Phase Field — Motion by Mean Curvature

**PDE:** ∂φ/∂t = ε²∇²φ − W'(φ), W(φ) = (φ²−1)²/4

A second-order non-conserved gradient flow. The interface (where φ=0) evolves to minimize its length: it moves at velocity proportional to its own curvature. Small blobs shrink to zero; large blobs remain; interfaces straighten.

**Glyph application:** Initialize φ with a Voronoi-cell or random mosaic inside the glyph. Allen-Cahn will smooth and coarsen the cell boundaries. The glyph boundary can be enforced as a Dirichlet wall pinning φ=−1, making all interfaces retract away from glyph edges. Result: a living grain-boundary map that slowly simplifies, leaving a few curved domains settled against the glyph geometry. Aesthetically distinct from Cahn-Hilliard: boundaries here are sharp and move with purpose.

**Implementation:**
- Grid: 256×256. Explicit Euler: Δt < ε²/(2Δx²) for stability. Semi-implicit schemes allow larger Δt.
- ε controls interface width. ε = 2–5 px typical.
- Two time levels only (vs three for wave equation). Single float texture.
- Very fast to implement — simpler than Cahn-Hilliard (no ∇⁴ term).
- BC: φ=−1 on glyph wall (Dirichlet) pins the external phase.

**Motion character:** Transient decay toward stable configuration. Interfaces shrink at rate proportional to curvature — faster early, then decelerating. Loop by periodically re-noising.

**Novelty tier:** Mid-obscure. Simple enough to prototype in an afternoon.

**Sources:**
- Allen-Cahn 2D Python implementation (Yamanaka): [link](http://web.tuat.ac.jp/~yamanaka/pcoms2019/Allen-Cahn-2d.html)
- Fast numerical solution Allen-Cahn (Wiley 2021): [link](https://onlinelibrary.wiley.com/doi/10.1155/2021/5263989)
- Mean curvature convergence proof (Euler Archive): [PDF](https://projecteuclid.org/journals/journal-of-differential-geometry/volume-38/issue-2/Convergence-of-the-Allen-Cahn-equation-to-Brakkes-motion-by/10.4310/jdg/1214454300.pdf)

---

## 7. Kuramoto-Sivashinsky Turbulence

**PDE:** ∂u/∂t + ∇²u + ∇⁴u + |∇u|²/2 = 0

Fourth-order PDE. The ∇²u term provides energy injection at intermediate scales; ∇⁴u damps at small scales; the nonlinear |∇u|²/2 cascades energy. Result: sustained spatiotemporal chaos with characteristic cell size ~2π/kₘₐₓ.

**Glyph application:** u is a scalar height field; render ∇u magnitude or u directly as brightness/displacement. Inside the glyph, the cellular chaos fills the letterform uniformly — cells of roughly equal size appear everywhere, crawling and merging. The absence of attractors means it never settles, making it the best system here for indefinite looping without repetition.

**Implementation:**
- Pseudo-spectral is the standard: FFT in space, integrate in frequency domain with integrating factor for stiff linear terms. Unconditionally stable, no CFL constraint.
- Grid: 128×128 to 512×512 with periodic BC. For a non-periodic glyph domain, use a spectral Galerkin basis adapted to the domain, or just accept periodic BC and mask with SDF.
- Timestep: Δt = 0.1–0.5 with ETD-RK4 (Cox-Matthews exponential time differencing).
- Observable notebook by Ricky Reusser exists: [link](https://observablehq.com/@rreusser/kuramoto-sivashinsky-equation-in-2d)
- GitHub Python implementation: [E-Renshaw/kuramoto-sivashinsky](https://github.com/E-Renshaw/kuramoto-sivashinsky)

**Motion character:** Perpetual spatiotemporal chaos. Whole-domain. No transient settling. The characteristic cell size can be tuned via domain scaling.

**Novelty tier:** Mid-obscure to esoteric. Known in physics, rare in generative art.

**Sources:**
- Wikipedia KS equation: [link](https://en.wikipedia.org/wiki/Kuramoto%E2%80%93Sivashinsky_equation)
- Observable 2D implementation: [link](https://observablehq.com/@rreusser/kuramoto-sivashinsky-equation-in-2d)
- 2D advances paper (ResearchGate): [link](https://www.researchgate.net/publication/223155949_Recent_advances_in_21-dimensional_simulations_of_the_pattern-forming_Kuramoto-Sivashinsky_equation)

---

## 8. Time-Dependent Schrödinger Equation — Wavepacket in a Glyph Cavity

**PDE:** iℏ ∂ψ/∂t = −(ℏ²/2m)∇²ψ + V(x,y)ψ

ψ is complex. V(x,y) is zero inside the glyph, infinite (or very large) outside: the glyph IS the quantum box. The wavepacket |ψ|² (probability density) bounces off glyph walls, diffracts through narrow strokes, and interferes with itself.

**Glyph application:** Two modes: (a) time evolution of an initial Gaussian wavepacket — it spreads, bounces, and interferes; the pattern depends strongly on glyph geometry (counters act as quantum corrals). (b) Eigenmode rendering — solve for the Schrödinger eigenstates (same Laplacian eigenvalue problem as Chladni but with a quantum interpretation); render |ψ_n|² as standing-wave probability clouds inside the glyph.

**Implementation:**
- Split-operator (split-step) method: alternate ψ → exp(−iVΔt/2ℏ)ψ (multiply by phase in real space) and ψ → FFT → multiply by kinetic phase → IFFT. Second-order in time, exactly unitary.
- Grid: 256×256. Timestep: Δt = 0.001–0.01 ℏ/E. No CFL (split-step is unconditionally stable for the linear Schrödinger equation).
- V = very large (e.g., 1e6) outside glyph SDF region. Or hard boundary (zero out ψ outside domain after each step).
- Render: |ψ|² for probability density (bright = high). Or Re(ψ) for wave-like interference fringes.
- qmsolve Python library: [GitHub](https://github.com/quantum-visualizations/qmsolve)

**Motion character:** Wavepacket disperses and recoheres (quantum revivals if eigenmodes are commensurate). Localized initially, then whole-domain. Standing eigenmodes are steady with oscillating phase.

**Novelty tier:** Mid-obscure. Quantum corrals (e.g., IBM's Fe atoms on Cu(111)) are the physical analog. The concept of a quantum particle trapped in a letterform is striking.

**Sources:**
- Split-operator method overview: [Algorithm Archive](https://www.algorithm-archive.org/contents/split-operator_method/split-operator_method.html)
- qmsolve visualization library: [GitHub](https://github.com/quantum-visualizations/qmsolve)
- St Andrews 2D QHO simulation: [link](https://www.st-andrews.ac.uk/physics/quvis/simulations_html5/sims/2DQuantumHarmonicOscillator/2d_oscillator2.html)

---

## 9. Seiche / Standing Gravity Wave (Glyph as Harbor Basin)

**PDE:** ∂²η/∂t² = c²∇²η (shallow water), c = √(gH)

The glyph letterform treated as a shallow water basin. Standing waves (seiches) form at frequencies determined by the glyph's aspect ratio and topology: a tall narrow stroke has fundamentally different resonant modes than a wide bowl.

**Glyph application:** Excite the basin with a broad-spectrum impulse, then let it ring down into its natural resonant modes. Render the water surface η as brightness displacement. The glyph's strokes act as the harbor walls — the seiche mode shapes are completely determined by the letterform topology. A font with wide horizontal stroke + narrow vertical will show a strong horizontal slosh mode and a weaker, higher-frequency vertical mode. Fascinating from a typographic-physics angle.

**Implementation:**
- Same FDTD leapfrog as System 1, but with depth modulation H(x,y) for shallow-water effects.
- Grid: 256×256. CFL: Δt ≤ Δx / (c√2).
- Initialize with a tilted η field (uniformly sloped) and zero velocity; let go. The system rings.
- Variable depth: H(x,y) derived from the SDF — deeper at the glyph center, shallow near walls — creates interesting wave bending (shoaling).

**Motion character:** Resonant modes ring with exponential decay (unless driven). Quasi-periodic. Low-frequency fundamental slosh is visually legible; higher harmonics add fine texture.

**Novelty tier:** Esoteric as a letterform prototype. The concept of "seiche modes of a letter" has never been prototyped as far as I know.

**Sources:**
- Wikipedia Seiche: [link](https://en.wikipedia.org/wiki/Seiche)
- NOAA seiche explainer: [link](https://oceanservice.noaa.gov/facts/seiche.html)
- Harbor oscillations (World Scientific): [link](https://doi.org/10.1142/9789813204027_0011)

---

## Top Picks for Prototyping

**1. CGLE — Defect Turbulence (System 3)**
Highest ceiling. Two float textures, GPU-native, never settles, visually unique. Parameter b₁·b₃ sweep from ordered spirals to vortex chaos. Nothing like this exists in generative letterform art. Build first.

**2. Chladni Eigenmode Superposition (System 2)**
Slow nodal-line modulation directly tied to the glyph's mathematical identity. The fact that "this glyph has these modes and no other" is conceptually compelling. Offline eigensolve, runtime is just texture mixing. Build second.

**3. FitzHugh-Nagumo Spirals (System 4)**
Cleaner implementation than CGLE (two real variables, simpler reaction terms), still produces striking rotating spirals. Good for establishing the reaction-diffusion prototype before attempting CGLE complexity. Build third.

**4. Kuramoto-Sivashinsky (System 7)**
Best choice for an infinitely looping, non-repeating fill texture. Pseudo-spectral implementation is fast and robust. Pairs well with an SDF mask — just mask the periodic domain with the glyph silhouette. Build fourth.

---

*Compiled 2026-04-24. Systems 1 and 6 (wave equation, Allen-Cahn) are lower-priority — solid implementations, but covered ground for generative art. Systems 3, 7, and 9 are the most novel relative to existing kol-sketch prototypes.*
