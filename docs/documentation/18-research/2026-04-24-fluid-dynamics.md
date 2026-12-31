---
title: "Fluid Dynamics & Advection — Research Round 2"
type: reference
status: archived
updated: 2026-04-24
description: "Fluid dynamics: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-fluid-dynamics
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/fluid-dynamics.md
---

# Fluid Dynamics & Advection — Research Round 2

> Context: kol-sketch prototype gallery. SDF-masked TG Gullhamrar glyph on 2D canvas. Goal: letterforms that feel alive. Hobbs-style curl-noise flow already shipped — this document covers **actual fluid simulation**, not noise-derived pseudo-fluids. Do not re-propose those.

---

## 1. Stam Stable Fluids + Vorticity Confinement (Grid-Eulerian)

**Description:** The canonical real-time incompressible fluid solver. Unconditionally stable semi-Lagrangian advection + Helmholtz-Hodge pressure projection on a uniform grid. Fedkiw et al. (2001) bolt-on restores the fine-scale swirl that numerical diffusion kills.

**SDF application:** The glyph SDF is sampled once at startup to build a solid-mask texture. Any grid cell with SDF ≤ 0 is flagged as boundary. Each timestep: (a) advect velocity/dye, (b) zero out the normal velocity component at boundary cells (no-slip: `u[solid] = −u[interior_neighbor]`), (c) solve pressure, (d) subtract ∇p. Dye density is injected continuously via a "splat" brush anywhere inside the glyph — the SDF mask acts as both containment wall and injection region. Vorticity confinement force `Fvc = ε(N̂ × ω)` amplifies the tight swirling that makes the glyph feel turbulent rather than sleepy.

**Implementation primitives:**
- Grid: `W × H` float32 textures for `u` (x-velocity), `v` (y-velocity), `p` (pressure), `dye`. Staggered MAC layout: u on x-faces, v on y-faces, p at cell centers.
- Advection: semi-Lagrangian backtrack `x_prev = x − dt·u(x)`, bilinear interpolation. RK2 for accuracy.
- Diffusion (optional, low viscosity): implicit Jacobi, 20–40 iters. For near-inviscid flow, skip.
- Pressure solve: `∇²p = ∇·u_adv`. Jacobi relaxation 40–80 iters. `x^(k+1) = (xL+xR+xB+xT + α·b) / β`.
- Projection: `u ← u − ∇p`.
- Vorticity: `ω = ∂v/∂x − ∂u/∂y`. Gradient `η = ∇|ω|`, normalize → `N̂`. Force: `ε(N̂ × ω·ẑ)` added to `u,v`. Typical ε = 0.1–0.5.
- Grid: 256×256 covers a canvas glyph at 60fps in WebGL fragment shaders; 128×128 runs comfortably on CPU canvas 2D at ~20fps.
- Timestep: dt = 0.016 (unconstrained by CFL due to semi-Lagrangian).

**Motion character:** Slow startup, then persistent eddies circling inside the glyph. With confinement at ε > 0.3 you get tight vortex tubes that spiral inward from the letter edges. Zooming in reveals nested swirl detail. Visually rich after 5–10 seconds as vortices organize. The vorticity confinement is the cross-scale ingredient — without it the glyph looks like a lava lamp; with it, it looks like smoke trapped in glass.

