---
title: "Continuous Cellular Automata & the Lenia Family"
type: reference
status: archived
updated: 2026-04-24
description: "Cellular automata: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-cellular-automata
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/cellular-automata.md
---

# Continuous Cellular Automata & the Lenia Family
**Research round 2 — KOL-Sketch prototype candidates**

---

## Framing

Von Neumann's 1940s self-reproducing automata used discrete grids and binary states. Conway's Game of Life (1970) popularized the form. The 2010s and 2020s produced a cascade of continuous generalizations — SmoothLife (2011), Lenia (2019), then an explosion: Asymptotic Lenia, Flow Lenia, Glaberish, Particle Lenia, Neural CA. These systems share one trait useful for motion graphics: they produce **solitons** — spatially localized, self-sustaining, self-moving structures that survive collisions. That's the property to hunt. For an SDF-masked glyph canvas, solitons that bounce or reflect off a mask boundary are essentially animated letterforms for free.

---

## Systems

### 1. SmoothLife
**Novelty tier: well-known**

Stephan Rafler's 2011 generalization replaces Conway's binary cell with a floating-point disk and ring. Birth/survival thresholds are smoothed via a sigmoid rather than integer cutoffs.

**Update rule:** The inner disk filling `n` (cell state, radius `r_i`) and outer ring filling `m` (neighborhood, annulus `r_i`→`r_o`) are computed by integrating the field over circular regions. The new state is determined by a transition function `s(n, m)` using four parameters `(b_1, b_2, d_1, d_2)` — birth interval and death interval — passed through a smooth threshold σ. Time is continuous: `A_{t+dt} = σ_n(A_t + dt × (2s - 1))` clipped to [0,1].

**On glyph canvas:** Seed a uniform low-noise field inside the glyph SDF. Mask the field write-back so updates outside the boundary are suppressed (cells outside stay 0). Gliders will travel until they hit the masked edge and typically reflect or annihilate. The ring-disk neighborhood means the mask is soft — cells near the boundary feel partial neighborhood support.

**Implementation primitives:** Grid 256–512². Kernel is a donut (inner radius ~3px, outer ~9px at 256² scale). FFT convolution for both inner and outer rings simultaneously — two FFTs + pointwise multiply. `dt = 0.1`. GPU-native; the FFT path runs well in WebGPU compute shaders or as two-pass fragment shader. CPU feasible at 256² with numpy FFT.

