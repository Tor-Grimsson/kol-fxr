// Oregonator, the two variable model of the Belousov-Zhabotinsky dish (Field & Noyes 1974, Tyson & Fife 1980).
//   eps u' = u(1 - u) - f v (u - q) / (u + q) + D lap u,   v' = u - v
// The u step is linearised so the stiff term can never overshoot: every production over one plus every loss.
// Pacemakers fire rings, a rod stirs the dish, and a ring that is cut curls into a pair of spirals.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, stampGrid } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 120, max: 300, default: 270, step: 30, label: 'grid' },
  { key: 'speed', type: 'int', min: 1, max: 8, default: 5, step: 1, label: 'reaction rate' },
  { key: 'f', type: 'range', min: 0.8, max: 2.6, default: 1.6, step: 0.05, label: 'recovery strength' },
  { key: 'eps', type: 'range', min: 0.02, max: 0.08, default: 0.035, step: 0.005, label: 'front sharpness' },
  { key: 'q', type: 'range', min: 0.002, max: 0.02, default: 0.008, step: 0.001, label: 'excitation threshold' },
  { key: 'pace', type: 'range', min: 0.2, max: 3, default: 1, step: 0.1, label: 'pacemaker rate' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'bg'], [0.4, 'dim', 0.55], [1, 'warm']], ['dim', 'warm']),
]

// the wake glows and cools, the front runs over it
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float u = field(uF0, at), w = grade(min(1.0, field(uF1, at) * 3.3)), front = smoothstep(0.08, 0.3, u);
  vec3 low = mix(uBg, uDim, 0.55), wake = w < 0.4 ? mix(uBg, low, w / 0.4) : mix(low, uWarm, (w - 0.4) / 0.6);
  return vec4(mix(wake, uFg, front), 1.0);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec3 low = mix(uBg, uDim, 0.55), wake = w < 0.4 ? mix(uBg, low, w / 0.4) : mix(low, uWarm, (w - 0.4) / 0.6);', 'vec3 wake = tone(w);')

export const r2_rd_02_oregonator = {
  id: 'r2-rd-02-oregonator',
  name: 'Oregonator BZ reaction',
  repo: 'Field & Noyes 1974 (Belousov-Zhabotinsky)',
  summary: 'The minimal model of the BZ dish: pacemakers send out thin excitation rings with a long glowing wake, and rings that get cut curl into spirals.',
  helps: 'A thinner front than FHN and a photogenic refractory wake. It never comes to rest.',
  params: PARAMS,
  live: ['speed', 'f', 'eps', 'q', 'pace', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const k = num(params, 'res', 270) / Math.max(sdf.w, sdf.h)
    const gw = Math.max(8, Math.round(sdf.w * k)), gh = Math.max(8, Math.round(sdf.h * k)), N = gw * gh
    const U = new Float32Array(N), V = new Float32Array(N), U2 = new Float32Array(N)
    const isIn = new Uint8Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x, d = sdf.sample((x + 0.5) / k, (y + 0.5) / k) * k
      if (d < 0 && x > 0 && y > 0 && x < gw - 1 && y < gh - 1) { isIn[i] = 1; cells[n++] = i }
    }
    cells = cells.slice(0, n)
    const S = Math.max(gw, gh)

    const src = Array.from({ length: 5 }, (_, j) => ({ i: cells[(rng() * n) | 0] ?? 0, next: j * 0.35, every: 1.5 + rng() * 1.6 }))
    const at = { x: 0, y: 0 }
    const excite = (x, y, r) => { at.x = x; at.y = y; stampGrid(gw, gh, at, r, (i) => { if (isIn[i] && V[i] < 0.12) U[i] = 0.8 }) }
    const quench = (x, y, r) => { at.x = x; at.y = y; stampGrid(gw, gh, at, r, (i) => { if (isIn[i]) { U[i] = 0; V[i] = Math.max(V[i], 0.12) } }) }
    /* a broken front with its wake on one side: both ends curl */
    const shear = (cx, cy) => {
      const a = rng() * Math.PI, c = Math.cos(a), s = Math.sin(a), L = S * 0.12
      for (const i of cells) {
        const dx = (i % gw) - cx, dy = ((i / gw) | 0) - cy, p = dx * c + dy * s, q = dy * c - dx * s
        if (Math.abs(p) > L || q < 0 || q > 14) continue
        if (q < 4) { U[i] = 0.8; V[i] = 0 } else { U[i] = 0; V[i] = Math.max(V[i], 0.2 * (1 - (q - 4) / 10) * (1 - Math.abs(p) / L)) }
      }
    }
    for (let j = 0; j < 4; j++) { const i = cells[(rng() * n) | 0] ?? 0; shear(i % gw, (i / gw) | 0) }

    function step(h, dt, D, f, q) {
      for (let c = 0; c < n; c++) {
        const i = cells[c], u = U[i], v = V[i], g = f * v / (u + q)
        U2[i] = (u + h * (u + g * q) + D * (U[i - 1] + U[i + 1] + U[i - gw] + U[i + gw] - 4 * u)) / (1 + h * (u + g))
        V[i] = v + dt * (u - v)
      }
      for (let c = 0; c < n; c++) { const i = cells[c]; U[i] = U2[i] }
    }
    const DT = 0.012, DU = 0.11
    for (let it = 0; it < 260; it++) step(DT / 0.035, DT, DU, 1.6, 0.008)

    const paint = crisp(sdf, SHADE, TONED)
    let prevDown = false, t0 = clock.nowSeconds()

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1), pace = num(params, 'pace', 1)
      const f = num(params, 'f', 1.6), q = num(params, 'q', 0.008), eps = num(params, 'eps', 0.035)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      if (ptr) {
        /* the hand is a hot wire: it starts waves; a press tears the dish open */
        excite(ptr.x * k, ptr.y * k, 3 + 3 * interact)
        if (down && !prevDown) {
          quench(ptr.x * k, ptr.y * k, S * 0.1 * (0.6 + 0.4 * interact))
          for (let j = 0; j < 3; j++) shear(ptr.x * k + (rng() - 0.5) * S * 0.25, ptr.y * k + (rng() - 0.5) * S * 0.25)
        }
      } else if (t % 1.6 < 0.5) quench((0.5 + 0.4 * Math.sin(t * 0.47)) * gw, (0.5 + 0.4 * Math.cos(t * 0.31)) * gh, S * 0.022)
      prevDown = down
      for (const p of src) {
        p.next -= (t - t0) * pace
        if (p.next > 0) continue
        p.next += p.every
        excite(p.i % gw, (p.i / gw) | 0, 5)
        if (rng() < 0.12) p.i = cells[(rng() * n) | 0] ?? 0
      }
      t0 = t

      const steps = num(params, 'speed', 5)
      for (let it = 0; it < steps; it++) step(DT / eps, DT, DU, f, q)

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [U, V], w: gw, h: gh })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
