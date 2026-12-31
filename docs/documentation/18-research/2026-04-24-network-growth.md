---
title: "Network / Graph Growth & Spectral Layout"
type: reference
status: archived
updated: 2026-04-24
description: "Networks: the methods read on 2026-04-24, with sources, before the prototypes that became the Penrose simulations."
aliases:
  - 2026-04-24-network-growth
tags:
  - project/kol-fxr
  - archive/kol-fxr
  - domain/generative
related:
  - "[[INDEX|research index]]"
sources:
  - kol-lofi-ani/docs/research/round2/network-growth.md
---

# Network / Graph Growth & Spectral Layout
*Research round 2 — kol-sketch generative motion inside SDF-masked Gullhamrar glyph*

---

## 1. Barabási-Albert Preferential Attachment (BA Model)

**Description.** Scale-free network growth where each new node attaches to m existing nodes with probability proportional to their current degree. Result: power-law degree distribution P(k) ~ k⁻³, a few hubs dominate.

**Growth rule.** At each tick, spawn one node. For each of its m edges, pick a target i with Π(kᵢ) = kᵢ / Σⱼ kⱼ (rich-get-richer). Repeat until N nodes.

**SDF application.** Seed the initial m₀ nodes via rejection-sampling inside the glyph SDF (sdf(x,y) < 0 check). Each growth step places the new node at a random interior point; edges are drawn only when the full segment lies inside (march along the edge, reject if any sample exits). Hubs naturally migrate toward the glyph's widest strokes where the interior region is largest.

**Implementation primitives.**
```
nodes: [{x, y, degree}]
edges: [{a, b}]
totalDegree: number

addNode():
  pos = sampleInsideSDF()
  targets = weightedSampleWithoutReplacement(nodes, m, w: n => n.degree / totalDegree)
  for t in targets:
    if segmentInsideSDF(pos, t.pos):
      edges.push({a: newId, b: t.id})
      t.degree++; newNode.degree++; totalDegree += 2
  nodes.push(newNode)
```

**Motion character.** Slow build (first 20–30 nodes look sparse), then sudden hub emergence — a few nodes accumulate enormous degree while new periphery nodes remain leaves. Continuous topological change; no single dramatic threshold but the hub-and-spoke star topology emerges around N≈50–80.

**Novelty tier.** Well-known.

**Sources.** Barabási, *Network Science* ch. 5 (networksciencebook.com); Barabási & Albert, *Science* 286 (1999); NetworkX `barabasi_albert_graph` docs.

---

## 2. Watts-Strogatz Rewiring Animation

**Description.** Start from a ring lattice (N nodes, each connected to k nearest neighbors). Sweep rewiring probability p from 0→1, randomly redirecting each edge to a new random target with probability p. Produces small-world regime (high clustering + short path length) at p ≈ 0.01–0.1.

**Growth rule.** Not growth per se — it's a *morphing* process. At each frame, increment p by Δp, iterate all edges, rewire each with probability p. Displays three structural phases: regular lattice → small world → random graph.

**SDF application.** Fix N nodes in a ring inscribed in the glyph boundary (evenly spaced along glyph perimeter via marching the zero-contour). Lattice edges stay near the boundary; rewired shortcuts cut diagonally across the interior, activating the glyph's negative space. The transition from orderly hoop-pattern to chaotic web reads as the letterform "awakening."

**Implementation primitives.**
```
// Initial ring lattice
for i in 0..N:
  nodes[i] = glyphPerimeterPoint(i / N)
  for j in 1..k/2:
    edges.push({a:i, b:(i+j)%N})

// Rewire step at probability p
for e in edges:
  if random() < p:
    newTarget = randomNode() // not self, not existing neighbor
    if segmentInsideSDF(nodes[e.a].pos, nodes[newTarget].pos):
      e.b = newTarget
```

**Motion character.** Very smooth morphological transition. The clustering-coefficient curve vs. p is famously non-monotonic — visually you'd see the shortcut "sparks" appearing before the overall pattern looks random. Animating p as a slow sweep gives a hypnotic structural phase transition.

**Novelty tier.** Well-known, but the *animation of the sweep* (rather than static snapshots) is underused in generative contexts.

