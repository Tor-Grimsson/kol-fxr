// Erdos-Renyi random graph as loose matter. Links join any two nodes with equal chance, pull like springs, and die
// of age; nodes push each other away. While the mean number of links per node is under 1 there are only small
// molecules; as it passes 1 one of them starts to swallow the rest. The mean swings across that line and back.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, sdfGrad, pc } from '../common.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 40, max: 320, default: 190, step: 10, label: 'nodes' },
  { key: 'low', type: 'range', min: 0, max: 1, default: 0.85, step: 0.05, label: 'fewest links per node' },
  { key: 'high', type: 'range', min: 1, max: 3, default: 1.9, step: 0.05, label: 'most links per node' },
  { key: 'edgesPerSec', type: 'range', min: 0.1, max: 3, default: 1, step: 0.1, label: 'swing speed' },
  { key: 'node', type: 'range', min: 0.5, max: 2, default: 1, step: 0.1, label: 'node size' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const MAXE = 1200

export const r2_net_03_er = {
  id: 'r2-net-03-er',
  name: 'Random graph giant',
  repo: 'Erdős & Rényi, Publ. Math. Inst. Hung. 5 (1960)',
  summary: 'Links join nodes at random and pull them together. Under one link per node there are only small molecules, over it one giant swallows the rest; the count swings back and forth across that line. The pointer glues what it touches, a press breaks it up.',
  helps: 'The giant has to fold itself into the form.',
  params: PARAMS,
  live: ['low', 'high', 'edgesPerSec', 'node', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const N = num(params, 'N', 190), sx = W / sdf.w, sy = H / sdf.h, U = Math.min(W, H) / 768, D = Math.min(sdf.w, sdf.h)
    const x = new Float32Array(N), y = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N), deg = new Int32Array(N), up = new Int32Array(N), size = new Int32Array(N), big = new Float32Array(N)
    const ea = new Int32Array(MAXE), eb = new Int32Array(MAXE), age = new Float32Array(MAXE)
    let E = 0, giant = 0, phase = 0.15, last = clock.nowSeconds(), prevDown = false, pop = 0, wx = 0, wy = 0
    for (let i = 0; i < N; i++) { const p = sampleInside(sdf, rng); x[i] = p[0]; y[i] = p[1] }
    const find = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i] } return i }
    const link = (a, b) => { if (a === b || E >= MAXE) return; for (let e = 0; e < E; e++) if ((ea[e] === a && eb[e] === b) || (ea[e] === b && eb[e] === a)) return; ea[E] = a; eb[E] = b; age[E] = 0; E++ }
    // a link has to stay inside the form
    const sees = (a, b) => { for (let q = 1; q < 8; q++) if (sdf.sample(x[a] + ((x[b] - x[a]) * q) / 8, y[a] + ((y[b] - y[a]) * q) / 8) > 2) return false; return true }
    const cut = (e) => { E--; ea[e] = ea[E]; eb[e] = eb[E]; age[e] = age[E] }
    const rest = Math.sqrt((sdf.w * sdf.h) / N) * 0.42

    function step(t, dt) {
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null
      phase += dt * num(params, 'edgesPerSec', 1) * 0.09
      const lo = num(params, 'low', 0.85), hi = num(params, 'high', 1.9), want = ((lo + (hi - lo) * (0.5 - 0.5 * Math.cos(phase * 6.28318))) * N) / 2
      for (let n = 0; n < 2; n++) if (E < want) { const a = (rng() * N) | 0, b = (rng() * N) | 0; if (sees(a, b)) link(a, b) }
      if (E) { const e = (rng() * E) | 0; if (age[e] > 60 && !sees(ea[e], eb[e])) cut(e) }
      if (E > want + 1) { let old = 0; for (let q = 0; q < 6; q++) { const e = (rng() * E) | 0; if (age[e] > age[old]) old = e } cut(old) }
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      if (live) {
        const r = D * 0.17
        if (edge) {
          const R = D * 0.34 * Math.min(1.6, k)
          for (let e = E - 1; e >= 0; e--) if (Math.hypot((x[ea[e]] + x[eb[e]]) / 2 - live.x, (y[ea[e]] + y[eb[e]]) / 2 - live.y) < R) cut(e)
          for (let i = 0; i < N; i++) { const dx = x[i] - live.x, dy = y[i] - live.y, d = Math.hypot(dx, dy) || 1; if (d < R) { vx[i] += (dx / d) * (1 - d / R) * 22 * k; vy[i] += (dy / d) * (1 - d / R) * 22 * k } }
          pop = 1; wx = live.x; wy = live.y
        } else if (!live.down && rng() < 0.25 * k) {
          const a = (rng() * N) | 0, b = (rng() * N) | 0
          if (Math.hypot(x[a] - live.x, y[a] - live.y) < r * 2 && Math.hypot(x[b] - live.x, y[b] - live.y) < r * 2) link(a, b)
        }
        for (let i = 0; i < N; i++) { const dx = live.x - x[i], dy = live.y - y[i], d = Math.hypot(dx, dy); if (d < r * 2 && d > 20) { vx[i] += (dx / d) * 0.16 * k; vy[i] += (dy / d) * 0.16 * k } }
      }
      const push = rest * 0.42, cap = rest * rest * 14
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const dx = x[i] - x[j], dy = y[i] - y[j], d2 = dx * dx + dy * dy + 30
        if (d2 > cap) continue
        const f = push / d2
        vx[i] += dx * f; vy[i] += dy * f; vx[j] -= dx * f; vy[j] -= dy * f
      }
      deg.fill(0); size.fill(0)
      for (let i = 0; i < N; i++) up[i] = i
      for (let e = 0; e < E; e++) {
        const a = ea[e], b = eb[e], dx = x[b] - x[a], dy = y[b] - y[a], d = Math.hypot(dx, dy) || 1
        const f = Math.max(-0.5, Math.min(2.4, (d - rest) * 0.02)) * Math.min(1, age[e] * 0.03)
        vx[a] += (dx / d) * f; vy[a] += (dy / d) * f; vx[b] -= (dx / d) * f; vy[b] -= (dy / d) * f
        deg[a]++; deg[b]++; age[e]++
        const p = find(a), q = find(b)
        if (p !== q) up[p] = q
      }
      giant = 0
      for (let i = 0; i < N; i++) size[find(i)]++
      for (let i = 0; i < N; i++) if (size[i] > size[giant]) giant = i
      for (let i = 0; i < N; i++) {
        const s = Math.sin(i * 7.1 + t * 0.5) * 0.03, c = Math.cos(i * 3.7 + t * 0.4) * 0.03
        vx[i] = Math.max(-16, Math.min(16, (vx[i] + s) * 0.86)) || 0; vy[i] = Math.max(-16, Math.min(16, (vy[i] + c) * 0.86)) || 0
        x[i] = Math.max(1, Math.min(sdf.w - 1, x[i] + vx[i])); y[i] = Math.max(1, Math.min(sdf.h - 1, y[i] + vy[i]))
        const d = sdf.sample(x[i], y[i]) + rest * 0.35
        if (d > 0) { const [gx, gy] = sdfGrad(sdf, x[i], y[i]), m = Math.hypot(gx, gy) || 1, f = Math.min(9, d * 0.4), o = Math.max(0, (vx[i] * gx + vy[i] * gy) / m); vx[i] -= (gx / m) * o; vy[i] -= (gy / m) * o; x[i] -= (gx / m) * f; y[i] -= (gy / m) * f }
        big[i] += ((find(i) === giant ? 1 : 0) - big[i]) * 0.06
      }
    }
    for (let n = 0; n < 200; n++) step(0, 1 / 120)

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      step(t, dt)
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const s = num(params, 'node', 1) * U
      const lines = (test) => { ctx.beginPath(); for (let e = 0; e < E; e++) if (test(e)) { ctx.moveTo(x[ea[e]] * sx, y[ea[e]] * sy); ctx.lineTo(x[eb[e]] * sx, y[eb[e]] * sy) } ctx.stroke() }
      const inG = (e) => big[ea[e]] > 0.5
      // the bodies: links so fat that a molecule reads as one shape
      ctx.lineWidth = 30 * s
      ctx.strokeStyle = pc('dim', 0.08); lines((e) => !inG(e) && age[e] > 30)
      ctx.strokeStyle = pc('warm', 1); ctx.globalAlpha = 0.3; lines((e) => inG(e) && age[e] > 30); ctx.globalAlpha = 1
      ctx.lineWidth = 3.6 * s
      ctx.strokeStyle = pc('dim', 1); lines((e) => !inG(e))
      ctx.strokeStyle = pc('warm', 1); lines(inG)
      ctx.strokeStyle = pc('fg', 0.9); ctx.lineWidth = 3 * s; lines((e) => age[e] < 30)
      for (let q = 0; q < 3; q++) {
        ctx.fillStyle = pc(q === 0 ? 'dim' : q === 1 ? 'fg' : 'warm', 1)
        ctx.beginPath()
        for (let i = 0; i < N; i++) {
          if ((big[i] > 0.5 ? 2 : deg[i] ? 1 : 0) !== q) continue
          const r = (7 + 2.8 * Math.min(5, deg[i])) * s
          ctx.moveTo(x[i] * sx + r, y[i] * sy); ctx.arc(x[i] * sx, y[i] * sy, r, 0, 6.2832)
        }
        ctx.fill()
      }
      if (pop > 0.02) { ctx.strokeStyle = pc('fg', pop); ctx.lineWidth = 8 * U * pop; ctx.beginPath(); ctx.arc(wx * sx, wy * sy, D * sx * 0.4 * (1 - pop) + 1, 0, 6.2832); ctx.stroke(); pop *= 0.94 }
    })
  },
}
