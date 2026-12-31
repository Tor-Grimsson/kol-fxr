// First-passage percolation (Hammersley & Welsh 1965). Every lattice edge costs a random time to cross; T(x) is the
// quickest way from the source to x (Dijkstra). Fronts of equal T are rough circles, and the quickest ways to far
// points run together into a few shared roads. The costs drift, so roads close and others open.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'lattice', type: 'int', min: 50, max: 130, default: 100, step: 10, label: 'lattice size' },
  { key: 'sweepSpd', type: 'range', min: 0.2, max: 5, default: 1.4, step: 0.1, label: 'front speed' },
  { key: 'rings', type: 'range', min: 1, max: 12, default: 5, step: 0.5, label: 'fronts at once' },
  { key: 'edgePow', type: 'range', min: 0.3, max: 4, default: 2, step: 0.1, label: 'cost spread' },
  { key: 'roads', type: 'int', min: 0, max: 160, default: 80, step: 5, label: 'roads' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'bg'], [1, 'dim', 0.89]], ['dim']),
]

const FAR = 1e9

// the arrival time as rings that fill up and break in a bright rim
const SHADE = `
uniform float uRings, uOut;
vec4 shade(vec2 uv, vec2 at) {
  float T = field(uF0, at) * uRings, w = fract(T - uOut), e = max(fwidth(T), 1e-5);
  float rim = clamp((w - 0.9) / e + 0.5, 0.0, 1.0) * clamp((1.0 - w) / e + 0.5, 0.0, 1.0);
  float g = grade(w);
  return vec4(mix(uDim, uWarm, rim), mix(0.05 + g * g * 0.84, 1.0, rim));
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec4(mix(uDim, uWarm, rim), mix(0.05 + g * g * 0.84, 1.0, rim))', 'vec4(mix(tone((0.05 + g * g * 0.84) / 0.89), uWarm, rim), 1.0)')

export const r2_stoch_05_fpp = {
  id: 'r2-stoch-05-fpp',
  name: 'First-passage percolation',
  repo: 'Hammersley & Welsh 1965, Auffinger, Damron & Hanson 2017',
  summary: 'Every step across the lattice costs a random time. Rough fronts leave the source one after another, and the quickest ways out to the far points join into shared roads. The pointer is the source, a press lays down slow ground that everything has to go around.',
  helps: 'Fronts squeeze through the strokes, so the distance you see is distance inside the form.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['sweepSpd', 'rings', 'edgePow', 'roads', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const c = Math.max(sdf.w, sdf.h) / num(params, 'lattice', 100), gw = Math.ceil(sdf.w / c), gh = Math.ceil(sdf.h / c), G = gw * gh
    const kx = (c * W) / sdf.w, ky = (c * H) / sdf.h, U = Math.min(W, H) / 768
    const inside = new Uint8Array(G), cells = []
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (sdf.sample((x + 0.5) * c, (y + 0.5) * c) < 0) { inside[y * gw + x] = 1; cells.push(y * gw + x) }
    const n1 = new Float32Array(G * 2), n2 = new Float32Array(G * 2), slow = new Float32Array(G)
    for (let i = 0; i < G * 2; i++) { n1[i] = rng(); n2[i] = rng() * 6.2832 }
    const dist = new Float32Array(G), soft = new Float32Array(G), from = new Int32Array(G), done = new Uint8Array(G)
    const key = new Float32Array(G * 4 + 8), idx = new Int32Array(G * 4 + 8), use = new Float32Array(G), glow = new Float32Array(G), road = new Int32Array(G).fill(-1)
    let hn = 0, reach = 1
    const push = (k, i) => { let p = hn++; while (p > 0) { const q = (p - 1) >> 1; if (key[q] <= k) break; key[p] = key[q]; idx[p] = idx[q]; p = q } key[p] = k; idx[p] = i }
    const ends = []
    for (let i = 0; i < 160; i++) ends.push(cells[(rng() * cells.length) | 0] ?? 0)

    function solve(src, t) {
      const pw = num(params, 'edgePow', 2)
      const cost = (e, i, j) => 0.12 + Math.pow(Math.min(1, Math.abs(n1[e] + 0.25 * Math.sin(t * 0.35 + n2[e]))), pw) * 1.6 + slow[i] + slow[j]
      dist.fill(FAR); done.fill(0); from.fill(-1); hn = 0
      dist[src] = 0; push(0, src)
      let scan = 0
      for (;;) {
        if (!hn) { // a form in separate parts: the next part gets a source of its own
          while (scan < cells.length && done[cells[scan]]) scan++
          if (scan >= cells.length) break
          dist[cells[scan]] = 0; push(0, cells[scan])
        }
        const i = idx[0], k = key[--hn], v = idx[hn]
        let p = 0
        for (;;) { let q = 2 * p + 1; if (q >= hn) break; if (q + 1 < hn && key[q + 1] < key[q]) q++; if (key[q] >= k) break; key[p] = key[q]; idx[p] = idx[q]; p = q }
        key[p] = k; idx[p] = v
        if (done[i]) continue
        done[i] = 1
        const x = i % gw, y = (i / gw) | 0, d = dist[i]
        for (let q = 0; q < 4; q++) {
          if (q === 0 ? x === 0 : q === 1 ? x === gw - 1 : q === 2 ? y === 0 : y === gh - 1) continue
          const j = q === 0 ? i - 1 : q === 1 ? i + 1 : q === 2 ? i - gw : i + gw
          if (!inside[j] || done[j]) continue
          const nd = d + cost(q === 0 ? j : q === 1 ? i : q === 2 ? G + j : G + i, i, j)
          if (nd < dist[j]) { dist[j] = nd; from[j] = i; push(nd, j) }
        }
      }
      let s = 0
      for (const i of cells) s += dist[i]
      return (s / Math.max(1, cells.length)) * 1.9 || 1
    }
    const nearest = (x, y) => {
      const i = Math.max(0, Math.min(gh - 1, (y / c) | 0)) * gw + Math.max(0, Math.min(gw - 1, (x / c) | 0))
      if (inside[i]) return i
      let best = cells[0] ?? 0, bd = Infinity
      for (const j of cells) { const dx = (j % gw) * c - x, dy = ((j / gw) | 0) * c - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = j } }
      return best
    }

    const paint = crisp(sdf, SHADE, TONED)
    const skin = new Float32Array(G)
    let n = 0, out = 0, last = clock.nowSeconds(), X = sdf.w * 0.5, Y = sdf.h * 0.5, prevDown = false, src = nearest(X, Y)

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null
      const gx = live ? live.x : sdf.w * (0.5 + 0.26 * Math.sin(t * 0.3)), gy = live ? live.y : sdf.h * (0.5 + 0.28 * Math.sin(t * 0.22 + 0.7))
      const e = live ? Math.min(1, 0.12 * k) : 0.02
      X += (gx - X) * e; Y += (gy - Y) * e
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      if (edge) for (const i of cells) { const dx = (i % gw) * c - live.x, dy = ((i / gw) | 0) * c - live.y, d = Math.hypot(dx, dy) / (Math.min(sdf.w, sdf.h) * 0.2); if (d < 1) slow[i] = Math.min(1.2, slow[i] + 0.7 * k * Math.sin(d * Math.PI)) }
      if (n % 5 === 0) {
        for (const i of cells) slow[i] *= 0.96
        src = nearest(X, Y)
        const r = solve(src, t)
        reach = n ? reach + (r - reach) * 0.1 : r
        use.fill(0)
        for (let q = 0; q < Math.min(ends.length, num(params, 'roads', 80)); q++) for (let i = ends[q], s = 0; i >= 0 && s < G; i = from[i], s++) use[i]++
        for (const i of cells) if (use[i] > 0) road[i] = from[i]
      }
      const ease = n ? 0.1 : 1
      n++
      for (const i of cells) { soft[i] += (Math.min(dist[i], reach * 3) - soft[i]) * ease; glow[i] += ((use[i] > 0 ? Math.min(1, 0.25 + use[i] / 14) : 0) - glow[i]) * ease }

      out += dt * num(params, 'sweepSpd', 1.4) * 0.6
      /* the rock round a form takes the time of the cell beside it, so no ring bends at the edge */
      skin.set(soft)
      for (let i = 0; i < G; i++) if (!inside[i]) { const q = inside[i - 1] ? i - 1 : inside[i + 1] ? i + 1 : inside[i - gw] ? i - gw : inside[i + gw] ? i + gw : -1; if (q >= 0) skin[i] = soft[q] }
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [skin], w: gw, h: gh, span: [sdf.w / c, sdf.h / c], off: [-0.5, -0.5], set: { uRings: num(params, 'rings', 5) / reach, uOut: out % 1 } })
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)

      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      for (let q = 0; q < 4; q++) {
        ctx.strokeStyle = pc('fg', 0.25 + q * 0.25)
        ctx.lineWidth = (2 + q * 1.7) * U
        ctx.beginPath()
        for (const i of cells) {
          const g = glow[i], p = road[i]
          if (p < 0 || g < 0.06 || Math.min(3, (g * 4) | 0) !== q) continue
          ctx.moveTo(((i % gw) + 0.5) * kx, (((i / gw) | 0) + 0.5) * ky); ctx.lineTo(((p % gw) + 0.5) * kx, (((p / gw) | 0) + 0.5) * ky)
        }
        ctx.stroke()
      }
      ctx.fillStyle = pc('accent', 1)
      ctx.beginPath()
      ctx.arc(((src % gw) + 0.5) * kx, (((src / gw) | 0) + 0.5) * ky, 13 * U, 0, 6.2832)
      ctx.fill()
    })
  },
}