**Sources:**
- Stam, J. (1999). *Stable Fluids*. SIGGRAPH 1999. [PDF](https://pages.cs.wisc.edu/~chaol/data/cs777/stam-stable_fluids.pdf)
- Harris, M. (2004). *Fast Fluid Dynamics Simulation on the GPU*. GPU Gems Ch. 38. [NVIDIA Developer](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu)
- PavelDoGreat. *WebGL-Fluid-Simulation* — production-quality splat+confinement implementation. [GitHub](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) / [Live](https://paveldogreat.github.io/WebGL-Fluid-Simulation/)
- Bridson, R. (2007). *Fluid Simulation — SIGGRAPH 2007 Course Notes*. [PDF](https://www.cs.ubc.ca/~rbridson/fluidsimulation/fluids_notes.pdf)

**Novelty tier:** Well-known — but vorticity confinement at high ε inside an SDF container is an underused composition move. The containment strategy is the novel part.

---

## 2. Lattice Boltzmann Method (LBM D2Q9)

**Description:** Mesoscopic kinetic solver. Instead of solving Navier-Stokes directly, particle distribution functions stream and collide on a lattice. Naturally parallelizes, naturally handles boundaries via bounce-back, and produces Reynolds-number-dependent turbulence including Kármán vortex streets.

**SDF application:** Per-cell obstacle mask derived from SDF ≤ 0. Obstacle cells use **mid-way bounce-back**: streaming populations that would enter an obstacle node are reflected back. This gives no-slip walls at sub-grid precision for curved glyphs if you use the halfway scheme. The visual signature is vortex shedding off internal letter stroke corners — an 'A' crossbar or the bowl of a 'D' naturally sheds counter-rotating vortex pairs. Inject a "dye" passive scalar (advected by the same velocity field) to visualize the flow.

**Implementation primitives:**
- State: 9 floats per cell (D2Q9: rest + 4 cardinal + 4 diagonal). Two buffers (stream in/out).
- Collision: BGK relaxation — `f_i^new = f_i − (f_i − f_i^eq) / τ`. Relaxation time `τ = 3ν + 0.5`, where `ν` is kinematic viscosity.
- Equilibrium: `f_i^eq = w_i ρ [1 + (e_i·u)/cs² + (e_i·u)²/(2cs⁴) − u·u/(2cs²)]`. Weights `w_0=4/9`, `w_{1-4}=1/9`, `w_{5-8}=1/36`.
- Streaming: each f_i propagates to neighbor in direction e_i.
- Boundary: solid cells — when streaming would enter solid, reverse direction (bounce-back). For curves: halfway bounce-back shifts solid wall to midpoint between nodes.
- Macroscopic: `ρ = Σf_i`, `ρu = Σf_i·e_i`.
- Grid 200×200 runs in JavaScript at ~15fps. WebGL GPGPU (ping-pong textures) pushes 512×512 at 60fps.
- Stability: `τ > 0.5` required. For Re ~ 100–500 (good visual range), `τ ~ 0.6–0.8`.

**Motion character:** At low Re: laminar, tracers follow smooth streamlines. At Re ~ 100+: Kármán vortex streets form behind concave glyph features. At Re ~ 400+: onset of turbulent patches. The LBM's locality makes stroke edges and counter-shapes (the inside of 'B', negative spaces) each become vortex shedding sources. Genuinely different topology from Stam — the letter geometry drives the flow pattern, not just confines it.

**Sources:**
- Schroeder, D. *Fluid Dynamics Simulation* (Weber State). Interactive D2Q9 JavaScript, source-viewable. [Live demo](https://physics.weber.edu/schroeder/fluids/) / [PDF tutorial](https://physics.weber.edu/schroeder/javacourse/LatticeBoltzmann.pdf)
- Mohamad, A.A. (2011). *Lattice Boltzmann Method: Fundamentals and Engineering Applications*. [Wikipedia overview](https://en.wikipedia.org/wiki/Lattice_Boltzmann_methods)
- rafaelanderka. *lattice-boltzmann-simulator* — WebGL2 LBM for advection-diffusion. [GitHub](https://github.com/rafaelanderka/lattice-boltzmann-simulator)
- Mattila et al. (2013). *Optimized LBM on GPU toward real-time fluid simulation*. ScienceDirect. [DOI](https://www.sciencedirect.com/science/article/pii/S0898122113006068)

**Novelty tier:** Mid-obscure for creative coding. LBM is textbook in CFD but unusual in generative art. The stroke-geometry-driven vortex shedding is genuinely distinctive.

---

## 3. SPH — Smoothed Particle Hydrodynamics

**Description:** Lagrangian particle solver. Each particle carries mass, velocity, density, and pressure. Forces are computed by kernel-weighted summation over neighbors. Müller 2003 made it interactive for graphics; modern GPU variants handle 50k+ particles at 60fps.

**SDF application:** Boundary enforcement via SDF gradient: when a particle's position has SDF < r (smoothing radius), apply a repulsion force along `∇SDF` and reflect the normal velocity component. The glyph boundary acts as a "virtual wall particle" layer. Alternatively, seed static boundary particles along the iso-contour of the SDF for a denser wall. Visually: particles pool against glyph edges and slosh, surface tension effects can be toggled to make blobs cohere, the negative space (outside glyph) is simply ignored.

**Implementation primitives:**
- State: arrays of position `x_i`, velocity `v_i`, density `ρ_i`, pressure `p_i`.
- Kernel: poly6 for density (`W_poly6`), spiky for pressure gradient (`W_spiky`), viscosity kernel for `W_visc`.
- `ρ_i = Σ_j m_j W(|x_i − x_j|, h)` — smoothing length h = 2–3× particle spacing.
- `p_i = k(ρ_i − ρ_0)` — simple equation of state. k = stiffness.
- Pressure force: `f^press_i = −Σ_j m_j (p_i+p_j)/(2ρ_j) ∇W_spiky`.
- Viscosity force: `f^visc_i = μ Σ_j m_j (v_j−v_i)/ρ_j ∇²W_visc`.
- Integration: leapfrog or Verlet. dt = 0.005–0.01 for stability.
- Neighbor search: spatial hash grid (cell size = h) for O(n) per frame.
- 500–2000 particles runs on CPU canvas. 10k–50k needs WebGL compute.

**Motion character:** Fluid blob behavior — particles cluster, form droplets, slosh against boundaries, separate into streams through thin glyph strokes. At low viscosity with surface tension: individual ink droplets that flow and merge. The SDF boundary means particles pile up along inner letter curves and spray through gaps. Visually closer to ink-in-water than smoke. Zoom-in shows individual particle clusters; zoom-out reveals macro sloshing. Not fractal by default — add turbulent injection or XSPH correction for richer detail.

**Sources:**
- Müller, M., Charypar, D., Gross, M. (2003). *Particle-Based Fluid Simulation for Interactive Applications*. SCA 2003. [PDF](https://matthias-research.github.io/pages/publications/sca03.pdf)
- lightsteelblue. *WebGL-SPH2D*. [GitHub](https://github.com/lightsteelblue/WebGL-SPH2D)
- Bitterli, B. *SPH Fluid*. [Portfolio demo](https://benedikt-bitterli.me/bbw.html)
- jeantimex. *WebGPU fluid — SPH + PIC/FLIP*. [GitHub](https://github.com/jeantimex/fluid)

**Novelty tier:** Well-known in CG. Mid-obscure in generative art context. The SDF-as-boundary trick and ink-droplet aesthetic make it worth building.

---

## 4. PIC/FLIP — Particle-in-Cell / Fluid-Implicit-Particle

**Description:** Hybrid Eulerian-Lagrangian: particles carry velocity (Lagrangian accuracy, no diffusion), MAC grid enforces incompressibility via pressure projection (Eulerian efficiency). FLIP is the near-zero-dissipation variant. Jiang 2015's APIC (Affine PIC) adds angular momentum conservation, killing the noise artifacts FLIP suffers at low resolution.

**SDF application:** The MAC grid is defined over the canvas. SDF determines which grid cells are solid — velocity in solid cells is zeroed post-projection. Particles are initialized scattered inside the glyph (seed by rejection-sampling against SDF > 0). The SDF gradient drives a "push-out" correction each step: particles that drift into SDF < 0 territory are projected back along `∇SDF`. This is tighter containment than SPH repulsion — particles genuinely cannot escape the glyph. Continuous dye injection: set new particles' dye attribute at the injection point.

**Implementation primitives:**
- Grid: staggered MAC, u on x-faces, v on y-faces, p at centers.
- P2G (particle to grid): trilinearly splat particle velocities onto grid, weight by cell-volume overlap.
- Grid step: advect grid velocity (optionally skip — FLIP keeps velocity on particles), add body forces, solve pressure Poisson, project.
- G2P (grid to particle): FLIP: `v_p^new = v_p + (u_grid^new − u_grid^old)`; PIC: `v_p^new = u_grid^new`; blend `α·FLIP + (1−α)·PIC` (α=0.95–0.99 typical).
- APIC variant: each particle stores affine matrix `C_p` (`4×2` in 2D). P2G splats `v_p + C_p·(x_grid − x_p)`. G2P updates `C_p = (4/h²) Σ_i u_i (x_i − x_p)^T w_i`.
- Advect particles: `x_p^new = x_p + dt·v_p`. RK2 for stability.
- Grid 64×64 with 4 particles/cell (~16k particles) runs in JS at 30fps.

**Motion character:** FLIP preserves fine filaments and swirling threads that grid-only methods diffuse away. The glyph letter strokes act as thin obstacles — you get particle streams threading through narrow passages (inside 'e', 'a', 'B' bowls), then spreading into wider regions. APIC tones down the noise while keeping the filaments. Long-duration runs develop intricate particle webs. Genuinely fractal in character at high particle counts — thin spiraling wisps at small scale.

**Sources:**
- Zhu, Y., Bridson, R. (2005). *Animating sand as a fluid*. SIGGRAPH 2005. (PIC/FLIP original for graphics)
- Jiang, C. et al. (2015). *The Affine Particle-In-Cell Method*. ACM TOG. [ACM DL](https://dl.acm.org/doi/10.1145/2766996)
- nepluno. *apic2d* — reference 2D APIC/FLIP/PIC implementation, WASM-capable. [GitHub](https://github.com/nepluno/apic2d)
- davrempe. *2d-fluid-sim* — PIC/FLIP 2D in JavaScript. [GitHub](https://github.com/davrempe/2d-fluid-sim)
- austinEng. *WebGL-PIC-FLIP-Fluid*. [GitHub](https://github.com/austinEng/WebGL-PIC-FLIP-Fluid)

**Novelty tier:** Mid-obscure in creative coding. APIC specifically is esoteric outside simulation research. The filament-preserving character is visually distinct from everything else.

---

## 5. Vortex Particle Method (Point Vortex / Vortex Blob)

**Description:** Purely Lagrangian: discretize vorticity field as N point vortices (or regularized "blobs"). Velocity everywhere is recovered via Biot-Savart summation. No grid, no pressure solve. Exactly incompressible. Natural affinity for swirling, filamentary structures.

**SDF application:** Boundary enforcement via image-method vortices (mirror vortices placed outside the SDF boundary to enforce no-penetration). Alternatively: seed boundary vortex sheets along the SDF zero-contour, computed each frame via a line integral to satisfy no-slip. Inject vorticity at glyph interior by placing new vortex particles with circulation Γ sampled from a noise field or user force. The letter outline naturally anchors a vortex sheet that rolls up into discrete eddies.

**Implementation primitives:**
- State: particles `(x_i, y_i, Γ_i)` — position + circulation strength.
- Velocity from Biot-Savart: for each particle i, `u_i = Σ_{j≠i} Γ_j / (2π) · K_δ(x_i − x_j)` where `K_δ` is the Rosenhead-Moore regularized kernel: `K_δ(r) = r⊥ / (|r|² + δ²)` (δ = core radius, prevents singularity).
- Advection: `dx_i/dt = u_i`. RK4.
- Diffusion: random walk on particle positions (core spreading method), or particle strength exchange (PSE).
- N-body cost O(N²). Practical limit: ~1000–2000 vortices for CPU at 60fps. FMM or grid-based summation extends to 10k+.
- Boundary sheet: discretize SDF zero-contour into M panels; solve linear system for panel strengths to cancel normal velocity; add sheet vortices to simulation each frame.

**Motion character:** Organically swirling. Unlike grid methods, vortices wander freely — they coalesce into larger eddies, shed off letter corners, and form Kármán-like streets through narrow letter strokes. At N~500, the motion is richly complex. Core radius δ controls smoothness vs. detail. No numerical diffusion — vortices persist indefinitely unless you add explicit viscous spreading. Zoom-in shows individual vortex orbits; zoom-out shows global circulation patterns. High payoff for fractal visual detail.

**Sources:**
- Cottet, G.H., Koumoutsakos, P. (2000). *Vortex Methods: Theory and Practice*. Cambridge. (Definitive textbook)
- Ould-Salihi et al. (2000). *Vortex Gaseous Phenomena*. CMU CG paper. [PDF](http://graphics.cs.cmu.edu/projects/vortex/paper_sca.pdf)
- aGfrost. *2D_Vortex_Methods* — clean 2D vortex method implementation. [GitHub](https://github.com/aGfrost/2D_Vortex_Methods)
- vortexmethods. *VM2D* — open-source 2D vortex method solver. [GitHub](https://github.com/vortexmethods/VM2D)
- Majda, A.J., Bertozzi, A.L. (2002). *Vorticity and Incompressible Flow*. Cambridge. (Ch. 6–7 for 2D vortex dynamics)

**Novelty tier:** Mid-obscure to esoteric in creative coding. Vortex methods are standard CFD but essentially unseen in generative art. The no-grid, swirling-persistence character is visually singular.

---

## 6. Covector / Impulse-Based Fluids (Nabizadeh et al., SIGGRAPH 2022)

**Description:** Reformulates the Euler equation using the velocity 1-form (covector) rather than the velocity vector. The advection step respects the Kelvin circulation theorem — vorticity is exactly conserved through long backtracing paths. The algorithmic change over standard Stam is minimal: replace standard velocity advection with covector advection, then apply a "covector-to-velocity" Lie bracket correction. Result: dramatically richer vortical structure with no extra cost for pressure solve.

**SDF application:** Drop-in replacement for the advection step in a standard Stam solver. Everything else — pressure projection, SDF-based no-slip boundary, dye advection — is identical. The payoff: vortex rings that form inside the glyph persist for 3–5× longer before diffusing. The letter interior fills with stable, intricately nested circulation cells rather than the amorphous blob you get with Stam. SIGGRAPH 2024 follow-up (Lagrangian Covector Fluid) extends this to Lagrangian particles for even longer-lived vortex preservation near complex boundaries.

**Implementation primitives:**
- Start from standard Stam (Section 1 above). Replace advection:
- Standard: `u^adv = advect(u, u, dt)` — interpolate velocity at backtraced point.
- Covector: advect the 1-form `m` (initialized to `u`). At each step: `m^adv = pushforward(m, −u, dt)`. Concretely: `m_x^adv(x) = m(x_prev)·(∂x_prev/∂x)` — multiply advected value by the Jacobian of the backtracing map. In 2D, Jacobian is a 2×2 matrix computed from finite differences of the backtraced path.
- After advection: apply Lie bracket correction to convert `m^adv` back to a velocity field: `u^corrected = m^adv − (1/2)∇(m^adv · u^old)`.
- Then: normal pressure projection, boundary enforcement.
- Cost: ~1.5× standard Stam. Fits 256×256 at 60fps in WebGL.

**Motion character:** Similar startup to Stam, but vortices do not dissipate. Within 10–20 seconds you have densely nested counter-rotating pairs, intricate braiding, and persistent thin filaments. At high confinement (small glyph + closed boundary), the circulation organizes into aesthetically complex quasi-stable patterns. The key zoom-in payoff: at scale the vortex cores are tight and well-defined rather than smeared. This is the closest grid-based method gets to vortex particle fidelity.

**Sources:**
- Nabizadeh, M.S., Wang, S., Ramamoorthi, R., Chern, A. (2022). *Covector Fluids*. ACM TOG (SIGGRAPH 2022). [ACM DL](https://dl.acm.org/doi/10.1145/3528223.3530120)
- Chern, A. Lab page with related project videos and code. [UCSD](https://cseweb.ucsd.edu/~alchern/projects/)
- Wang, Y. et al. (2024). *Lagrangian Covector Fluid with Free Surface*. SIGGRAPH 2024. [ACM DL](https://dl.acm.org/doi/10.1145/3641519.3657514)
- physicsbasedanimation.com writeup. [Blog](https://www.physicsbasedanimation.com/2022/05/09/covector-fluids/)

**Novelty tier:** Esoteric — essentially unknown outside SIGGRAPH fluid simulation researchers. High visual payoff for a small implementation diff over Stam.

---

## 7. Vortex Particle Flow Maps (SIGGRAPH 2025)

**Description:** Brand-new (ACM TOG 2025). Hybrid Eulerian-Lagrangian where vorticity and the flow map both ride vortex particles. Velocity is reconstructed on a background grid. The key insight: vorticity is the ideal quantity for particle flow maps because it doesn't need costly remapping corrections. Achieves 3–12× longer flow map lifetimes than state-of-the-art.

**SDF application:** Vortex particles initialized inside the glyph; background grid velocity reconstruction respects SDF boundaries via standard no-slip projection. The long flow-map distances mean small injected vorticity structures survive intact for many seconds — a single pen-stroke of injected vorticity spirals and stretches across the entire glyph interior without smearing. Fractal stretching and folding are the natural output. The SDF boundary acts as a vorticity reflection surface.

**Implementation primitives:**
- Particles: `(x_p, ω_p, B_p)` — position, vorticity scalar, flow-map Hessian `B` (2×2 in 2D).
- Each timestep: advect particle positions with background velocity `u`. Evolve `ω_p` and `B_p` along particle paths (Hessian evolution scheme — see paper Appendix A).
- Reconstruct velocity on background grid via vorticity-to-velocity Poisson solve (`∇²ψ = −ω`, `u = ∇×ψ`).
- Enforce no-slip on grid, pressure-project.
- Particle management: insert new particles at sources; merge/split as needed for particle resolution.
- Cost: between Stam and full vortex methods. Background grid 128×128, particles ~1k–5k.

**Motion character:** Extremely long-lived vortex structures. Injected vorticity stretches into thin filaments that wrap around the glyph interior geometry. The Hessian evolution captures curvature and stretching — filaments develop secondary wrinkles. The zoom-in payoff is exceptional: fine vortex filaments remain sharp at small scale. This is the most technically advanced entry in this list and would produce motion unlike anything else in the prototype gallery.

**Sources:**
- Chen, D. et al. (2025). *Fluid Simulation on Vortex Particle Flow Maps*. ACM TOG (SIGGRAPH 2025). [arXiv:2505.21946](https://arxiv.org/abs/2505.21946) / [ACM DL](https://dl.acm.org/doi/10.1145/3731198)
- Wang, Y. et al. (2025). *Eulerian-Lagrangian Fluid Simulation on Particle Flow Maps*. [arXiv:2405.09672](https://arxiv.org/html/2405.09672v1)

**Novelty tier:** Esoteric — literally SIGGRAPH 2025. No production implementations yet. High implementation risk, extreme visual uniqueness.

---

## 8. Shallow Water Equations (Height-Field Wave Simulation)

**Description:** Depth-averaged Navier-Stokes — tracks water column height `h(x,y,t)` plus 2D depth-averaged velocity `u,v`. Propagates waves at speed `c = √(gh)`. Not a smoke/turbulence sim; the visual output is wave interference, ripple propagation, and shoaling — fundamentally different from all the above.

**SDF application:** The glyph SDF defines the "dry/wet" domain. Cells outside (SDF < 0) have zero water depth — effectively reflective walls. Wave sources injected at letter interior points emit circular wavefronts that reflect off the SDF boundary, constructing complex standing-wave interference patterns shaped entirely by the letter geometry. The 'O' becomes a resonant cavity; the 'K' strokes create multi-path reflections; letter counter-forms act as wave foci.

**Implementation primitives:**
- State: `h(x,y)` — height field, `u(x,y)`, `v(x,y)` — vertically-averaged velocity.
- Equations: `∂h/∂t = −∇·(hu)`. `∂u/∂t + (u·∇)u = −g∇h`. Linearized for small amplitudes.
- Explicit finite differences: `h^{n+1} = h^n − dt·(∂(hu)/∂x + ∂(hv)/∂y)`. CFL: `dt < dx / (|u| + c)`.
- Boundary: cells at SDF = 0 are walls. Reflect: `u_wall = −u_interior` (no-penetration). For no-slip also zero tangential.
- Simpler "ripple tank" variant: 1D wave eq extended to 2D — `∂²h/∂t² = c²∇²h`. Second-order explicit. Extremely fast.
- Grid 256×256 runs on CPU at 60fps for the linearized wave equation. Full nonlinear SWE at 60fps needs GPU.
- Damping: multiply height velocity by `(1 − damp)` per step to prevent energy buildup.

**Motion character:** Entirely different register from all other entries. Concentric wave rings, destructive/constructive interference fringes, standing wave resonance modes of the glyph shape. Stationary in the long run (standing waves) unless continuously excited. The aesthetic is crystalline, geometric, almost Chladni-figure-like. Zoom-in reveals fine interference fringes. The letter geometry determines the resonance modes — each letter has a unique "acoustic fingerprint".

**Sources:**
- NekomiyaKasane. *webgl-water-demo* — WebGL shallow water. [GitHub](https://github.com/NekomiyaKasane/webgl-water-demo)
- lisyarus. *webgpu-shallow-water* — WebGPU virtual pipes SWE. [GitHub](https://github.com/lisyarus/webgpu-shallow-water)
- Kore, D. (UCSC). *Fluid Simulation using Shallow Water Equation*. [PDF](https://creativecoding.soe.ucsc.edu/courses/cs488/finalprojects/shallow/shallow.pdf)
- Tessendorf, J. (2001). *Simulating Ocean Water*. SIGGRAPH 2001 Course Notes. (Dispersive wave extension)
- Stam, J. (2011). *Simulating Dispersive Waves*. [Generalizing SWE](https://dl.acm.org/doi/abs/10.1145/3592098) (NVIDIA PRL 2023 follow-up extends this)

**Novelty tier:** Mid-obscure for generative art. The ripple-tank / Chladni resonance angle is essentially unseen in type-based generative work.

---

## 9. Advection-Diffusion with Velocity Field Coupling (Ink Diffusion)

**Description:** Not a standalone fluid sim, but a composition layer: run any velocity field (Stam, LBM, vortex), then solve a coupled advection-diffusion equation for a scalar "ink" or "dye" that both advects with the fluid AND diffuses anisotropically along the flow direction. The result is ink tendrils that stretch with the flow rather than blurring isotropically.

**SDF application:** Dye initialized at SDF-masked positions (inside the glyph only). The SDF acts as a Dirichlet boundary for dye concentration — `c = 0` outside the glyph prevents bleed. Anisotropic diffusion tensor `D = D_∥ (uu^T/|u|²) + D_⊥ (I − uu^T/|u|²)` with `D_∥ >> D_⊥` makes dye flow along streamlines rather than spreading perpendicular to them. Combined with a vortex field: ink traces the vortex cores as long thin filaments.

**Implementation primitives:**
- Transport equation: `∂c/∂t + u·∇c = ∇·(D(u)·∇c)`.
- Advection: semi-Lagrangian backtrack (same as velocity field advection).
- Anisotropic diffusion: operator splitting — one Jacobi solve per direction, with off-diagonal terms treated explicitly.
- Alternatively: just run pure advection (D=0) for the sharpest filaments; the flow field's own numerical diffusion provides enough smoothing.
- Dye injection: `c(x_inject, t) += rate·dt` at mouse position or continuously at a source inside glyph.
- GPU: one additional float32 texture; cost is negligible atop any of the other sims.

**Motion character:** The dye reveals the underlying velocity topology. Stam+ink → smooth dye sheets. Vortex+ink → tight spiraling tendrils. LBM+ink → vortex street traces visible as paired colored streaks. The ink is the visual layer; the fluid is the engine. Separating them allows switching visual styles without changing the physics. At zoom, anisotropic ink shows finer detail than isotropic dye — this is the cross-scale detail mechanism.

**Sources:**
- Stam's original stable fluids includes dye advection — same semi-Lagrangian scalar transport. [PDF](https://pages.cs.wisc.edu/~chaol/data/cs777/stam-stable_fluids.pdf)
- NLPR Beijing (2011). *Interactive Visual Simulation of Dynamic Ink Diffusion Effects*. ACM VRCAI 2011. [ACM DL](https://dl.acm.org/doi/10.1145/2087756.2087770)
- Weickert, J. (1998). *Anisotropic Diffusion in Image Processing*. ECMI Series. (Foundational for the D tensor)
- karlsims.com. *Fluid Flow Tutorial*. [karlsims.com](https://www.karlsims.com/fluid-flow.html)

**Novelty tier:** Well-known technique (ink + Stam), but anisotropic diffusion coupling is mid-obscure. Practical composition multiplier for every other entry.

---

## 10. Two-Scale / Procedural Vorticity Injection on Euler Grid

**Description:** Hybridize a coarse Stam/Euler grid (128×128) with a procedurally generated fine-scale vorticity field. The coarse grid handles large-scale incompressibility; a second turbulence layer adds mid-frequency vortices via band-limited vorticity injection. Inspired by Schechter & Bridson (2008) "turbulence via spectral synthesis" but implemented as a real-time additive force field rather than offline synthesis.

**SDF application:** Coarse grid uses SDF boundary (standard no-slip). The fine-scale turbulence layer also respects SDF — vorticity injected only inside the glyph, attenuated by a smooth fade at the SDF boundary (`weight = smoothstep(0, 3px, SDF)`). This prevents turbulence from leaking into the walls while keeping edges active. Result: macro circulation from the pressure solver + micro-turbulence from injection fills all spatial scales simultaneously.

**Implementation primitives:**
- Layer 1: standard Stam 128×128. Run at dt = 0.016, 40 Jacobi iterations.
- Layer 2: each frame generate a band-limited vorticity field: `ω_turb(x,t) = Σ_k A_k sin(k·x + φ_k(t))` where `φ_k(t)` evolves slowly. Apply as a force: `F_vc = ε·∇⊥ω_turb` (curl of scalar field = divergence-free force).
- Alternatively: use 2–3 octaves of simplex noise evaluated at (x, t) — sample as a stream function `ψ`, compute `u_turb = (∂ψ/∂y, −∂ψ/∂x)`. This IS curl noise, but applied additively inside an actual Navier-Stokes solve, not standalone. Critically: the NS pressure projection corrects the added turbulence for incompressibility inside the domain.
- Turbulence amplitude decays over time to prevent blowup.

**Motion character:** Immediately turbulent — no waiting for eddies to develop. The base Stam flow organizes macro circulation; the injected vorticity creates fine-scale writhing detail at all zoom levels. The SDF attenuation means the letter interior is fully turbulent while edges have clean vortex shedding. This is the most controllable entry: you tune large-scale vs. small-scale independently. Not as physically pure as the other methods but the most predictable aesthetic outcome.

**Sources:**
- Schechter, H., Bridson, R. (2008). *Evolving Sub-Grid Turbulence for Smoke Animation*. SCA 2008. [ACM DL](https://dl.acm.org/doi/10.1145/1399141.1399169)
- Fedkiw, R., Stam, J., Jensen, H. (2001). *Visual Simulation of Smoke*. SIGGRAPH 2001. (Vorticity confinement + multi-scale turbulence). [Semantic Scholar](https://www.semanticscholar.org/paper/Visual-simulation-of-smoke-Fedkiw-Stam/...)
- softologyblog. *Vorticity Confinement for Eulerian Fluids*. [Blog](https://softologyblog.wordpress.com/2019/03/13/vorticity-confinement-for-eulerian-fluid-simulations/)
- He, Y. et al. (2011). *Real-time smoke simulation with spatial adaptive vorticity confinement*. Computer Animation and Virtual Worlds. [Wiley](https://onlinelibrary.wiley.com/doi/10.1002/cav.408)

**Novelty tier:** Mid-obscure. The coupling of NS pressure solve with procedural turbulence injection is underused in creative coding — most people do one or the other.

---

## Top Picks for Prototyping

**Build these first, in this order:**

### 1. LBM D2Q9 (Entry 2)
The hardest cold-start payoff-per-line in this list. The bounce-back boundary naturally wraps letter geometry — convex strokes shed Kármán vortices, concave counter-forms trap circulation. Dan Schroeder's JavaScript source is readable and adaptable in an afternoon. The motion character — laminar-to-turbulent transition driven by the letter's own geometry — is unlike anything in the existing 15 prototypes. Build at 200×200 in a single canvas 2D loop, no WebGL needed to start.

### 2. Vortex Particle Method (Entry 5)
Pure Lagrangian, no grid, no pressure solve. 500 vortex blobs on CPU at 60fps. The mathematical core is 30 lines. The visual signature — freely wandering, coalescing swirls — is exactly the "alive" quality the project wants, and it has zero grid artifact. Boundary via mirror vortices along the SDF zero-contour. This is the most direct path to the aesthetic goal.

### 3. Covector/Impulse Fluids (Entry 6)
A 1-day diff on top of a working Stam implementation. If you build Entry 1 (Stam + vorticity confinement) as a foundation, the covector modification is a drop-in swap of one shader. The vortex preservation is dramatically better — persistent nested circulation cells fill the glyph interior and remain sharp at zoom. Highest visual payoff per incremental effort of anything in this document.

### 4. Shallow Water Wave Resonance (Entry 8)
Completely different aesthetic register — the only entry that produces standing-wave interference geometry. Each letterform has unique resonance modes. The linearized wave equation is trivially simple (30 lines, no pressure solve), runs fast, and produces crisp Chladni-like patterns. Good contrast anchor in the prototype gallery against all the swirling entries.

**Skip for now:** VPFM (Entry 7) — too new, no reference implementation. PIC/FLIP (Entry 4) — high implementation complexity relative to payoff vs. vortex particles. Two-scale injection (Entry 10) — build it only if Stam alone feels too coarse.

---

*Sources consolidated in each entry above.*
