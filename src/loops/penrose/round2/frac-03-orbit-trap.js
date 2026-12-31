// Orbit trap (Quilez): iterate z -> z^2 + c and colour each point by how close its orbit ever came to a shape.
// The orbits of z and -z are the same after one step, so half the frame is computed and the other half is its
// point reflection; only the first point of the orbit is tested twice, which is what lets the trap sit anywhere.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { GLOW, GRADIENT, FINISH } from '../palette.js'

const PARAMS = [
  { key: 'maxIter', type: 'int', min: 8, max: 96, default: 40, step: 4, label: 'max iterations' },
  { key: 'bailout', type: 'range', min: 2, max: 16, default: 6, step: 0.5, label: 'bailout' },
  { key: 'trapMode', type: 'select', options: ['ring', 'cross', 'glyph'], default: 'ring', label: 'trap shape' },
  { key: 'size', type: 'range', min: 0.1, max: 1.2, default: 0.5, step: 0.05, label: 'trap size' },
  { key: 'glow', type: 'range', min: 1, max: 12, default: 5, step: 0.5, label: 'trap sharpness', rail: 'Finish', finish: 'glow' }, /* how tight the glow round the trap is: it sits by Glow */
  { key: 'cSpeed', type: 'range', min: 0, max: 0.5, default: 0.1, step: 0.01, label: 'morph speed' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  GLOW, ...GRADIENT([[0, 'bg'], [0.25, 'dim'], [0.5, 'accent'], [0.75, 'fg'], [1, 'warm']], ['dim', 'accent', 'fg', 'warm']),
]

// c values on or just outside the edge of the Mandelbrot set, walked in a loop
const SEATS = [-0.75, 0.13, -0.12, 0.76, 0.29, 0.51, 0.36, 0.1, -0.4, -0.6, -0.8, -0.17, -1.16, 0.26]

/* The shade is written twice over one line. Past its start values Glow and Gradient shape the tone; at them the tone is
   the line it always was, compiled alone, so the picture is the same to the last bit (a graphics card works the same sum
   out a hair differently once anything stands round it). */
const PLAIN = 'return ramp(0.06 + 0.9 * near * near + 0.16 * n / uIter);'
const SHAPED = 'return ramp(grade(0.06 + 0.9 * uHalo * near * near + 0.16 * n / uIter));'
const TONED = SHAPED.replace('ramp(', 'tone(')
const shadeOf = (tone) => `
uniform vec2 uC, uTrap, uWide;
uniform float uRad, uMode, uIter, uBail, uGlow, uPulse, uUnit${tone === PLAIN ? '' : ', uHalo'};
float trap(vec2 z) {
  vec2 q = z - uTrap;
  if (uMode < 0.5) return abs(length(q) - uRad);
  if (uMode < 1.5) return min(abs(q.x), abs(q.y)) + uPulse * 0.1;
  return abs(sd(0.5 + z / uUnit / uSdfSize)) * uUnit + uPulse * 0.05;
}
vec3 at(vec2 p) {
  vec2 z = vec2(p.x * p.x - p.y * p.y, 2.0 * p.x * p.y) + uC;
  float best = trap(p), n = 1.0;
  for (; n < uIter; n++) {
    if (dot(z, z) > uBail) break;
    best = min(best, trap(z));
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + uC;
  }
  float near = exp(-best * uGlow);
  ${tone}
}
vec4 shade(vec2 uv, vec2 cell) {
  /* four looks a pixel: the bulbs go on below any pixel */
  vec2 p = (uv - 0.5) * uWide, e = uWide / uRes * 0.25;
  return vec4((at(p + e) + at(p - e) + at(p + vec2(e.x, -e.y)) + at(p + vec2(-e.x, e.y))) * 0.25, 1.0);
}`

export const r2_frac_03_orbit_trap = {
  id: 'r2-frac-03-orbit-trap',
  name: 'Orbit trap',
  repo: 'Inigo Quilez, iquilezles.org/articles/ftrapsgeometric',
  summary: 'A Julia set coloured by how close each orbit comes to a trap: a ring, a cross or the outline of the form. The set walks from one famous shape to the next. The pointer carries the trap and bends the set, a press jumps to the next shape.',
  helps: 'With the form as the trap, its outline repeats inside every bulb.',
  params: PARAMS,
  skip: ['seed', 'resolution'], /* worked out for every pixel from a formula: no chance in it, and no grid to refine */
  live: ['maxIter', 'bailout', 'trapMode', 'size', 'glow', 'cSpeed', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const plain = crisp(sdf, shadeOf(PLAIN))
    let shaped = null /* made the first time a Finish setting leaves its start */
    const span = 2.7 / Math.max(W, H), sdfUnit = 2.7 / Math.max(sdf.w, sdf.h)
    let walk = 0, jump = 0, last = clock.nowSeconds(), tx = 0.3, ty = 0.2, ox = 0, oy = 0, pulse = 0, kick = 0, prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const maxIter = num(params, 'maxIter', 40), bail = num(params, 'bailout', 6), b2 = bail * bail
      const mode = params.trapMode === 'cross' ? 1 : params.trapMode === 'glyph' ? 2 : 0, glow = num(params, 'glow', 5), k = num(params, 'interact', 1)
      const ptr = k > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (edge) { jump += 1; kick = Math.min(1.5, 0.6 + 0.4 * k) }
      const lean = jump * 0.05
      jump -= lean
      walk += dt * num(params, 'cSpeed', 0.1) * 2.2 + lean
      /* the pulse rises over a few steps: set at once, a press changed half the picture between two frames (plan 120 5.1) */
      pulse += (kick - pulse) * 0.1
      kick *= 0.95
      const gx = ptr ? ptr.x / sdf.w - 0.5 : 0.3 * Math.sin(t * 0.33), gy = ptr ? ptr.y / sdf.h - 0.5 : 0.3 * Math.cos(t * 0.27)
      const e = ptr ? 0.12 : 0.03
      tx += (gx * W * span - tx) * e; ty += (gy * H * span - ty) * e
      ox += (gx * 0.16 * (ptr ? k : 0.3) - ox) * 0.06; oy += (gy * 0.16 * (ptr ? k : 0.3) - oy) * 0.06

      const n7 = SEATS.length / 2, i0 = Math.floor(walk) % n7, i1 = (i0 + 1) % n7
      let f = walk - Math.floor(walk)
      f = f * f * (3 - 2 * f)
      const cr = SEATS[i0 * 2] * (1 - f) + SEATS[i1 * 2] * f + ox, ci = SEATS[i0 * 2 + 1] * (1 - f) + SEATS[i1 * 2 + 1] * f + oy
      const rad = num(params, 'size', 0.5) * (1 + pulse)

      clear(ctx, W, H)
      const halo = num(params, 'glowAmount', 1), atStart = halo === 1 && FINISH.gradient === 1 && FINISH.gradientMid === 0.5 && !FINISH.tone
      const set = { uC: [cr, ci], uTrap: [tx, ty], uRad: rad, uMode: mode, uIter: maxIter, uBail: b2, uGlow: glow, uPulse: pulse, uWide: [W * span, H * span], uUnit: sdfUnit }
      if (atStart) plain(ctx, W, H, { set })
      else (shaped ??= crisp(sdf, shadeOf(SHAPED), shadeOf(TONED)))(ctx, W, H, { set: { ...set, uHalo: halo } })
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
    })
  },
}
