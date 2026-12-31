import { Delaunay } from 'd3-delaunay'
import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc } from '../common.js'

// A tree grown over the Voronoi graph. Every Delaunay triangle's circumcenter is a joint, neighbours across an edge are
// linked; shortest paths from the root give each joint one parent, and a branch is as thick as the root of the number
// of joints it feeds. Sap runs out along the distance from the root. When a tree is full it fades and another takes over.

const PARAMS = [
  { key: 'N', type: 'int', min: 100, max: 900, default: 520, step: 20, label: 'points' },
  { key: 'rate', type: 'range', min: 0.2, max: 4, default: 1.4, step: 0.1, label: 'growth speed' },
  { key: 'thick', type: 'range', min: 0.4, max: 2.5, default: 1, step: 0.1, label: 'branch width' },
  { key: 'sap', type: 'range', min: 0, max: 3, default: 1, step: 0.1, label: 'sap speed' },
  { key: 'rest', type: 'range', min: 1, max: 12, default: 4, step: 0.5, label: 'time when full' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const WL = 7

export const r2_geom_04_dualgrowth = {
  id: 'r2-geom-04-dualgrowth',
  name: 'Delaunay dual growth',
  repo: 'Delaunay triangulation and its Voronoi dual, d3-delaunay',
  summary: 'A vein tree grown along the Voronoi graph of scattered points, circumcenter to circumcenter by the shortest way from its root. Branches thicken by what they feed and carry sap outward; a full tree fades while the next one grows.',
  helps: 'The branching is already decided by the point cloud, and the growth reveals it, unlike space colonisation.',
  params: PARAMS,
  live: ['rate', 'thick', 'sap', 'rest', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const sx = W / sdf.w, sy = H / sdf.h
    const N = num(params, 'N', 520)
    const minD = Math.min(sdf.w, sdf.h)

    /* one tree, planted near (x, y) */
    const plant = (x, y) => {
      const pts = new Float64Array(N * 2)
      for (let i = 0; i < N; i++) { const [u, v] = sampleInside(sdf, rng); pts[i * 2] = u; pts[i * 2 + 1] = v }
      const del = new Delaunay(pts), tri = del.triangles, half = del.halfedges, m = tri.length / 3
      const px = new Float32Array(m), py = new Float32Array(m), ok = new Uint8Array(m)
      const cc = del.voronoi([0, 0, sdf.w, sdf.h]).circumcenters
      let root = -1, near = 1e9
      for (let i = 0; i < m; i++) {
        px[i] = cc[i * 2]; py[i] = cc[i * 2 + 1]
        ok[i] = px[i] > 0 && py[i] > 0 && px[i] < sdf.w && py[i] < sdf.h && sdf.sample(px[i], py[i]) < -3 ? 1 : 0
        const q = Math.hypot(px[i] - x, py[i] - y)
        if (ok[i] && q < near) { near = q; root = i }
      }
      const dist = new Float32Array(m).fill(1e9), par = new Int32Array(m).fill(-1), load = new Float32Array(m).fill(1), grown = new Float32Array(m)
      const heap = []
      const push = (v) => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (dist[heap[p]] <= dist[heap[i]]) break; const s = heap[p]; heap[p] = heap[i]; heap[i] = s; i = p } }
      const pop = () => {
        const top = heap[0], last = heap.pop()
        if (heap.length) { heap[0] = last; for (let i = 0; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && dist[heap[c + 1]] < dist[heap[c]]) c++; if (dist[heap[i]] <= dist[heap[c]]) break; const s = heap[c]; heap[c] = heap[i]; heap[i] = s; i = c } }
        return top
      }
      const order = new Int32Array(m), done = new Uint8Array(m)
      let n = 0
      if (root >= 0) { dist[root] = 0; push(root) }
      while (heap.length) {
        const a = pop()
        if (done[a]) continue
        done[a] = 1; order[n++] = a
        for (let e = a * 3; e < a * 3 + 3; e++) {
          if (half[e] < 0) continue
          const b = (half[e] / 3) | 0
          if (done[b] || !ok[b]) continue
          const q = Math.hypot(px[a] - px[b], py[a] - py[b])
          if (sdf.sample((px[a] + px[b]) / 2, (py[a] + py[b]) / 2) >= 0) continue
          const nd = dist[a] + q + 2
          if (nd < dist[b]) { dist[b] = nd; par[b] = a; push(b) }
        }
      }
      for (let i = n - 1; i > 0; i--) load[par[order[i]]] += load[order[i]]
      if (root >= 0) grown[root] = 1
      return { px, py, par, load, dist, grown, order, n, alpha: 1, full: false, age: 0, dying: false }
    }

    const start = () => { const [x, y] = sampleInside(sdf, rng); return plant(x, y) }
    /* the first one stands part grown, so a piece that is not played yet is not an empty frame */
    const first = start()
    for (let k = 0; k < first.n; k++) if (first.dist[first.order[k]] < minD * 0.4) first.grown[first.order[k]] = 1
    let trees = [first], prevT = null, prevDown = false, flow = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const interact = num(params, 'interact', 1), rate = num(params, 'rate', 1.4) * minD * 0.32 * dt, thick = num(params, 'thick', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      flow += num(params, 'sap', 1) * minD * 0.22 * dt

      const live = trees[trees.length - 1]
      if (edge) { live.dying = true; trees.push(plant(ptr.x, ptr.y)) }
      else if (!live.dying && live.full && live.age > num(params, 'rest', 4)) {
        live.dying = true
        if (ptr) trees.push(plant(ptr.x, ptr.y)); else trees.push(start())
      }
      if (trees.length > 3) trees.splice(0, trees.length - 3)
      for (const tr of trees) if (tr.dying) tr.alpha -= dt * 0.55
      trees = trees.filter((tr) => tr.alpha > 0)

      clear(ctx, W, H)
      ctx.lineCap = 'round'
      const pReach = minD * 0.24
      for (const tr of trees) {
        const { px, py, par, load, dist, grown, order, n } = tr
        /* the front moves joint to joint, and quicker toward the hand */
        let open = 0
        for (let k = 1; k < n; k++) {
          const i = order[k], p = par[i]
          if (grown[i] >= 1) continue
          open++
          if (grown[p] < 1) continue
          let v = rate
          if (ptr) { const q = Math.hypot(px[i] - ptr.x, py[i] - ptr.y); v *= 0.5 + 4 * interact * Math.exp(-(q * q) / (pReach * pReach)) }
          grown[i] = Math.min(1, grown[i] + v / Math.max(2, dist[i] - dist[p]))
        }
        if (!open) { tr.full = true; tr.age += dt }

        const wave = minD * 0.42, band = minD * 0.1
        for (let pass = 0; pass < 3; pass++) {
          for (let w = 0; w < WL; w++) {
            ctx.beginPath()
            let any = false
            for (let k = 1; k < n; k++) {
              const i = order[k]
              if (grown[i] <= 0) continue
              const lw = Math.min(WL - 1, Math.floor(Math.log2(load[i] + 1) * 0.72))
              if (lw !== w) continue
              const p = par[i], g = grown[i]
              if (pass === 1) { let s = (dist[i] - flow) % wave; if (s < 0) s += wave; if (s > band) continue }
              if (pass === 2 && g >= 1) continue
              const ex = px[p] + (px[i] - px[p]) * g, ey = py[p] + (py[i] - py[p]) * g
              ctx.moveTo(px[p] * sx, py[p] * sy); ctx.lineTo(ex * sx, ey * sy); any = true
            }
            if (!any) continue
            const width = (2 + w * w * 0.42 + w * 0.9) * thick * (Math.min(W, H) / 768)
            ctx.lineWidth = Math.max(1.4, width) * (pass === 1 ? 0.8 : 1) + (pass === 2 ? 1.5 : 0)
            ctx.strokeStyle = pass === 0 ? (w < 2 ? pc('accent', 0.75 * tr.alpha) : pc('fg', 0.92 * tr.alpha)) : pass === 1 ? pc('warm', tr.alpha) : pc('warm', tr.alpha)
            ctx.stroke()
          }
        }
        /* buds at the tips */
        ctx.beginPath()
        const bud = Math.max(2, Math.min(W, H) * 0.0055)
        for (let k = 1; k < n; k++) {
          const i = order[k]
          if (load[i] > 1 || grown[i] < 1) continue
          ctx.moveTo(px[i] * sx + bud, py[i] * sy); ctx.arc(px[i] * sx, py[i] * sy, bud, 0, Math.PI * 2)
        }
        ctx.fillStyle = pc('accent', 0.9 * tr.alpha)
        ctx.fill()
      }
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