**Sources.** Watts & Strogatz, *Nature* 393:440–442 (1998); Wikipedia Watts–Strogatz model; NetworkX `watts_strogatz_graph`.

---

## 3. Spectral Layout — Fiedler Eigenvector Positioning

**Description.** Compute the graph Laplacian L = D − A. Take eigenvectors ψ₂ (Fiedler vector, smallest nonzero eigenvalue) and ψ₃. Map node i to (ψ₂[i], ψ₃[i]). This minimizes sum of squared edge lengths — nodes cluster by connectivity.

**Growth rule.** Not a growth model but a *layout oracle*. Used in combination with any growing graph: after each BA or WS growth step, recompute eigenvectors and lerp nodes toward new positions. The layout *evolves* as topology changes.

**SDF application.** The raw (ψ₂, ψ₃) coordinates live in [-1,1]². Map them via affine transform into the glyph's bounding box, then apply SDF-guided repulsion: any node outside the SDF boundary gets pushed inward along the SDF gradient. Result: the eigenvector structure of the graph literally *fills the glyph shape*. With a tree-like BA graph, the Fiedler vector separates hub from periphery — the hub lands in the thick stroke, leaves trail into thin serifs.

**Implementation primitives.**
```
L = diag(degrees) - adjacencyMatrix  // NxN
[eigvals, eigvecs] = eigenDecompose(L)  // e.g. via power iteration or numeric.js
sortByEigenvalue()
x[i] = eigvecs[1][i] * scaleX + offsetX  // Fiedler
y[i] = eigvecs[2][i] * scaleY + offsetY  // 3rd eigenvec
// SDF boundary push
for node in nodes:
  d = sdf(node.x, node.y)
  if d > -margin:
    grad = sdfGradient(node.x, node.y)
    node.x -= grad.x * (d + margin)
    node.y -= grad.y * (d + margin)
```

**Motion character.** Jumpy, non-continuous — eigenvector order can swap as graph grows (eigenvalue crossings), causing sudden global repositioning. This sign-flip instability is aesthetically interesting: the layout occasionally "mirrors" or "rotates" as the graph crosses a topological threshold.

**Novelty tier.** Mid-obscure in generative art contexts.

**Sources.** Fiedler, *Czechoslovak Mathematical Journal* 23 (1973); Hall, *Management Science* 17 (1970); Spielman, Yale CS561 lecture notes (cs.yale.edu); Newman, *Phys. Rev. E* 88 (2013) on spectral community detection.

---

## 4. Erdős-Rényi Giant Component Emergence

**Description.** G(n, p) model: N nodes, each pair connected independently with probability p. At p = 1/N the giant component emerges abruptly — a phase transition from a forest of small trees to a single spanning cluster.

**Growth rule.** Increment p from 0 to 1 by adding edges one at a time (Bernoulli trials). Track connected components via union-find. When largest component size / N crosses 0.5, the phase transition is "visible."

**SDF application.** N nodes scattered uniformly inside glyph SDF. At p < 1/N: disconnected dots — the glyph is just a field of points with no lines, readable only from fill density. At threshold: the giant component snaps into existence, suddenly tracing a web that *defines* the glyph silhouette. Visually arresting: the letter materializes from chaos via a topological jump.

**Implementation primitives.**
```
uf = UnionFind(N)
edges sorted by random weight (Bernoulli)
// Animate by adding edges in order:
addNextEdge():
  {a, b} = nextEdge()
  if segmentInsideSDF(nodes[a], nodes[b]):
    uf.union(a, b)
    currentEdges.push({a,b})
  largestComponent = max(uf.componentSizes())
```

**Motion character.** Dramatic topological event: the giant component emergence is a genuine phase transition. At the critical threshold, component-size distribution follows a power law (self-similar clusters) — visually the network goes from scattered fragments to near-total connectivity in very few edge additions.

**Novelty tier.** Well-known in network science; underused as a *timed visual event* in generative art.

**Sources.** Erdős & Rényi, *Publ. Math. Inst. Hung. Acad. Sci.* 5 (1960); Purdue CS evolution animation (cs.purdue.edu/homes/dgleich/demos/erdos_renyi); Newman *Networks* ch. 12.

