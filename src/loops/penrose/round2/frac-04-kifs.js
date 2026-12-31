// Kaleidoscopic IFS (Thrane): fold the plane onto a wedge, turn it, scale it up, shift it, and repeat. Each round
// asks how far the point is from a square cell; the nearest cell over all rounds gives the line, the round it came
// from gives the pane. The first fold never moves, so it is worked out once.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { GLOW } from '../palette.js'

const PARAMS = [
  { key: 'folds', type: 'int', min: 2, max: 10, default: 6, step: 1, label: 'mirrors' },
  { key: 'scale', type: 'range', min: 1.3, max: 2.4, default: 1.7, step: 0.05, label: 'fold scale' },
  { key: 'rotSpeed', type: 'range', min: 0, max: 0.5, default: 0.14, step: 0.01, label: 'fold rotation' },
  { key: 'iters', type: 'int', min: 2, max: 10, default: 5, step: 1, label: 'iterations' },
  { key: 'line', type: 'range', min: 0.5, max: 4, default: 1.5, step: 0.1, label: 'line weight' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  GLOW,
]

const SHADE = `
uniform vec2 uWide, uTurn, uShift;
uniform float uWedge, uScale, uIters, uLine, uRing, uHalo;
vec4 shade(vec2 uv, vec2 at) {
  vec2 p = (uv - 0.5) * uWide;
  float r = length(p), a = atan(p.y, p.x) + 1.5707963;
  a = abs(mod(mod(a, 2.0 * uWedge) + 3.0 * uWedge, 2.0 * uWedge) - uWedge);
  p = vec2(cos(a), sin(a)) * r;
  float q = 1.0, best = 9.0, odd = 0.0, deep = 0.0;
  for (float n = 0.0; n < uIters; n++) {
    p = abs(p);
    if (p.y > p.x) p = p.yx;
    float d = abs(p.x - 0.5) * pow(q, 0.45);   /* deeper rounds get finer lines, or they would close up */
    if (d < best) { best = d; odd = mod(n, 2.0); }
    if (p.x < 0.5) deep = n + 1.0;
    p = p * uScale - uShift;
    p = vec2(p.x * uTurn.x - p.y * uTurn.y, p.x * uTurn.y + p.y * uTurn.x);
    q /= uScale;
  }
  float w = uLine * (1.0 + 2.5 * max(0.0, 1.0 - abs(r - uRing) * 5.0)), px = uWide.x / uRes.x;
  int k = int(mod(deep + odd, 6.0));
  vec3 c = k == 0 || k == 4 ? uDim : k == 1 || k == 5 ? uWarm : k == 2 ? uBg : uAccent;
  /* a pane is lit near its lines and falls off away from them: Glow is how far it falls, flat at 0 */
  float lit = uHalo == 1.0 ? 0.42 + 0.58 * exp(-best * 9.0) : max(0.0, 1.0 - 0.58 * uHalo * (1.0 - exp(-best * 9.0)));
  return vec4(mix(c * lit, uFg, clamp(1.0 - (best - w) / px, 0.0, 1.0)), 1.0);
}`

export const r2_frac_04_kifs = {
  id: 'r2-frac-04-kifs',
  name: 'Kaleidoscopic IFS',
  repo: 'Niels Hvidtfeldt Thrane (Syntopia), blog.hvidtfeldts.net',
  summary: 'The plane is folded by mirrors, turned, scaled and folded again, and drawn as leaded glass: panes by depth, lines where cells meet. The pointer turns the inner mirrors and opens the fold, a press spins them.',
  helps: 'The rose sits in the middle of the form and the form cuts the glass.',
  params: PARAMS,
  skip: ['seed', 'resolution'], /* worked out for every pixel from a formula: no chance in it, and no grid to refine */
  live: ['scale', 'rotSpeed', 'iters', 'line', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const folds = Math.max(2, num(params, 'folds', 6)), wedge = Math.PI / folds
    const span = 1.75 / Math.max(W, H)
    const paint = crisp(sdf, SHADE)
    let turn = 0.5, spin = 0, last = clock.nowSeconds(), lean = 0, open = 0, ring = 9, prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), ptr = k > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (edge) { spin += 0.045 * k; ring = 0 }
      spin *= 0.965; ring += 0.022
      turn += dt * num(params, 'rotSpeed', 0.14) + spin
      const gx = ptr ? (ptr.x / sdf.w - 0.5) * 1.6 * k : 0.25 * Math.sin(t * 0.41), gy = ptr ? (ptr.y / sdf.h - 0.5) * 0.5 * k : 0.12 * Math.sin(t * 0.29)
      lean += (gx - lean) * 0.05; open += (gy - open) * 0.05
      const s = num(params, 'scale', 1.7), iters = num(params, 'iters', 5), ca = Math.cos(turn + lean), sa = Math.sin(turn + lean)
      const ox = 0.62 + open * 0.5, oy = 0.34 - open * 0.3, lw = num(params, 'line', 1.5) * 0.006
      clear(ctx, W, H)
      paint(ctx, W, H, { set: { uWide: [W * span, H * span], uWedge: wedge, uScale: s, uIters: iters, uTurn: [ca, sa], uShift: [ox, oy], uLine: lw, uRing: ring, uHalo: num(params, 'glowAmount', 1) } })
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
    })
  },
}
