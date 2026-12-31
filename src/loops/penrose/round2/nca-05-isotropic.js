// Isotropic NCA: a cell sees its neighbourhood only through features that do not change when the picture is turned.
// Perception here is the ring mean (harmonic 0) and the two sums of the round nine point Laplacian; there is no Sobel and
// so no built in up. The hand written update is a two species rule (Gray & Scott) in the regime where a spot that has grown
// too big splits in two. Every cell drawn is one spot: membrane, body, nucleus. Cells die in a wandering patch, the rest divide into it.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, stampGrid } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 90, max: 200, default: 140, step: 10, label: 'grid' },
  { key: 'speed', type: 'int', min: 2, max: 20, default: 12, step: 1, label: 'steps per frame' },
  { key: 'feed', type: 'range', min: 0.026, max: 0.042, default: 0.038, step: 0.0005, label: 'food' },
  { key: 'kill', type: 'range', min: 0.06, max: 0.066, default: 0.0645, step: 0.0005, label: 'decay' },
  { key: 'cull', type: 'range', min: 0, max: 2, default: 1, step: 0.1, label: 'die back' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING,
]

// one spot is one cell: a wall, a body in it, a nucleus in that
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float v = field(uF0, at) * 2.82;
  return vec4(mix(mix(uFg, uDim, over(0.46, v)), uAccent, over(0.88, v)), over(0.28, v));
}`

export const r2_nca_05_isotropic = {
  id: 'r2-nca-05-isotropic',
  name: 'Isotropic NCA',
  repo: 'Mordvintsev et al. ALIFE 2022, arXiv 2205.01681',
  summary: 'A cellular automaton whose perception has no built in direction, with a hand written update: round cells grow, split in two and divide into any empty space.',
  helps: 'Looks right at any angle, so it sits as well in a diagonal stroke as in an upright one.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['speed', 'feed', 'kill', 'cull', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(2.4, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const k = (num(params, 'res', 140) * fine) / Math.max(sdf.w, sdf.h)
    const gw = Math.max(8, Math.round(sdf.w * k)), gh = Math.max(8, Math.round(sdf.h * k)), N = gw * gh, S = Math.max(gw, gh)
    const A = new Float32Array(N).fill(1), B = new Float32Array(N), A2 = new Float32Array(N).fill(1), B2 = new Float32Array(N), isIn = new Uint8Array(N), rim = new Float32Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x
      const d = sdf.sample((x + 0.5) / k, (y + 0.5) / k) * k
      /* poorer ground at the rim, or a cell stretches along the edge instead of splitting */
      if (d < 0) { isIn[i] = 1; cells[n++] = i; rim[i] = d > -5 ? 0.04 : 0 }
    }
    cells = cells.slice(0, n)
    for (let i = 0; i < N; i++) if (!isIn[i]) A[i] = A2[i] = 0.1
    const at = { x: 0, y: 0 }
    const seed = (x, y, r) => { at.x = x; at.y = y; stampGrid(gw, gh, at, r, (i) => { if (isIn[i]) { A[i] = 0.5; B[i] = 0.3 } }) }
    for (let j = 0; j < Math.max(6, n / 420); j++) { const i = cells[(rng() * n) | 0] ?? 0; seed(i % gw, (i / gw) | 0, 3) }

    function step(F, K) {
      for (let q = 0; q < n; q++) {
        const i = cells[q], a = A[i], b = B[i], r = a * b * b
        const la = 0.2 * (A[i - 1] + A[i + 1] + A[i - gw] + A[i + gw]) + 0.05 * (A[i - gw - 1] + A[i - gw + 1] + A[i + gw - 1] + A[i + gw + 1]) - a
        const lb = 0.2 * (B[i - 1] + B[i + 1] + B[i - gw] + B[i + gw]) + 0.05 * (B[i - gw - 1] + B[i - gw + 1] + B[i + gw - 1] + B[i + gw + 1]) - b
        const an = a + la - r + F * (1 - a), bn = b + 0.5 * lb + r - (F + K + rim[i]) * b
        A2[i] = an > 0 ? (an < 1 ? an : 1) : 0
        B2[i] = bn > 0 ? (bn < 1 ? bn : 1) : 0
      }
      for (let q = 0; q < n; q++) { const i = cells[q]; A[i] = A2[i]; B[i] = B2[i] }
    }
    for (let it = 0; it < 1500; it++) step(num(params, 'feed', 0.038), num(params, 'kill', 0.0645))

    const paint = crisp(sdf, SHADE)
    let prevDown = false, check = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1), cull = num(params, 'cull', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      const kill = (i, w) => { B[i] *= 1 - 0.4 * w; A[i] += (1 - A[i]) * 0.1 * w }
      /* hover thins the tissue; a press clears a disc and drops one mother cell in the middle */
      if (ptr) {
        at.x = ptr.x * k; at.y = ptr.y * k
        stampGrid(gw, gh, at, S * (0.05 + 0.04 * interact), kill)
        if (down && !prevDown) {
          stampGrid(gw, gh, at, S * (0.12 + 0.08 * interact), (i) => { A[i] = 1; B[i] = 0 })
          seed(ptr.x * k, ptr.y * k, 4)
        }
      }
      prevDown = down
      if (cull > 0) for (let j = 0; j < 2; j++) {
        at.x = gw * (0.5 + 0.44 * Math.sin(t * (0.61 + j * 0.2) + j * 2.5)); at.y = gh * (0.5 + 0.44 * Math.cos(t * (0.43 + j * 0.17) + j))
        stampGrid(gw, gh, at, S * 0.075 * cull, kill)
      }
      const steps = num(params, 'speed', 12), F = num(params, 'feed', 0.038), K = num(params, 'kill', 0.0645)
      for (let it = 0; it < steps; it++) step(F, K)

      /* tissue that has died out starts again from a few cells */
      if (++check % 60 === 0) {
        let m = 0
        for (let q = 0; q < n; q++) m += B[cells[q]]
        if (m < n * 0.012) for (let j = 0; j < 6; j++) { const i = cells[(rng() * n) | 0] ?? 0; seed(i % gw, (i / gw) | 0, 3) }
      }

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [B], w: gw, h: gh })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
