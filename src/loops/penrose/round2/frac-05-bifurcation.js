// The logistic map x -> r x (1 - x), r running up the frame and x across it. Around r = 3.5699456, x = 1/2 the
// tree repeats itself: 4.6692 times smaller in r and 2.5029 times smaller, mirrored, in x (Feigenbaum). Two of
// those steps bring it back the same way round, so the camera falls in for two and starts again unseen.
//
// THE GRID IS THE RESOLUTION (plan 120 5.4). The orbits were counted on a grid fixed at 720 cells, whatever the layer and
// whatever Resolution said, and each landed whole in one cell, which read as blocks. Now the grid is the form's own, one
// cell to each step of Resolution (960 at the start), and an orbit's point is shared between the two cells it lies between.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT, GRAIN } from '../palette.js'

const PARAMS = [
  { key: 'zoom', type: 'range', min: 0, max: 1, default: 0.2, step: 0.05, label: 'fall speed' },
  { key: 'display', type: 'int', min: 40, max: 400, default: 160, step: 20, label: 'points per row' },
  { key: 'grain', type: 'range', min: 0.3, max: 3, default: 1.2, step: 0.1, label: 'density' },
  { key: 'beads', type: 'boolean', default: true, label: 'orbit beads' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'dim'], [0.5, 'warm'], [1, 'fg']], ['dim', 'warm', 'fg']), GRAIN,
]

const RINF = 3.5699456718, DELTA = 4.669201609, ALPHA = 2.502907875

// where the orbits have been: thin places dim, crowded ones ink
const SHADE = `
uniform float uGain;
vec4 shade(vec2 uv, vec2 at) {
  float v = 1.0 - exp(-field(uF0, at) * uGain);
  float t = grade(v);
  return vec4(mix(mix(uDim, uWarm, min(1.0, t * 2.0)), uFg, max(0.0, t * 2.0 - 1.0)), v * 3.2);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('mix(mix(uDim, uWarm, min(1.0, t * 2.0)), uFg, max(0.0, t * 2.0 - 1.0))', 'tone(t)')

export const r2_frac_05_bifurcation = {
  id: 'r2-frac-05-bifurcation',
  name: 'Bifurcation tree',
  repo: 'Feigenbaum 1978, logistic map and period-doubling cascade',
  summary: 'The attractor of the logistic map: one branch splits into two, four, eight, then chaos. The camera falls into the point where the splitting piles up, and the tree is the same at every depth. The pointer rides one orbit and leans the camera, a press throws every orbit back to chance.',
  helps: 'Every branch holds the whole tree, so the form is cut from an endless one.',
  params: PARAMS,
  live: ['zoom', 'display', 'grain', 'beads', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, clock, pointer, probe }) {
    const rw = Math.max(8, sdf.w), rh = Math.max(8, sdf.h), G = rw * rh
    const dens = new Float32Array(G), row = new Float64Array(rh)
    for (let y = 0; y < rh; y++) row[y] = 0.1 + 0.8 * rng()
    const paint = crisp(sdf, SHADE, TONED)
    if (probe) probe.rw = rw
    const U = Math.min(W, H) / 768
    let depth = 0.35, last = clock.nowSeconds(), pan = 0, rate = 1, loose = 0, prevDown = false, bead = 0.4, hop = 0, bx = 0.3

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), ptr = k > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (edge) { loose = 1; for (let y = 0; y < rh; y++) row[y] = 0.02 + 0.96 * rng() }
      const gx = ptr ? (ptr.x / sdf.w - 0.5) : 0.14 * Math.sin(t * 0.5)
      pan += (gx * 0.22 * (ptr ? k : 1) - pan) * 0.05
      rate += ((ptr ? 1 + (0.5 - ptr.y / sdf.h) * 1.6 * k : 1) - rate) * 0.05
      depth += dt * num(params, 'zoom', 0.2) * Math.max(-1.5, rate)
      depth = ((depth % 2) + 2) % 2
      // one level down from the top, where the copies already match
      const z = depth + 1, kr = Math.pow(DELTA, -z), kx = Math.pow(ALPHA, -z)
      // each level leans the other way; this keeps the tree in the middle
      const sway = 0.06 * Math.cos(Math.PI * (z - 2.35))
      const hi = 0.43 * kr, lo = 0.52 * kr, x0 = 0.5 + (pan + sway - 0.58) * kx, wide = 1.16 * kx
      const rAt = (y) => RINF + hi - (y / (rh - 1)) * (hi + lo)
      const show = Math.round(num(params, 'display', 160) * Math.pow(2, z)), skip = loose > 0.02 ? Math.round((1 - loose) * (1 - loose) * 40) : 60
      /* a finer grid has fewer points to a cell: the gain makes up for it, so the tree is as dense as it was at 720 */
      /* GRAIN (plan 120 3.2, his: "also has noise, but I dont see how you control it"). The speckle is chance: every frame a
         row throws its points afresh, and the picture is the last few frames' throws, each fading by `fade`. Grain is how
         fast they fade: at 1 as it was, toward 0 many frames are averaged and the speckle goes, past 1 it sparkles. */
      const grainAmt = num(params, 'grainAmount', 1), fade = grainAmt === 1 ? 0.72 : Math.max(0.3, Math.min(0.975, 1 - 0.28 * grainAmt)), gain = (num(params, 'grain', 1.2) * (1 - fade) * 100 * (Math.max(rw, rh) / 720)) / num(params, 'display', 160)
      for (let i = 0; i < G; i++) dens[i] *= fade
      for (let y = 0; y < rh; y++) {
        const r = Math.min(4, rAt(y + ((rng() - 0.5) * 0.8)))
        let x = loose > 0.02 ? 0.02 + 0.96 * rng() : row[y]
        for (let n = 0; n < skip; n++) x = r * x * (1 - x)
        const o = y * rw, m = rw / wide
        for (let n = 0; n < show; n++) {
          x = r * x * (1 - x)
          const at = (x - x0) * m - 0.5, c = Math.floor(at)
          if (c >= 0 && c < rw - 1) { const f = at - c; dens[o + c] += 1 - f; dens[o + c + 1] += f }
          if (loose > 0.02 && n % (skip + 8) === 0) x = 0.02 + 0.96 * rng()
        }
        row[y] = x > 0.001 && x < 0.999 ? x : 0.37
      }
      loose *= 0.955

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [dens], w: rw, h: rh, set: { uGain: gain } })
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)

      if (params.beads === false) return
      // one orbit walks its row: each hop is the next value of the map
      bead += ((ptr ? ptr.y / sdf.h : 0.5 + 0.34 * Math.sin(t * 0.8)) - bead) * 0.08
      const r = Math.min(4, rAt(bead * (rh - 1))), Y = bead * H
      if (++hop % 6 === 0) { for (let n = 0; n < 2; n++) bx = r * bx * (1 - bx); if (!(bx > 0.001 && bx < 0.999)) bx = 0.37 }
      let x = bx
      for (let n = 0; n < 600; n++) x = r * x * (1 - x)
      ctx.fillStyle = pc('accent', 1)
      ctx.beginPath()
      for (let n = 0, seen = 0; n < 400 && seen < 24; n++) {
        const X = ((x - x0) / wide) * W
        if (X > 0 && X < W && sdf.sample((X / W) * sdf.w, bead * sdf.h) < 0) {
          const s = (11 - seen * 0.3) * U
          ctx.moveTo(X + s, Y); ctx.arc(X, Y, s, 0, 6.2832); seen++
        }
        x = r * x * (1 - x)
      }
      ctx.fill()
    })
  },
}
