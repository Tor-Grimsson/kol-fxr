// Flow Lenia: matter is never made or lost, it flows. The neighbourhood gives an affinity G(K * A); mass moves up its slope
// and down its own pressure, F = (1 - alpha) grad G - alpha grad A, alpha = (A / limit)^2. Each cell's mass is carried
// along F as a square and dealt out to the four cells it lands on (reintegration tracking), so the sum is exact.
// Drawn as a halftone: the dot is the mass, its colour the speed.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, stampGrid } from '../common.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 64, max: 120, default: 88, step: 8, label: 'grid' },
  { key: 'R', type: 'int', min: 4, max: 12, default: 8, step: 1, label: 'neighbourhood radius' },
  { key: 'mu', type: 'range', min: 0.1, max: 0.5, default: 0.24, step: 0.01, label: 'affinity mean' },
  { key: 'sigma', type: 'range', min: 0.02, max: 0.12, default: 0.05, step: 0.005, label: 'affinity width' },
  { key: 'flow', type: 'range', min: 0.5, max: 6, default: 3, step: 0.1, label: 'flow strength' },
  { key: 'dots', type: 'int', min: 36, max: 72, default: 56, step: 2, label: 'dots across' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_ca_04_flow_lenia = {
  id: 'r2-ca-04-flow-lenia',
  name: 'Flow Lenia',
  repo: 'Plantec et al. 2023, arXiv 2212.07906',
  summary: 'Lenia that conserves mass: matter only flows, toward what its neighbourhood prefers and away from its own crowding, so blobs merge, stretch and split.',
  helps: 'Nothing is created or destroyed, so every gathering empties somewhere else.',
  params: PARAMS,
  live: ['mu', 'sigma', 'flow', 'dots', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const R = num(params, 'R', 8), k = num(params, 'res', 88) / Math.max(sdf.w, sdf.h)
    const iw = Math.max(8, Math.round(sdf.w * k)), ih = Math.max(8, Math.round(sdf.h * k)), S = Math.max(iw, ih)
    const gw = iw + 2 * R, gh = ih + 2 * R, N = gw * gh
    const A = new Float32Array(N), B = new Float32Array(N), G = new Float32Array(N), P = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N), isIn = new Uint8Array(N)
    let cells = new Int32Array(iw * ih), n = 0
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) if (sdf.sample((x + 0.5) / k, (y + 0.5) / k) < 0) { const i = (y + R) * gw + x + R; isIn[i] = 1; cells[n++] = i }
    cells = cells.slice(0, n)
    const off = [], wt = []
    let sum = 0
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const r = Math.hypot(x, y) / R
      if (r > 1) continue
      const v = Math.exp(-((r - 0.55) ** 2) / 0.045)
      if (v > 0.02) { off.push(y * gw + x); wt.push(v); sum += v }
    }
    const O = Int32Array.from(off), Q = Float32Array.from(wt, (v) => v / sum), taps = O.length

    /* mass is laid out in patches, 0.22 a cell on average */
    let total = 0
    const p1 = rng() * 9, p2 = rng() * 9
    for (let c = 0; c < n; c++) { const i = cells[c], x = i % gw, y = (i / gw) | 0; A[i] = Math.max(0, Math.sin(x * 0.21 + p1) * Math.cos(y * 0.17 + p2) + rng() * 0.6); total += A[i] }
    for (let c = 0; c < n; c++) A[cells[c]] *= (0.22 * n) / (total || 1)
    total = 0.22 * n

    const at = { x: 0, y: 0 }
    let hx = 0, hy = 0, pull = 0, blast = 0, bx = 0, by = 0, t = 0
    function step(mu, sigma, flow) {
      const g = -0.5 / (sigma * sigma)
      for (let c = 0; c < n; c++) { const i = cells[c]; let s = 0; for (let j = 0; j < taps; j++) s += Q[j] * A[i + O[j]]; const d = s - mu; G[i] = 2 * Math.exp(d * d * g) - 1 }
      B.fill(0)
      const pr = 1 / (S * 0.22), br = (1 - blast) * S * 0.45 + 2
      for (let c = 0; c < n; c++) {
        const i = cells[c], a = A[i]
        if (a < 1e-4) { B[i] += a; Z[i] *= 0.9; continue }
        const l = isIn[i - 1] ? i - 1 : i, r = isIn[i + 1] ? i + 1 : i, u = isIn[i - gw] ? i - gw : i, d = isIn[i + gw] ? i + gw : i
        const q = Math.min(1, (a / 0.8) * (a / 0.8))
        let fx = (1 - q) * (G[r] - G[l]) * 0.5 - q * (A[r] - A[l]) * 0.5, fy = (1 - q) * (G[d] - G[u]) * 0.5 - q * (A[d] - A[u]) * 0.5
        const x = i % gw, y = (i / gw) | 0
        /* a slow curl keeps the matter travelling when it would settle */
        fx += 0.08 * Math.sin(y * 0.11 + t * 0.5); fy += 0.08 * Math.sin(x * 0.12 - t * 0.4)
        const dx = hx - x, dy = hy - y, h = Math.hypot(dx, dy) + 0.5, w = h * pr
        if (w < 1 && pull) { const e = pull * (1 - w); fx += (dx / h) * e - (dy / h) * e * 0.7; fy += (dy / h) * e + (dx / h) * e * 0.7 }
        if (blast > 0) { const ex = x - bx, ey = y - by, m = Math.hypot(ex, ey) + 0.5, e = Math.max(0, 1 - Math.abs(m - br) / (S * 0.12)) * blast; fx += (ex / m) * e; fy += (ey / m) * e }
        fx *= flow * 0.3; fy *= flow * 0.3
        fx = fx > 0.9 ? 0.9 : fx < -0.9 ? -0.9 : fx; fy = fy > 0.9 ? 0.9 : fy < -0.9 ? -0.9 : fy
        Z[i] += (Math.hypot(fx, fy) - Z[i]) * 0.15
        const X = fx < 0 ? i - 1 : i + 1, sy = fy < 0 ? -gw : gw, wx = Math.abs(fx), wy = Math.abs(fy)
        const m0 = a * (1 - wx) * (1 - wy), m1 = a * wx * (1 - wy), m2 = a * (1 - wx) * wy, m3 = a * wx * wy
        B[i] += m0
        B[isIn[X] ? X : i] += m1; B[isIn[i + sy] ? i + sy : i] += m2; B[isIn[X + sy] ? X + sy : i] += m3
      }
      for (let c = 0; c < n; c++) A[cells[c]] = B[cells[c]]
    }
    for (let it = 0; it < 80; it++) step(num(params, 'mu', 0.24), num(params, 'sigma', 0.05), num(params, 'flow', 3))
    P.set(A)

    let prevDown = false
    const roles = ['accent', 'fg', 'warm']
    return wrapLoop(() => {
      t = clock.nowSeconds()
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      /* the hand gathers mass into a whirl; a press blows it outward */
      hx = R + (ptr ? ptr.x * k : iw * (0.5 + 0.36 * Math.sin(t * 0.41))); hy = R + (ptr ? ptr.y * k : ih * (0.5 + 0.36 * Math.cos(t * 0.33)))
      pull = ptr ? 0.35 * interact : 0.16
      if (down && !prevDown) { blast = 1; bx = hx; by = hy; at.x = hx; at.y = hy; stampGrid(gw, gh, at, S * 0.06, (i) => { Z[i] = 1 }) }
      prevDown = down
      blast = Math.max(0, blast - 0.025)
      step(num(params, 'mu', 0.24), num(params, 'sigma', 0.05), num(params, 'flow', 3))
      for (let c = 0; c < n; c++) {
        const i = cells[c]
        P[i] += ((A[i] * 4 + (A[i - 1] + A[i + 1] + A[i - gw] + A[i + gw]) * 2 + A[i - gw - 1] + A[i - gw + 1] + A[i + gw - 1] + A[i + gw + 1]) / 16 - P[i]) * 0.3
        Y[i] += ((Z[i] * 4 + (Z[i - 1] + Z[i + 1] + Z[i - gw] + Z[i + gw]) * 2 + Z[i - gw - 1] + Z[i - gw + 1] + Z[i + gw - 1] + Z[i + gw + 1]) / 16 - Y[i]) * 0.15
      }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const across = num(params, 'dots', 56), gap = Math.max(W, H) / across, row = gap * 0.866, max = gap * 0.56
      const kx = iw / W, ky = ih / H
      for (let pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pc(roles[pass], 1)
        ctx.beginPath()
        for (let y = row / 2, j = 0; y < H; y += row, j++) for (let x = j % 2 ? gap : gap / 2; x < W; x += gap) {
          const fx = x * kx - 0.5, fy = y * ky - 0.5, x0 = Math.max(0, fx | 0), y0 = Math.max(0, fy | 0), i = (y0 + R) * gw + x0 + R
          if (!isIn[i]) continue
          const ax = fx - x0, ay = fy - y0
          const v = (P[i] * (1 - ax) + P[i + 1] * ax) * (1 - ay) + (P[i + gw] * (1 - ax) + P[i + gw + 1] * ax) * ay
          const z = Y[i]
          if ((z > 0.26 ? 2 : v > 0.55 ? 1 : 0) !== pass) continue
          const r = Math.sqrt(v > 0 ? v : 0) * max
          if (r < gap * 0.09) continue
          const q = r < max * 1.05 ? r : max * 1.05
          ctx.moveTo(x + q, y); ctx.arc(x, y, q, 0, 6.2832)
        }
        ctx.fill()
      }
    })
  },
}
