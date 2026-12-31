// Scalar wave equation by explicit leapfrog on a Yee-style grid: next = 2 now -
// past + c^2 lap(now), zero at the walls so they reflect with a flip. The sources
// travel, so their rings bunch ahead and stretch behind. Printed in two flat inks,
// crest and trough, instead of shaded.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, sdfGrad, stampGrid, pc } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 100, max: 240, default: 200, step: 20, label: 'grid resolution' },
  { key: 'c', type: 'range', min: 0.2, max: 0.6, default: 0.44, step: 0.02, label: 'wave speed' },
  { key: 'damp', type: 'range', min: 0, max: 0.02, default: 0.006, step: 0.001, label: 'damping' },
  { key: 'freq', type: 'range', min: 0.01, max: 0.08, default: 0.03, step: 0.005, label: 'source pitch' },
  { key: 'srcs', type: 'int', min: 1, max: 4, default: 2, step: 1, label: 'sources' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING,
]
const TAU = Math.PI * 2, SUB = 3, SMAX = 4

// crests in one flat colour, troughs in the other
const SHADE = `
uniform float uGain;
vec4 shade(vec2 uv, vec2 at) { float v = field(uF0, at) * uGain; return vec4(v > 0.0 ? uAccent : uDim, over(0.4, abs(v))); }`

export const r2_wave_05_fdtd_ripple = {
  id: 'r2-wave-05-fdtd-ripple',
  name: 'Ripple tank',
  repo: 'Strang MIT 18.086, Beltoforion',
  summary: 'Explicit leapfrog solver for the scalar wave equation. Travelling point sources send out rings that bunch ahead of them and stretch behind, fold back faintly from the walls and interfere; crests and troughs print as two flat inks.',
  helps: 'The letter is the cavity: the rings fold back from its walls and the fringes spell its outline.',
  params: PARAMS,
  live: ['c', 'damp', 'freq', 'srcs', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const w = num(params, 'res', 200) + 2, h = Math.round((w - 2) * (H / W)) + 2, size = w * h
    const gx = sdf.w / (w - 2), gy = sdf.h / (h - 2)
    let past = new Float32Array(size), now = new Float32Array(size), next = new Float32Array(size)
    const mask = new Uint8Array(size)
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) mask[y * w + x] = sdf.sample((x - 0.5) * gx, (y - 0.5) * gy) < 0 ? 1 : 0
    // a soft rim takes most of a wave before the wall, or the echoes bury the rings
    const rim = new Float32Array(size)
    for (let n = 0; n < size; n++) if (mask[n]) { const d = Math.max(0, 1 + sdf.sample(((n % w) - 0.5) * gx, (((n / w) | 0) - 0.5) * gy) / (Math.min(sdf.w, sdf.h) * 0.07)); rim[n] = d * d * 0.16 }
    const src = Array.from({ length: SMAX }, () => { const p = sampleInside(sdf, rng), a = rng() * TAU; return { x: p[0] / gx, y: p[1] / gy, a, turn: rng() < 0.5 ? 1 : -1, ph: rng() * TAU } })
    let ph = 0, hx = -1, hy = -1, str = 0, prevDown = false
    const poke = (x, y, amp) => { const n = (y | 0) * w + (x | 0); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = n + j * w + i; if (q > 0 && q < size && mask[q]) now[q] += amp * (i || j ? 0.5 : 1) } }

    const tick = () => {
      const c = num(params, 'c', 0.44), damp = num(params, 'damp', 0.006), f = num(params, 'freq', 0.03) * TAU, S = Math.min(SMAX, num(params, 'srcs', 2))
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      // the hand is a source of its own; a press drops one heavy ring
      if (ptr) { if (hx < 0) { hx = ptr.x / gx; hy = ptr.y / gy } hx += (ptr.x / gx - hx) * 0.3; hy += (ptr.y / gy - hy) * 0.3 }
      str += ((ptr ? 0.5 * interact : 0) - str) * 0.06
      if (ptr && ptr.down && !prevDown) stampGrid(w, h, { x: hx, y: hy }, w * 0.05, (n, k) => { if (mask[n]) { const q = 5 * Math.min(2, interact) * k * k; now[n] += q; past[n] += q } })
      prevDown = !!(ptr && ptr.down)
      const c2 = c * c
      for (let s = 0; s < SUB; s++) {
        ph += f
        if (ph > TAU) ph -= TAU
        for (let k = 0; k < S; k++) {
          const q = src[k], v = c * 0.3
          q.a += 0.0016 * q.turn
          let X = q.x + Math.cos(q.a) * v, Y = q.y + Math.sin(q.a) * v
          if (sdf.sample((X + Math.cos(q.a) * w * 0.06) * gx, (Y + Math.sin(q.a) * w * 0.06) * gy) < 0 && X > 3 && Y > 3 && X < w - 3 && Y < h - 3) { q.x = X; q.y = Y } else { const g = sdfGrad(sdf, q.x * gx, q.y * gy, 6), b = Math.atan2(-g[1], -g[0]); q.a = b + (rng() - 0.5) * 1.2; if (g[0] || g[1]) { q.x += Math.cos(b) * v; q.y += Math.sin(b) * v } }
          poke(q.x, q.y, Math.sin(ph + q.ph) * 0.5)
        }
        if (str > 0.02) poke(hx, hy, Math.sin(ph) * str)
        for (let y = 1; y < h - 1; y++) for (let n = y * w + 1, e = y * w + w - 1; n < e; n++) {
          if (!mask[n]) continue
          const q = now[n], g = damp + rim[n], z = (2 - g) * q - (1 - g) * past[n] + c2 * (now[n - 1] + now[n + 1] + now[n - w] + now[n + w] - 4 * q)
          next[n] = z > -9 && z < 9 ? z : 0
        }
        const t = past; past = now; now = next; next = t
      }
    }
    for (let k = 0; k < 260; k++) tick()

    const paint = crisp(sdf, SHADE)
    let level = 0.3
    const K = Math.min(W, H) / 540
    return wrapLoop(() => {
      tick()
      let sum = 0, cnt = 1
      for (let n = 0; n < size; n += 5) if (mask[n]) { sum += now[n] * now[n]; cnt++ }
      level += (Math.max(0.02, Math.sqrt(sum / cnt)) - level) * 0.05
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [now], w, h, pad: 1, set: { uGain: 1 / level } })
      strokeOutline(ctx, sdf, W, H)
      ctx.fillStyle = pc('fg', 1)
      ctx.beginPath()
      const S = Math.min(SMAX, num(params, 'srcs', 2)), sx = W / (w - 2), sy = H / (h - 2), r = 7 * K
      for (let k = 0; k < S; k++) { const x = (src[k].x - 0.5) * sx, y = (src[k].y - 0.5) * sy; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU) }
      ctx.fill()
    })
  },
}