---

## 5. K-Core Decomposition Shell Reveal (Reverse Peeling)

**Description.** Assign each node a coreness value: the largest k such that it belongs to a subgraph where every node has degree ≥ k. Peel outermost nodes iteratively. Animate the reverse: grow from innermost k-core outward, shell by shell.

**Growth rule.** Compute full k-core decomposition offline (O(n+e)). Animate by revealing nodes in ascending shell order with a timer. Each shell addition is a burst of new peripheral nodes connecting to the existing inner core.

**SDF application.** Assign radius in polar layout = f(coreness): innermost k-core (highest k) placed at center of glyph, outermost shell near the SDF boundary. The glyph's geometric center corresponds to the network's topological center. For a hub-heavy BA graph, this makes the dominant hub sit exactly in the thickest part of the letterform stroke.

**Implementation primitives.**
```
// Peeling algorithm
while any node has degree < k:
  remove node with min degree
  decrement k if needed
  record coreness[node] = k

// Animated reveal
maxShell = max(coreness values)
currentShell = maxShell
setInterval(() => {
  revealNodesWithCoreness(currentShell)
  currentShell--
}, frameDelay)
```

**Motion character.** Shell bursts — discrete waves of nodes appearing. Each shell looks topologically distinct: inner shells are dense and interconnected, outer shells are trees hanging off the core. The "peeling in reverse" direction creates a growth feel: the glyph crystallizes from its skeleton outward.

**Novelty tier.** Mid-obscure.

**Sources.** Batagelj & Zaveršnik, arXiv:cs/0504107 (2005); Alvarez-Hamelin et al., *NIPS* 18 (2006) (hal.science/hal-00004807).

---

## 6. Minimum Spanning Tree Growth — Vein/Skeleton Painting

**Description.** Given N interior nodes, compute MST by Prim's or Kruskal's with Euclidean edge weight. The MST is the sparsest connected spanning subgraph — it naturally follows the medial skeleton of the point distribution.

**Growth rule.** Kruskal's: sort all possible edges by length, add shortest non-cycle edge. Animated step-by-step, each edge addition is a vein extending the network. With points sampled along the glyph's medial axis (distance transform ridges), the MST literally *reconstructs the skeleton*.

**SDF application.** Sample N nodes biased toward the glyph's medial axis: use distance field gradient — place nodes where |∇SDF| is small (ridge points of the distance transform). Run MST on these medial-axis nodes. The result is an organic vein network that hugs the letterform's topological skeleton. Animate Prim's growing outward from a seed node in the thickest stroke.

**Implementation primitives.**
```
// Medial axis sampling via SDF
nodes = []
for candidate in poissonDisk(glyphBBox):
  if sdf(candidate) < 0:  // inside
    distToEdge = -sdf(candidate)  // positive = interior depth
    nodes.push({...candidate, depth: distToEdge})

// Kruskal MST animation
edges = allPairs(nodes).sortBy(euclideanDist)
uf = UnionFind(nodes.length)
mstEdges = []
for e in edges:
  if uf.find(e.a) != uf.find(e.b):
    if segmentInsideSDF(nodes[e.a], nodes[e.b]):
      uf.union(e.a, e.b)
      mstEdges.push(e)  // animate this addition
```

**Motion character.** Organic, vein-like growth. Each new edge is the shortest possible connection to an unattached node — so the MST tends to grow uniformly, branching like a tree or blood vessel network. No dramatic threshold; continuous organic extension with branchings.

**Novelty tier.** Mid-obscure in generative/glyph context; medial-axis MST combination is unusual.

**Sources.** Skiena MST animation (cs.stonybrook.edu); GitHub `min_span_tree_visualizer` (Delaunay + MST); Blum, *MIT AI Lab Memo* 1967 (medial axis transform).

---

## 7. Explosive Percolation (Achlioptas Product Rule)

**Description.** Modified edge-addition rule: at each step, propose two candidate edges, add the one whose endpoints belong to the *smaller-product* pair of component sizes. This suppresses early giant-component formation, then triggers an abrupt (near-discontinuous) explosion.

