// Complex Ginzburg-Landau: A' = A + (1 + i b1) lap A - (1 + i b3) |A|^2 A, no flux
// through the walls. Phase picks the colour round a closed wheel of the theme's
// roles, with one steep edge a turn so the wavefronts read as contours; the dark
// pits are the defects where the amplitude is zero.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, stampGrid } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 80, max: 200, default: 160, step: 20, label: 'grid resolution' },
  { key: 'b1', type: 'range', min: -3, max: 3, default: -1.4, step: 0.1, label: 'dispersion' },
  { key: 'b3', type: 'range', min: -3, max: 3, default: 0.5, step: 0.1, label: 'frequency shift' },
  { key: 'dt', type: 'range', min: 0.02, max: 0.1, default: 0.07, step: 0.01, label: 'time step' },
  { key: 'steps', type: 'int', min: 1, max: 6, default: 3, step: 1, label: 'steps a frame' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'bg'], [0.28, 'dim'], [0.56, 'fg'], [0.84, 'warm'], [1, 'bg']], ['dim', 'fg', 'warm']),
]
const TAU = Math.PI * 2

// the phase as colour, once round: ground, dim, ink, warm, and dark in the core of a spiral
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float r = field(uF0, at), m = field(uF1, at), a = fract(atan(m, r) / 6.2831853 + 1.0);
  float u = a < 0.84 ? a * (3.0 / 0.84) : 3.0 + (a - 0.84) / 0.16;
  vec3 c = u < 1.0 ? mix(uBg, uDim, u) : u < 2.0 ? mix(uDim, uFg, u - 1.0) : u < 3.0 ? mix(uFg, uWarm, u - 2.0) : mix(uWarm, uBg, u - 3.0);
  return vec4(mix(uBg, c, grade(min(1.0, (r * r + m * m) / 0.55))), 1.0);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('float u = a < 0.84 ? a * (3.0 / 0.84) : 3.0 + (a - 0.84) / 0.16;', '')
  .replace('vec3 c = u < 1.0 ? mix(uBg, uDim, u) : u < 2.0 ? mix(uDim, uFg, u - 1.0) : u < 3.0 ? mix(uFg, uWarm, u - 2.0) : mix(uWarm, uBg, u - 3.0);', 'vec3 c = tone(a);')

export const r2_wave_01_cgle = {
  id: 'r2-wave-01-cgle',
  name: 'Ginzburg-Landau vortices',
  repo: 'Aranson & Kramer 2002',
  summary: 'Complex Ginzburg-Landau equation. The phase drives the colour wheel and the amplitude its brightness; spiral vortices nucleate in pairs, turn, push each other about and annihilate.',
  helps: 'A vortex-gas aquarium that never settles, its bands wrapping around the shape of the letter.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['b1', 'b3', 'dt', 'steps', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const w = num(params, 'res', 160) + 2, h = Math.round((w - 2) * (H / W)) + 2, size = w * h
    const gx = sdf.w / (w - 2), gy = sdf.h / (h - 2)
    let re = new Float32Array(size), im = new Float32Array(size), r2 = new Float32Array(size), i2 = new Float32Array(size)
    const mask = new Uint8Array(size)
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) mask[y * w + x] = sdf.sample((x - 0.5) * gx, (y - 0.5) * gy) < 0 ? 1 : 0
    // turn the phase once round a point: a vortex; two opposite ones make a pair
    const twist = (cx, cy, sgn) => {
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const n = y * w + x
        if (!mask[n]) continue
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 4), c = dx / d, s = (sgn * dy) / d
        const a = re[n], b = im[n]
        re[n] = (a * c - b * s) * k; im[n] = (a * s + b * c) * k
      }
    }
    const pair = (x, y, gap, a) => { twist(x + Math.cos(a) * gap, y + Math.sin(a) * gap, 1); twist(x - Math.cos(a) * gap, y - Math.sin(a) * gap, -1) }
    re.fill(1)
    for (let k = 0; k < 7; k++) { const p = sampleInside(sdf, rng); pair(p[0] / gx, p[1] / gy, 6 + rng() * 14, rng() * TAU) }

    const step = () => {
      const b1 = num(params, 'b1', -1.4), b3 = num(params, 'b3', 0.5)
      const dt = Math.min(num(params, 'dt', 0.07), 0.24 / Math.hypot(1, b1)) // the explicit step's own limit
      for (let y = 1; y < h - 1; y++) for (let n = y * w + 1, e = y * w + w - 1; n < e; n++) {
        if (!mask[n]) continue
        const r = re[n], m = im[n], L = mask[n - 1] ? n - 1 : n, R = mask[n + 1] ? n + 1 : n, U = mask[n - w] ? n - w : n, D = mask[n + w] ? n + w : n
        const lr = re[L] + re[R] + re[U] + re[D] - 4 * r, li = im[L] + im[R] + im[U] + im[D] - 4 * m, q = r * r + m * m
        const a = r + dt * (r + lr - b1 * li - q * (r - b3 * m)), b = m + dt * (m + li + b1 * lr - q * (m + b3 * r))
        r2[n] = a > -3 && a < 3 ? a : 0.1; i2[n] = b > -3 && b < 3 ? b : 0.1
      }
      let t = re; re = r2; r2 = t; t = im; im = i2; i2 = t
    }
    for (let k = 0; k < 500; k++) step()

    const paint = crisp(sdf, SHADE, TONED)
    let prevDown = false, n = 0
    return wrapLoop(() => {
      n++
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null
      const hx = ptr ? ptr.x / gx : w * (0.5 + 0.36 * Math.sin(t * 0.31)), hy = ptr ? ptr.y / gy : h * (0.5 + 0.36 * Math.cos(t * 0.23))
      // the hand winds the phase under it, which sends rings out and drags the spirals; a press nucleates a pair
      const g = ptr ? 0.32 * interact : 0.12
      stampGrid(w, h, { x: hx, y: hy }, w * 0.1, (i, k) => { if (!mask[i]) return; const a = g * k * k, c = Math.cos(a), s = Math.sin(a), r = re[i], m = im[i]; re[i] = r * c - m * s; im[i] = r * s + m * c })
      if (ptr && ptr.down && !prevDown) pair(hx, hy, w * 0.07, rng() * TAU)
      prevDown = !!(ptr && ptr.down)
      if (n % 540 === 0) { const p = sampleInside(sdf, rng); pair(p[0] / gx, p[1] / gy, w * 0.08, rng() * TAU) }
      const S = num(params, 'steps', 3)
      for (let s = 0; s < S; s++) step()

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [re, im], w, h, pad: 1 })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
