// Schnakenberg kinetics under tensor diffusion: u' = a - u + u^2 v + div(D grad u), v' = b - u^2 v + dv lap v.
// D is wide along a direction field and narrow across it, so the Turing pattern can only form ridges that follow the field.
// The field is a fingerprint: the outline's own tangent plus a few whorls that wander. The ridges are pushed out from the
// whorls, so new ones are always being born at a core. Rendered as relief, lit from one side.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 90, max: 200, default: 160, step: 10, label: 'grid' },
  { key: 'speed', type: 'int', min: 2, max: 14, default: 8, step: 1, label: 'reaction rate' },
  { key: 'aniso', type: 'range', min: 1, max: 8, default: 4, step: 0.5, label: 'ridge direction strength' },
  { key: 'a', type: 'range', min: 0.02, max: 0.2, default: 0.1, step: 0.01, label: 'feed' },
  { key: 'b', type: 'range', min: 0.7, max: 1.4, default: 0.9, step: 0.05, label: 'source' },
  { key: 'drift', type: 'range', min: 0, max: 2, default: 1, step: 0.1, label: 'ridge travel' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'bg'], [0.3, 'dim', 0.6], [0.65, 'warm'], [0.72, 'warm'], [1, 'fg']], ['dim', 'warm', 'fg']),
]

