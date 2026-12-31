---
title: "Advanced L-Systems & Parametric Botany — Research Notes"
type: reference
status: archived
updated: 2026-04-24
description: "L-systems: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-l-systems-advanced
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/l-systems-advanced.md
---

# Advanced L-Systems & Parametric Botany — Research Notes

> Context: kol-sketch prototype gallery, SDF-masked TG Gullhamrar glyph. Goal: shape-aware, time-evolving growth variants. Basic recursive-string L-systems already exist as a prototype — not proposed again here.

---

## 1. Open L-Systems with Environmental Querying

**One-line:** Modules bi-directionally exchange data with an external environment oracle each derivation step — the L-system both reads and writes the environment.

**SDF application.** The environment oracle *is* the SDF. Each `F` (forward) module can query the SDF at its current turtle position before committing a step: if `sdf(pos + heading * step) < 0` (outside the glyph), the production fires a reorientation rule instead of growth. Density can be encoded as a second field layered on the SDF — branches only fire in undercolonized regions. Termination: any module that has been outside the glyph for N consecutive steps emits a death symbol `~`. This gives organic edge-hugging without hand-tuning angles.

**Implementation primitives.**
- Grammar uses `?E(d)` to read a scalar from the environment at the turtle's current position; `!E(...)` writes back (marks visited space).
- Turtle state: `(pos, heading, up, left, width, age)`.
- Per-step loop: derive one generation → for each module, evaluate query against SDF grid (or analytic SDF function) → pass result as parameter into next rewrite.
- Example rule fragment (pseudocode):
  ```
  F(l) : ?E(d) {
    d > 0  → F(l * 0.95) /* inside glyph, keep growing, taper */
    d <= 0 → T(rand(-30,30)) F(l * 0.5) /* outside, steer back */
  }
  ```
- `T(e, alpha)` — the ABOP tropism symbol. `e` is the tropism vector (e.g., pointing toward glyph centroid), `alpha` is bend susceptibility. At each `F` the turtle heading is rotated toward `e` by `alpha * |cross(heading, e)|`.

**Motion character.** Derivation runs one generation per animation frame (or per N ms). Branches visibly grow outward from the axiom, deflect at glyph walls, densify interior, and thin at terminal edges. Genuinely incremental — not a single-pass static unfold.

**Novelty tier.** Well-known formalism, but **SDF-as-oracle is an unexplored adaptation** — no published L-system paper uses an SDF specifically.

**Sources.**
- Mech & Prusinkiewicz, "Visual Models of Plants Interacting with Their Environment," SIGGRAPH 96. https://algorithmicbotany.org/papers/enviro.sig96.pdf
- Prusinkiewicz & Lindenmayer, *The Algorithmic Beauty of Plants* (1990), Ch. 1 (turtle + tropism) and Ch. 2 (tree models). https://archive.org/details/the-algorithmic-beauty-of-plants
- SIGGRAPH history entry: https://history.siggraph.org/learning/visual-models-of-plants-interacting-with-their-environment-by-mech-and-prusinkiewicz/

---

## 2. Parametric L-Systems with Continuous Parameter Flows

**One-line:** Each symbol carries a typed parameter tuple; productions compute with real-valued arithmetic rather than just rewriting symbols — parameters encode age, length, width, metabolite concentration.

**SDF application.** Use SDF value `d = sdf(pos)` as a production parameter passed into each active module every frame. A branch near the glyph boundary (`d` small positive) tapers its `l` parameter faster. A branch deep inside (`d` large positive) elongates more per step. Lateral branching probability `p` can be `1 - exp(-k * d)` — sparse at the edge, dense at the centroid. Width is derived from pipe-model reasoning (sum of daughter cross-sections equals parent), producing natural caliper taper.

**Implementation primitives.**
- Rule format: `F(l, w, a) : a < maxAge → F(l * gr, w * wr, a+1) / [+(angle) F(l * sr, w * wr * br, 0)]`
- `l` = segment length, `w` = width, `a` = age. `gr`, `wr`, `sr`, `br` are scalar ratios.
- Parameters are floats; condition guards select which production fires.
- Hanan's 1992 dissertation (Calgary) is the canonical reference for the full syntax.

