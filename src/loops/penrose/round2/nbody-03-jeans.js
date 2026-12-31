// Jeans instability on a mesh: gas grains lay their mass on a grid, the potential
// is relaxed there (screened Poisson, warm-started), and the grains feel gravity
// against a pressure of cs^2 grad(rho)/rho. Clumps longer than the Jeans length
// win and collapse along filaments. A core that gets dense enough lights a star,
// whose wind clears the cloud so the collapse can begin again.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, sdfGrad, pc } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GLOW } from '../palette.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 600, max: 5000, default: 3000, step: 100, label: 'gas grains' },
  { key: 'G', type: 'range', min: 0.1, max: 2, default: 1, step: 0.1, label: 'gravity' },
  { key: 'cs', type: 'range', min: 0.1, max: 2, default: 0.6, step: 0.1, label: 'sound speed' },
  { key: 'dt', type: 'range', min: 0.2, max: 2, default: 1, step: 0.1, label: 'time step' },
  { key: 'ignite', type: 'range', min: 4, max: 40, default: 9, step: 1, label: 'ignition density' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, GLOW,
]
const TAU = Math.PI * 2, NMAX = 5000, STARS = 10, LIFE = 320

// the gas as a haze: Glow is how strong it and a star's halo are
const SHADE = `
uniform float uHalo;
vec4 shade(vec2 uv, vec2 at) { return vec4(uDim, min(0.92, field(uF0, at) * 0.133 * uHalo)); }`

