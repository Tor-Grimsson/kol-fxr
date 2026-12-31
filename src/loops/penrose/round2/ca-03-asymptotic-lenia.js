// Asymptotic Lenia. Lenia adds a growth and clips the result to 0 and 1; here a cell simply walks toward a target set by
// its neighbourhood, A' = T(K * A) - A with T(u) = exp(-(u - mu)^2 / 2 sigma^2), so it stays in range with nothing to clip.
// Drawn as a survey map: height lines of the field, closed and nested, that crawl as the creatures move.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, stampGrid } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 72, max: 136, default: 112, step: 8, label: 'grid' },
  { key: 'R', type: 'int', min: 5, max: 12, default: 9, step: 1, label: 'neighbourhood radius' },
  { key: 'mu', type: 'range', min: 0.1, max: 0.5, default: 0.165, step: 0.005, label: 'target mean' },
  { key: 'sigma', type: 'range', min: 0.01, max: 0.08, default: 0.028, step: 0.001, label: 'target width' },
  { key: 'dt', type: 'range', min: 0.3, max: 0.8, default: 0.56, step: 0.01, label: 'time step' },
  { key: 'speed', type: 'range', min: 0.05, max: 1, default: 0.25, step: 0.05, label: 'rule rate' },
  { key: 'lines', type: 'int', min: 3, max: 10, default: 6, step: 1, label: 'height lines' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'dim'], [0.45, 'fg'], [0.55, 'fg'], [1, 'warm']], ['dim', 'fg', 'warm']),
]

// height lines of the field, dim low, ink in the middle, warm on top, over a faint wash
const SHADE = `
uniform float uLines;
vec4 shade(vec2 uv, vec2 at) {
  float v = field(uF0, at), h = v * uLines + 0.35;
  float d = abs(h - round(h)) / (length(vec2(dFdx(h), dFdy(h))) + 1e-5) / uPx;
  float t = grade(v);
  vec3 c = mix(uDim, uFg, min(1.0, t / 0.45));
  return vec4(mix(c, uWarm, clamp((t - 0.55) / 0.45, 0.0, 1.0)), max(clamp(2.6 - d, 0.0, 1.0), min(0.16, v * 0.2)));
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec3 c = mix(uDim, uFg, min(1.0, t / 0.45));', 'vec3 c = tone(t);')
  .replace('vec4(mix(c, uWarm, clamp((t - 0.55) / 0.45, 0.0, 1.0)),', 'vec4(c,')

export const r2_ca_03_asymptotic_lenia = {
  id: 'r2-ca-03-asymptotic-lenia',
  name: 'Asymptotic Lenia',
  repo: 'Kawaguchi et al. 2021; Kojima & Ikegami 2023, arXiv 2305.13784',
  summary: 'Lenia with the hard clip taken out: every cell drifts toward a target value set by its neighbours. Shown as a map of height lines that never stop crawling.',
  helps: 'Nested contours instead of blobs: the same kind of life, read as terrain.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['mu', 'sigma', 'dt', 'speed', 'lines', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const R = num(params, 'R', 9), k = num(params, 'res', 112) / Math.max(sdf.w, sdf.h)
    const iw = Math.max(8, Math.round(sdf.w * k)), ih = Math.max(8, Math.round(sdf.h * k)), S = Math.max(iw, ih)
    /* a rim of R empty cells, so the kernel never needs a bounds test */
    const gw = iw + 2 * R, gh = ih + 2 * R, N = gw * gh
    const A = new Float32Array(N), U = new Float32Array(N), isIn = new Uint8Array(N)
    let cells = new Int32Array(iw * ih), n = 0
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) if (sdf.sample((x + 0.5) / k, (y + 0.5) / k) < 0) { const i = (y + R) * gw + x + R; isIn[i] = 1; cells[n++] = i }
    cells = cells.slice(0, n)
    const off = [], wt = []
    let sum = 0
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const r = Math.hypot(x, y) / R
      if (r >= 1 || r === 0) continue
      const v = Math.exp(4 - 1 / (r * (1 - r)))
      if (v > 0.02) { off.push(y * gw + x); wt.push(v); sum += v }
    }
    const O = Int32Array.from(off), Q = Float32Array.from(wt, (v) => v / sum), taps = O.length

    const at = { x: 0, y: 0 }
    const blot = (x, y, r) => { const p = rng() * 6.283, q = 2 + rng() * 2; at.x = x; at.y = y; stampGrid(gw, gh, at, r, (i, w) => { if (isIn[i]) A[i] = Math.min(1, A[i] + w * (0.8 + 0.5 * Math.sin(q * Math.atan2(((i / gw) | 0) - y, (i % gw) - x) + p))) }) }
    const sow = (m) => { for (let j = 0; j < m; j++) { const i = cells[(rng() * n) | 0] ?? 0; blot(i % gw, (i / gw) | 0, R * (0.7 + rng() * 0.7)) } }
    sow(Math.max(5, Math.round(n / 260)))

    function step(mu, sigma, dt) {
      for (let c = 0; c < n; c++) { const i = cells[c]; let s = 0; for (let j = 0; j < taps; j++) s += Q[j] * A[i + O[j]]; U[i] = s }
      const g = -0.5 / (sigma * sigma)
      let m = 0
      for (let c = 0; c < n; c++) { const i = cells[c], d = U[i] - mu, a = A[i] + dt * (Math.exp(d * d * g) - A[i]); A[i] = a; m += a }
      return m / Math.max(1, n)
    }
    for (let it = 0; it < 60; it++) step(num(params, 'mu', 0.165), num(params, 'sigma', 0.028), num(params, 'dt', 0.56))

    const inner = new Float32Array(iw * ih)
    const paint = crisp(sdf, SHADE, TONED)
    const was = A.slice()
    let prevDown = false, wait = 0, phase = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      /* the hand raises ground; a press levels a wide disc and drops a ring of new life */
      const hx = R + (ptr ? ptr.x * k : iw * (0.5 + 0.4 * Math.sin(t * 0.53))), hy = R + (ptr ? ptr.y * k : ih * (0.5 + 0.4 * Math.sin(t * 0.37 + 1.2)))
      at.x = hx; at.y = hy
      stampGrid(gw, gh, at, S * (ptr ? 0.04 + 0.03 * interact : 0.035), (i, w) => { if (isIn[i]) A[i] += (1 - A[i]) * w * (ptr ? 0.12 : 0.05) })
      if (down && !prevDown) {
        const r = S * (0.12 + 0.07 * interact)
        stampGrid(gw, gh, at, r, (i) => { A[i] = 0 })
        for (let j = 0; j < 7; j++) blot(hx + Math.cos(j * 0.898) * r * 0.7, hy + Math.sin(j * 0.898) * r * 0.7, R * 0.8)
      }
      prevDown = down
      /* the rule takes long strides: the picture walks between two of them */
      phase += num(params, 'speed', 0.25)
      if (phase >= 1) {
        phase %= 1
        was.set(A)
        const m = step(num(params, 'mu', 0.165), num(params, 'sigma', 0.028), num(params, 'dt', 0.56))
        if (m < 0.03 && ++wait > 5) { wait = 0; sow(4) }
      }
      for (let y = 0, i = 0; y < ih; y++) for (let x = 0; x < iw; x++, i++) { const j = (y + R) * gw + x + R; inner[i] = was[j] + (A[j] - was[j]) * phase }
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [inner], w: iw, h: ih, set: { uLines: num(params, 'lines', 6) } })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