**Growth rule.** At each tick: sample two random candidate edges (a₁-b₁) and (a₂-b₂). Compute component_size(a₁) × component_size(b₁) and same for pair 2. Add the edge with smaller product. Repeat. Giant component erupts suddenly around t ≈ 0.888N.

**SDF application.** N nodes inside glyph. For most of the animation, only small clusters form — the glyph looks like an archipelago of disconnected islands. Then at the critical point, the entire interior floods with edges in a few frames — the letter "ignites." The delay-then-explosion dynamic is dramatically different from ER.

**Implementation primitives.**
```
function achlioptas_step():
  [e1, e2] = [randomEdge(), randomEdge()]
  s1 = compSize(e1.a) * compSize(e1.b)
  s2 = compSize(e2.a) * compSize(e2.b)
  chosen = (s1 <= s2) ? e1 : e2
  if segmentInsideSDF(nodes[chosen.a], nodes[chosen.b]):
    uf.union(chosen.a, chosen.b)
    edges.push(chosen)
```

**Motion character.** Most dramatic topological transition in this list. Giant component fraction stays near 0 for a long time then jumps to ~50% in a handful of steps. Visually: stasis → explosion. The delay makes the explosion feel more "earned" than plain ER.

**Novelty tier.** Esoteric. Achlioptas et al., *Science* 2009; later confirmed continuous-but-unusual by Riordan & Warnke 2011.

**Sources.** Achlioptas, D'Souza & Spencer, *Science* 323 (2009); arXiv:1104.1309; arXiv:1405.0388 (review).

---

## 8. Spectral Turing Patterns on Graph Laplacian

**Description.** Two-species reaction-diffusion on the graph: ∂u/∂t = f(u,v) + D_u·L·u, ∂v/∂t = g(u,v) + D_v·L·v. When D_v >> D_u, the Turing instability picks out specific eigenmodes of L, producing stationary concentration patterns whose spatial structure matches the graph's eigenvector geometry.

**Growth rule.** Not a growth model but a *pattern-formation* process. Run the reaction-diffusion PDE on a fixed graph (adjacency structure is the "space"). Patterns emerge and stabilize on a timescale set by eigenvalue gaps.

**SDF application.** Build a geometric proximity graph inside the glyph: connect node pairs within radius r (random geometric graph). Then run Gray-Scott or Gierer-Meinhardt kinetics on this graph. The eigenvectors of the glyph-constrained Laplacian encode the glyph's geometry — Turing patterns will cluster into regions that respect the letterform's topology (serifs vs. bowls vs. stems). The steady-state activator field literally *shows the glyph's modal structure*.

**Implementation primitives.**
```
L = graphLaplacian(adjacencyMatrix)
u, v = initialConditions()  // small random perturbation around homogeneous state

// Euler integration (or RK4 for stability)
step(dt):
  du = f(u, v) + Du * L.dot(u)
  dv = g(u, v) + Dv * L.dot(v)
  u += du * dt;  v += dv * dt
```

**Motion character.** Slow initial diffusion (no visible pattern), then sudden Turing instability — spots/stripes crystallize. Once patterns set, they are stable — the glyph freezes into a stationary activation pattern. Beautiful transition from uniform to structured.

**Novelty tier.** Esoteric. Turing patterns on graphs barely appear in generative art contexts.

**Sources.** Othmer & Scriven, *J. Theor. Biol.* 32 (1971) (reaction-diffusion on networks); ScienceDirect reaction-diffusion complex networks (2020); Turing, *Phil. Trans. R. Soc.* B 237 (1952).

---

## 9. Hyperbolic Geometric Graph (H² Model)

**Description.** Place N nodes in the Poincaré disk according to a radial density ρ(r) ~ e^{r/2} (exponential crowding near boundary). Connect node pairs if their hyperbolic distance d_H < R. Natural scale-free + high-clustering topology without explicit BA rule.

**Growth rule.** Place node i at polar coordinates (rᵢ, θᵢ) where rᵢ sampled from ρ(r), θᵢ uniform. Connect i,j iff d_H(i,j) = arcosh(cosh(rᵢ)cosh(rⱼ) − sinh(rᵢ)sinh(rⱼ)cos(θᵢ−θⱼ)) < R. Grow by adding nodes sequentially.

