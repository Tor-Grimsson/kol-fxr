// NoiseNCA: a texture automaton started from noise everywhere, so it has no seed and no front, and written with an explicit
// cell size h. Perception is the usual bank, Sobel x and y over h and the Laplacian over h squared; change h and the same
// rule paints the same texture at another scale. Here h varies over the frame, and the hand is a lens that sets it.
// The three channel update is hand written: a saturating pattern former u, its inhibitor v, and a stream s whose turned
// gradient carries both, so the marbling never stops folding.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 80, max: 180, default: 120, step: 10, label: 'grid' },
  { key: 'speed', type: 'int', min: 1, max: 12, default: 7, step: 1, label: 'steps per frame' },
  { key: 'scale', type: 'range', min: 0.5, max: 1.3, default: 0.9, step: 0.05, label: 'texture scale' },
  { key: 'range', type: 'range', min: 0, max: 1, default: 0.6, step: 0.05, label: 'scale spread' },
  { key: 'fold', type: 'range', min: 0, max: 3, default: 1.5, step: 0.1, label: 'folding' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING,
]

// four flat inks: the pattern former picks the pair, the stream picks which of the two
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float p = clamp(field(uF0, at) * 4.0 + 0.5, 0.0, 1.0), q = clamp(field(uF1, at) * 2.67 + 0.5, 0.0, 1.0);
  return vec4(mix(mix(uBg, uDim, q), mix(uWarm, uFg, q), p), 1.0);
}`

export const r2_nca_02_noisenca = {
  id: 'r2-nca-02-noisenca',
  name: 'NoiseNCA',
  repo: 'Pajouheshgar et al. ALIFE 2024',
  summary: 'A three channel cellular automaton started from noise, with Sobel and Laplacian perception divided by the cell size. One rule, any scale: fine marbling in one place, broad in another, always folding.',
  helps: 'It fills everywhere at once, and the hand is a magnifier.',
  params: PARAMS,
  live: ['speed', 'scale', 'range', 'fold', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(2.2, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const k = (num(params, 'res', 120) * fine) / Math.max(sdf.w, sdf.h)
    const gw = Math.max(8, Math.round(sdf.w * k)), gh = Math.max(8, Math.round(sdf.h * k)), N = gw * gh, S = Math.max(gw, gh)
    const U = new Float32Array(N), V = new Float32Array(N), Q = new Float32Array(N), U2 = new Float32Array(N), V2 = new Float32Array(N), Q2 = new Float32Array(N), I2 = new Float32Array(N).fill(1), T = new Float32Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x
      if (sdf.sample((x + 0.5) / k, (y + 0.5) / k) < 0) { cells[n++] = i; U[i] = (rng() - 0.5) * 1.2; V[i] = (rng() - 0.5) * 0.2; Q[i] = (rng() - 0.5) * 0.4 }
    }
    cells = cells.slice(0, n)

    let hx = 0, hy = 0, hs = 0
    const p1 = rng() * 6, p2 = rng() * 6
    /* I2 is 1 / h^2, h being the cell size: the zoom, squared */
    function sizes(t, scale, range) {
      const r2 = S * S * 0.035
      for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) {
        const w = Math.sin((x / S) * 4 + p1 + t * 0.13) * Math.sin((y / S) * 3.4 + p2 - t * 0.1), dx = x - hx, dy = y - hy
        let z = scale * Math.exp(w * range * 0.75) + hs * Math.exp(-(dx * dx + dy * dy) / r2)
        z = z < 0.45 ? 0.45 : z > 1.35 ? 1.35 : z
        I2[i] = z * z
        T[i] = 0.5 * Math.sin((x / S) * 9 + p2 + t * 0.31 + 1.2 * Math.sin((y / S) * 6 - t * 0.17)) * Math.sin((y / S) * 8 + p1 - t * 0.23)
      }
    }
    const DT = 0.03
    function step(fold) {
      for (let c = 0; c < n; c++) {
        const i = cells[c], u = U[i], v = V[i], q = Q[i], m = 1.1 * I2[i], h = Math.sqrt(I2[i])
        const ul = U[i - 1], ur = U[i + 1], uu = U[i - gw], ud = U[i + gw], vl = V[i - 1], vr = V[i + 1], vu = V[i - gw], vd = V[i + gw]
        /* the stream's gradient, turned a quarter: a flow with no sources */
        const sx = (Q[i + gw] - Q[i - gw]) * fold * h * 2.2, sy = (Q[i - 1] - Q[i + 1]) * fold * h * 2.2
        const lu = ul + ur + uu + ud - 4 * u, lv = vl + vr + vu + vd - 4 * v, lq = Q[i - 1] + Q[i + 1] + Q[i - gw] + Q[i + gw] - 4 * q
        const un = u + DT * (m * 0.35 * lu + u - u * u * u - v + 0.03 - (sx * (ur - ul) + sy * (ud - uu)) * h)
        const vn = v + DT * (m * 3.6 * lv + 2.2 * (u - 0.55 * v) - (sx * (vr - vl) + sy * (vd - vu)) * h * 0.5)
        const qn = q + DT * (m * 2.5 * lq + 0.8 * (q - q * q * q) + T[i] + 0.4 * u)
        U2[i] = un > 2 ? 2 : un > -2 ? un : -2; V2[i] = vn > 2 ? 2 : vn > -2 ? vn : -2; Q2[i] = qn > 2 ? 2 : qn > -2 ? qn : -2
      }
      for (let c = 0; c < n; c++) { const i = cells[c]; U[i] = U2[i]; V[i] = V2[i]; Q[i] = Q2[i] }
    }
    hx = gw / 2; hy = gh / 2
    sizes(0, num(params, 'scale', 0.9), num(params, 'range', 0.6))
    for (let it = 0; it < 500; it++) step(num(params, 'fold', 1.5))

    const paint = crisp(sdf, SHADE)
    let prevDown = false, frame = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      hx = ptr ? ptr.x * k : gw * (0.5 + 0.36 * Math.sin(t * 0.36)); hy = ptr ? ptr.y * k : gh * (0.5 + 0.38 * Math.cos(t * 0.27))
      hs += ((ptr ? 0.45 * interact : 0.3) - hs) * 0.08
      if (down && !prevDown) {
        /* a press throws fresh noise in: the texture has to find itself again */
        const r = S * (0.12 + 0.08 * interact)
        for (const i of cells) if (Math.hypot((i % gw) - hx, ((i / gw) | 0) - hy) < r) { U[i] = (rng() - 0.5) * 2.4; V[i] = 0; Q[i] = (rng() - 0.5) * 1.5 }
      }
      prevDown = down
      if (frame++ % 3 === 0) sizes(t, num(params, 'scale', 0.9), num(params, 'range', 0.6))
      const steps = num(params, 'speed', 7), fold = num(params, 'fold', 1.5)
      for (let it = 0; it < steps; it++) step(fold)

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [U, Q], w: gw, h: gh })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
