// Glaberish: Lenia's one growth function split in two, birth for empty cells and survival for full ones, the way Life has
// a B rule and an S rule. A' = (1 - A) birth(K * A) + A survive(K * A), each a bell between -1 and 1.
// Fronts crawl and leave ink behind them. Printed in two passes: the living in flat ink, the residue as an ordered dither.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, stampGrid } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 72, max: 144, default: 120, step: 8, label: 'grid' },
  { key: 'R', type: 'int', min: 4, max: 12, default: 8, step: 1, label: 'neighbourhood radius' },
  { key: 'bmu', type: 'range', min: 0.05, max: 0.4, default: 0.105, step: 0.005, label: 'birth mean' },
  { key: 'bsig', type: 'range', min: 0.01, max: 0.1, default: 0.03, step: 0.005, label: 'birth width' },
  { key: 'smu', type: 'range', min: 0.1, max: 0.6, default: 0.38, step: 0.005, label: 'survival mean' },
  { key: 'ssig', type: 'range', min: 0.01, max: 0.15, default: 0.065, step: 0.005, label: 'survival width' },
  { key: 'dt', type: 'range', min: 0.05, max: 0.5, default: 0.3, step: 0.01, label: 'time step' },
  { key: 'speed', type: 'range', min: 0.05, max: 1, default: 0.15, step: 0.05, label: 'rule rate' },
  { key: 'ink', type: 'range', min: 0.8, max: 0.99, default: 0.93, step: 0.005, label: 'ink left behind' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING,
]

// the living in ink with a warm rim; what they leave behind is a halftone that dries out
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float a = field(uF0, at), s = field(uF1, at) * 1.4;
  vec2 q = mat2(0.7071, 0.7071, -0.7071, 0.7071) * gl_FragCoord.xy / (7.0 * uPx);
  float r = length(fract(q) - 0.5), dot = clamp((sqrt(clamp(s, 0.0, 1.0)) * 0.62 - r) * 7.0 * uPx + 0.5, 0.0, 1.0) * step(0.02, s);
  float body = over(0.2, a), core = over(0.42, a);
  return vec4(mix(mix(uDim, uWarm, body), uFg, core), max(dot, body));
}`

export const r2_ca_05_glaberish = {
  id: 'r2-ca-05-glaberish',
  name: 'Glaberish',
  repo: 'Davis & Bongard 2022, arXiv 2205.10463',
  summary: 'A continuous automaton with separate rules for birth and survival, like the B and S of Life. Its fronts crawl and leave a trail of ink that fades behind them.',
  helps: 'Printed like a two colour riso: flat ink for the living, dither for where they have been.',
  params: PARAMS,
  live: ['bmu', 'bsig', 'smu', 'ssig', 'dt', 'speed', 'ink', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const R = num(params, 'R', 8), k = num(params, 'res', 120) / Math.max(sdf.w, sdf.h)
    const iw = Math.max(8, Math.round(sdf.w * k)), ih = Math.max(8, Math.round(sdf.h * k)), S = Math.max(iw, ih)
    const gw = iw + 2 * R, gh = ih + 2 * R, N = gw * gh
    const A = new Float32Array(N), U = new Float32Array(N), T = new Float32Array(N), isIn = new Uint8Array(N)
    let cells = new Int32Array(iw * ih), n = 0
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) if (sdf.sample((x + 0.5) / k, (y + 0.5) / k) < 0) { const i = (y + R) * gw + x + R; isIn[i] = 1; cells[n++] = i }
    cells = cells.slice(0, n)
    const off = [], wt = []
    let sum = 0
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const r = Math.hypot(x, y) / R
      if (r > 1) continue
      const v = Math.exp(-((r - 0.5) ** 2) / 0.045)
      if (v > 0.02) { off.push(y * gw + x); wt.push(v); sum += v }
    }
    const O = Int32Array.from(off), Q = Float32Array.from(wt, (v) => v / sum), taps = O.length
    const at = { x: 0, y: 0 }
    const blot = (x, y, r) => { at.x = x; at.y = y; stampGrid(gw, gh, at, r, (i, w) => { if (isIn[i]) A[i] = Math.max(A[i], Math.min(1, w * 1.8) * (0.5 + 0.5 * rng())) }) }
    const sow = (m) => { for (let j = 0; j < m; j++) { const i = cells[(rng() * n) | 0] ?? 0; blot(i % gw, (i / gw) | 0, R * (0.6 + rng() * 0.8)) } }
    sow(Math.max(5, Math.round(n / 500)))

    function step(p) {
      for (let c = 0; c < n; c++) { const i = cells[c]; let s = 0; for (let j = 0; j < taps; j++) s += Q[j] * A[i + O[j]]; U[i] = s }
      const bm = num(p, 'bmu', 0.105), bs = -0.5 / num(p, 'bsig', 0.03) ** 2, sm = num(p, 'smu', 0.38), ss = -0.5 / num(p, 'ssig', 0.065) ** 2, dt = num(p, 'dt', 0.3), ink = num(p, 'ink', 0.93)
      let m = 0
      for (let c = 0; c < n; c++) {
        const i = cells[c], a = A[i], u = U[i], x = u - bm, y = u - sm
        const v = a + dt * ((1 - a) * (2 * Math.exp(x * x * bs) - 1) + a * (2 * Math.exp(y * y * ss) - 1))
        A[i] = v > 0 ? (v < 1 ? v : 1) : 0
        T[i] = Math.max(T[i] * ink, A[i])
        m += A[i]
      }
      return m / Math.max(1, n)
    }
    for (let it = 0; it < 120; it++) step(params)

    const now = new Float32Array(iw * ih), ink = new Float32Array(iw * ih)
    const paint = crisp(sdf, SHADE)
    const was = A.slice(), wasT = T.slice()
    let prevDown = false, wait = 0, phase = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      /* the hand inks a line; a press splashes a ring of blots */
      const hx = R + (ptr ? ptr.x * k : iw * (0.5 + 0.42 * Math.sin(t * 0.7))), hy = R + (ptr ? ptr.y * k : ih * (0.5 + 0.42 * Math.sin(t * 0.52 + 0.8)))
      if (ptr || t % 2 < 0.25) blot(hx, hy, R * (ptr ? 0.35 + 0.3 * interact : 0.7))
      if (down && !prevDown) for (let j = 0; j < 9; j++) { const r = S * 0.14 * interact * (0.4 + rng()); blot(hx + Math.cos(j * 0.7) * r, hy + Math.sin(j * 0.7) * r, R * (0.5 + rng())) }
      prevDown = down
      /* the rule takes long strides: the picture walks between two of them */
      phase += num(params, 'speed', 0.15)
      if (phase >= 1) {
        phase %= 1
        was.set(A); wasT.set(T)
        const m = step(params)
        if (m < 0.02 && ++wait > 3) { wait = 0; sow(3) }
        if (m > 0.6) { at.x = hx; at.y = hy; stampGrid(gw, gh, at, S * 0.3, (i, w) => { A[i] *= 1 - w }) }
      }

      for (let y = 0, o = 0; y < ih; y++) for (let x = 0; x < iw; x++, o++) {
        const i = (y + R) * gw + x + R
        now[o] = was[i] + (A[i] - was[i]) * phase; ink[o] = wasT[i] + (T[i] - wasT[i]) * phase
      }
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [now, ink], w: iw, h: ih })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