**Motion character:** The "smooth glider" is the star — a rotor-like blob that translates continuously in arbitrary directions (unlike Conway's grid-locked 45° glider). Also produces oscillators, blinkers, and traveling waves. **Gliders present.**

**Sources:**
- Rafler, S. (2011). arXiv:1111.1567 — [Generalization of Conway's Game of Life to a continuous domain](https://arxiv.org/abs/1111.1567)
- GitHub: [duckythescientist/SmoothLife](https://github.com/duckythescientist/SmoothLife) (Python/NumPy)
- LifeWiki entry: [OCA:SmoothLife](https://conwaylife.com/wiki/OCA:SmoothLife)

---

### 2. Lenia (vanilla)
**Novelty tier: well-known**

Bert Chan's 2018 system that unified SmoothLife-style continuous CA under a clean mathematical framework. Named from Latin *lenis* ("smooth"). Over 400 "species" catalogued across 18 families.

**Update rule:** `A^{t+Δt}(x) = clip(A^t(x) + Δt × G(U^t(x)), 0, 1)` where `U^t(x) = (K * A^t)(x)` is the convolution of the field with a kernel K (typically a shell/ring with Gaussian radial profile), and `G(u; μ, σ) = 2·exp(-((u-μ)/σ)² / 2) - 1` is a bell-shaped growth function centered at target potential μ. Cells grow toward μ and decay away from it.

**On glyph canvas:** Seed inside glyph with noise or a specific genotype. Hard mask: zero out field writes outside glyph boundary each tick. Orbium (the canonical Lenia glider) will orbit inside convex regions or bounce around irregular ones — produces beautiful trapped-creature behavior inside a letterform.

**Implementation primitives:** Grid 256–512². Kernel radius 13–20px at 256². Single FFT convolution. `Δt = 0.1`, kernel peak at `r = 0.5×R`. All parameters (R, μ, σ, Δt) define a "genome." GPU-trivial; Bert Chan's repo includes WebGL shader version.

**Motion character:** Orbium is the canonical continuous glider — a smooth oval blob that glides across the field. Hundreds of variants: rotors, oscillators, pulsars, glider guns in multi-kernel version. **Gliders present.**

**Sources:**
- Chan, B.W.-C. (2019). arXiv:1812.05433 — [Lenia: Biology of Artificial Life](https://arxiv.org/abs/1812.05433)
- GitHub: [Chakazul/Lenia](https://github.com/Chakazul/Lenia)
- Project page: [chakazul.github.io/lenia.html](https://chakazul.github.io/lenia.html)

---

### 3. Lenia — Expanded Universe (Multi-kernel / Multi-channel)
**Novelty tier: mid-obscure**

Chan's 2020 extension. Multiple independent kernels (each with its own R, μ, σ) act on the same field, or multiple channels interact cross-channel. Architecture becomes equivalent to a recurrent convolutional neural network.

**Update rule (multi-kernel):** `U_k = K_k * A` for each kernel k. `dA/dt = Σ_k w_k · G_k(U_k)` — weighted sum of growth terms from all kernels. Multi-channel version has `U_{c,k} = K_{c,k} * A_c` and cross-channel coupling: `dA_c/dt = G(Σ_{c',k} w_{c',k} · U_{c',k})`.

**On glyph canvas:** Multi-channel opens the door to "organism + substrate" duality — one channel defines a glyph-shaped scaffold, a second channel runs the creature dynamics. The scaffold channel updates slowly or not at all; the creature channel evolves inside it.

**Implementation primitives:** Same grid. N kernels = N FFTs per step. At 2–4 kernels still real-time at 512² on GPU. Multi-channel: C channels × K kernels FFTs. WebGPU compute friendly.

**Motion character:** Self-replicators (fission events), emission patterns, growth-by-ingestion, glider guns. The "virtual eukaryote" — multi-channel solitons with internal differentiation. **Self-replication and gliders present.**

**Sources:**
- Chan, B.W.-C. (2020). arXiv:2005.03742 — [Lenia and Expanded Universe](https://arxiv.org/abs/2005.03742)
- ALIFE 2020 proceedings: [MIT Press](https://direct.mit.edu/isal/proceedings/isal2020/32/221/98400)

---

### 4. Asymptotic Lenia
**Novelty tier: mid-obscure**

A 2021 reformulation (Kawaguchi et al.) that replaces Lenia's discontinuous clip-to-[0,1] with a smooth boundedness constraint, rewriting the update as an integro-differential equation — then showing this is equivalent to a generalized reaction-diffusion (RD) system.

**Update rule:** `dA/dt = F(A, U)` where F is a smooth function replacing `clip(A + Δt·G(U))`. The asymptotic form uses `tanh`-based boundedness: `dA/dt = (1-A²)·G(U)` or similar smooth sigmoid saturation. This removes discretization artifacts and enables rigorous stability analysis. Four solution classes: solitons (gliders), rotators, periodic patterns, and chaotic organisms.

**On glyph canvas:** Same mask approach. The PDE formulation means the boundary condition is more principled — you can impose a Neumann (zero-flux) condition at the glyph edge, giving reflective gliders that treat the letterform silhouette as a hard wall.

**Implementation primitives:** Same FFT structure. The smooth update removes the clipping step, slight numerical change. `dt` can be larger without instability. Glider solutions have been analytically characterized — "The Glider Equation for Asymptotic Lenia" (arXiv:2508.04167) gives closed-form traveling-wave solutions.

**Motion character:** Analytically confirmed solitons that translate at constant velocity. Rotators (spinning blobs). Mathematically, the cleanest glider system in the family. **Gliders with analytic solutions.**

**Sources:**
- Kawaguchi et al. (2021). "Introducing asymptotics to the state-updating rule in Lenia" — [ResearchGate](https://www.researchgate.net/publication/353383915_Introducing_asymptotics_to_the_state-updating_rule_in_Lenia)
- arXiv:2508.04167 — [The Glider Equation for Asymptotic Lenia](https://arxiv.org/abs/2508.04167)
- arXiv:2305.13784 — [Implementation of Lenia as a Reaction-Diffusion System](https://arxiv.org/abs/2305.13784)

---

### 5. Glaberish
**Novelty tier: mid-obscure**

Davis & Bongard (2022) — "generalizing the continuously-valued Lenia framework to arbitrary Life-like cellular automata." The key move: split Lenia's single growth function G into **genesis** (birth) and **persistence** (survival) functions separately, directly mirroring Conway Life's B/S rule structure.

**Update rule:** `dA/dt = P(A, U) - D(A, U)` where `P` is the persistence function (how much existing state survives given neighborhood potential U) and `D` is the decay, and a separate genesis term adds new state where neighborhood potential enters the birth interval. Concretely: `G = genesis(U) × (1 - A) + persistence(U) × A - decay × A`. This recovers any Life-like rule as a special case.

**On glyph canvas:** Inherits Lenia's mask approach. The split birth/survival structure means you can dial in rules that produce puffer-like structures — patterns that leave trails — which inside a glyph boundary creates ink-like smearing motion.

**Implementation primitives:** Same FFT kernel. Slightly more arithmetic per cell (two sigmoid evaluations). Grid 256². Real-time GPU.

**Motion character:** Demonstrated puffer trains from Morley/Move Life-like CA — blobs that move and deposit residue. Higher spatial entropy variance than vanilla Lenia. **Puffers and mobile trails present.**

**Sources:**
- Davis & Bongard (2022). arXiv:2205.10463 — [Glaberish: Generalizing the Continuously-Valued Lenia Framework](https://arxiv.org/abs/2205.10463)
- ALIFE 2022: [MIT Press proceedings](https://direct.mit.edu/isal/proceedings/isal2022/34/47/112267)
- yuca library: [rivesunder.github.io/yuca](https://rivesunder.github.io/yuca/)

---

### 6. Flow Lenia
**Novelty tier: esoteric**

Plantec et al. (2023, Best Paper ALIFE 2023) — adds **mass conservation** to Lenia by decomposing the update into a growth term and a **flow field** that redistributes mass rather than creating or destroying it. This is the most important architectural step in the family after the original.

**Update rule:** `∂A/∂t = -∇·(A·v) + G(U)·A` where `v(x) = ∇(G(U))` is a velocity field derived from the gradient of the growth function. Mass is conserved: `d/dt ∫A dx = 0`. Additionally, the CA parameters (μ, σ, kernel shape) are themselves encoded as additional channels that evolve with the dynamics — "parameter localization" — so different spatial regions can run different rules simultaneously.

**On glyph canvas:** Mass conservation means creatures can't spontaneously appear or vanish at the mask boundary — they accumulate at it instead, creating pressure dynamics. Seeding inside the glyph keeps total mass constant. Multi-species interactions emerge naturally from parameter channel mixing near borders.

**Implementation primitives:** Two convolutions per step: one for U, one for ∇U. Flow redistribution step adds a divergence computation. JAX/GPU implementation in original repo. Grid 256–512². Real-time at 256² on modern GPU.

**Motion character:** Self-organizing localized patterns that resist dissipation (mass conservation acts as a stabilizer). Multi-species coexistence. Creatures travel and interact. **Gliders with mass-conserving dynamics; multi-species collisions.**

**Sources:**
- Plantec et al. (2023). arXiv:2212.07906 — [Flow-Lenia: Towards open-ended evolution](https://arxiv.org/abs/2212.07906)
- MIT Press (Artificial Life journal, 2025): [Flow-Lenia: Emergent Evolutionary Dynamics](https://direct.mit.edu/artl/article/31/2/228/130572/Flow-Lenia-Emergent-Evolutionary-Dynamics-in-Mass)
- Project site: [sites.google.com/view/flowlenia](https://sites.google.com/view/flowlenia/videos)

---

### 7. Particle Lenia
**Novelty tier: esoteric**

Mordvintsev, Niklasson & Randazzo (Google, 2022). Abandons the grid entirely. Represents mass as a fixed set of point particles that generate a continuous potential field; each particle moves by gradient descent on the combined energy landscape.

**Update rule:** `dp_i/dt = -∇E(p_i)` where `E = R - G`. `R(x) = Σ_j K_R(|x - p_j|)` is a repulsion field, `G(x) = Σ_j K_G(|x - p_j|)` is a growth field derived from a Lenia-like kernel. Particles greedily minimize their local energy. Mass conservation is trivial — particle count is fixed. Each particle can carry its own rule parameters, enabling multi-species without any special mechanism.

**On glyph canvas:** Particles initialized inside the glyph SDF. Boundary: simply reject particle moves that exit the SDF (reflecting boundary). This is cheaper to implement than field masking — just clamp `p_i` to stay inside the SDF at each Euler step. No grid at all; resolution is just particle density.

**Implementation primitives:** N particles (typically 1k–10k). Per-step: compute pairwise kernel values (or use spatial hashing for O(N log N)). No FFT; parallelizes over particles not grid cells. GPU-friendly as a particle system. WebGPU compute dispatch over particle array. Scales to 3D trivially.

**Motion character:** Rich solitonic behavior — particles self-organize into traveling clusters. Multi-species interactions produce "predator/prey" dynamics. The energy landscape produces orbiting, pulsating, and gliding aggregates. **Strong glider behavior; closest to a true particle simulation.**

**Sources:**
- Mordvintsev, Niklasson, Randazzo (2022). [Particle Lenia and the energy-based formulation](https://google-research.github.io/self-organising-systems/particle-lenia/) — Google Research
- arXiv preprint (2023): linked from the above project page
- Original Lenia for context: arXiv:1812.05433

---

### 8. Neural Cellular Automata (Growing NCA)
**Novelty tier: well-known (but applied use is underexplored)**

Mordvintsev et al. (Distill, 2020). Each cell runs a small neural network as its update rule, trained end-to-end via gradient descent to grow a target pattern from a seed. Not hand-designed — the rule is learned.

**Update rule:** `A_{t+1}(x) = A_t(x) + f_θ(neighborhood(A_t, x))` where `f_θ` is a small MLP or conv applied per-cell. The network takes the local neighborhood (typically 3×3 with Sobel-like perception filters) and outputs a state delta. Training: backprop through T unrolled steps against a target state.

**On glyph canvas:** Train the NCA to grow a target glyph shape. The SDF mask can be incorporated as a loss term — penalize activation outside the SDF. The result is a CA that organically regrows the letterform from any seed. Particularly striking: erase part of the grown pattern, watch it repair.

**Implementation primitives:** Grid 128–256². Perception: 3×3 conv with fixed Sobel kernels (no FFT needed). Update: 1-2 layer MLP per cell, ~48 hidden units. Training: ~50k steps in PyTorch/JAX. Inference: single conv pass per step, extremely fast on GPU. JavaScript/WebGL inference is common (small model).

**Motion character:** Not gliders — the dynamics are growth/repair/homeostasis rather than translation. But the regenerative self-organization is visually compelling. **No gliders; instead: growth, repair, morphogenesis.**

**Sources:**
- Mordvintsev et al. (2020). [Growing Neural Cellular Automata](https://distill.pub/2020/growing-ca/) — Distill
- Distill self-organizing systems thread: [distill.pub/2020/selforg](https://distill.pub/2020/selforg/)

---

### 9. RealLife / Larger-than-Life (Continuous Limit)
**Novelty tier: esoteric**

Kellie Evans (1996) introduced Larger-than-Life — Conway Life with large-radius neighborhoods (r up to 500+). Marcus Pivato (2005) proved the continuum limit as r→∞ is a Euclidean automaton on ℝ² called RealLife.

**Update rule (LtL):** Binary birth/death with large Moore neighborhood. Rule specified as `(r, B_min, B_max, S_min, S_max)` — birth if dead cell has B_min–B_max live neighbors, survival if live cell has S_min–S_max live neighbors, neighbor count normalized by neighborhood area. RealLife replaces sum with a continuous density integral: `u(x) = (1/πr²) ∫_{|y-x|<r} A(y) dy`, then threshold: `A_{t+1}(x) = 1 if (b₁ ≤ u ≤ b₂ and A_t=0) or (s₁ ≤ u ≤ s₂ and A_t=1) else 0`.

**On glyph canvas:** Because LtL uses very large neighborhoods, the effective kernel radius can span a large fraction of the glyph — creatures are correspondingly large, potentially filling the entire glyph. Masking works as with Lenia. "Bugs" (LtL's name for gliders) are large coherent blobs.

**Implementation primitives:** Binary or continuous states. Single large-radius circular averaging (FFT). Grid 512²+. Large radius means fewer pixels per creature — need big canvas. CPU slow at large r; GPU FFT essential.

**Motion character:** "Bugs" — large traveling blobs analogous to spaceships. Oscillating "blinkers." In RealLife, traveling wave fronts. **Gliders (called bugs) present; very large scale.**

**Sources:**
- Evans, K.M. (1996). [Larger than Life: Digital Creatures](https://dmtcs.episciences.org/2288) — DMTCS
- Pivato, M. (2007). [RealLife: The continuum limit of Larger than Life](https://arxiv.org/abs/math/0503504) — arXiv:math/0503504

---

### 10. Lenia as Reaction-Diffusion (RD Lenia)
**Novelty tier: esoteric**

Kojima (2023) demonstrated that Asymptotic Lenia is exactly equivalent to a two-component reaction-diffusion system — a kernel-based Turing (KT) model — where the Lenia kernel plays the role of a non-local diffusion operator. This bridges the Lenia and Gray-Scott/Turing pattern families.

**Update rule:** `∂A/∂t = D∇²A + f(A, B)`, `∂B/∂t = d·D∇²B + g(A, B)` where f,g are the Lenia growth functions rewritten as local reactions and the non-local kernel is decomposed into diffusion + reaction terms. The correspondence is: Lenia kernel = diffusion kernel of species A. Growth function G = reaction term.

**On glyph canvas:** Same as Asymptotic Lenia. The RD framing is useful because it connects to Turing instability analysis — you can predict which parameter regimes produce spots, stripes, or traveling waves before running the simulation.

**Implementation primitives:** Two-component PDE on grid. Standard RD update with non-local kernel. FFT or finite-difference. Slightly higher cost than single-species Lenia.

**Motion character:** Turing patterns (spots, stripes) as well as solitons. The two-species interaction can produce oscillatory traveling waves — spirals and target patterns — in addition to Lenia-style gliders. **Gliders plus Turing patterns.**

**Sources:**
- Kojima, H. (2023). arXiv:2305.13784 — [Implementation of Lenia as a Reaction-Diffusion System](https://arxiv.org/abs/2305.13784)
- Asymptotic Lenia analysis: arXiv:2508.02935

---

### 11. Isotropic Neural CA (isoNCA)
**Novelty tier: esoteric**

Google (2023 follow-up to Growing NCA). The standard NCA uses Sobel perception filters that introduce grid anisotropy — patterns align to axes. isoNCA replaces Sobel filters with rotationally symmetric (isotropic) perception, making learned patterns orientation-agnostic. Critical for motion: glider-like patterns now travel in arbitrary directions rather than grid-locked ones.

**Update rule:** Same NCA structure but perception filters are learned under a rotation-equivariance constraint: `f_θ(R·A) = R·f_θ(A)` for any rotation R. Concretely: circular harmonic decomposition of the perception filter ensures isotropy.

**On glyph canvas:** Train isoNCA with the glyph SDF as a target or as a boundary condition. Isotropic perception means any emergent gliders won't be biased toward the glyph's dominant axis — more natural motion inside irregular letterforms.

**Implementation primitives:** Same as Growing NCA but with constrained perception layer. Training more complex. Inference identical speed.

**Motion character:** Self-organization with genuinely direction-agnostic dynamics. Potential for glider-like structures. **Isotropy enables arbitrary-direction motion.**

**Sources:**
- Google Research (2023). [Isotropic Neural Cellular Automata](https://google-research.github.io/self-organising-systems/isonca/)
- Growing NCA baseline: [distill.pub/2020/growing-ca](https://distill.pub/2020/growing-ca/)

---

## Cross-cutting Implementation Notes

**SDF mask integration (all grid-based systems):** Each tick, after computing the field update, zero out `A[x]` where `SDF(x) > 0` (outside the glyph). For reflective boundary, instead of zeroing, mirror the velocity field or growth gradient at the boundary — this requires knowing `∇SDF`.

**FFT-based systems:** SmoothLife, all Lenia variants, LtL/RealLife. The convolution `K * A` is computed as `IFFT(FFT(K) × FFT(A))`. Precompute `FFT(K)`. On GPU: WebGPU compute shader with FFT (e.g., via gpu-fft library) or two-pass fragment shader ping-pong. At 256², a single FFT step runs in <1ms on modern GPU.

**Particle systems:** Particle Lenia — no FFT. Particle array on GPU, compute shader dispatches over N particles. O(N²) naive; spatial hash for O(N log N). Masking: per-particle SDF query each tick.

---

## Top Picks for Prototyping

**1. Particle Lenia** — highest priority. No grid artifacts, trivial SDF masking (clamp particle positions), multi-species from day one. Rich glider/soliton behavior. The particle-as-creature framing is visually distinct from anything in the existing 15 prototypes. Mordvintsev et al.'s reference implementation is clear.

**2. Flow Lenia** — second. Mass conservation stabilizes creatures inside the bounded glyph — they can't drain away through the mask. The parameter-localization feature means you can encode glyph topology into a slow-updating parameter channel and have creatures evolve inside it. Best ALIFE 2023 paper means the implementation quality is high.

**3. SmoothLife** — third, for speed. FFT implementation is 50 lines of WebGPU. The smooth glider is the most directly glider-like structure: a clean translating blob that treats the glyph boundary as a wall. Fastest to implement, most legible result.

**4. Asymptotic Lenia** — fourth. The analytically characterized glider equation means you can seed a known traveling-wave solution and watch it interact with the glyph boundary rather than searching for parameters. The RD equivalence also means this doubles as a Gray-Scott neighbor in the prototype series.

---

*All four picks have confirmed glider/soliton behavior. All run GPU-real-time at 256²+. All support hard or reflective SDF masking with minor modification.*
