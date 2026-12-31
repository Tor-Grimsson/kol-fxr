/* Node graph: circles thrown into the form, each as large as the room it lands in, so a new one touches a neighbour and
   the two are joined. A circle lives a while, shrinks and leaves room for the next, so the net is never finished. */
import { num } from '../knobs.js'
import { clear, pc, sampleInside, strokeOutline, wrapLoop } from '../common.js'

const PARAMS = [
  { key: 'minR', type: 'range', min: 6, max: 40, step: 1, default: 12, label: 'smallest circle' },
  { key: 'maxR', type: 'range', min: 40, max: 200, step: 5, default: 100, label: 'largest circle' },
  { key: 'padding', type: 'range', min: 0, max: 20, step: 1, default: 4, label: 'padding' },
  { key: 'rate', type: 'range', min: 1, max: 12, step: 1, default: 4, label: 'new circles' },
  { key: 'life', type: 'range', min: 4, max: 40, step: 1, default: 16, label: 'life in seconds' },
  { key: 'spokes', type: 'range', min: 4, max: 60, step: 1, default: 28, label: 'spokes' },
  { key: 'spin', type: 'range', min: 0, max: 2, step: 0.1, default: 0.4, label: 'spoke spin' },
  { key: 'size', type: 'range', min: 0.4, max: 3, step: 0.1, default: 1, label: 'dot size' },
  { key: 'show', type: 'select', options: ['all', 'net only', 'circles only'], default: 'all', label: 'show' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const MAX = 420, GROW = 50, TAU = Math.PI * 2
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3)

export const r2_net_06_node_graph = {
  id: 'r2-net-06-node-graph',
  name: 'Node graph',
  repo: 'kol-lofi-ani, its node graph; after the packed letters of David Jonathan Johnston',
  summary: 'Circles are thrown into the form, each as large as the room it finds. Where two touch, an edge joins them.',
  params: PARAMS,
  sub: 'Pattern & Signal',
  live: PARAMS.map((p) => p.key),
  init({ ctx, sdf, W, H, rng, params, pointer }) {
    const sx = W / sdf.w, sy = H / sdf.h, short = Math.min(sdf.w, sdf.h)
    /* a circle's place, full radius, age in steps, the age it leaves at, and its turn; r 0 is a free row */
    const X = new Float32Array(MAX), Y = new Float32Array(MAX), R = new Float32Array(MAX), age = new Float32Array(MAX), end = new Float32Array(MAX), way = new Float32Array(MAX), now = new Float32Array(MAX)
    let clock = 0, prevDown = false

    /* the pointer's place breaks the net into small circles: the largest one allowed at a place */
    const capAt = (x, y, at, reach, maxR, minR, pull) => {
      if (!at) return maxR
      const d = Math.hypot(x - at.x, y - at.y) / reach
      return d >= 1 ? maxR : Math.max(minR, maxR * (1 - pull * (1 - d)))
    }
    const idle = { x: 0, y: 0 }

    const advance = (minR, maxR, pad) => {
      clock++
      const interact = num(params, 'interact', 1), ptr = interact > 0 && pointer ? pointer() : null
      idle.x = sdf.w * (0.5 + 0.34 * Math.sin(clock * 0.0041)); idle.y = sdf.h * (0.5 + 0.34 * Math.sin(clock * 0.0057 + 1))
      const at = ptr ?? idle, reach = short * (ptr ? 0.2 + 0.12 * interact : 0.26), pull = ptr ? Math.min(0.95, 0.55 + 0.4 * interact) : 0.6
      const press = !!ptr?.down && !prevDown
      prevDown = !!ptr?.down

      let free = -1
      for (let i = 0; i < MAX; i++) {
        if (!R[i]) { if (free < 0) free = i; continue }
        age[i]++
        const near = Math.hypot(X[i] - at.x, Y[i] - at.y)
        if (press && near < reach * 1.8) end[i] = Math.min(end[i], age[i] + GROW * 0.5 + near * 0.05)
        else if (R[i] > capAt(X[i], Y[i], at, reach, maxR, minR, pull) * 1.35) end[i] = Math.min(end[i], age[i] + GROW)
        if (age[i] >= end[i]) R[i] = 0
        now[i] = R[i] * ease(age[i] / GROW) * ease((end[i] - age[i]) / GROW)
      }

      const throws = Math.round(num(params, 'rate', 4)) * 6, life = num(params, 'life', 16) * 60
      for (let k = 0; k < throws && free >= 0; k++) {
        const [x, y] = sampleInside(sdf, rng, 24)
        let r = Math.min(-sdf.sample(x, y) - pad, capAt(x, y, at, reach, maxR, minR, pull) * (0.3 + 0.7 * rng()))
        for (let i = 0; i < MAX && r >= minR; i++) if (R[i]) r = Math.min(r, Math.hypot(X[i] - x, Y[i] - y) - R[i] - pad)
        if (r < minR) continue
        X[free] = x; Y[free] = y; R[free] = r; age[free] = 0; now[free] = 0; end[free] = life * (0.6 + 0.8 * rng()); way[free] = rng() * TAU
        while (free < MAX && R[free]) free++
        if (free >= MAX) free = -1
      }
    }

    return wrapLoop(() => {
      const minR = num(params, 'minR', 12), maxR = Math.max(minR, num(params, 'maxR', 100)), pad = num(params, 'padding', 4)
      /* the first picture has its first circles, so a piece that stands still is not an empty frame */
      do advance(minR, maxR, pad); while (clock < GROW)

      const show = params.show ?? 'all'
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const unit = Math.min(W, H) / 700, size = num(params, 'size', 1), dot = 2.4 * unit * size, turn = clock * 0.004 * num(params, 'spin', 0.4), n = num(params, 'spokes', 28)
      const each = (fn) => { for (let i = 0; i < MAX; i++) if (now[i] > 1) fn(i, Math.max(6, Math.round(n * Math.sqrt(now[i] / maxR))), way[i] + (i % 2 ? turn : -turn)) }
      ctx.lineCap = 'round'
      if (show !== 'net only') {
        ctx.strokeStyle = pc('dim', 0.5); ctx.lineWidth = 1.3 * unit; ctx.beginPath()
        each((i, count, a0) => {
          for (let j = 0; j < count; j++) {
            const a = a0 + (j / count) * TAU
            ctx.moveTo(X[i] * sx, Y[i] * sy); ctx.lineTo((X[i] + Math.cos(a) * now[i]) * sx, (Y[i] + Math.sin(a) * now[i]) * sy)
          }
        })
        ctx.stroke()
      }
      if (show !== 'circles only') {
        ctx.strokeStyle = pc('fg', 0.9); ctx.lineWidth = 2.6 * unit; ctx.beginPath()
        for (let i = 0; i < MAX; i++) if (R[i]) for (let j = i + 1; j < MAX; j++) {
          if (!R[j]) continue
          const dx = X[j] - X[i], dy = Y[j] - Y[i], touch = R[i] + R[j] + pad + 6
          if (dx * dx + dy * dy > touch * touch) continue
          /* it follows the circles: out from the elder when both are grown, back before either leaves */
          const f = ease((Math.min(age[i], age[j]) - GROW * 0.7) / 30) * ease((Math.min(end[i] - age[i], end[j] - age[j]) - GROW * 0.3) / 30)
          if (!f) continue
          const a = age[i] >= age[j] ? i : j, s = a === i ? 1 : -1
          ctx.moveTo(X[a] * sx, Y[a] * sy); ctx.lineTo((X[a] + dx * f * s) * sx, (Y[a] + dy * f * s) * sy)
        }
        ctx.stroke()
      }
      if (show !== 'net only') {
        ctx.fillStyle = pc('accent', 1); ctx.beginPath()
        each((i, count, a0) => {
          for (let j = 0; j < count; j++) {
            const a = a0 + (j / count) * TAU, x = (X[i] + Math.cos(a) * now[i]) * sx, y = (Y[i] + Math.sin(a) * now[i]) * sy
            ctx.moveTo(x + dot, y); ctx.arc(x, y, dot, 0, TAU)
          }
        })
        ctx.fill()
      }
      ctx.fillStyle = pc('warm', 1); ctx.beginPath()
      each((i) => { const r = Math.min(dot * 2.4, now[i] * 0.35 * sx); ctx.moveTo(X[i] * sx + r, Y[i] * sy); ctx.arc(X[i] * sx, Y[i] * sy, r, 0, TAU) })
      ctx.fill()
    })
  },
}
