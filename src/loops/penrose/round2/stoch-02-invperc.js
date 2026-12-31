// Invasion percolation (Wilkinson & Willemsen 1983). Every site gets a random resistance once; water always takes
// the weakest site on its own shore. Each site remembers which one it was reached from, so the invasion is a tree:
// counting what lies upstream of a site gives the width of the river there.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'stepsPerFrame', type: 'int', min: 1, max: 80, default: 14, step: 1, label: 'sites per frame' },
  { key: 'lattice', type: 'int', min: 60, max: 160, default: 120, step: 10, label: 'lattice size' },
  { key: 'springs', type: 'int', min: 1, max: 8, default: 3, step: 1, label: 'springs' },
  { key: 'noisePow', type: 'range', min: 0.2, max: 3, default: 1, step: 0.1, label: 'resistance spread' },
  { key: 'fill', type: 'range', min: 0.1, max: 0.7, default: 0.4, step: 0.05, label: 'flood before drying' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const WIDTHS = [2, 3, 4.6, 7.4, 11.5]

export const r2_stoch_02_invperc = {
  id: 'r2-stoch-02-invperc',
  name: 'Invasion percolation',
  repo: 'Wilkinson & Willemsen 1983, J.Phys.A 16:3365',
  summary: 'Water always breaks through the weakest site on its shore, and the way it came is drawn as a river as wide as everything upstream of it. A full delta dries from its thinnest streams while the next one breaks out. The pointer softens the ground, a press opens a spring.',
  helps: 'The delta has to thread the strokes of the form.',
  params: PARAMS,
  live: ['stepsPerFrame', 'springs', 'noisePow', 'fill', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, pointer, clock }) {
    const c = Math.max(sdf.w, sdf.h) / num(params, 'lattice', 120), gw = Math.ceil(sdf.w / c), gh = Math.ceil(sdf.h / c), G = gw * gh
    const U = Math.min(W, H) / 768, D = Math.min(sdf.w, sdf.h)
    const inside = new Uint8Array(G), px = new Float32Array(G), py = new Float32Array(G), cells = []
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x, X = (x + 0.5 + (rng() - 0.5) * 0.8) * c, Y = (y + 0.5 + (rng() - 0.5) * 0.8) * c
      px[i] = X * (W / sdf.w); py[i] = Y * (H / sdf.h)
      if (sdf.sample(X, Y) < 0) { inside[i] = 1; cells.push(i) }
    }
    const make = () => ({ w: new Float32Array(G), from: new Int32Array(G), size: new Int32Array(G), born: new Int32Array(G), key: new Float32Array(G * 4 + 64), idx: new Int32Array(G * 4 + 64), n: 0, count: 0, dry: 0, dying: false, on: false, max: 1 })
    const gens = [make(), make()]
    let now = 0, cur = 0, prevDown = false, hand = null, soft = 0

    function push(g, k, i) {
      if (g.n >= g.key.length) return
      let p = g.n++
      while (p > 0) { const q = (p - 1) >> 1; if (g.key[q] <= k) break; g.key[p] = g.key[q]; g.idx[p] = g.idx[q]; p = q }
      g.key[p] = k; g.idx[p] = i
    }
    function pop(g) {
      const out = g.idx[0], k = g.key[--g.n], v = g.idx[g.n], n = g.n
      let p = 0
      for (;;) {
        let q = 2 * p + 1
        if (q >= n) break
        if (q + 1 < n && g.key[q + 1] < g.key[q]) q++
        if (g.key[q] >= k) break
        g.key[p] = g.key[q]; g.idx[p] = g.idx[q]; p = q
      }
      g.key[p] = k; g.idx[p] = v
      return out
    }
    function shore(g, i) {
      const x = i % gw, y = (i / gw) | 0
      for (let d = 0; d < 4; d++) {
        const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0)
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue
        const j = ny * gw + nx
        if (!inside[j] || g.size[j]) continue
        let k = g.w[j]
        if (soft > 0) { const dx = nx * c - hand.x, dy = ny * c - hand.y, r = 1 - Math.sqrt(dx * dx + dy * dy) / (D * 0.45); if (r > 0) k -= soft * r }
        if (g.from[j] < 0) g.from[j] = i
        push(g, k, j)
      }
    }
    function take(g, i, parent) {
      g.size[i] = 1; g.born[i] = now; g.count++; g.from[i] = parent
      for (let p = parent, n = 0; p >= 0 && n < G; p = g.from[p], n++) { g.size[p]++; if (g.size[p] > g.max) g.max = g.size[p] }
      shore(g, i)
    }
    function spring(g, x, y) {
      let best = -1, bd = Infinity
      for (const i of cells) { if (g.size[i]) continue; const dx = (i % gw) * c - x, dy = ((i / gw) | 0) * c - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i } }
      if (best >= 0) take(g, best, -1)
    }
    function begin(g) {
      const p = num(params, 'noisePow', 1)
      for (const i of cells) g.w[i] = Math.pow(rng(), p)
      g.from.fill(-1); g.size.fill(0); g.n = 0; g.count = 0; g.dry = 0; g.dying = false; g.on = true; g.max = 1
      for (let s = 0; s < num(params, 'springs', 3); s++) { const i = cells[(rng() * cells.length) | 0] ?? 0; spring(g, (i % gw) * c, ((i / gw) | 0) * c) }
    }
    function grow(g, n) {
      while (n-- > 0 && g.n > 0) { const i = pop(g); if (g.size[i]) { n++; continue } take(g, i, g.from[i]) }
    }
    begin(gens[0])
    for (let n = 0; n < 150; n++) { now++; grow(gens[0], 14) }

    return wrapLoop(() => {
      now++
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null, t = clock.nowSeconds()
      hand = live ?? { x: sdf.w * (0.5 + 0.36 * Math.sin(t * 0.6)), y: sdf.h * (0.5 + 0.38 * Math.sin(t * 0.43 + 2)), down: false }
      soft = live ? 0.45 * k : 0.12
      const g = gens[cur], edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      if (edge) { spring(g, hand.x, hand.y); grow(g, Math.round(90 * k)) }
      grow(g, num(params, 'stepsPerFrame', 14) * (live && live.down ? 2 : 1))
      if (g.count > cells.length * num(params, 'fill', 0.4) || g.n === 0) { g.dying = true; cur = 1 - cur; begin(gens[cur]) }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      for (let q = 1; q >= 0; q--) {
        const e = gens[q ? 1 - cur : cur]
        if (!e.on) continue
        if (e.dying) { e.dry = (e.dry + 0.02) * 1.017; if (e.dry > e.max) { e.on = false; continue } }
        const age = e.dying ? 0.5 : 1
        for (let b = 0; b < 5; b++) {
          const lo = Math.max(e.dry, b ? 3 * Math.pow(4, b - 1) : 1), hi = b < 4 ? 3 * Math.pow(4, b) : 1e9
          if (lo >= hi) continue
          ctx.strokeStyle = b < 2 ? pc('dim', (0.12 + b * 0.08) * age) : b < 4 ? pc('accent', (0.6 + (b - 2) * 0.25) * age) : pc('fg', age)
          ctx.lineWidth = WIDTHS[b] * U
          ctx.beginPath()
          for (let i = 0; i < G; i++) {
            const s = e.size[i], p = e.from[i]
            if (s < lo || s >= hi || p < 0) continue
            ctx.moveTo(px[i], py[i]); ctx.lineTo(px[p], py[p])
          }
          ctx.stroke()
        }
      }
      // the newest ground, still breaking
      const f = gens[cur]
      ctx.fillStyle = pc('warm', 1)
      ctx.beginPath()
      for (const i of cells) {
        const a = now - f.born[i]
        if (!f.size[i] || a > 16) continue
        const r = (5 - a * 0.2) * U
        ctx.moveTo(px[i] + r, py[i]); ctx.arc(px[i], py[i], r, 0, 6.2832)
      }
      ctx.fill()
    })
  },
}
