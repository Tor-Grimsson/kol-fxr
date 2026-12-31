// Roche potential of a circular binary in its own turning frame, separation and
// GM one: phi = -m1/r1 - m2/r2 - rho^2/2. Marching squares draws its level lines,
// and the level through the inner Lagrange point is the figure-eight lobe. Gas
// leaves the donor there and falls ballistically (with Coriolis) into a disc.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'q', type: 'range', min: 0.2, max: 5, default: 0.6, step: 0.1, label: 'mass ratio' },
  { key: 'sep', type: 'range', min: 0.2, max: 0.9, default: 0.45, step: 0.05, label: 'separation' },
  { key: 'contours', type: 'int', min: 4, max: 24, default: 15, step: 1, label: 'level lines' },
  { key: 'streams', type: 'int', min: 0, max: 900, default: 480, step: 20, label: 'stream grains' },
  { key: 'speed', type: 'range', min: 0, max: 3, default: 1, step: 0.1, label: 'orbit speed' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, NMAX = 900

export const r2_nbody_04_roche = {
  id: 'r2-nbody-04-roche',
  name: 'Roche lobes',
  repo: 'Roche 1849, Paczynski 1971',
  summary: 'The effective potential of a close binary as level lines, turning with the pair. The figure-eight through the inner Lagrange point is the Roche lobe; gas spills over at its waist and winds into a disc around the companion.',
  helps: 'Pure field evaluation: the lobe has the topology of a letter with two bowls.',
  params: PARAMS,
  live: ['q', 'sep', 'contours', 'streams', 'speed', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const M = Math.min(sdf.w, sdf.h)
    /* the level lines are cut on a grid: 104 cells at the starting Resolution, finer or coarser with it (plan 120 2.3) */
    const cells = (104 * Math.max(sdf.w, sdf.h)) / 960
    const gw = Math.round((sdf.w / Math.max(sdf.w, sdf.h)) * cells) + 1, gh = Math.round((sdf.h / Math.max(sdf.w, sdf.h)) * cells) + 1
    const cw = sdf.w / (gw - 1), ch = sdf.h / (gh - 1), sx = W / sdf.w, sy = H / sdf.h, K = Math.min(W, H) / 540
    const phi = new Float32Array(gw * gh), isIn = new Uint8Array(gw * gh)
    for (let j = 0; j < gh - 1; j++) for (let i = 0; i < gw - 1; i++) isIn[j * gw + i] = sdf.sample((i + 0.5) * cw, (j + 0.5) * ch) < 0 ? 1 : 0
    // grains live in the turning frame, companion at +x
    const x = new Float32Array(NMAX), y = new Float32Array(NMAX), vx = new Float32Array(NMAX), vy = new Float32Array(NMAX), age = new Int32Array(NMAX)
    for (let i = 0; i < NMAX; i++) age[i] = -((i / NMAX) * 700) | 0
    let ang = 0.7, spin = 0, dist = num(params, 'sep', 0.45), flow = 0, burst = 0, prevDown = false, lastT = clock.nowSeconds(), warm = 700

    const l1 = (m1, m2) => { // the saddle on the axis between the stars
      let lo = -m2 + 0.05, hi = m1 - 0.05
      for (let k = 0; k < 30; k++) { const c = (lo + hi) / 2, a = c + m2, b = m1 - c; if (m1 / (a * a) - m2 / (b * b) - c > 0) lo = c; else hi = c }
      return (lo + hi) / 2
    }
    const gas = (m1, m2, L) => {
      const n = Math.min(NMAX, num(params, 'streams', 480)), dt = 0.012
      for (let i = 0; i < n; i++) {
        if (age[i] < 0) { if (++age[i] === 0) { x[i] = L + 0.015; y[i] = (rng() - 0.5) * 0.03; vx[i] = 0.12 + rng() * 0.05 + burst * 0.35 * rng(); vy[i] = (rng() - 0.5) * (0.04 + burst * 0.5); age[i] = 1 } continue }
        for (let s = 0; s < 2; s++) {
          const ax = x[i] + m2, bx = x[i] - m1, r1 = ax * ax + y[i] * y[i] + 1e-3, r2 = bx * bx + y[i] * y[i] + 1e-3, k1 = m1 / (r1 * Math.sqrt(r1)), k2 = m2 / (r2 * Math.sqrt(r2))
          const fx = -k1 * ax - k2 * bx + x[i] + 2 * vy[i], fy = -k1 * y[i] - k2 * y[i] + y[i] - 2 * vx[i]
          vx[i] += fx * dt; vy[i] += fy * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt
        }
        const bx = x[i] - m1, r = Math.hypot(bx, y[i])
        if (r < 0.3) { // shocks take the radial speed, so the stream closes into a disc
          const ux = bx / r, uy = y[i] / r, vr = (vx[i] * ux + vy[i] * uy) * 0.035
          vx[i] = (vx[i] - ux * vr) * 0.9992; vy[i] = (vy[i] - uy * vr) * 0.9992
        }
        if (++age[i] > 700 || r < 0.035 || !(r < 2.5)) age[i] = -1 - ((rng() * 60) | 0)
      }
    }

    return wrapLoop(() => {
      const t = clock.nowSeconds(), el = Math.min(0.1, Math.max(0, t - lastT)); lastT = t
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      // the companion goes to the hand: direction turns the pair, distance opens it; a press is an outburst
      let want = 0.42 * num(params, 'speed', 1), sep = num(params, 'sep', 0.45) * (1 + 0.07 * Math.sin(t * 0.35))
      if (ptr) {
        const dx = ptr.x - sdf.w / 2, dy = ptr.y - sdf.h / 2, k = Math.min(1, interact)
        let d = Math.atan2(dy, dx) - ang; d -= Math.round(d / TAU) * TAU
        want = want * (1 - k) + d * 2.4 * k
        sep += (Math.max(0.3, Math.min(0.9, (Math.hypot(dx, dy) / M) * 1.5)) - sep) * k
        if (ptr.down && !prevDown) { burst = Math.min(2, interact); for (let i = 0; i < NMAX; i += 2) if (age[i] < 0 || age[i] > 300) age[i] = -1 - ((rng() * 30) | 0) }
      }
      prevDown = !!(ptr && ptr.down)
      burst *= 0.97
      spin += (Math.max(-3, Math.min(3, want)) - spin) * 0.06
      ang += spin * el
      dist += (sep - dist) * 0.05
      const q = num(params, 'q', 0.6) * (1 + 0.25 * Math.sin(t * 0.27)), m2 = q / (1 + q), m1 = 1 - m2, L = l1(m1, m2)
      while (warm > 0) { gas(m1, m2, L); warm-- }
      gas(m1, m2, L)

      const S = dist * M, c = Math.cos(ang), s = Math.sin(ang), mid = (m1 - m2) / 2, cx = sdf.w / 2 - c * mid * S, cy = sdf.h / 2 - s * mid * S // the pair is centred, not its centre of mass
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const X = (i * cw - cx) / S, Y = (j * ch - cy) / S, u = X * c + Y * s, v = -X * s + Y * c
        phi[j * gw + i] = m1 / (Math.hypot(u + m2, v) + 0.02) + m2 / (Math.hypot(u - m1, v) + 0.02) + (u * u + v * v) / 2
      }
      const top = m1 / (L + m2 + 0.02) + m2 / (m1 - L + 0.02) + (L * L) / 2

      const kx = cw * sx, ky = ch * sy
      const line = (lv) => {
        for (let j = 0; j < gh - 1; j++) for (let n = j * gw, e = n + gw - 1; n < e; n++) {
          const a = phi[n] - lv, b = phi[n + 1] - lv, d = phi[n + gw + 1] - lv, g = phi[n + gw] - lv
          const A = a > 0, B = b > 0, D = d > 0, G = g > 0
          if ((A === B && B === D && D === G) || !isIn[n]) continue
          const i = n - j * gw
          let on = false
          if (A !== B) { ctx.moveTo((i + a / (a - b)) * kx, j * ky); on = true }
          if (B !== D) { const X = (i + 1) * kx, Y = (j + b / (b - d)) * ky; if (on) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); on = !on }
          if (D !== G) { const X = (i + g / (g - d)) * kx, Y = (j + 1) * ky; if (on) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); on = !on }
          if (G !== A) ctx.lineTo(i * kx, (j + a / (a - g)) * ky)
        }
      }
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      ctx.lineCap = 'round'
      const nc = num(params, 'contours', 15)
      flow = (flow + el * 0.55) % 1 // the levels sink into the wells
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? pc('fg', 0.8) : pc('dim', 0.2)
        ctx.lineWidth = (pass ? 2.2 : 2) * K
        ctx.beginPath()
        for (let k = 0; k < nc; k++) {
          const f = (k + flow) / nc, lv = top * (0.74 + f * 0.6 + f * f * f * 2.6)
          if ((lv > top) === !!pass) line(lv)
        }
        ctx.stroke()
      }
      ctx.strokeStyle = pc('accent', 1)
      ctx.lineWidth = (4.5 + 4 * burst) * K
      ctx.beginPath(); line(top * 1.002); ctx.stroke()

      const to = (u, v) => [(cx + (u * c - v * s) * S) * sx, (cy + (u * s + v * c) * S) * sy]
      const n = Math.min(NMAX, num(params, 'streams', 480)), r = 2.7 * K
      ctx.fillStyle = pc('warm', 1)
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        if (age[i] <= 0) continue
        const X = (cx + (x[i] * c - y[i] * s) * S) * sx, Y = (cy + (x[i] * s + y[i] * c) * S) * sy
        if (sdf.sample(X / sx, Y / sy) >= 0) continue
        ctx.moveTo(X + r, Y); ctx.arc(X, Y, r, 0, TAU)
      }
      ctx.fill()
      const A = to(-m2, 0), B = to(m1, 0)
      ctx.fillStyle = pc('accent', 1); ctx.beginPath(); ctx.arc(A[0], A[1], S * sx * (0.05 + 0.09 * m1), 0, TAU); ctx.fill()
      ctx.fillStyle = pc('fg', 1); ctx.beginPath(); ctx.arc(B[0], B[1], S * sx * 0.03, 0, TAU); ctx.fill()
    })
  },
}
