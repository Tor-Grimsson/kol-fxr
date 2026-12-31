---
title: "N-Body & Astrophysics-Inspired Simulations"
type: reference
status: archived
updated: 2026-04-24
description: "N-body: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-n-body-astro
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/n-body-astro.md
---

# N-Body & Astrophysics-Inspired Simulations
## Research Round 2 — KOL Sketch Generative Motion

**Context:** SDF-masked glyph canvas (TG Gullhamrar letterforms). Particles confined to the glyph interior as a gravitational potential well. Goal: vector motion that is cross-scale, zoomable, and feels alive at every density level.

---

## 1. Barnes-Hut Tree Code (Direct + Hierarchical)

**Description:** Hierarchical O(N log N) gravitational force approximation using a quadtree (2D) that groups distant particles into aggregate masses.

**Physics:**
- Direct: F = G·m₁·m₂ / (r² + ε²) — softened Newtonian gravity
- Barnes-Hut approximation: if s/d < θ, treat cell as point mass at its center of mass
- Leapfrog: v(t + Δt/2) = v(t) + a(t)·Δt/2; x(t + Δt) = x(t) + v(t + Δt/2)·Δt

**Glyph canvas application:** Seed N=500–2000 particles distributed by a Plummer profile inside the SDF mask. Particles outside the mask feel a restoring force toward the nearest boundary point (the glyph acts as a soft confinement well). The quadtree updates each frame; θ=0.5 gives decent speed/accuracy balance. Near-glyph-edge particles form dense rims; interior clusters naturally orbit the glyph's mass center.

**Implementation primitives:**
- Quadtree with Barnes-Hut cell subdivision at each frame
- Opening angle θ ∈ [0.3, 0.9] — lower = more accurate, higher = faster
- Softening ε ≈ 0.01 × glyph width to prevent singularities
- Leapfrog integrator, adaptive Δt via Aarseth criterion: Δt ∝ √(ε/|a|)
- Initial conditions: Plummer sphere projected to 2D — ρ(r) = (3M/4πa³)(1 + r²/a²)^(-5/2)

**Motion character:** Dense near-field clusters + sparse far-field streams. Zoom-in reveals tight binary-like pairs; zoom-out reveals large-scale orbital structure. **Drama: 8/10** — chaotic scattering events punctuate otherwise smooth flow.

**Novelty tier:** Well-known algorithm, but rarely used for constrained-geometry animation.

**Sources:**
- Barnes & Hut, "A hierarchical O(N log N) force-calculation algorithm," *Nature* 324, 446–449 (1986) — https://www.nature.com/articles/324446a0
- Princeton CS126 assignment walkthrough — https://www.cs.princeton.edu/courses/archive/fall03/cs126/assignments/barnes-hut.html
- Interactive explainer by Jeff Heer — https://jheer.github.io/barnes-hut/

---

## 2. N-Body Choreographies — Figure-8 and Beyond

**Description:** Periodic solutions where N equal-mass bodies chase each other around a fixed shared curve with equal time offsets. The Chenciner-Montgomery figure-8 (proved 2000) is the canonical case; Simó (2002) found hundreds more.

**Physics:**
- Newton: ẍᵢ = G·Σⱼ≠ᵢ mⱼ(xⱼ − xᵢ)/|xⱼ − xᵢ|³
- All bodies have equal mass, equal time spacing T/N along the same path
- Zero total angular momentum for figure-8; non-zero for "flower" and "chain" families