**SDF application.** Map the Poincaré disk to fit inside the glyph bounding box — the disk's edge aligns with the glyph SDF boundary. Nodes near the Poincaré boundary (high hyperbolic radius) land in the thin stroke extremities (serifs, terminals); low-radius nodes cluster in the fat strokes. Connectivity pattern is hierarchical: hubs at center, trees at periphery — exactly mirroring a glyph's typographic weight distribution.

**Implementation primitives.**
```
// Hyperbolic distance in Poincaré disk
hypDist(u, v):
  d2 = (u.x-v.x)**2 + (u.y-v.y)**2
  return 2*atanh(sqrt(d2 / ((1-|u|²)(1-|v|²) + d2 + EPS)))

// Node placement
for i in 0..N:
  r = 2 * log(random()) / (-1)  // exponential radial density
  theta = random() * 2 * PI
  // Poincaré disk coords
  poincare_r = tanh(r / 2)
  x = poincare_r * cos(theta) * glyphRadius + cx
  y = poincare_r * sin(theta) * glyphRadius + cy
  // connect to all j where hypDist < R
```

**Motion character.** Structurally static once placed; interest is in the *animated growth* sweep and the visual density gradient from center to edge. The exponential crowding produces a natural "vignette" of connectivity density that follows the Poincaré metric.

**Novelty tier.** Esoteric in creative coding contexts.

**Sources.** Krioukov et al., *Phys. Rev. E* 82 (2010) (sysnet.ucsd.edu/sysnet/miscpapers/Hyperbolic.PRE.2010.pdf); Wikipedia Hyperbolic geometric graph; Nickel & Kiela, *NeurIPS* 2017 (Poincaré embeddings).

---

## 10. Random Geometric Graph with Progressive Radius Sweep

**Description.** N nodes scattered inside region; two nodes connect iff Euclidean distance < r. Sweep r from 0 upward. Connectivity jumps from dust to giant component at r_c = sqrt(log(N) / (πN)) — the connectivity threshold.

**Growth rule.** Sort all pairs by distance, add edges in ascending distance order (equivalent to r-sweep). Union-find tracks components.

**SDF application.** Sample N nodes inside glyph SDF. Edges are constrained: only add if full segment is inside. As r increases, the glyph's topology guides which regions connect first — wide strokes get dense edges early, thin connections between serifs and bowls appear later at larger r. The glyph's internal geometry controls the percolation sequence.

**Implementation primitives.**
```
pairs = allPairs(nodes).sortBy(dist)
for {a, b, dist} in pairs:
  r_current = dist
  if segmentInsideSDF(nodes[a], nodes[b]):
    addEdge(a, b)
  renderAtRadius(r_current)
```

**Motion character.** Smooth, organic densification. Less explosive than Achlioptas but the SDF-constrained version has a shape-specific "connectivity topology" where the glyph's bottlenecks (thin strokes connecting bowls) create local percolation thresholds.

**Novelty tier.** Mid-obscure as a *constrained sweep* inside a glyph.

**Sources.** Wikipedia Random geometric graph; Penrose, *Random Geometric Graphs* (OUP 2003); NetworkX `random_geometric_graph`.

---

## 11. Gabriel Graph / Relative Neighborhood Graph (Proximity Subgraphs)

**Description.** Gabriel graph: connect nodes u,v iff no other node lies inside the circle with diameter uv (lune rule). Relative Neighborhood Graph (RNG): connect u,v iff the intersection of circles centered at u,v of radius |uv| contains no other node. Both are subgraphs of Delaunay triangulation, RNG ⊂ Gabriel ⊂ Delaunay.

**Growth rule.** Compute incrementally: as new nodes are added, recheck Gabriel/RNG conditions for affected edges. Gabriel graph can be computed as: for each Delaunay edge (u,v), include it iff midpoint-distance²  ≥ dist(u,mid)² for all other nodes.