export const r2_nbody_03_jeans = {
  id: 'r2-nbody-03-jeans',
  name: 'Jeans collapse',
  repo: 'Jeans 1902, Larson 1969',
  summary: 'A near-uniform gas cloud breaks up under its own gravity. Dense patches collapse into filaments and knots while thin ones bounce as sound; a knot that gets dense enough lights a star, and its wind clears the gas for the next collapse.',
  helps: 'Structure at every scale: a web of filaments, bright knots, and hollows around the young stars.',
  params: PARAMS,
  live: ['N', 'G', 'cs', 'dt', 'ignite', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const m = 100 / Math.max(sdf.w, sdf.h), w = Math.max(12, Math.round(sdf.w * m)) + 2, h = Math.max(12, Math.round(sdf.h * m)) + 2, size = w * h
    const isIn = new Uint8Array(size); let area = 1
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (sdf.sample((i - 0.5) / m, (j - 0.5) / m) < 0) { isIn[j * w + i] = 1; area++ }
    const x = new Float32Array(NMAX), y = new Float32Array(NMAX), vx = new Float32Array(NMAX), vy = new Float32Array(NMAX), heat = new Float32Array(NMAX)
    for (let i = 0; i < NMAX; i++) { const p = sampleInside(sdf, rng); x[i] = p[0] * m + 1; y[i] = p[1] * m + 1 }
    // the wall leans on the gas two cells deep, or the clumps settle against it
    const wallX = new Float32Array(size), wallY = new Float32Array(size)
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const n = j * w + i, d = sdf.sample((i - 0.5) / m, (j - 0.5) / m) * m
      if (d < -3) continue
      const g = sdfGrad(sdf, (i - 0.5) / m, (j - 0.5) / m, 6), l = Math.hypot(g[0], g[1]) || 1, k = (0.012 * Math.min(4, d + 3)) / l
      wallX[n] = -g[0] * k; wallY[n] = -g[1] * k
    }
    let rho = new Float32Array(size), soft = new Float32Array(size), pot = new Float32Array(size), fx = new Float32Array(size), fy = new Float32Array(size)
    const star = Array.from({ length: STARS }, () => ({ x: 0, y: 0, age: -1, big: 1 }))
    let prevDown = false, cool = 0

    const light = (X, Y, big) => { let s = star[0]; for (const q of star) if (q.age < 0) { s = q; break } else if (q.age > s.age) s = q; s.x = X; s.y = Y; s.age = 0; s.big = big }
    const tick = () => {
      const N = Math.min(NMAX, num(params, 'N', 3000)), G = num(params, 'G', 1), cs = num(params, 'cs', 0.6), dt = num(params, 'dt', 1)
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null
      rho.fill(0)
      const unit = area / N // mean density 1 whatever the count
      for (let i = 0; i < N; i++) {
        const a = x[i] - 0.5, b = y[i] - 0.5, X = a | 0, Y = b | 0, u = a - X, v = b - Y, n = Y * w + X
        rho[n] += (1 - u) * (1 - v) * unit; rho[n + 1] += u * (1 - v) * unit; rho[n + w] += (1 - u) * v * unit; rho[n + w + 1] += u * v * unit
      }
      // the hand is a mass of its own, idle it is a light one that wanders
      const hx = ptr ? ptr.x * m + 1 : w * (0.5 + 0.33 * Math.sin(t * 0.19)), hy = ptr ? ptr.y * m + 1 : h * (0.5 + 0.33 * Math.cos(t * 0.23))
      { const n = Math.max(1, Math.min(h - 2, hy | 0)) * w + Math.max(1, Math.min(w - 2, hx | 0)); rho[n] += ptr ? 16 * interact : 4 }
      if (ptr && ptr.down && !prevDown) light(hx, hy, 1.5 * Math.min(2, 0.6 + interact * 0.4)) // a press lights a star
      prevDown = !!(ptr && ptr.down)

      let peak = 0, at = -1
      for (let n = w + 1; n < size - w - 1; n++) {
        if (!isIn[n]) { soft[n] = 0; continue }
        const s = (rho[n] * 4 + 2 * (rho[n - 1] + rho[n + 1] + rho[n - w] + rho[n + w]) + rho[n - w - 1] + rho[n - w + 1] + rho[n + w - 1] + rho[n + w + 1]) / 16
        soft[n] = s
        if (s > peak) { peak = s; at = n }
      }
      for (let k = 0; k < 14; k++) for (let j = 1; j < h - 1; j++) for (let n = j * w + 1 + ((j + k) & 1), e = j * w + w - 1; n < e; n += 2)
        pot[n] += 1.7 * ((pot[n - 1] + pot[n + 1] + pot[n - w] + pot[n + w] - (soft[n] - isIn[n])) / 4.05 - pot[n])
      const gk = 0.0005 * G, pk = 0.008 * cs * cs
      for (let n = w + 1; n < size - w - 1; n++) {
        const c = soft[n], q = pk / (0.35 + c), L = isIn[n - 1] ? soft[n - 1] : c + 2, R = isIn[n + 1] ? soft[n + 1] : c + 2, U = isIn[n - w] ? soft[n - w] : c + 2, D = isIn[n + w] ? soft[n + w] : c + 2
        // pressure stiffens in a dense core, or nothing would hold it up
        const st = 1 + c * c * 0.1
        fx[n] = -(pot[n + 1] - pot[n - 1]) * gk - (R - L) * q * st + wallX[n]; fy[n] = -(pot[n + w] - pot[n - w]) * gk - (D - U) * q * st + wallY[n]
      }
      for (const s of star) if (s.age >= 0 && ++s.age > LIFE) s.age = -1
      if (--cool < 0 && peak > num(params, 'ignite', 9) && at > 0) { light((at % w) + 0.5, ((at / w) | 0) + 0.5, 1); cool = 80 }

      for (let i = 0; i < N; i++) {
        const p = x[i] - 0.5, q = y[i] - 0.5, X = p | 0, Y = q | 0, n = Y * w + X, u = p - X, v = q - Y
        const a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, e = u * v
        let ax = fx[n] * a + fx[n + 1] * b + fx[n + w] * c + fx[n + w + 1] * e, ay = fy[n] * a + fy[n + 1] * b + fy[n + w] * c + fy[n + w + 1] * e
        for (const s of star) {
          if (s.age < 0 || s.age > 130) continue
          const dx = x[i] - s.x, dy = y[i] - s.y, d2 = dx * dx + dy * dy, R = 17 * s.big
          if (d2 < R * R && d2 > 0.01) { const d = Math.sqrt(d2), f = 0.014 * s.big * (1 - d / R) * (1 - s.age / 130); ax += (dx / d) * f; ay += (dy / d) * f; heat[i] = Math.min(1, heat[i] + f * 16) }
        }
        heat[i] *= 0.982
        vx[i] = (vx[i] + ax * dt + (rng() - 0.5) * 0.012 * cs) * 0.986; vy[i] = (vy[i] + ay * dt + (rng() - 0.5) * 0.012 * cs) * 0.986
        const sp = Math.hypot(vx[i], vy[i]); if (sp > 0.7) { vx[i] *= 0.7 / sp; vy[i] *= 0.7 / sp }
        const U = x[i] + vx[i] * dt, V = y[i] + vy[i] * dt
        if (U > 1 && V > 1 && U < w - 1.5 && V < h - 1.5 && isIn[(V | 0) * w + (U | 0)]) { x[i] = U; y[i] = V } else { vx[i] *= -0.5; vy[i] *= -0.5; if (!(U === U)) { const p = sampleInside(sdf, rng); x[i] = p[0] * m + 1; y[i] = p[1] * m + 1; vx[i] = vy[i] = 0 } }
      }
    }
    for (let k = 0; k < 260; k++) tick()

    const paint = crisp(sdf, SHADE)
    const sx = W / (w - 2), sy = H / (h - 2), K = Math.min(W, H) / 540
    return wrapLoop(() => {
      tick()
      clear(ctx, W, H)
      const glow = num(params, 'glowAmount', 1)
      paint(ctx, W, H, { fields: [soft], w, h, pad: 1, set: { uHalo: glow } })
      strokeOutline(ctx, sdf, W, H)
      const N = Math.min(NMAX, num(params, 'N', 3000)), r = 3.2 * K
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = c ? pc('warm', 1) : pc('fg', 0.85)
        ctx.beginPath()
        for (let i = 0; i < N; i++) if ((heat[i] > 0.22) === !!c) ctx.rect((x[i] - 1) * sx - r / 2, (y[i] - 1) * sy - r / 2, r, r)
        ctx.fill()
      }
      for (const s of star) {
        if (s.age < 0) continue
        const X = (s.x - 1) * sx, Y = (s.y - 1) * sy, g = Math.min(1, s.age / 8) * Math.min(1, (LIFE - s.age) / 120), R = 11 * s.big * K * g
        if (glow > 0) { ctx.fillStyle = pc('accent', 0.22 * glow); ctx.beginPath(); ctx.arc(X, Y, R * 2.6, 0, TAU); ctx.fill() }
        ctx.fillStyle = pc('accent', 1); ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.fill()
        if (s.age < 90) { ctx.strokeStyle = pc('accent', 0.9 * (1 - s.age / 90)); ctx.lineWidth = 4 * K * (1 - s.age / 90); ctx.beginPath(); ctx.arc(X, Y, (12 + s.age * 1.1) * s.big * K, 0, TAU); ctx.stroke() }
      }
    })
  },
}