**Glyph canvas application:** Embed a figure-8 choreography scaled to fit inside a letterform — the curve of the 8 maps naturally to letterforms with two enclosed bowls (like "B", "R", "8"). For non-figure-8 choreographies (Simó's flowers, trefoils, chains with 4–12 bodies), the path shape itself can be deformed to approximate glyph outlines via constrained variational minimization. Multiple choreographies at different scales layered = cross-scale animation.

**Implementation primitives:**
- Precomputed path: store Fourier coefficients of the figure-8 curve (Moore 1993 numerical solution), evaluate at T/N offsets per body
- For live simulation: 4th-order Runge-Kutta with tiny Δt (~1e-4 period), total energy conservation as stability check
- Softening not needed if paths don't cross — the analytic path avoids collisions by construction
- To perturb: add small random velocity kick and watch the choreography decay into chaos

**Motion character:** Hypnotically periodic at equilibrium; spectacular when perturbed — bodies slingshot off choreography into scattering orbits. **Drama: 10/10 for visual elegance; 7/10 raw intensity.** The figure-8 is the most recognizable; Simó's 12-body flowers are the most alien.

**Novelty tier:** Esoteric gold. The figure-8 has a Wikipedia page; 12-body Simó choreographies do not.

**Sources:**
- Chenciner & Montgomery, "A remarkable periodic solution of the three-body problem," arXiv:math/0011268 (2000) — https://arxiv.org/abs/math/0011268
- Simó, "New families of solutions in N-body problems," ECM proceedings (2002) — https://www.math.uni-bielefeld.de/~rehmann/ECM/cdrom/3ecm/pdfs/pant3/simo.pdf
- Montgomery's animation archive — https://people.ucsc.edu/~rmont/Nbdy.html
- Scholarpedia article — http://www.scholarpedia.org/article/N-body_choreographies

---

## 3. Spiral Density Waves (Lin-Shu + Lindblad Resonances)

**Description:** Quasi-stationary spiral arm structure that persists via a density wave, not material rotation. Stars flow through the arm like cars through a traffic jam.

**Physics:**
- Pattern speed Ωp (constant); star orbital speed Ω(r) varies with radius
- Resonance condition: Ω(r) − Ωp = ±κ/m, where κ is epicyclic frequency κ² = R·d(Ω²)/dR + 4Ω²
- Tightly wound WKB dispersion: ω = mΩp, k²σ²/(πGΣ) − |k|·κ² = 0 (Lin-Shu)
- Inner/Outer Lindblad Resonances: ILR at Ω − κ/m = Ωp; OLR at Ω + κ/m = Ωp

**Glyph canvas application:** Particles on near-circular orbits around the glyph centroid. A global m=2 or m=3 perturbation potential (two-armed or three-armed spiral) slowly rotates at Ωp. Stars respond by bunching into the density wave, tracing spiral arms that wind through the glyph interior. The glyph SDF boundary acts as a corotation radius — arms terminate at the letterform edge. Naturally produces zoom-target structure: tight winding near center, open arms near edges.

**Implementation primitives:**
- Initialize disk particles on circular orbits with Gaussian velocity dispersion σR
- Apply rotating bar/spiral perturbation: Φpert = A·r^m·cos(m·φ − Ωp·t)
- Each frame: epicyclic response — small oscillation amplitude = (2FΩ/κ²) / |1 − (mΩp−mΩ)/κ|
- Toomre Q parameter: Q = κσR/(πGΣ) > 1 for stability; tweak to drive arm formation

**Motion character:** Smooth large-scale streaming with embedded high-density lanes. Stars cross arm crests visibly, creating rhythmic pulses. **Drama: 7/10** — subtle and mesmerizing rather than violent.

**Novelty tier:** Mid-obscure. Lin-Shu is textbook; the 2D animated form for glyphs is novel.

**Sources:**
- Binney & Tremaine, *Galactic Dynamics*, 2nd ed. (Princeton, 2008) — chapters 6 & 3 — https://press.princeton.edu/books/paperback/9780691130279/galactic-dynamics
- Density wave theory overview — https://en.wikipedia.org/wiki/Density_wave_theory
- Spiral galaxy renderer with Lin-Shu — https://beltoforion.de/en/spiral_galaxy_renderer/
- Dobbs & Baba review, arXiv:1407.5062 — https://arxiv.org/pdf/1407.5062

---

## 4. Keplerian Accretion Disk (Shakura-Sunyaev α-Disk)

**Description:** Viscously evolving disk of test particles orbiting a central mass. Angular momentum transport via turbulent viscosity drives inward drift. The α-disk model parameterizes viscosity as ν = α·cs·H.

**Physics:**
- Keplerian orbit: v_φ = √(GM/r)
- Radial drift from viscous torque: ṙ = −3ν/2r × d/dr[r^(1/2)·d(νΣr^(1/2))/dr] / Σ
- Viscous heating: Q⁺ = (9/4)νΣΩ²; temperature profile T ∝ r^(-3/4) for standard disk
- Velocity shear profile: Ω(r) = Ω₀·r^(-3/2) (differential rotation)

**Glyph canvas application:** Central "black hole" at glyph centroid. Particles initialized on Keplerian ellipses with small eccentricity spread. Differential rotation naturally creates beautifully wound disk patterns inside any rotationally symmetric letterform (O, C, G, Q). The viscous inward drift slowly depletes the outer disk, feeding density inward — glyph "swallows" its own particles. α ∈ [0.01, 0.3] controls timescale.

**Implementation primitives:**
- Particles: r̈ = −GM/r² + viscous_acceleration + SDF_confinement
- SPH-lite: each particle has smoothing length h, density Σ estimated from neighbors
- Timestep: Δt < 0.3 × min(r/v_φ, r²/ν) per particle
- Visual hot spots: particles at r < 2·r_ISCO glow brightest (mock temperature coloring)

**Motion character:** Elegantly layered differential rotation with slow inward drift. High-drama close-to-center: near-circular orbits degrade into spiraling plunges. **Drama: 6/10 steady-state; 9/10 during tidal disruption injection (see item 7).**

**Novelty tier:** Mid-obscure for the simulation; novel for letterform animation.

**Sources:**
- Shakura & Sunyaev (1973) α-disk — referenced throughout: https://wwwmpa.mpa-garching.mpg.de/~henk/pub/disksn.pdf
- Accretion disk basics, Ohio State lecture notes — https://www.astronomy.ohio-state.edu/ryden.1/ast825/ch9.pdf
- Wikipedia overview — https://en.wikipedia.org/wiki/Accretion_disk

---

## 5. Jeans Instability — Gravitational Fragmentation

**Description:** A gas cloud collapses when self-gravity overwhelms thermal pressure. Below the Jeans mass, perturbations are stable (oscillate); above it, they grow exponentially — the birth of structure.

**Physics:**
- Jeans length: λJ = cs·√(π/Gρ), where cs = √(γkT/m) is the sound speed
- Jeans mass: MJ = (π/6)·ρ·λJ³
- Growth rate of unstable mode k < kJ: ω² = k²cs² − 4πGρ < 0 → exponential growth
- Free-fall time: tff = √(3π/32Gρ)

**Glyph canvas application:** Seed a uniform-density "gas" of particles inside the glyph. Apply a small random density perturbation field. Particles below the Jeans length oscillate (acoustic waves — visible as ripples); overdense regions above MJ collapse inward, forming proto-clusters that then orbit each other. The glyph interior fragments into N clumps, each of which is itself a mini-system. This produces natural multi-scale clustering: zoom in → proto-star; zoom out → fragmented cloud.

**Implementation primitives:**
- SPH pressure: P = ρ·cs²; force on particle i: fᵢ = −∇P/ρ + g (gravity from Barnes-Hut)
- Perturbation seeding: δρ/ρ ~ 0.05 white noise at t=0
- Monitor clump formation: friends-of-friends algorithm with linking length 0.2×mean separation
- To prevent infinite collapse: stiffening EOS below ρ_max (opacity limit)

**Motion character:** Starts calm; perturbations grow slowly then violently; fragmented clumps scatter and merge. **Drama: 9/10** — the phase transition from quiescent cloud to multi-cluster mayhem is visually arresting.

**Novelty tier:** Mid-obscure. Well-studied physics; animated inside a constrained letterform geometry = novel.

**Sources:**
- Jeans instability — https://en.wikipedia.org/wiki/Jeans_instability
- Rice/Baring lecture notes — http://www.ruf.rice.edu/~baring/astr350/astr350_2021_lec_1028.pdf
- Larson (1969) pioneering simulations; Toomre (1977) — referenced in modern reviews

---

## 6. Tidal Disruption Event (TDE) — Stellar Spaghettification

**Description:** A star on a near-parabolic orbit passes within the tidal radius of a black hole. Differential gravity exceeds the star's self-gravity; it stretches into a thin stream. Half falls back, forming an accretion disk; half escapes.

**Physics:**
- Tidal radius: rT = R★·(MBH/M★)^(1/3)
- Penetration factor β = rT/rp (rp = pericenter); disruption requires β > 1
- Stream self-intersection due to apsidal precession (GR): δφ = 3πRs/a, Rs = 2GMBH/c²
- Fallback rate: Ṁ ∝ (t − tD)^(-5/3) — the canonical TDE light curve

**Glyph canvas application:** Central "black hole" at glyph mass center. A compact cluster of particles (the "star") approaches on a parabolic orbit from outside the glyph SDF boundary. As it passes close, tidal forces shear it into a stream. The near half loops back around the center, spiraling inward; the far half escapes. The resulting streams criss-cross inside the letterform. Run multiple stars in sequence → layered stream network that eventually relaxes to a disk. The timing of each stream flyby is a natural animation beat.

**Implementation primitives:**
- Particle star: 50–100 particles in a Plummer sphere of radius R★
- Black hole: fixed heavy particle at center with softened potential (ε ≈ 0.001)
- GR apsidal precession approximation: add Schwarzschild correction term to potential
- Stream intersection detection for visual highlight triggers

**Motion character:** Extreme — violent stretching, stream intersection shocks, then gradual disk formation. **Drama: 10/10.** Single most visually distinctive event in this list.

**Novelty tier:** Mid-obscure (the physics is famous; animated inside a letterform is completely novel).

**Sources:**
- NASA SVS simulation visualization — https://svs.gsfc.nasa.gov/14000
- Tidal disruption event, Wikipedia — https://en.wikipedia.org/wiki/Tidal_disruption_event
- ESO press release with real observation — https://www.eso.org/public/news/eso2018/
- TDE in GR, ResearchGate — https://www.researchgate.net/publication/322851379_Stellar_Tidal_Disruption_Events_in_General_Relativity

---

## 7. Roche Lobe / Hill Sphere Equipotentials

**Description:** The effective potential in a co-rotating binary frame — Φ_eff = −GM₁/r₁ − GM₂/r₂ − Ω²(x²+y²)/2 — defines Lagrange points and the Roche lobe boundary. Mass transfer occurs when one body overflows its lobe at L1.

**Physics:**
- Effective potential: Φ_eff(x, y) = −GM₁/r₁ − GM₂/r₂ − (1/2)Ω²ρ²
- Five Lagrange points: L1 (inner, between masses), L2/L3 (outer), L4/L5 (equilateral)
- Roche lobe filling: when R★ ≥ rL1; mass stream flows from donor through L1 to accretor
- Hill sphere radius: rH = a·(m/3M)^(1/3)

**Glyph canvas application:** Two mass centers placed at key points inside the letterform (e.g., the two counters of "B"). Compute and render equipotential contour lines using a 2D grid evaluation — these are natural curvilinear "ribs" that fill the glyph beautifully. Animate the mass ratio q = m₂/m₁ slowly varying, causing the Roche lobe to swell and shrink; at q≈1 the lobes are symmetric figure-8 shapes that fit naturally in many letterforms. Particle tracers follow the L1 stream.

**Implementation primitives:**
- 2D grid Φ_eff evaluation: 256×256 per frame, contour extraction via marching squares
- Stream tracer: particles released at L1 with near-zero velocity; integrate in Φ_eff
- No heavy N-body needed — this is a field-only visualization
- Animate by varying Ω (orbital evolution) and q over time

**Motion character:** Slow, elegant, geometric. The lobes breathe and the L1 stream pulses. **Drama: 5/10** — contemplative rather than explosive, but aesthetically strong.

**Novelty tier:** Well-known physics; letterform application is novel.

**Sources:**
- Roche lobe — https://en.wikipedia.org/wiki/Roche_lobe
- Hill sphere — https://en.wikipedia.org/wiki/Hill_sphere
- Binary star evolution lecture — https://pages.astro.umd.edu/~mcmiller/teaching/astr406/lecture22.pdf

---

## 8. Direct N-Body with Hermite Integrator (Aarseth-style)

**Description:** Exact O(N²) pairwise gravity for small N (≤512) using a 4th-order Hermite predictor-corrector with individual adaptive timesteps. No approximations. Handles tight binaries via KS regularization.

**Physics:**
- Force and jerk: aᵢ = G·Σⱼ mⱼ(rⱼ−rᵢ)/r³ᵢⱼ; ȧᵢ = G·Σⱼ mⱼ(vⱼ−vᵢ)/r³ᵢⱼ − 3·(rⱼ−rᵢ)·(vⱼ−vᵢ)·aᵢ/r²ᵢⱼ
- Hermite predict: r(t+Δt) = r + v·Δt + a·Δt²/2 + ȧ·Δt³/6
- Hermite correct: a_new, ȧ_new → corrected v, r using 4th-order Taylor
- Individual timestep: Δtᵢ = η·√(|a|/|ȧ|) × some factor

**Glyph canvas application:** N=50–200 particles. All interactions are exact — binary formation, three-body scattering, ejections all occur naturally. Confine with a soft SDF wall potential. The small N means visually trackable individual trajectories — you can follow a specific pair forming a binary. KS regularization prevents timestep explosion when two particles get close; the close pair appears as a tight rotating dumbbell.

**Implementation primitives:**
- Full O(N²) force loop, optimized with SIMD or GPU for N>200
- Hermite 4th-order corrector (Makino 1991)
- KS regularization for pairs with r < 0.01×box_size
- Energy check each 100 steps: ΔE/E < 1e-6 is acceptable

**Motion character:** Exact and unpredictable. Ejection events (Heggie's law: hard binaries get harder) are visually dramatic. **Drama: 9/10.** Every frame is a different story.

**Novelty tier:** Well-known in astrophysics; novel for generative art.

**Sources:**
- Aarseth, "From NBODY1 to NBODY6: The Growth of an Industry," *PASP* 111 (1999) — https://ui.adsabs.harvard.edu/abs/1999PASP..111.1333A/abstract
- NBODY6 user manual — https://ftp.ast.cam.ac.uk/pub/sverre/nbody6/man6.pdf
- Springel, GADGET-2, MNRAS 364 (2005) — https://arxiv.org/abs/astro-ph/0505010

---

## 9. MHD Kelvin-Helmholtz Instability (2D Vortex Roll-Up)

**Description:** At a velocity shear layer between two magnetized plasma streams, surface perturbations grow exponentially, rolling into vortices. A magnetic field parallel to the shear can suppress or delay the instability.

**Physics:**
- Growth rate: ω² = k²ρ₁ρ₂(v₁−v₂)²/(ρ₁+ρ₂)² − k²B²/4π(ρ₁+ρ₂) [linearized MHD]
- Suppressed when B² > ρ₁ρ₂(v₁−v₂)²/(ρ₁+ρ₂) (field quenches KHI)
- Vortex roll-up: nonlinear phase → cat's-eye pattern → vortex pairing (inverse cascade)
- Reconnection: antiparallel field lines at vortex cores → magnetic reconnection events

**Glyph canvas application:** Split the glyph interior into two velocity channels by the glyph's own medial axis. Particles on one side drift left; the other right. The shear layer along the medial axis rolls up into vortices precisely following the letterform's skeleton — giving each glyph a unique KHI pattern. Add a magnetic field (rendered as field line traces) that resists the roll-up; dial B to control drama. For "A", "H", "K" the medial axis is a natural vertical shear lane.

**Implementation primitives:**
- 2D Euler/MHD: solve ∂ρ/∂t + ∇·(ρv) = 0, ∂(ρv)/∂t = −∇P + J×B + ρg
- Finite-volume on 256×256 grid clipped to SDF mask
- Initial conditions: tanh velocity profile across medial axis, small sinusoidal perturbation
- Field advection: ∂B/∂t = ∇×(v×B)

**Motion character:** Starts with smooth shear, rapidly spawns rolling vortices, vortices merge (inverse cascade), settles to large-scale circulation. **Drama: 8/10.** Magnetic reconnection events are visually electric.

**Novelty tier:** Mid-obscure. KHI is textbook; MHD KHI in a letterform is novel.

**Sources:**
- Frank et al., "The MHD Kelvin-Helmholtz Instability," ApJ 460 (1996) — https://ui.adsabs.harvard.edu/abs/1996ApJ...460..777F
- 2D simulation page — https://www.fifedrum.org/rhinohug/GFD/GFD_PAGE.html
- Frontiers vortex ID article — https://www.frontiersin.org/journals/astronomy-and-space-sciences/articles/10.3389/fspas.2024.1431238/full

---

## 10. Plummer-Sphere Globular Cluster — Core Collapse and Gravothermal Oscillations

**Description:** A self-gravitating sphere of stars undergoes core collapse (Gravothermal Catastrophe): the core contracts and heats, the halo expands and cools, creating a runaway. Binary formation halts the collapse; the core then re-expands (gravothermal oscillations).

**Physics:**
- Plummer density: ρ(r) = (3M/4πa³)(1 + r²/a³)^(-5/2), a = scale radius
- Relaxation time: trelax ≈ 0.1·N/ln(N) × tcross
- Core collapse onset: t_cc ≈ 300·trelax (Hénon 1961)
- Gravothermal: after binary formation, heat flow reverses — core oscillates with period ~trelax

**Glyph canvas application:** Seed Plummer sphere projected into 2D inside the glyph. Let it evolve: initially smooth distribution, then core contracts toward glyph centroid, forming a bright dense knot. The outer halo streams slowly outward toward the glyph SDF boundary, where it "reflects" (boundary acts as reflecting wall or smooth potential barrier). Core-halo contrast is visually the most dramatic zoom target: zoom into the core → tight cluster; zoom out → diffuse halo. The core-collapse → binary heat → re-expansion cycle can be timed to animation beats.

**Implementation primitives:**
- Barnes-Hut for N=500–5000; direct N-body for N≤200
- Lagrange radii: track r₁₀, r₅₀, r₉₀ (radii containing 10%, 50%, 90% of mass) for drama trigger
- Binary detection: when two particles within 0.001 a with bound energy → highlight as binary
- "Reflect at SDF boundary": normal-direction velocity flip when particle exits mask

**Motion character:** Slow buildup then explosive core collapse, followed by oscillations. **Drama: 8/10.** The core collapse moment is a single dramatic beat — ideal for a title sequence.

**Novelty tier:** Mid-obscure. Core collapse is classic astrophysics; as letterform animation it's fresh.

**Sources:**
- Binney & Tremaine ch. 7 on relaxation and core collapse
- galpy Python library for orbit integration context — https://www.galpy.org/
- REBOUND Plummer sphere example — https://rebound.readthedocs.io/en/latest/c_examples/selfgravity_plummer/

---

## 11. NFW Dark Matter Halo — Stellar Stream Formation

**Description:** Test particles (stars stripped from a satellite galaxy) orbiting in an NFW dark matter halo potential. Tidal stripping creates thin stellar streams that wrap around the halo, tracing the potential.

**Physics:**
- NFW potential: Φ(r) = −(4πGρ₀r_s³/r)·ln(1 + r/r_s)
- Density: ρ(r) = ρ₀ / [(r/r_s)(1 + r/r_s)²]
- Tidal stripping: particles beyond satellite's tidal radius rT = r·(m_sat/3M_halo)^(1/3) escape
- Stream precession: stream wraps orbit over ~10 Gyr; precession rate ∝ halo flattening

**Glyph canvas application:** NFW potential centered at glyph centroid; scale radius r_s ~ 0.3×glyph. A tight cluster ("dwarf galaxy") orbits in this potential; at each pericenter pass, tidal stripping removes particles from its edges, leaving a stream arc. Over time, multiple stream arcs at different orbital phases create a webwork of filaments inside the glyph — dense near-pericenter segments, sparse near-apocenter. These are perfect zoom targets: dense clumps vs. thin arcs.

**Implementation primitives:**
- Particle-in-potential: no self-gravity between stream particles (test-particle limit)
- Integrate orbit + tidal stripping: each step, release particles from satellite tidal radius with small velocity dispersion
- galpy-style orbit integration: 4th-order symplectic (DOP853 or leapfrog)
- Render: particle color encodes escape time (age of stream segment)

**Motion character:** Smooth long-arc streaming with periodic density bursts at pericenter. **Drama: 6/10** — subtle but visually intricate. Best for background layer.

**Novelty tier:** Mid-obscure. galpy does this; animated inside a letterform is new.

**Sources:**
- galpy library — https://www.galpy.org/; Bovy 2015 ApJS 216, 29 — https://arxiv.org/abs/1412.3451
- NFW profile — https://en.wikipedia.org/wiki/Navarro%E2%80%93Frenk%E2%80%93White_profile
- Stellar stream review context — Dobbs & Baba spiral arm review includes stream references — https://arxiv.org/pdf/1407.5062

---

## 12. Fast Multipole Method (FMM) — O(N) Gravity

**Description:** Greengard-Rokhlin 1987 — expands the gravitational potential in multipole series, translates expansions hierarchically, achieves true O(N) scaling. More accurate than Barnes-Hut at same cost for large N.

**Physics:**
- Multipole expansion of Φ at far field: Φ(x) = Σ_l Σ_m M_lm · Y_lm(x)/r^(l+1)
- Local expansion at target cell: Φ(x) ≈ Σ_l Σ_m L_lm · Y_lm(x)·r^l
- M2L (multipole-to-local) translation: key FMM kernel, O(p⁴) per cell pair with expansion order p
- Total cost: O(N) for fixed accuracy, vs O(N log N) for Barnes-Hut

**Glyph canvas application:** Same as Barnes-Hut but supports N=10,000–100,000 particles — filling the glyph with a genuinely fluid-density particle cloud. At this N, the particle field renders as a continuous luminous volume with visible density gradients. FMM lets you zoom into regions of 10,000 particles with full gravitational fidelity. The glyph at high N looks like a galaxy image: bright core, exponential falloff to edges.

**Implementation primitives:**
- Standard FMM tree: build octree/quadtree, compute multipole moments bottom-up, M2L pass, evaluate local expansions top-down
- Expansion order p=4–6 for visual quality
- GPU-accelerated kernel: each M2L is independent → trivially parallelizable
- exafmm or ScalFMM as reference implementations

**Motion character:** At N=50,000, the collective motion looks fluid. Individual particles still scatter. **Drama: 7/10 ambient; 10/10 zoomed in.** Best simulation for zoom-demo purposes.

**Novelty tier:** Well-known in numerical analysis; rarely used in real-time animation.

**Sources:**
- Greengard & Rokhlin 1987, original FMM paper — referenced in https://math.nyu.edu/~greengar/shortcourse_fmm.pdf
- Wikipedia — https://en.wikipedia.org/wiki/Fast_multipole_method
- Stellar dynamics FMM application — https://link.springer.com/article/10.1186/s40668-014-0001-7

---

## Top Picks for Prototyping

**1. N-Body Choreographies (item 2) — build first.**
Zero infrastructure needed. Precompute figure-8 path as Fourier series; place 3–12 bodies at T/N offsets; render with SVG paths. Then perturb and watch it shatter. Highest visual payoff per line of code. Esoteric, beautiful, and maps naturally to letterforms with figure-8 topology.

**2. Tidal Disruption Event (item 6) — build second.**
A "star" cluster of 50 particles on a parabolic orbit past a central mass. One dramatic event per animation cycle. Stream formation is a signature visual. Can reuse the Barnes-Hut force kernel from item 1. The moment of disruption — stretching, stream formation, disk coagulation — is a perfect title-card beat.

**3. Jeans Instability Fragmentation (item 5) — build third.**
SPH-lite is straightforward (neighbor-search, pressure gradient, gravity). The cloud-to-clusters phase transition has a clear onset and climax. The multi-scale output (cluster formation) is the most effective demo of the glyph-as-fractal-zoom concept.

**4. Roche Lobe Equipotentials (item 7) — build fourth.**
No particles needed — pure field evaluation. Fast to implement, deterministic, and produces clean geometric structure. Good for static composition work while heavier simulations are debugged. The figure-8 lobe shape is directly isomorphic to several letterforms.

---

*Research compiled 2026-04-24 for KOL sketch prototype gallery — astrophysics animation round.*