**SDF application.** Sample nodes inside glyph; compute Gabriel graph restricted to interior segments. Gabriel graph is sparse and organic — it looks like a biological cell network or Voronoi skeleton. The RNG is even sparser, picking out only the most "essential" geometric connections. Animated node-by-node insertion shows the graph evolving from dense triangulation toward its sparse geometric skeleton.

**Motion character.** Gentle, biological. Each node addition causes local rewiring (edges added/deleted). No global phase transitions but constant local flickering as proximity conditions are satisfied/violated. Visually resembles cell division or tissue growth.

**Novelty tier.** Esoteric in creative coding. Proximity graph theory: Toussaint 1980 (RNG); Gabriel & Sokal 1969.

**Sources.** Toussaint, *Pattern Recognition* 12 (1980); Wikipedia Gabriel graph; igraph Delaunay triangulation tutorial (python.igraph.org).

---

## 12. Configuration Model with Animated Stub Matching

**Description.** Assign each node a prescribed degree from a target distribution (e.g., power law). Give each node dᵢ "stubs" (half-edges). Randomly pair stubs. The animated stub-matching process—each random pairing is an edge appearing—has a satisfying combinatorial quality.

**Growth rule.** Shuffle all stubs into a random queue. Pop pairs: (stub_a, stub_b) → edge (node_a, node_b). Repeat until all stubs matched. Result is a random graph with exactly the prescribed degree sequence.

**SDF application.** Pre-assign degrees so hub nodes (high degree) are placed at the glyph's thick stroke center; leaf nodes at the stroke extremities. With a power-law degree sequence matching the BA model, the resulting graph *looks* scale-free but the placement is deterministic/designed. The random stub-matching animation is visually like thread-pulling — stubs emerge from nodes and snap to their random match.

**Implementation primitives.**
```
stubs = []
for node in nodes: 
  for _ in range(node.degree): stubs.push(node.id)
shuffle(stubs)
for i in 0..stubs.length step 2:
  addEdge(stubs[i], stubs[i+1])  // animate each pairing
```

**Motion character.** Stochastic snap — each edge appears suddenly from random stub connection. No spatial logic, so edges can cross the glyph in unlikely ways. The randomness feels "wiry" and mechanical.

**Novelty tier.** Mid-obscure as animated process. Configuration model is standard in network theory.

**Sources.** Newman *Networks* ch. 13 (configuration model); Molloy & Reed, *Random Structures & Algorithms* 6 (1995); NetworkX `configuration_model`.

---

## Top Picks for Prototyping

**1. Watts-Strogatz Rewiring Sweep** — Highest visual payoff/effort ratio. The p-sweep from ring lattice to random graph is a ready-made animation loop. Nodes fixed on glyph perimeter gives instant structure; shortcut edges activating the interior gives a "waking up" read. Implementation is ~100 lines.

**2. Erdős-Rényi Giant Component Emergence** — The topological phase transition is exactly one dramatic visual event. Works as a reveal animation: glyph is invisible (dots) → threshold → letter materializes. The criticality is scientifically grounded and visually undeniable.

**3. Explosive Percolation (Achlioptas)** — The suppressed-then-explosive transition is more arresting than plain ER and far less familiar. The delay-then-flood dynamic pairs well with a glyph reveal. Complexity overhead over ER is minimal (two candidate edges instead of one).

**4. MST Growth on Medial Axis** — Unique to the glyph context. Sampling nodes on the SDF distance-transform ridges and growing the MST from there produces a vein network that IS the letterform's skeleton. No other model in this list so directly exploits the glyph's internal geometry.

---

*Sources aggregated: Barabási Network Science (networksciencebook.com); Watts & Strogatz Nature 1998 (snap.stanford.edu/class/cs224w-readings/watts98smallworld.pdf); Achlioptas et al. Science 2009 (arXiv:1104.1309); Fiedler 1973 / Spielman Yale CS561; Alvarez-Hamelin et al. arXiv:cs/0504107; Krioukov et al. PRE 2010 (sysnet.ucsd.edu); Newman PRE 2013 spectral methods; NetworkX docs (networkx.org); Toussaint Pattern Recognition 1980; Othmer & Scriven J. Theor. Biol. 1971.*
