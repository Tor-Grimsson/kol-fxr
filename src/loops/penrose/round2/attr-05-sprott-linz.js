// Sprott-Linz jerk flow: x' = y, y' = z, z' = -a z + y^2 - x, by RK4,
// chaotic only for a just above 2.017. Twins start
// a hair apart on one path; a thread joins them at every moment, so the picture is
// the sensitive dependence itself: a single line that opens into a web. When the
// twins have wandered apart long enough they are tied together again.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

const PARAMS = [
  { key: 'a', type: 'range', min: 2.017, max: 2.077, default: 2.02, step: 0.001, label: 'friction' },
  { key: 'dt', type: 'range', min: 0.01, max: 0.1, default: 0.02, step: 0.005, label: 'time step' },
  { key: 'trails', type: 'int', min: 2, max: 6, default: 3, step: 1, label: 'twins' },
  { key: 'tail', type: 'int', min: 200, max: 2000, default: 1100, step: 100, label: 'tail length' },
  { key: 'span', type: 'int', min: 0, max: 60, default: 24, step: 2, label: 'thread span' },
  { key: 'jitter', type: 'range', min: 0.005, max: 0.2, default: 0.03, step: 0.005, label: 'starting gap' },
  { key: 'yaw', type: 'range', min: -180, max: 180, default: 0, step: 1, label: 'view yaw' },
  { key: 'pitch', type: 'range', min: -85, max: 85, default: 0, step: 1, label: 'view pitch' },
  { key: 'dist', type: 'range', min: 0.4, max: 2.5, default: 1, step: 0.05, label: 'view distance' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
// GRAIN is the step the path is worked out and kept at. The time step setting is how far the flow runs each frame:
// at 0.08 it ran three points a frame, which read as a glitch, so it starts at a quarter of that.
const TMAX = 6, LEN = 2000, STEPS = 3, GRAIN = 0.08

export const r2_attr_05_sprott_linz = {
  id: 'r2-attr-05-sprott-linz',
  name: 'Sprott-Linz threads',
  repo: 'Sprott 1997, sprott.physics.wisc.edu/pubs/PAPER229.HTM',
  summary: 'The Sprott-Linz jerk system, among the algebraically simplest chaotic flows. Twin trajectories leave from almost the same point with threads strung between them, so sensitive dependence shows as a line opening into a web.',
  helps: 'Reads as string art: long rolls, straight threads and a curved envelope.',
  params: PARAMS,
  skip: ['resolution'], /* a curve drawn at the layer's own size: the baked size never reaches the picture */
  live: ['a', 'dt', 'trails', 'tail', 'span', 'yaw', 'pitch', 'dist', 'interact'], /* the starting gap ties the twins anew, so it starts the piece over */
  sub: 'Flow & Dynamics',
  cameraKeys: { yaw: 'yaw', pitch: 'pitch', dist: 'dist' }, /* the view is three live settings, so the camera tool turns and zooms it */
  is3d: true,
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const cut = maskOf(sdf)
    const P = new Float32Array(TMAX * LEN * 3), S = new Float64Array(TMAX * 3)
    let head = 0, since = 0
    const tie = (gap) => { for (let k = 1; k < TMAX; k++) for (let c = 0; c < 3; c++) S[k * 3 + c] = S[c] + (k * 0.6 + rng()) * gap * (c === 1 ? -1 : 1) }
    const adv = (a, dt) => {
      const h = dt / 2
      for (let k = 0; k < TMAX; k++) {
        const o = k * 3, x = S[o], y = S[o + 1], z = S[o + 2]
        const az = -a * z + y * y - x
        const y1 = y + h * z, z1 = z + h * az, bz = -a * z1 + y1 * y1 - (x + h * y)
        const y2 = y + h * z1, z2 = z + h * bz, cz = -a * z2 + y2 * y2 - (x + h * y1)
        const y3 = y + dt * z2, z3 = z + dt * cz, dz = -a * z3 + y3 * y3 - (x + dt * y2)
        S[o] = x + (dt / 6) * (y + 2 * y1 + 2 * y2 + y3)
        S[o + 1] = y + (dt / 6) * (z + 2 * z1 + 2 * z2 + z3)
        S[o + 2] = z + (dt / 6) * (az + 2 * bz + 2 * cz + dz)
        if (!(Math.abs(S[o]) + Math.abs(S[o + 1]) + Math.abs(S[o + 2]) < 13)) { // off the basin: back to its sibling, or the origin's side
          const q = k ? 0 : -1
          S[o] = q < 0 ? 0 : S[0] + 0.02 * k; S[o + 1] = q < 0 ? 0 : S[1]; S[o + 2] = q < 0 ? 1 : S[2]
        }
        const q = (k * LEN + head) * 3
        P[q] = S[o]; P[q + 1] = S[o + 1]; P[q + 2] = S[o + 2]
      }
      head = (head + 1) % LEN; since++
    }
    /* the ties of the warm-up follow the starting gap too: 0.05 where the setting starts (plan 120 2.3: it did nothing
       until the threads had run 900 steps) */
    const gap0 = (num(params, 'jitter', 0.03) / 0.03) * 0.05
    S[2] = 1; tie(gap0)
    for (let i = 0; i < 1500; i++) adv(2.02, 0.08)
    tie(gap0); since = 0
    for (let i = 0; i < LEN; i++) { adv(2.02, 0.08); if (since > 900) { tie(gap0); since = 0 } }

    let yaw = 0, off = 0, tip = 0, prevDown = false, lastT = clock.nowSeconds(), due = 0
    let cx = 0, cy = 0, rx = 4, ry = 4
    const X = new Float32Array(TMAX * LEN), Y = new Float32Array(TMAX * LEN), D = Math.min(W, H) / 540
    return wrapLoop(() => {
      const t = clock.nowSeconds(), el = Math.min(0.1, Math.max(0, t - lastT)); lastT = t
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      // the hand turns the web; a press plucks the twins apart on the spot
      off += ((ptr ? (ptr.x / sdf.w - 0.5) * 3 * interact : 0) - off) * 0.05
      tip += ((ptr ? (ptr.y / sdf.h - 0.5) * 1.6 * Math.min(2, interact) : 0.3 * Math.sin(t * 0.21)) - tip) * 0.05
      yaw += el * 0.22
      if (ptr && ptr.down && !prevDown) { tie(0.1 * Math.min(2, interact)); since = 0 }
      prevDown = !!(ptr && ptr.down)
      const T = Math.min(TMAX, num(params, 'trails', 3)), n = Math.min(LEN - 1, num(params, 'tail', 1100))
      due += (STEPS * num(params, 'dt', 0.02)) / GRAIN
      for (; due >= 1; due--) adv(num(params, 'a', 2.02), GRAIN)
      if (since > 900) { tie(num(params, 'jitter', 0.03)); since = 0 }

      // the view: its yaw and pitch add to the turn and the tip the piece has by itself, its distance scales the whole
      const vyaw = (num(params, 'yaw', 0) * Math.PI) / 180, vpitch = (num(params, 'pitch', 0) * Math.PI) / 180, dist = Math.max(0.2, num(params, 'dist', 1))
      const c1 = Math.cos(yaw + off + vyaw), s1 = Math.sin(yaw + off + vyaw), c2 = Math.cos(tip + vpitch), s2 = Math.sin(tip + vpitch)
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9
      for (let k = 0; k < T; k++) for (let i = 1; i <= n; i++) {
        const q = (k * LEN + ((head - i + LEN) % LEN)) * 3, u = P[q] * 0.8, v = P[q + 1] * 1.4, w = P[q + 2]
        const a = u * c1 - w * s1, b = u * s1 + w * c1, e = v * c2 - b * s2, m = k * LEN + i
        X[m] = a; Y[m] = e
        if (a < x0) x0 = a; if (a > x1) x1 = a; if (e < y0) y0 = e; if (e > y1) y1 = e
      }
      cx += ((x0 + x1) / 2 - cx) * 0.12; cy += ((y0 + y1) / 2 - cy) * 0.12
      rx += (Math.max(1, (x1 - x0) / 2) - rx) * 0.12; ry += (Math.max(1, (y1 - y0) / 2) - ry) * 0.12
      const kx = (W * 0.46) / rx / dist, ky = (H * 0.46) / ry / dist

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const span = num(params, 'span', 24)
      const ROLE = ['accent', 'warm', 'dim']
      for (let k = 0; k + 1 < T; k++) for (let g = 2; g >= 0; g--) { // threads, oldest third first
        ctx.strokeStyle = pc(ROLE[k % 3], (ROLE[k % 3] === 'dim' ? 0.2 : 1) * (0.75 - g * 0.24))
        ctx.lineWidth = 1.5 * D
        ctx.beginPath()
        for (let i = 1 + ((n * g) / 3 | 0), e = Math.min(n - span, (n * (g + 1)) / 3); i < e; i += 2) {
          const p = k * LEN + i, q = p + LEN + span
          ctx.moveTo(W / 2 + (X[p] - cx) * kx, H / 2 + (Y[p] - cy) * ky)
          ctx.lineTo(W / 2 + (X[q] - cx) * kx, H / 2 + (Y[q] - cy) * ky)
        }
        ctx.stroke()
      }
      for (let k = 0; k < T; k++) {
        ctx.strokeStyle = pc('fg', k ? 0.55 : 1)
        ctx.lineWidth = (k ? 1.6 : 3) * D
        ctx.beginPath()
        for (let i = 1, e = k ? n : n * 0.6; i < e; i++) {
          const p = k * LEN + i, x = W / 2 + (X[p] - cx) * kx, y = H / 2 + (Y[p] - cy) * ky
          if (i === 1 || Math.abs(X[p] - X[p - 1]) + Math.abs(Y[p] - Y[p - 1]) > 1.2) ctx.moveTo(x, y); else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(cut, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
    })
  },
}
