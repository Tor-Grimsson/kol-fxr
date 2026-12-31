---
title: "Active Matter Physics — Research Round 2"
type: reference
status: archived
updated: 2026-04-24
description: "Active matter: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-active-matter
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/active-matter.md
---

# Active Matter Physics — Research Round 2
**Target: Active Matter, Vicsek Model, Self-Propelled Particles, Active Nematics**
_For kol-sketch SDF-masked glyph prototypes. Boids (Reynolds 1986) already exists — not re-proposed._

---

## 1. Vicsek Polar Bands (Density-Wave Flocking)
**Not vanilla Vicsek — the banding regime specifically.**

The vanilla Vicsek update (θᵢ(t+Δt) = ⟨θⱼ⟩_{|r|<R} + ξη) is already done as Boids-adjacent. The interesting territory is the *coexistence regime* near the order–disorder transition, where the system self-organises into **propagating high-density polar bands** moving through a disordered dilute gas. Grégoire & Chaté (2004) showed the transition is weakly first-order with a band-nucleation mechanism; Chaté et al. (2008) mapped the full phase diagram. The bands are transverse stripes — density ρ_band >> ρ_gas — traveling along the mean polarization.

**Core equations:**
- Position: rᵢ(t+1) = rᵢ(t) + v₀ nᵢ(t)
- Direction: θᵢ(t+1) = arg[Σ_{|rⱼ-rᵢ|<R} e^{iθⱼ}] + ξᵢ (ξᵢ uniform on [-ηπ, ηπ])
- Band criterion: set η just above η_c (e.g. η = 0.4 at ρ = 0.5, v₀ = 0.3)

**Glyph application:** Seed particles inside the SDF mask at moderate density. At onset, watch bands nucleate, propagate to the glyph boundary, reflect/shatter, re-nucleate. The letterform interior becomes a standing wave of density stripes. Highly legible at low zoom; shreds into chaos at high density.

**Implementation primitives:** N = 2000–5000, R = 1.0 (normalised), Euler integration Δt = 1, boundary = SDF reflective or periodic-inside-mask. No alignment required beyond the standard average-direction rule — just tune η to sit in the coexistence window.

**Motion character:** Periodic transient chaos → band formation → band propagation → band collision. Spectacular and dynamic. Bands are ~3–5 particle-diameters wide.

**Novelty tier:** Well-known — but the band phase specifically is underexplored in creative coding.

**Sources:**
- Vicsek et al., Phys. Rev. Lett. 75, 1226 (1995)
- Chaté, Ginelli, Grégoire, Raynaud, Phys. Rev. E 77, 046113 (2008) — band phase diagram
- Ginelli, "The Physics of the Vicsek model," arXiv:1511.01451

---

## 2. Active Nematics — Topological Defect Dynamics
**The gold standard for "alive letterforms."**

Active nematics are collections of elongated units (microtubules + kinesin, vibrated rods, epithelial cells) with **head-tail symmetry** — no polar preference. The order parameter is the Q-tensor: Qαβ = S(nαnβ − δαβ/2). Activity parameter ζ drives extensile (ζ > 0) or contractile (ζ < 0) stresses. The system spontaneously nucleates **+1/2 (comet-shaped)** and **−1/2 (trefoil)** topological defects that self-propel, collide, and annihilate continuously, generating "active turbulence."

