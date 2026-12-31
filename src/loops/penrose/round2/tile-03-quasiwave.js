import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { GRADIENT } from '../palette.js'

// Quasicrystal by interference: N plane waves at angles k pi / N, added. For N of 4 and up no shift maps the sum onto
// itself, yet it has 2N-fold symmetry round the one point where the phases agree. Drifting the phases apart moves the
// pattern through its phason space, so stars break up here and form there.

const PARAMS = [
  { key: 'N', type: 'int', min: 3, max: 9, default: 5, label: 'waves' },
  { key: 'scale', type: 'range', min: 12, max: 80, default: 22, step: 2, label: 'wave size' },
  { key: 'driftSpeed', type: 'range', min: 0, max: 2, default: 0.6, step: 0.05, label: 'phason drift' },
  { key: 'bands', type: 'int', min: 2, max: 8, default: 5, label: 'color bands', rail: 'Finish', finish: 'steps' },
  { key: 'edges', type: 'range', min: 0, max: 1, default: 0.6, step: 0.05, label: 'contour lines' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  ...GRADIENT([[0, 'bg'], [0.25, 'dim'], [0.5, 'accent'], [0.75, 'fg'], [1, 'warm']], ['dim', 'accent', 'fg', 'warm']),
]


const SHADE = `
uniform float uN, uX[9], uY[9], u0[9], uBands, uEdges;
uniform vec4 uRing0, uRing1, uRing2;
float ring(vec2 p, vec4 r) { float q = length(p - r.xy) - r.z; return abs(q) < 90.0 ? r.w * cos(q / 14.0) * (1.0 - abs(q) / 90.0) : 0.0; }
vec4 shade(vec2 uv, vec2 at) {
  float v = 0.0;
  for (int i = 0; i < int(uN); i++) v += cos(uX[i] * uv.x + uY[i] * uv.y + u0[i]);
  vec2 p = uv * uSdfSize;
  v += ring(p, uRing0) + ring(p, uRing1) + ring(p, uRing2);
  /* spread: the sum of N cosines stays mostly within the root of N */
  float f = clamp((v / (sqrt(uN) * 1.75) + 0.92) * 0.5, 0.0, 1.0) * uBands, e = max(fwidth(f), 1e-5), n = clamp(round(f), 1.0, uBands - 1.0);
  float b = min(uBands - 1.0, floor(f)), d = f - n;
  vec3 c = mix(ramp(grade((n - 1.0) / (uBands - 1.0))), ramp(grade(n / (uBands - 1.0))), clamp(d / e + 0.5, 0.0, 1.0));
  if (abs(d) > 0.5) c = ramp(grade(b / (uBands - 1.0)));
  return vec4(mix(c, uBg, uEdges * clamp(2.2 - abs(d) / e / uPx, 0.0, 1.0)), 1.0);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('mix(ramp(grade((n - 1.0) / (uBands - 1.0))), ramp(grade(n / (uBands - 1.0))),', 'mix(tone(grade((n - 1.0) / (uBands - 1.0))), tone(grade(n / (uBands - 1.0))),')
  .replace('c = ramp(grade(b / (uBands - 1.0)));', 'c = tone(grade(b / (uBands - 1.0)));')

export const r2_tile_03_quasiwave = {
  id: 'r2-tile-03-quasiwave',
  name: 'Quasicrystal waves',
  repo: 'de Bruijn 1981, pentagrid, read as a sum of waves',
  summary: 'Plane waves at evenly spaced angles, added and cut into flat bands. The sum never repeats, but has a star at the point where all the phases agree; as the phases drift the stars dissolve and come up somewhere else.',
  helps: 'An aperiodic pattern with no polygons in it, only waves.',
  params: PARAMS,
  skip: ['seed'], /* a sum of waves: no chance in it */
  live: ['N', 'scale', 'driftSpeed', 'bands', 'edges', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const paint = crisp(sdf, SHADE, TONED)
    const phase = new Float64Array(9)
    const rings = []
    let cx = sdf.w / 2, cy = sdf.h / 2, prevT = null, prevDown = false, turn = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const N = Math.max(3, Math.min(9, Math.round(num(params, 'N', 5)))), scale = num(params, 'scale', 22), bands = Math.max(2, Math.round(num(params, 'bands', 5)))
      const interact = num(params, 'interact', 1), drift = num(params, 'driftSpeed', 0.6), edges = num(params, 'edges', 0.6)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      /* the star itself is in the hand: near it the phases are pulled back into step */
      const k = Math.min(1, interact)
      const gx = ptr ? sdf.w / 2 + (ptr.x - sdf.w / 2) * k : sdf.w * (0.5 + 0.22 * Math.sin(t * 0.21)), gy = ptr ? sdf.h / 2 + (ptr.y - sdf.h / 2) * k : sdf.h * (0.5 + 0.22 * Math.cos(t * 0.17))
      cx += (gx - cx) * 0.06; cy += (gy - cy) * 0.06
      turn += dt * 0.05 * drift
      for (let i = 0; i < 9; i++) {
        phase[i] += dt * drift * (1.1 + 0.9 * ((i * 1.618) % 1)) * (i & 1 ? -1 : 1)
        if (ptr) phase[i] -= Math.sin(phase[i]) * 0.035 * k
      }
      if (edge) { rings.push({ x: ptr.x, y: ptr.y, t0: t }); if (rings.length > 3) rings.shift() }
      while (rings.length && t - rings[0].t0 > 2) rings.shift()

      const ux = new Float32Array(9), uy = new Float32Array(9), u0 = new Float32Array(9)
      for (let i = 0; i < N; i++) {
        const a = turn + (i * Math.PI) / N, x = Math.cos(a), y = Math.sin(a)
        ux[i] = (x * sdf.w) / scale; uy[i] = (y * sdf.h) / scale; u0[i] = (phase[i] - (x * cx + y * cy) / scale) % (Math.PI * 2)
      }
      const ring = [0, 1, 2].map((i) => { const r = rings[i], age = r ? t - r.t0 : 0; return r ? [r.x, r.y, age * sdf.w * 0.6, N * 0.55 * interact * (1 - age / 2)] : [0, 0, 0, 0] })
      clear(ctx, W, H)
      paint(ctx, W, H, { set: { uN: N, uX: ux, uY: uy, u0, uBands: bands, uEdges: edges, uRing0: ring[0], uRing1: ring[1], uRing2: ring[2] } })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