**Motion character.** Smooth growth because parameters change continuously across generations. Width and length ramp together so the plant visually "breathes" — no hard jumps. Can run at 30–60 fps by capping to one derivation step per frame.

**Novelty tier.** Mid-known — well-documented in Hanan 1992, but rarely seen implemented with live SDF parameter injection.

**Sources.**
- Hanan, "Parametric L-Systems and Their Application to the Modelling and Visualization of Plants," PhD dissertation, Univ. of Calgary, 1992. https://algorithmicbotany.org/papers/hanan.dis1992.pdf
- Prusinkiewicz, "Introduction to Modeling with L-Systems," SIGGRAPH 2003 course notes. https://www.algorithmicbotany.org/papers/sigcourse.2003/1-9-L-fundamentals.pdf
- `nylki/lindenmayer` JS library (parametric + context-sensitive, no visualization opinions): https://github.com/nylki/lindenmayer

---

## 3. Differential L-Systems (dL-Systems)

**One-line:** Growth is continuous in time — modules carry ODEs that evolve between discrete derivation events, so segment elongation is a smooth curve rather than a stepwise jump.

**SDF application.** Each module integrates `dl/dt = f(sdf(pos), l, age)` every animation frame between rewrite steps. When `sdf(pos)` decreases toward zero, `f` can go negative (retraction). The result: branches appear to probe the boundary and retract gracefully rather than freezing at the edge. Very biologically plausible — real root tip retraction behaves this way. Branching events still happen at discrete L-system rewrites, but all geometry between rewrites is smoothly interpolated.

**Motion character.** Uniquely fluid — no staircase artifacts between generations. Branches visibly pulse and sway during the continuous integration phase. This is the most "alive" looking variant if implemented correctly.

**Novelty tier.** Esoteric — Prusinkiewicz's group has published on this but it is almost never implemented outside academic tools.

**Sources.**
- Prusinkiewicz & Hammel, "Visualization of Developmental Processes by Extrusion in Space-Time," Graphics Interface '96, pp. 246–258.
- Hammel, "Differential L-systems and Their Application to the Simulation and Visualization of Plant Development," PhD thesis, Univ. of Calgary, 1996.
- Federl & Prusinkiewicz, "Solving Differential Equations in Developmental Models of Multicellular Structures Expressed Using L-systems," ICCS 2004. https://link.springer.com/chapter/10.1007/978-3-540-24687-9_9
- Context and summary: https://link.springer.com/chapter/10.1007/978-3-642-03745-0_9

---

## 4. Biomechanical L-Systems (Tropism + Load)

**One-line:** Turtle heading is continuously bent by a tropism vector field (gravity, light, an attractor) weighted by a branch's mechanical load — heavier branches sag more.

**SDF application.** Replace gravity with a field derived from the SDF gradient: `tropism = -∇sdf(pos)` points toward the glyph interior. Branches are therefore attracted inward, producing a canopy that fills the glyph rather than escaping it. Load accumulates distally: a long branch bends more strongly than a short one. As age increases, sag can curve terminal segments into arcs that trace the glyph outline, creating a beautiful silhouette-hugging effect.

**Implementation primitives.**
- The ABOP formulation: `T(e, alpha)` symbol; at each `F(l)`, the heading `H` is updated: `H' = H + alpha * (e - (H · e)H)`, then normalized. `e` is the normalized tropism vector, `alpha` ∈ [0,1].
- For SDF-gradient tropism: pre-compute `∇sdf` on a grid (or analytically for simple glyphs). Look up per segment endpoint.
- Load: accumulate `load = sum(l_i)` along path from tip to root; `alpha_effective = alpha * load`.
- Width taper via pipe model: `w(branch) = sqrt(sum(w²_daughters))`.

**Motion character.** Tropism bending is applied each derivation step, so the plant visibly leans and droops as it grows. New shoots start upright and curve progressively — the motion is slow and deliberate, plant-like.

**Novelty tier.** Mid-obscure — Jirasek/Prusinkiewicz/Moulia 2000 covers this well, but the SDF-gradient-as-tropism-field trick is novel.

