// Run and tumble (Cates & Tailleur 2015): a bacterium swims dead straight, stops, spins to a random heading, and
// goes again. The tumble rate is the only thing it steers with: lower while the food gets stronger (chemotaxis),
// higher in a crowd (quorum), so colonies stall where food and company meet and come apart when it moves on.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, sdfGrad, pc } from '../common.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 50, max: 900, default: 180, step: 10, label: 'bacteria' },
  { key: 'v0', type: 'range', min: 0.5, max: 6, default: 2.6, step: 0.1, label: 'run speed' },
  { key: 'lambda', type: 'range', min: 0.005, max: 0.1, default: 0.03, step: 0.005, label: 'tumble rate' },
  { key: 'rhoQS', type: 'range', min: 0.5, max: 10, default: 3, step: 0.5, label: 'quorum threshold' },
  { key: 'taxis', type: 'range', min: 0, max: 1, default: 0.7, step: 0.05, label: 'food sense' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const MAXN = 900, V = 4

export const r2_act_05_runtumble = {
  id: 'r2-act-05-runtumble',
  name: 'Run and tumble',
  repo: 'Cates & Tailleur Annu. Rev. Condens. Matter 6 219 (2015)',
  summary: 'Bacteria run straight, stop and spin to a new heading. Food makes them tumble less, a crowd makes them tumble more, so kinked paths knot into colonies and come loose again. The pointer is food, a press scares everyone off.',
  helps: 'Paths kink at the walls, so the edge of the form is drawn by the turns.',
  params: PARAMS,
  live: ['N', 'v0', 'lambda', 'rhoQS', 'taxis', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, pointer, clock }) {
    const sx = W / sdf.w, sy = H / sdf.h, U = Math.min(W, H) / 768, D = Math.min(sdf.w, sdf.h)
    const x = new Float32Array(MAXN), y = new Float32Array(MAXN), a = new Float32Array(MAXN), stop = new Float32Array(MAXN), scare = new Float32Array(MAXN)
    const vx = new Float32Array(MAXN * V), vy = new Float32Array(MAXN * V), top = new Uint8Array(MAXN)
    const C = D / 16, gw = Math.ceil(sdf.w / C) + 1, gh = Math.ceil(sdf.h / C) + 1, dens = new Float32Array(gw * gh)
    const at = (px, py) => Math.max(0, Math.min(gh - 1, (py / C) | 0)) * gw + Math.max(0, Math.min(gw - 1, (px / C) | 0))
    const kink = (i) => { top[i] = (top[i] + 1) % V; vx[i * V + top[i]] = x[i]; vy[i * V + top[i]] = y[i] }
    for (let i = 0; i < MAXN; i++) {
      const p = sampleInside(sdf, rng)
      x[i] = p[0]; y[i] = p[1]; a[i] = rng() * Math.PI * 2
      for (let j = 0; j < V; j++) kink(i)
    }
    let prevDown = false

    function step() {
      const N = Math.min(MAXN, num(params, 'N', 180)), v0 = num(params, 'v0', 2.6), lam = num(params, 'lambda', 0.03)
      const rho = num(params, 'rhoQS', 3), taxis = num(params, 'taxis', 0.7), k = num(params, 'interact', 1)
      const live = k > 0 && pointer ? pointer() : null, t = clock.nowSeconds()
      // with no hand the food drifts on its own round
      const fx = live ? live.x : sdf.w * (0.5 + 0.33 * Math.sin(t * 0.36 + 0.6)), fy = live ? live.y : sdf.h * (0.5 + 0.35 * Math.sin(t * 0.51))
      const down = !!(live && live.down), edge = down && !prevDown
      prevDown = down
      dens.fill(0)
      for (let i = 0; i < N; i++) dens[at(x[i], y[i])]++
      const pull = Math.min(0.92, taxis * (live ? 0.7 + 0.4 * k : 0.8))
      for (let i = 0; i < N; i++) {
        const dx = fx - x[i], dy = fy - y[i], d = Math.hypot(dx, dy) || 1
        if (edge && d < D * 0.42) { kink(i); a[i] = Math.atan2(-dy, -dx) + (rng() - 0.5) * 0.5; stop[i] = 0; scare[i] = 50 + 50 * k }
        if (stop[i] > 0) { stop[i]--; a[i] += 0.55; if (stop[i] <= 0) a[i] = rng() * Math.PI * 2; continue }
        const c = Math.cos(a[i]), s = Math.sin(a[i]), up = (c * dx + s * dy) / d
        const bold = scare[i] > 0
        if (bold) scare[i]--
        const crowd = dens[at(x[i], y[i])]
        const rate = bold ? 0 : lam * (1 - pull * up) * (1 + (crowd / rho) * 0.35)
        if (rng() < rate) { kink(i); stop[i] = 9 + rng() * 9; continue }
        const v = v0 * (bold ? 2.1 : 1), nx = x[i] + c * v, ny = y[i] + s * v
        if (sdf.sample(nx, ny) < -4) { x[i] = nx; y[i] = ny } else {
          const [gx, gy] = sdfGrad(sdf, x[i], y[i]), m = Math.hypot(gx, gy) || 1
          kink(i)
          a[i] = Math.atan2(-gy, -gx) + (rng() - 0.5) * 2.4
          x[i] -= (gx / m) * v0 * 0.6; y[i] -= (gy / m) * v0 * 0.6
          if (sdf.sample(x[i], y[i]) >= 0) { const p = sampleInside(sdf, rng); x[i] = p[0]; y[i] = p[1]; for (let j = 0; j < V; j++) kink(i) }
        }
      }
      return N
    }
    for (let n = 0; n < 200; n++) step()

    return wrapLoop(() => {
      const N = step()
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      for (let q = V - 1; q >= 0; q--) {
        ctx.strokeStyle = q > 1 ? pc('dim', 0.2 - (q - 2) * 0.1) : pc('accent', 1 - q * 0.35)
        ctx.lineWidth = (5 - q * 0.6) * U
        ctx.beginPath()
        for (let i = 0; i < N; i++) {
          const o = i * V, p = o + ((top[i] - q + V) % V)
          if (q) { const n = o + ((top[i] - q + 1 + V) % V); ctx.moveTo(vx[n] * sx, vy[n] * sy) } else ctx.moveTo(x[i] * sx, y[i] * sy)
          ctx.lineTo(vx[p] * sx, vy[p] * sy)
        }
        ctx.stroke()
      }
      const len = 11 * U
      for (let q = 0; q < 2; q++) {
        ctx.strokeStyle = q ? pc('warm', 1) : pc('fg', 1)
        ctx.lineWidth = 11 * U
        ctx.beginPath()
        for (let i = 0; i < N; i++) {
          if ((stop[i] > 0 ? 1 : 0) !== q) continue
          const c = Math.cos(a[i]) * len, s = Math.sin(a[i]) * len
          ctx.moveTo(x[i] * sx - c, y[i] * sy - s); ctx.lineTo(x[i] * sx + c, y[i] * sy + s)
        }
        ctx.stroke()
      }
    })
  },
}