**Core equations:**
- Q-tensor evolution: ∂Q/∂t = λSA − (Q·Ω − Ω·Q) + Γ[K∇²Q − aQ − bQ² − c(trQ²)Q] + ζH_active
- Active stress: σ_active = −ζQ (extensile ζ > 0 generates bend instability)
- Defect velocity (comet, +1/2): v_defect ≈ ζα/γ (self-propels along the comet's head direction)
- Pair nucleation rate ∝ ζ² (activity squared drives defect density)

**Glyph application:** The SDF boundary acts as an anchoring surface (strong planar or homeotropic anchoring). Defects nucleate in the bulk, the +1/2 comets self-propel and slam into the glyph walls, −1/2 trefoils remain quasi-stationary. At high ζ, the glyph interior fills with active turbulence; at low ζ, a single defect pair orbits the interior on a limit cycle. The letterform is traced by defect trajectories.

**Implementation primitives:** Particle-based proxy using N = 1000–3000 rods (length/width ≈ 5:1), nematic alignment rule (align to ±director, not polar), noise Dr. For browser: use a coarse-grained field approach — 128×128 Q-tensor grid updated with finite differences, rendered as a director field with defect markers overlaid. Alternatively use 2000 "apolar SPPs" (flip if misaligned > π/2).

**Motion character:** Continuous defect nucleation/annihilation cycle, chaotic flow between events, spontaneous symmetry-breaking into rotating states in confined geometries. The +1/2 comets are distinctly motile and visually compelling.

**Novelty tier:** Esoteric in creative coding, gold-standard in soft-matter physics.

**Sources:**
- Doostmohammadi, Ignés-Mullol, Yeomans, Sagués, Nature Communications 9, 3246 (2018) — definitive review
- Marchetti et al., Rev. Mod. Phys. 85, 1143 (2013)
- PNAS 116, 4788 (2019) — confined active nematics, transition to turbulence

---

## 3. Motility-Induced Phase Separation (MIPS)
**Phase transition with no equilibrium analogue.**

Active Brownian Particles (ABPs) moving at speed v(ρ) that *decreases with local density* spontaneously phase-separate into a dense arrested cluster and a dilute gas — even with purely repulsive interactions. The mechanism: slow regions trap more particles → density grows → speed drops further → runaway condensation. No alignment is required; self-propulsion alone drives it.

**Core equations (ABP):**
- ṙᵢ = v(ρᵢ) n̂ᵢ + √(2Dt) ξᵢ
- θ̇ᵢ = √(2Dr) ηᵢ (rotational noise, τ_persist = 1/Dr)
- v(ρ) = v₀/(1 + ρ/ρ_MIPS) — density-dependent slowdown
- MIPS criterion: v₀/(Dr Rc) > ~1 (Péclet number threshold)

**Glyph application:** Inside the SDF mask, MIPS produces a motile clump that wanders through the glyph interior like a living droplet. The dense phase has sharp, bright edges; the dilute gas is dark. With a narrow glyph (thin strokes), the clump locks into the stroke geometry and follows it like a snake. Multiple clumps nucleate, merge, split — letterform-scale phase coexistence.

**Implementation primitives:** N = 3000–8000 ABPs, soft WCA repulsion (σ = 1, ε = 1), Euler-Maruyama Δt = 0.001–0.01, periodic box clipped to SDF. Dr = 0.03, v₀ = 10–30. Critical density ρ_MIPS ≈ 0.4–0.7 (area fraction).

**Motion character:** Nucleation delay → rapid cluster growth → coarsening (smaller clusters absorbed by larger) → steady-state wandering clump. Transition from homogeneous gas to clump is sharp and visually dramatic.

**Novelty tier:** Mid-obscure in creative coding. Well-known in physics (Cates & Tailleur 2015 is the landmark review).

**Sources:**
- Cates & Tailleur, Annu. Rev. Condens. Matter Phys. 6, 219 (2015) — arxiv:1406.3533
- Fily & Marchetti, Phys. Rev. Lett. 108, 235702 (2012) — first simulation of MIPS
- Marchetti et al., Rev. Mod. Phys. 85, 1143 (2013)

---

## 4. Chiral Active Matter — Circle Swimmers
**Rotating self-propelled particles; spontaneous vortex lattices.**

Add an intrinsic torque ω₀ to each ABP so particles swim in circles rather than straight lines. At low density: individual circular trajectories. At intermediate density with steric interactions: synchronised microflocks each orbiting in phase. At high density: spontaneous **vortex lattice** — a spatially periodic array of co-rotating clusters. Chirality suppresses defect unbinding (which drives chaos in standard active nematics), yielding *stable* patterns.

**Core equations:**
- ṙᵢ = v₀ n̂ᵢ + F_steric/γ
- θ̇ᵢ = ω₀ + √(2Dr) ηᵢ (ω₀ ≠ 0 breaks time-reversal)
- Phase-coherent flock criterion: N_flock ω₀ τ_sync > 2π

**Glyph application:** Inside the glyph, slow rotators (small ω₀) produce large vortex structures that span glyph strokes. Fast rotators produce micro-vortex lattices that tile the interior. The boundary curvature of the glyph interacts with chirality: concave corners trap opposite-handedness clusters.

**Implementation primitives:** N = 1000–4000, ω₀ = 0.01–0.5 rad/step, same WCA repulsion as MIPS, Dr = 0.01–0.05. Handedness can be mixed (bimodal ω₀ = ±ω) to get counter-rotating pairs.

**Motion character:** No chaos — instead, beautiful periodic vortex rotation with slowly drifting cluster boundaries. Self-reverting vortex states that spontaneously reverse handedness are possible with noise. Visually hypnotic.

**Novelty tier:** Esoteric. Almost no creative-coding implementations exist.

**Sources:**
- Liebchen & Levis, Phys. Rev. Lett. 119, 058002 (2017) — chiral MIPS
- Nature Communications 10, 1900 (2019) — spontaneous rotation stabilises chiral fluids
- Nature Communications 11, 4558 (2020) — reconfigurable emergent patterns in chiral fluids
- Communications Physics 7, 274 (2024) — self-reverting vortices

---

## 5. Toner-Tu Hydrodynamic Flocks (Continuum Polar Active Fluid)
**Field-level description — renders a flowing polar field, not particles.**

Toner & Tu (1995/1998) wrote down the hydrodynamics of polar active fluids: a density ρ and polarization **P** = ρv field obeying:

**Core equations:**
- ∂ₜ**P** + λ₁(**P**·∇)**P** = (α − β|**P**|²)**P** − ∇(P²/2) + D_B ∇(∇·**P**) + D_T ∇²**P** + **f**
- ∂ₜρ = −∇·(**P**) + D_ρ ∇²ρ
- Key anomaly: giant number fluctuations ΔN ~ N^0.8 (vs ΔN ~ N^0.5 equilibrium)

This is a PDE, not a particle system. Discretised on a 2D grid it produces **smooth collective flow fields** with jets, vortex rolls, and spontaneous density waves — without tracking individual agents.

**Glyph application:** Solve Toner-Tu on a 128–256² grid masked to the SDF. The boundary provides no-slip or slip walls. The field self-organises into travelling polar fronts that fill the glyph with coherent flow. Renders beautifully as a vector field (arrows or streamlines). Zoom invariant since it's a continuum field.

**Implementation primitives:** Finite-difference or pseudo-spectral. 128² is real-time in WebGL. Parameters: α = 1, β = 1, λ₁ = 1.6, D_T = 0.5, D_B = 0.1. SDF boundary: zero-flux condition, or absorb P at wall. Add white noise f to seed fluctuations.

**Motion character:** Smooth, flowing — closer to Navier-Stokes than particle chaos. Giant density fluctuations produce visible density heterogeneity. Polar jets traverse the glyph interior. Less visually "alive" than defect-based systems but more painterly and continuous.

**Novelty tier:** Well-known in physics; essentially never used in creative coding.

**Sources:**
- Toner & Tu, Phys. Rev. Lett. 75, 4326 (1995)
- Toner & Tu, Phys. Rev. E 58, 4828 (1998) — full hydrodynamic theory
- Marchetti et al., Rev. Mod. Phys. 85, 1143 (2013)

---

## 6. Self-Propelled Rods with Nematic Alignment (Apolar SPPs)
**Rods that align head-to-tail: lanes, chaos, and giant number fluctuations.**

Polar SPPs align ferromagnetically (head to head). *Apolar* SPPs align nematically — a rod is indifferent to whether a neighbour faces the same or opposite direction; it just aligns axes. This produces qualitatively different physics: **nematic lanes** (stripes of parallel rods alternating direction), **space-time chaos** at high noise, and genuine long-range nematic order in 2D (violating equilibrium theorems because the system is active).

**Core equations:**
- θᵢ(t+1) = arg[Σⱼ e^{2iθⱼ}] / 2 + ξᵢ (nematic average — note the 2× wrapping)
- Move: rᵢ → rᵢ + v₀(cos θᵢ, sin θᵢ)Δt (direction of propulsion is the rod's head, not necessarily aligned with flock)
- For rods: add aspect ratio L/W, steric repulsion along rod axis

**Glyph application:** At low noise, rods self-organise into parallel lanes that align with glyph stroke geometry — letterforms generate their own anisotropy axis. At high noise, the interior is chaotic with intermittent laning events. Defects in the nematic order are visible as disclinations at ±1/2.

**Implementation primitives:** N = 1000–5000 rods, L/W = 3–7, nematic alignment radius R = 2–3 rod lengths, Euler integration. Steric: use axis-aligned bounding box rejection or soft repulsion along the rod normal.

**Motion character:** Intermittent laning → lane collision → chaos → re-laning. Much more turbulent than polar Vicsek. Long-lived metastable states.

**Novelty tier:** Mid-obscure. Peruani, Deutsch & Bär (2006) PRL is the key paper; rarely appears in creative coding.

**Sources:**
- Peruani, Deutsch & Bär, Phys. Rev. E 74, 030904(R) (2006) — self-propelled rods
- Ginelli et al., Phys. Rev. Lett. 104, 184502 (2010) — large-scale collective properties
- arXiv:1907.00360 — Peruani review: "Self-Propelled Rods: Insights and Perspectives"

---

## 7. Run-and-Tumble Particles (RTP) with Density-Dependent Tumble Rate
**Bacteria-inspired active particles; boundary accumulation and MIPS variant.**

E. coli alternates between "runs" (straight swimming) and "tumbles" (random reorientation). The run duration τ_run depends on chemical gradients (chemotaxis) or, in the active-matter framing, on local density. This produces a non-equilibrium analogue of MIPS with fundamentally different coarsening dynamics: the dense phase doesn't have internal pressure equilibrium, and particles accumulate at curved boundaries in proportion to local curvature.

**Core equations:**
- ṙ = v₀ n̂ (constant speed between tumbles)
- Tumble events: Poisson process with rate λ(ρ) = λ₀/(1 + ρ/ρ*) (quorum-sensing variant)
- After tumble: n̂ → uniformly random direction
- Boundary accumulation: ρ_wall ∝ κ (curvature) — glyph corners collect particles

**Glyph application:** RTPs fill the glyph interior uniformly at low density. Near MIPS threshold, dense immobile clusters form. With quorum-sensing tumble rate, clusters form preferentially in low-curvature regions (open areas) and dissolve in high-curvature regions (thin strokes). The glyph's own geometry sorts the phases.

**Implementation primitives:** N = 2000–6000, v₀ = 1.0, λ₀ = 0.05, SDF boundary: specular reflection (preserves run direction) or reset (new random direction on hitting wall). No rotational diffusion — only tumble events. Δt = 0.1, event-driven or fixed-step with tumble probability λΔt per step.

**Motion character:** Rapid runs punctuated by sharp direction reversals. Boundary layer visible immediately (particles pile up at walls). Phase separation is slower than ABP MIPS but more spatially structured.

**Novelty tier:** Mid-obscure. Heavily studied in biophysics; essentially absent in creative coding.

**Sources:**
- Elgeti & Gompper, Europhys. Lett. 109, 58003 (2015) — RTP in confinement
- Cates & Tailleur, Annu. Rev. Condens. Matter Phys. 6, 219 (2015) — RTP/ABP comparison
- Velasco et al., Phys. Rev. E 98, 022605 (2018) — self-propelled rods with quorum sensing

---

## 8. Couzin Zonal Model (Three-Zone SPPs)
**Repulsion/Orientation/Attraction zones — the richer SPP behavioural space.**

Couzin et al. (2002) extended Vicsek with three concentric behavioural zones: repulsion (innermost), orientation (alignment), attraction (outermost). Each individual resolves zone conflicts hierarchically: repulsion always wins. This produces four collective states as parameters vary: **swarm** (mill), **torus** (rotating donut), **dynamic parallel group**, **highly parallel group**. The torus state is the aesthetically striking one — a rotating ring of individuals with an empty core.

**Core equations:**
- d̂ᵢ(t+1) = normalize[w_r·r̂_rep + w_o·n̂_orient + w_a·n̂_attract]
- rᵢ(t+1) = rᵢ(t) + v₀ d̂ᵢ(t+1)
- w_r = −1 (repulsion dominates), w_o, w_a weighted by zone occupancy
- Zone radii: r_rep < r_orient < r_attract; typical r_rep = 1, r_orient = 5, r_attract = 10

**Glyph application:** In a confined glyph, the torus state locks the ring to the interior of each enclosed counter. Lowercase 'o' or 'e' get a spinning ring; open glyphs get travelling groups that follow stroke curvature. Multiple interacting tori in multi-counter glyphs ('g', 'B').

**Implementation primitives:** N = 200–800 (fewer than Vicsek — richer per-agent logic), v₀ = 0.3–0.5 normalised, zone radii as above. Per-step: for each agent, bucket neighbours by zone, resolve priority. O(N²) but manageable at N < 1000.

**Motion character:** Abrupt transitions between collective states (swarm ↔ torus ↔ flock) driven by density or noise changes. Torus rotation is mesmerising. State transitions have a transient chaotic phase.

**Novelty tier:** Well-known in collective-motion literature; underused in creative coding relative to Boids.

**Sources:**
- Couzin, Krause, James, Ruxton & Franks, J. Theor. Biol. 218, 1 (2002) — original paper (PDF freely available)
- Couzin et al., Nature 433, 513 (2005) — leadership/information transfer in groups

---

## 9. Active Turbulence (High-Activity Nematic Field)
**Purely continuum — meso-scale vortex tiling with no persistent structure.**

When activity ζ exceeds a threshold in an active nematic, the system enters **active turbulence**: a scale-free chaotic flow with exponentially distributed vortex areas, dominated by the defect dynamics described in model #2 but now treated as a continuous flow field. The characteristic length scale ℓ ~ √(K/ζ) (elastic constant / activity) sets the vortex size. Below glyph scale: fills the letterform with churning eddies. Above: a single large vortex rolls through.

**Core equations (simplified active Euler):**
- ∂ₜ**v** + **v**·∇**v** = −∇P + η∇²**v** + ζ∇·Q̂ (active stress drives flow)
- ∂ₜQ̂ = λS·Ê − Ω̂·Q̂ + Q̂·Ω̂ + Γ[−aQ̂ + K∇²Q̂] (nematic relaxation)
- Turbulent regime: ζ > ζ_c = η·a/Γ

**Glyph application:** The SDF boundary is a no-slip wall (v = 0) with planar anchoring. The confined system undergoes a transition at increasing ζ: laminar → oscillating → turbulent (Shendruk et al., PNAS 2019). Near ζ_c the flow is quasi-periodic and visually controlled; deep in turbulence it is genuinely chaotic. Tuning ζ as a user parameter is a compelling interaction model.

**Implementation primitives:** 128×128 finite-difference grid, alternating direction implicit (ADI) for stability, Δt = 0.01. Activity ζ as a live parameter (0 → turbulent threshold over ~20 steps). Defect tracking: find grid points where |Q̂| < threshold — these are defect cores.

**Motion character:** Continuous defect nucleation, self-propulsion, annihilation. Aperiodic flow field at all times. The most visually "alive" of all models listed here. 

**Novelty tier:** Esoteric in creative coding. Standard model in soft-matter but requires field-level simulation, not particles.

**Sources:**
- Shendruk, Doostmohammadi, Thijssen, Yeomans, PNAS 116, 4788 (2019) — active turbulence under confinement
- Doostmohammadi et al., Nature Communications 9, 3246 (2018)
- arXiv:1606.06563 — active micromachines powered by mesoscale turbulence

---

## 10. Active Brownian Particles — Pure ABP without MIPS
**Individual persistent swimmers: boundary accumulation, rectification traps.**

Below the MIPS threshold, ABPs don't phase-separate but still produce non-trivial non-equilibrium steady states: **boundary accumulation** (particles pile against walls), **upstream swimming** in channel flows, and **rectification** in asymmetric geometries (funnel arrays trap ABPs in one direction). The persistence length ℓ_p = v₀/Dr is the key length scale; when ℓ_p ~ glyph width, the glyph geometry shapes particle distribution.

**Core equations:**
- ṙᵢ = v₀ n̂ᵢ + Fᵢ/γ
- θ̇ᵢ = √(2Dr) ηᵢ (no alignment — purely stochastic orientation)
- Boundary accumulation: ρ_wall ~ τ_contact / τ_bulk = v₀/(Dr L) for a wall of length L

**Glyph application:** ABPs with ℓ_p >> stroke width fill strokes uniformly along their length but pile at caps and concave corners. Tuning Dr changes whether particles explore the whole glyph or localise in specific regions. Combining ABPs at different Dr values (two populations) gives coexisting slow-dense and fast-dilute regions.

**Implementation primitives:** N = 2000–5000, v₀ = 1–5, Dr = 0.01–0.5, soft WCA repulsion (σ = 1, ε = 1), Euler-Maruyama, Δt = 0.01. Boundary: reflective SDF (gradient gives wall normal; flip velocity component along normal).

**Motion character:** No collective transitions — smooth individual motion with geometry-dependent density modulation. Less dramatic than MIPS but easier to control aesthetically.

**Novelty tier:** Well-known in physics; rarely used in creative coding outside academic demos.

**Sources:**
- Bechinger et al., Rev. Mod. Phys. 88, 045006 (2016) — active particles in complex geometries (definitive review)
- Elgeti, Winkler & Gompper, Rep. Prog. Phys. 78, 056601 (2015)

---

## 11. Quorum-Sensing Active Rods
**Speed drops collectively above a density threshold — creates asters and stripe phases.**

Add quorum sensing to self-propelled rods: propulsion force decreases with local rod density above a threshold ρ_QS. Below ρ_QS: standard nematic laning. Above: rods near-stall and align into static asters (radially converging rods) or static stripe patterns — dynamically arrested active phases. The transition between motile nematic lanes and arrested asters is sharp.

**Core equations:**
- v_i = v₀ · max(0, 1 − ρ_local/ρ_QS) (quorum sensing speed)
- θᵢ(t+1) = nematic average within R (as model #6)
- Dense phase: ρ > ρ_QS → rods stall → nematic order sustained by rod–rod contact

**Glyph application:** At low global density, motile nematic lanes fill the glyph. At high density or small glyph (thin strokes), quorum sensing triggers local arrest — regions of the glyph "crystallise" into static asters while other regions remain motile. The crystallisation front propagates inward from glyph boundaries.

**Motion character:** Two coexisting phases: motile chaotic lanes and static aster clusters. Phase boundary is a sharp interface that can move. Aster formation is a striking visual event.

**Novelty tier:** Esoteric. Velasco et al. PRE 2018; Sengupta et al. Nature Communications 2018. Almost unknown in creative coding.

**Sources:**
- Velasco et al., Phys. Rev. E 98, 022605 (2018) — quorum sensing in self-propelled rods
- Sengupta et al., Nature Communications 9, 4435 (2018) — self-organisation by quorum sensing
- arXiv:2512.02935 (2024) — how quorum sensing shapes clustering in active matter

---

## Top Picks for Prototyping

**1. Active Nematics / Topological Defect Dynamics (Model #2)**
The most visually distinctive. Defect nucleation, comet self-propulsion, annihilation events create an unmistakably "alive" letterform. Particle-based proxy (2000 apolar SPPs) is buildable in a day; the field-level Q-tensor version takes a weekend but is zoom-invariant. This is the clear first build.

**2. Motility-Induced Phase Separation / MIPS (Model #3)**
Motile cluster wandering through the SDF mask is visually arresting and mechanistically surprising. ABP + WCA + density-dependent speed is straightforward to implement; the phase transition is tunable in real-time via v₀ or Dr. Second build.

**3. Chiral Active Matter — Circle Swimmers (Model #4)**
Vortex lattices and rotating microflocks are unlike anything in the existing prototype gallery. The implementation is a single-line change to ABPs (add ω₀ torque). Third build — highest effort-to-novelty ratio of any model here.

**4. Run-and-Tumble with Quorum Sensing (Model #7 + #11 hybrid)**
Bacteria-style RTPs with density-dependent tumble rate. Boundary accumulation is immediate and legible; the MIPS-like clustering with geometric sorting is unique. Straightforward event-driven implementation.

---

_Sources cited across this document:_
- [Vicsek et al. 1995, Phys. Rev. Lett. 75, 1226](https://ui.adsabs.harvard.edu/abs/1995PhRvL..75.1226V/abstract)
- [Marchetti et al. 2013, Rev. Mod. Phys. 85, 1143](https://boulderschool.yale.edu/sites/default/files/files/RevModPhys_85_1143.pdf)
- [Doostmohammadi et al. 2018, Nat. Commun. 9, 3246](https://www.nature.com/articles/s41467-018-05666-8)
- [Cates & Tailleur 2015, Annu. Rev. Condens. Matter Phys. 6, 219](https://arxiv.org/abs/1406.3533)
- [Couzin et al. 2002, J. Theor. Biol. 218, 1](https://jmvidal.cse.sc.edu/library/couzin02a.pdf)
- [Shendruk et al. 2019, PNAS 116, 4788](https://www.pnas.org/doi/10.1073/pnas.1816733116)
- [Liebchen & Levis 2017, Phys. Rev. Lett. 119, 058002](https://link.aps.org/doi/10.1103/PhysRevLett.119.058002) — chiral MIPS
- [Nature Commun. 2020 — chiral active fluids](https://www.nature.com/articles/s41467-020-18209-x)
- [Ginelli et al. 2010, Phys. Rev. Lett. 104, 184502](https://ar5iv.labs.arxiv.org/html/0911.1924) — self-propelled rods
- [Velasco et al. 2018, Phys. Rev. E 98, 022605](https://journals.aps.org/pre/abstract/10.1103/PhysRevE.98.022605) — quorum sensing rods