**Sources.**
- Jirasek, Prusinkiewicz & Moulia, "Integrating Biomechanics into Developmental Plant Models Expressed Using L-systems," Plant Biomechanics 2000 conference, Freiburg. https://algorithmicbotany.org/papers/sigcourse.2003/2-66-biomechanics.pdf
- Prusinkiewicz & Lindenmayer, *Algorithmic Beauty of Plants*, Ch. 2 (tropism mechanics).
- ABOP free PDF: https://algorithmicbotany.org/papers/abop/abop.pdf

---

## 5. Self-Organizing Tree Models (Palubicki et al., SIGGRAPH 2009)

**One-line:** Buds compete for a shadow/light resource; an acropetal basipetal signaling pair (Q, v) drives which buds grow and which die — tree form emerges from competition rather than fixed grammar rules.

**SDF application.** Replace the 3D shadow volume with a 2D "occupancy field" sampled against the SDF. Any bud position outside the glyph contributes zero light score — the glyph boundary acts as a hard shadow wall. The interior is progressively colonized, and branches that reach the boundary stop growing (their Q score drops to zero). The system self-prunes dead interior branches, leaving only the structurally productive skeleton.

**Implementation primitives.**
- Two signals: `Q` (basipetal, root-to-tip vigor) and `v` (acropetal, tip-to-root resource flow).
- Each bud has a light exposure `q = 1` if inside glyph and unshaded, `q = 0` otherwise.
- `v_apex = Q * q`; at each branching: `v_main = lambda * v_parent`, `v_lateral = (1-lambda) * v_parent`.
- Bud grows if `v > v_min`. Bud dies if `v < v_death` for N consecutive steps.
- Resulting growth is a DAG of segments, not a string — implemented as a tree data structure, not a string rewrite.

**Motion character.** Each simulation tick is one growth step. The tree visibly self-organizes: early steps show radial explosion, then competition concentrates growth toward light (glyph interior), and self-pruning slowly removes dead arms. Very dynamic across 50–200 ticks.

**Novelty tier.** Well-known in CG botany circles, but the 2D SDF-masked version is unexplored.

**Sources.**
- Palubicki et al., "Self-Organizing Tree Models for Image Synthesis," SIGGRAPH 2009, ACM TOG 28(3). https://dl.acm.org/doi/10.1145/1531326.1531364
- Project page: https://algorithmicbotany.org/papers/selforg.sig2009.html
- Reference C++ implementation: https://github.com/bernardosulzbach/self-organizing-tree-models
- Longay et al., "TreeSketch: Interactive Procedural Modeling of Trees on a Tablet," EG SBM 2012. https://algorithmicbotany.org/papers/TreeSketch.SBM2012.html

---

## 6. Honda's Bifurcation Model with Asymmetric Ratios

**One-line:** A tree is defined entirely by four parameters — two branch angles and two length-ratio multipliers at each bifurcation — producing the full morphospace of real tree crown shapes.

**SDF application.** Honda's model can be made envelope-aware by deriving the four parameters from the SDF at each bifurcation point. If one daughter branch points toward higher SDF (deeper inside the glyph), give it a longer length ratio. The other, pointing toward the boundary, gets a shorter ratio. This makes the crown continuously self-adjust its asymmetry to fill the glyph shape rather than growing as a symmetric cone.

**Implementation primitives.**
- Parameters: `R₁` (main branch ratio), `R₂` (lateral ratio), `a₁` (main branch angle), `a₂` (lateral angle).
- Tree topology is a binary tree (pure bifurcation, no apical dominance).
- Each bifurcation: `l_main = R₁ * l_parent`, `l_lateral = R₂ * l_parent`.
- For SDF-adaptive version: `R₁ = R₁_base * (1 + k * sdf(pos_main))`, clamped to [0.4, 1.0].
- Stochastic extension: perturb angles per bifurcation with Gaussian noise `σ ~ 5–15°`.

**Motion character.** Grows cleanly generation by generation. Each level is one recursion depth — animate by revealing one level per frame. With the SDF-adaptive ratio, each generation visibly leans toward the glyph interior.

**Novelty tier.** Honda's original model (1971) is well-known. The SDF-adaptive asymmetry version is esoteric/novel.

