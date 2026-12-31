// FitzHugh-Nagumo excitable tissue: u' = D lap u + u - u^3/3 - v, v' = eps (u + beta
// - v/2), no flux through the walls. Printed as a halftone: a dot swells with the
// firing u and shrinks to a cool speck while the tissue recovers.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, stampGrid, pc } from '../common.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 80, max: 180, default: 120, step: 20, label: 'grid resolution' },
  { key: 'dots', type: 'int', min: 24, max: 80, default: 46, step: 2, label: 'dots across' },
  { key: 'eps', type: 'range', min: 0.02, max: 0.12, default: 0.08, step: 0.01, label: 'recovery rate' },
  { key: 'beta', type: 'range', min: 0.6, max: 0.9, default: 0.7, step: 0.05, label: 'excitability' },
  { key: 'D', type: 'range', min: 0.2, max: 2, default: 0.6, step: 0.1, label: 'diffusion' },
  { key: 'steps', type: 'int', min: 1, max: 10, default: 6, step: 1, label: 'steps a frame' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, DT = 0.1

export const r2_wave_03_fitzhugh_nagumo = {
  id: 'r2-wave-03-fitzhugh-nagumo',
  name: 'Halftone spirals',
  repo: 'FitzHugh 1961, Scholarpedia',
  summary: 'FitzHugh-Nagumo excitable tissue drawn as a halftone. Broken wavefronts curl into rotating spirals; firing tissue prints as large dots, recovering tissue as specks.',
  helps: 'Narrow strokes channel the fronts lengthwise, open bowls let a spiral turn in full.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['dots', 'eps', 'beta', 'D', 'steps', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const w = num(params, 'res', 120) + 2, h = Math.round((w - 2) * (H / W)) + 2, size = w * h
    const gx = sdf.w / (w - 2), gy = sdf.h / (h - 2)
    let u = new Float32Array(size).fill(-1.2), v = new Float32Array(size).fill(-0.62), u2 = new Float32Array(size)
    const mask = new Uint8Array(size)
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) mask[y * w + x] = sdf.sample((x - 0.5) * gx, (y - 0.5) * gy) < 0 ? 1 : 0
    // a cut front: excited on one side of a line, refractory behind it, so the free end curls
    const cut = (cx, cy, R, a) => {
      const c = Math.cos(a), s = Math.sin(a)
      stampGrid(w, h, { x: cx, y: cy }, R, (n) => {
        if (!mask[n]) return
        const dx = (n % w) - cx, dy = ((n / w) | 0) - cy, p = dx * c + dy * s, q = -dx * s + dy * c
        u[n] = q > 0 && p > 0 && p < R * 0.35 ? 1.8 : -1.2
        v[n] = p < 0 && q > -R * 0.2 ? 1.1 : -0.5
      })
    }
    for (let k = 0; k < 7; k++) { const p = sampleInside(sdf, rng); cut(p[0] / gx, p[1] / gy, w * 0.26, rng() * TAU) }

    const step = () => {
      const eps = num(params, 'eps', 0.08), beta = num(params, 'beta', 0.7), D = num(params, 'D', 0.6)
      for (let y = 1; y < h - 1; y++) for (let n = y * w + 1, e = y * w + w - 1; n < e; n++) {
        if (!mask[n]) continue
        const c = u[n], k = v[n]
        const lap = (mask[n - 1] ? u[n - 1] : c) + (mask[n + 1] ? u[n + 1] : c) + (mask[n - w] ? u[n - w] : c) + (mask[n + w] ? u[n + w] : c) - 4 * c
        const q = c + DT * (D * lap + c - (c * c * c) / 3 - k)
        u2[n] = q > -3 && q < 3 ? q : -1.2
        v[n] = k + DT * eps * (c + beta - 0.5 * k)
      }
      const t = u; u = u2; u2 = t
    }
    for (let k = 0; k < 700; k++) step()

    let prevDown = false, frame = 0, quiet = 0
    return wrapLoop(() => {
      frame++
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null
      const hx = ptr ? ptr.x / gx : w * (0.5 + 0.36 * Math.sin(t * 0.37)), hy = ptr ? ptr.y / gy : h * (0.5 + 0.36 * Math.cos(t * 0.29))
      // the hand is a stimulating electrode; a press cuts the fronts round it, and the loose ends curl
      if (ptr || frame % 150 < 8) stampGrid(w, h, { x: hx, y: hy }, w * (ptr ? 0.03 + 0.02 * interact : 0.04), (n, k) => { if (mask[n] && v[n] < 0.1) u[n] += (1.8 - u[n]) * Math.min(1, k * 0.7) })
      if (ptr && ptr.down && !prevDown) cut(hx, hy, w * 0.17 * Math.min(2, 0.7 + interact * 0.3), rng() * TAU)
      prevDown = !!(ptr && ptr.down)
      const S = num(params, 'steps', 6)
      for (let s = 0; s < S; s++) step()
      let on = 0
      for (let n = 0; n < size; n += 7) if (mask[n] && u[n] > 0) on++
      quiet = on < size / 7 / 50 ? quiet + 1 : 0
      if (quiet > 60) { const p = sampleInside(sdf, rng); cut(p[0] / gx, p[1] / gy, w * 0.26, rng() * TAU); quiet = 0 }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const nd = num(params, 'dots', 46), g = W / nd, gv = g * 0.866, rows = Math.ceil(H / gv)
      for (let pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pass === 0 ? pc('dim', 0.2) : pass === 1 ? pc('warm', 1) : pc('fg', 1)
        ctx.beginPath()
        for (let j = 0; j < rows; j++) {
          const y = (j + 0.5) * gv, cy = Math.min(h - 2, 1 + ((y / H) * (h - 2) | 0))
          for (let i = 0; i <= nd; i++) {
            const x = (i + (j & 1 ? 0.75 : 0.25)) * g, cx = 1 + ((x / W) * (w - 2) | 0)
            if (cx > w - 2) continue
            const n = cy * w + cx
            if (!mask[n]) continue
            const a = u[n], k = v[n]
            const kind = a < -0.2 ? 0 : k < 0.15 ? 2 : 1 // the leading edge fires white, the body warm
            if (kind !== pass) continue
            const r = g * (kind ? 0.26 + 0.27 * Math.min(1, (a + 0.2) / 1.8) : 0.13 + 0.17 * Math.max(0, Math.min(1, (k + 0.6) / 1.6)))
            ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU)
          }
        }
        ctx.fill()
      }
    })
  },
}