// the ridges as relief, lit from the upper left
const SHADE = `
uniform float uStep;
vec4 shade(vec2 uv, vec2 at) {
  float u = field(uF0, at), l = field(uF0, at - vec2(uStep, 0.0)), d = field(uF0, at - vec2(0.0, uStep));
  float v = grade((u - 0.6) * 0.3 + (u - l + u - d) * 1.1);
  vec3 c = mix(uBg, uDim, clamp(v / 0.3, 0.0, 1.0) * 0.6);
  c = mix(c, uWarm, clamp((v - 0.3) / 0.35, 0.0, 1.0));
  return vec4(mix(c, uFg, clamp((v - 0.72) / 0.28, 0.0, 1.0)), 1.0);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec3 c = mix(uBg, uDim, clamp(v / 0.3, 0.0, 1.0) * 0.6);', '')
  .replace('c = mix(c, uWarm, clamp((v - 0.3) / 0.35, 0.0, 1.0));', '')
  .replace('vec4(mix(c, uFg, clamp((v - 0.72) / 0.28, 0.0, 1.0)), 1.0)', 'vec4(tone(v), 1.0)')

export const r2_rd_05_aniso = {
  id: 'r2-rd-05-aniso',
  name: 'Anisotropic Schnakenberg',
  repo: 'Sanderson et al. 2006 + Witkin-Kass 1991',
  summary: 'Schnakenberg Turing patterns under tensor diffusion: ridges follow the outline and a few wandering whorls, like a fingerprint or wood grain.',
  helps: 'The form sculpts its own grain, and the grain keeps re-combing itself.',
  params: PARAMS,
  live: ['speed', 'aniso', 'a', 'b', 'drift', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(2, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const k = (num(params, 'res', 160) * fine) / Math.max(sdf.w, sdf.h)
    const gw = Math.max(8, Math.round(sdf.w * k)), gh = Math.max(8, Math.round(sdf.h * k)), N = gw * gh, S = Math.max(gw, gh)
    const U = new Float32Array(N), V = new Float32Array(N), U2 = new Float32Array(N), V2 = new Float32Array(N)
    const Dxx = new Float32Array(N), Dyy = new Float32Array(N), Dxy = new Float32Array(N), Vx = new Float32Array(N), Vy = new Float32Array(N)
    const E2c = new Float32Array(N), E2s = new Float32Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x, sx = (x + 0.5) / k, sy = (y + 0.5) / k, e = 3 / k, d = sdf.sample(sx, sy) * k
      const gx = sdf.sample(sx + e, sy) - sdf.sample(sx - e, sy), gy = sdf.sample(sx, sy + e) - sdf.sample(sx, sy - e)
      const g2 = gx * gx + gy * gy || 1, w = Math.exp(Math.min(0, d) / (S * 0.07)) * 1.4
      /* the tangent's double angle, strong at the rim and gone inside */
      E2c[i] = ((gy * gy - gx * gx) / g2) * w; E2s[i] = ((-2 * gx * gy) / g2) * w
      U[i] = U2[i] = 0.2; V[i] = V2[i] = 0.35
      if (d < 0 && x > 0 && y > 0 && x < gw - 1 && y < gh - 1) { cells[n++] = i; U[i] = 0.8 + rng() * 0.4; V[i] = 0.9 }
    }
    cells = cells.slice(0, n)

    const whorls = [0, 1, 2].map((j) => ({ x: 0, y: 0, p: rng() * 6.283, sp: 0.16 + 0.07 * j, m: 1 }))
    const place = (t, ptr, interact) => {
      whorls.forEach((w, j) => {
        const hand = ptr && j === 0
        const tx = hand ? ptr.x * k : gw * (0.5 + 0.34 * Math.sin(t * w.sp + w.p + j * 2.1)), ty = hand ? ptr.y * k : gh * (0.5 + 0.38 * Math.cos(t * w.sp * 0.77 + w.p * 1.7 + j * 2.1))
        const e = w.x === 0 && w.y === 0 ? 1 : 0.06
        w.x += (tx - w.x) * e; w.y += (ty - w.y) * e
        w.m += ((hand ? 1 + interact : 1) - w.m) * 0.05
      })
    }
    const s2 = S * S * 0.03
    function comb(r0, r1, aniso, drift) {
      const wide = 0.45 * Math.sqrt(aniso), thin = 0.45 / Math.sqrt(aniso)
      for (let y = r0; y < r1; y++) for (let x = 0; x < gw; x++) {
        const i = y * gw + x
        let c = E2c[i], s = E2s[i], ox = 0, oy = 0
        for (let j = 0; j < 3; j++) {
          const w = whorls[j], dx = x - w.x, dy = y - w.y, r2 = dx * dx + dy * dy + 0.5, m = (w.m * s2) / (r2 + s2)
          c += ((dy * dy - dx * dx) / r2) * m; s += ((-2 * dx * dy) / r2) * m
          const r = Math.sqrt(r2); ox += (dx / r) * m; oy += (dy / r) * m
        }
        const L = Math.hypot(c, s) || 1; c /= L; s /= L
        const mean = (wide + thin) / 2, half = (wide - thin) / 2
        Dxx[i] = mean + half * c; Dyy[i] = mean - half * c; Dxy[i] = half * s
        const o = (0.55 * drift) / Math.max(1, Math.hypot(ox, oy)); Vx[i] = ox * o; Vy[i] = oy * o
      }
    }
    const DV = 7.5, DT = 0.03
    function step(a, b) {
      for (let q = 0; q < n; q++) {
        const i = cells[q], u = U[i], v = V[i], uv = u * u * v
        const l = U[i - 1], r = U[i + 1], t = U[i - gw], d = U[i + gw]
        const du = Dxx[i] * (l + r - 2 * u) + Dyy[i] * (t + d - 2 * u) + 0.5 * Dxy[i] * (U[i + gw + 1] + U[i - gw - 1] - U[i - gw + 1] - U[i + gw - 1])
        const vx = Vx[i] * 0.5, vy = Vy[i] * 0.5
        const un = u + DT * (du + a - u + uv - vx * (r - l) - vy * (d - t))
        const vn = v + DT * (DV * (V[i - 1] + V[i + 1] + V[i - gw] + V[i + gw] - 4 * v) + b - uv - vx * (V[i + 1] - V[i - 1]) - vy * (V[i + gw] - V[i - gw]))
        U2[i] = un > 0 ? (un < 8 ? un : 8) : 0
        V2[i] = vn > 0 ? (vn < 8 ? vn : 8) : 0
      }
      for (let q = 0; q < n; q++) { const i = cells[q]; U[i] = U2[i]; V[i] = V2[i] }
    }
    place(0, null, 0)
    comb(0, gh, num(params, 'aniso', 4), num(params, 'drift', 1))
    for (let it = 0; it < 900; it++) step(num(params, 'a', 0.1), num(params, 'b', 0.9))

    const paint = crisp(sdf, SHADE, TONED)
    let prevDown = false, row = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      if (down && !prevDown) {
        /* a press wipes a disc clean: the ridges close over it from the rim */
        const r = S * 0.13 * (0.6 + 0.4 * interact), hx = ptr.x * k, hy = ptr.y * k
        for (const i of cells) if (Math.hypot((i % gw) - hx, ((i / gw) | 0) - hy) < r) { U[i] = 0.4 + rng() * 0.2; V[i] = 1.6 }
      }
      prevDown = down
      place(t, ptr, interact)
      const rows = Math.ceil(gh / 8), end = Math.min(gh, row + rows)
      comb(row, end, num(params, 'aniso', 4), num(params, 'drift', 1))
      row = end >= gh ? 0 : end

      const steps = num(params, 'speed', 8), a = num(params, 'a', 0.1), b = num(params, 'b', 0.9)
      for (let it = 0; it < steps; it++) step(a, b)

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [U], w: gw, h: gh, set: { uStep: S / 300 } })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