**Sources.**
- Honda, "Description of the Form of Trees by the Parameters of the Tree-Like Body," *Journal of Theoretical Biology* 31 (1971), pp. 331–338.
- Honda, "Computer Simulation of Branch Interaction and Regulation by Unequal Flow Rates in Botanical Trees," *American Journal of Botany* 68 (1981). https://harvardforest1.fas.harvard.edu/publications/pdfs/Honda_AmJBotany_1981.pdf
- Prusinkiewicz & Lindenmayer, *ABOP* Ch. 2 (full parameterization table for Honda models).

---

## 7. Phyllotaxis-Driven L-Systems (Spiral Divergence)

**One-line:** Lateral organs (leaves, branches, fronds) are placed at successive golden-angle intervals (137.5°) along an elongating axis, producing the Fibonacci-ratio spiral packing seen in sunflowers and pinecones.

**SDF application.** The spiral arrangement ensures dense, non-overlapping coverage — exactly what you want for filling a glyph. Embed the phyllotactic axis along the glyph's medial axis (or the SDF ridge). Each organ's length scales as `sdf(organ_pos)` — organs near the centroid are long, those near the boundary are short. The result is a radiating sunflower-style fill that respects the letterform silhouette.

**Implementation primitives.**
- Parametric L-system axiom: `A(0)` → `F(1) +(137.5) A(n+1)`; `A` emits one organ per step, rotates by golden angle, advances.
- For 2D: each organ is a radial stroke `F(sdf(pos))` scaled by local SDF value.
- Animate by incrementing the organ count `n` each frame — the spiral unrolls.
- Collision-based variant (Fowler, Prusinkiewicz, Battjes 1992): primordia are placed where they minimize collision with existing primordia — more biologically faithful than fixed angle, produces slightly irregular patterns that look more natural.

**Motion character.** Watching the spiral unroll is mesmerizing — each frame adds one arm of the spiral. Fast to implement, immediately striking.

**Novelty tier.** Phyllotaxis is mid-known in generative art. The SDF-scaled organ length variant is novel.

**Sources.**
- Fowler, Prusinkiewicz & Battjes, "A Collision-Based Model of Spiral Phyllotaxis," SIGGRAPH 1992. https://algorithmicbotany.org/papers/phyllo.sig92.pdf
- *ABOP* Ch. 4 (entire chapter on phyllotaxis). https://algorithmicbotany.org/papers/abop/abop-ch4.pdf
- Smith et al., "A Plausible Model of Phyllotaxis," *PNAS* 2006 (inhibition field model). https://algorithmicbotany.org/papers/

---

## 8. Stochastic L-Systems with Bud Fate Probability

**One-line:** Each production rule has a probability weight; multiple competing productions for the same predecessor each fire with probability `p_i` where `Σp_i = 1`, producing a different specimen every run.

**SDF application.** Make the branching probability SDF-dependent: `p_branch(pos) = sigmoid(k * sdf(pos))`. Deep inside the glyph, branching is nearly certain. Near the boundary, the probability drops toward zero. This creates organic density gradients — dense interior tracery fading to sparse tendrils at the edge — without explicit pruning rules. Death productions similarly fire with `p_death = 1 - sigmoid(k * sdf(pos))`.

**Implementation primitives.**
- Rule format: `p1: F → F[+F]F[-F]F` and `p2: F → F[+F]F` where `p1 + p2 = 1.0`.
- With SDF injection (parametric+stochastic hybrid): `F(l) : rand() < sigmoid(k * query_sdf()) → ...`
- Seeds are deterministic per run but random across runs — useful for generating a gallery of specimens within one glyph.
- Gillespie-Lindenmayer extension (Cieslak & Prusinkiewicz 2019) reformulates probabilities as continuous-time Markov processes, enabling physically meaningful timing.

**Motion character.** Each derivation step has visible variance — the plant takes a different shape every run. Animating multiple stochastic runs simultaneously inside the same glyph produces a "breathing colony" effect.

**Novelty tier.** Stochastic L-systems are well-known. Gillespie-Lindenmayer and the SDF-probability coupling are esoteric.

**Sources.**
- Prusinkiewicz & Lindenmayer, *ABOP* Ch. 1 (stochastic L-systems), pp. 26–31.
- Cieslak & Prusinkiewicz, "Gillespie-Lindenmayer Systems for Stochastic Simulation of Morphogenesis," *in silico Plants* 1(1), 2019. https://academic.oup.com/insilicoplants/article/1/1/diz009/5614990
- Markovian framework: https://inria.hal.science/inria-00359515/document

---

## 9. Context-Sensitive L-Systems (Signal Propagation)

**One-line:** Each module's next state depends on its left or right neighbours in the string — enabling signal waves (auxin transport, nutrient flow) to propagate through the plant body.

**SDF application.** Signal propagation can model nutrient availability from the glyph interior. Encode `sdf` value as a signal emitted by modules at the glyph boundary and propagated inward. Interior modules with high signal activate branching; modules whose signal has been cut off (the branch crossed outside the glyph) stop signaling and eventually die. This produces a biologically plausible vascular-like exclusion.

**Implementation primitives.**
- 1L-system notation: `B < A > C → ...` (A fires only if preceded by B and followed by C).
- Signal wave example: `a < A(x) > b : x > threshold → A(x * decay) B` — signal decays distally.
- Two-pass derivation: first propagate signals (context-sensitive), then apply context-free growth rules.
- L+C language (Prusinkiewicz & Karwowski) supports full C++ expressions inside productions.

**Motion character.** Signal waves take multiple steps to propagate — growth lags behind signal arrival, creating a wave-like expansion front. Shutting off signal at the glyph boundary causes visible die-back that ripples inward.

**Novelty tier.** Mid-known formalism; the SDF-triggered signal shutoff is a novel adaptation.

**Sources.**
- Prusinkiewicz & Lindenmayer, *ABOP* Ch. 3 (context-sensitive L-systems and map systems).
- Algorithms for Inferring Context-Sensitive L-Systems: https://algorithmicbotany.org/papers/algorithms-for-inferring-context-sensitive-l-systems.pdf
- L-Py framework (Python, supports context-sensitive): https://pmc.ncbi.nlm.nih.gov/articles/PMC3362793/

---

## 10. de Reffye / AMAPsim Stochastic Architectural Model

**One-line:** Each bud has a "physiological age" that drives a semi-Markov state automaton — buds stochastically transition between growth, dormancy, and death states according to species-calibrated transition matrices.

**SDF application.** The SDF value at a bud's position modulates its transition probabilities. Buds outside the glyph force-transition to dormancy state. Buds in the dense center have higher probability of transitioning to active growth state. The result is an architectural model that self-organizes to match the glyph silhouette without explicit boundary rules — the silhouette emerges from statistics.

**Implementation primitives.**
- State set per bud: `{dormant, growing, dead}`. Transition matrix `M[state_a][state_b] = p_ab` per physiological age.
- Physiological age increments along each axis; when it exceeds species maximum, the bud enters terminal state.
- SDF injection: multiply `p(dormant → growing)` by `clamp(sdf(pos) / r_max, 0, 1)`.
- Branching order and dressing parameters are separable from topology — can generate sparse topology first, then dress with detailed geometry.

**Motion character.** Each simulation tick updates all bud states simultaneously — multiple independent growth fronts appear, converge, and thin out. More biologically diverse than single-axiom L-systems.

**Novelty tier.** Esoteric outside FSPM research community. AMAPsim is a full C++ tool; no JS port exists.

**Sources.**
- de Reffye et al., "AmapSim: A Structural Whole-Plant Simulator Based on Botanical Knowledge," *Annals of Botany* 101(8), 2008. https://pmc.ncbi.nlm.nih.gov/articles/PMC2710271/
- Generating functions of stochastic L-systems: https://pdfs.semanticscholar.org/893d/ed26071b8040f43580dff8cc5b6f42717db8.pdf
- Markovian L-system framework: https://inria.hal.science/inria-00359515/document

---

## 11. Gillespie-Lindenmayer Systems (Continuous-Time Stochastic)

**One-line:** Production rules fire as Poisson processes with continuous-time rates rather than discrete-generation probabilities — each module has a per-second firing rate, making the plant grow at biologically realistic, asynchronous speeds.

**SDF application.** Rate `λ(pos) = λ_base * sigmoid(sdf(pos))` — modules inside the glyph fire rapidly, modules at the boundary fire slowly. Because firings are asynchronous, branches grow at different speeds; inner branches race while outer ones creep. This produces natural-looking uneven growth without any explicit timing code.

**Implementation primitives.**
- Each module `M` has firing rate `λ_M`. Next event time: `t_next = t_now - ln(rand()) / λ_M` (Gillespie's direct method).
- Priority queue of (t_next, module_index) drives simulation forward continuously.
- On firing, select production stochastically among competing rules for that module, produce descendants, compute their rates.
- Time step is variable — simulation runs at wall-clock real time, not generation count.

**Motion character.** The most organic motion of any variant. No "wave" where all modules step simultaneously. Growth feels independent, emergent, and genuinely asynchronous — different arms develop at different paces.

**Novelty tier.** Esoteric — published in 2019, almost no OSS implementations outside L-Py.

**Sources.**
- Cieslak & Prusinkiewicz, "Gillespie-Lindenmayer Systems for Stochastic Simulation of Morphogenesis," *in silico Plants* 1(1), 2019. https://academic.oup.com/insilicoplants/article/1/1/diz009/5614990
- L-Py Python framework: https://pmc.ncbi.nlm.nih.gov/articles/PMC3362793/

---

## 12. Map L-Systems / Cell Complex Growth (2D Tissue)

**One-line:** The rewriting alphabet represents 2D cells (faces) and their shared walls (edges), not turtle-drawn branches — producing a growing tissue of polygons rather than a tree of lines.

**SDF application.** The SDF boundary directly constrains which cells are alive. Cells outside the glyph are immediately killed (removed from the map). Division axis of each cell can be oriented along `∇sdf` — cells divide parallel to the boundary, producing a layered epidermis-like structure that traces the letterform silhouette from inside.

**Implementation primitives.**
- Map (planar graph): nodes = cell vertices, edges = walls, faces = cells.
- Rewrite rule: face → two faces + new shared edge. Division direction: eigenvector of stress tensor or `∇sdf`.
- Each step: collect all cells with `age > maturation_threshold`, apply division, assign daughter cell states.
- Geometry: each cell rendered as filled polygon. Voronoi relaxation between steps keeps cell sizes even.

**Motion character.** Fundamentally different visual register from branch trees — looks like a growing tissue mosaic, cellular and dense. Fills area rather than drawing lines. High visual density inside the glyph.

**Novelty tier.** Esoteric in graphics context. Prusinkiewicz's group published on this (Lane, Harrison, Prusinkiewicz), but no JS/canvas implementation exists.

**Sources.**
- Prusinkiewicz & Lindenmayer, *ABOP* Ch. 7 (map L-systems, tissue models).
- Lane, Harrison & Prusinkiewicz, "Modeling the Development of Multicellular Structures Using 3D Cell Complexes," LNCS 2012. https://link.springer.com/chapter/10.1007/978-3-642-20164-6_12
- "Modeling of Plant Tissue Growth and Development with L-Systems," *Vavilov Journal* 2014. https://vavilov.elpub.ru/jour/article/view/79

---

## Top Picks for Prototyping

**Build these first — all shape-aware, all time-evolving:**

1. **Open L-Systems with SDF Oracle (§1)** — Most direct path to the core goal. SDF query per module gives boundary-respecting growth without any special post-processing. Medium implementation complexity; can build on any existing turtle interpreter. Start here.

2. **Biomechanical Tropism using SDF Gradient (§4)** — The `T(∇sdf, alpha)` trick is a single addition to a parametric L-system and immediately produces letterform-hugging branch curvature. Two sessions of work on top of §1.

3. **Stochastic with SDF-Probability Coupling (§8)** — Adds organic density variation (dense interior, sparse edges) for almost no extra code. The branching probability sigmoid is a one-liner once §1 infrastructure is in place.

4. **Phyllotaxis-Driven Fill (§7)** — Completely different visual register from branching trees. The spiral unroll animation is inherently captivating and requires minimal L-system machinery. Best as a contrast prototype to the branching variants.

**Defer:** dL-systems (§3) and Map L-systems (§12) are the most distinctive but require significantly more infrastructure. Worth a second round after the above four are working.
