import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { GRADIENT } from '../palette.js'

// Regular {p,q} tiling of the hyperbolic plane. Every pixel is folded through the three mirrors of the
// (pi/p, pi/q, pi/2) Schwarz triangle until it lies inside it; the parity of the folds colours the triangle.
// The camera is an isometry (a, b): w = (a z + b) / (conj(b) z + conj(a)), folded back into the triangle every
// step, so it can travel for ever without losing precision. Outside the disk is the disk, inverted.

const PARAMS = [
  { key: 'p', type: 'int', min: 3, max: 8, default: 5, label: 'tile sides p' },
  { key: 'q', type: 'int', min: 3, max: 8, default: 4, label: 'vertex order q' },
  /* "reflections" (`depth`, 4 to 24) stood here and did nothing: the fold stops by itself once a triangle is under a
     pixel, long before the fewest it allowed. Left out of the rail (plan 120 2.3); a file that holds one draws as it did. */
  { key: 'travel', type: 'range', min: 0, max: 2, default: 0.6, step: 0.05, label: 'travel speed' },
  { key: 'rot', type: 'range', min: 0, max: 1, default: 0.12, step: 0.01, label: 'turn speed' },
  { key: 'size', type: 'range', min: 0.3, max: 0.8, default: 0.48, step: 0.02, label: 'disk size' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  ...GRADIENT([[0, 'bg'], [1, 'accent']]),
]

const SHADE = `
uniform vec2 uA, uB;
uniform vec4 uMirror;   /* the round mirror's centre and radius squared, then the slanted one's sine and cosine */
uniform float uFlip, uR, uDepth, uHub, uEdge, uSmall;
vec4 shade(vec2 uv, vec2 at) {
  float cx = uMirror.x, cr2 = uMirror.y, cr = sqrt(cr2), sp = uMirror.z, cp = uMirror.w;
  vec2 z = (uv - 0.5) * uRes / uR;
  float r2 = dot(z, z), s = 1.0 / uR;
  bool outer = r2 > 1.0;
  if (outer) { z /= r2; s /= r2; }
  if (uFlip > 0.5) z.y = -z.y;
  vec2 n = vec2(uA.x * z.x - uA.y * z.y, uA.x * z.y + uA.y * z.x) + uB;
  vec2 m = vec2(uB.x * z.x + uB.y * z.y + uA.x, uB.x * z.y - uB.y * z.x - uA.y);
  float k = 1.0 / dot(m, m), par = uFlip, e = 0.0, side = 0.0;
  vec2 p = vec2(dot(n, m), n.y * m.x - n.x * m.y) * k;
  s *= k;
  for (float it = 0.0; it < uDepth; it++) {
    for (int g = 0; g < 9; g++) {
      if (p.y < 0.0) { p.y = -p.y; par = 1.0 - par; }
      side = p.y * cp - p.x * sp;
      if (side <= 0.0) break;
      p += 2.0 * side * vec2(sp, -cp); par = 1.0 - par; side = -side;
    }
    float dx = p.x - cx, dd = dx * dx + p.y * p.y;
    if (dd >= cr2) { e = sqrt(dd) - cr; break; }
    float f = cr2 / (dd + 1e-12);
    p = vec2(cx + dx * f, p.y * f); s *= f; par = 1.0 - par;
    if (s * uSmall > 0.625) break;   /* a triangle under a pixel is a tone, not a shape */
  }
  float near = min(min(max(p.y, 0.0), max(-side, 0.0)), e), soft = grade(min(1.0, near / s)), mush = min(1.0, s * uSmall * 1.6);
  float k1 = mix(par > 0.5 ? 0.5 + 0.5 * soft : 0.5 - 0.5 * soft, 0.5, mush);
  float line = clamp((uEdge - e) / s + 0.5, 0.0, 1.0) * (1.0 - mush * 0.7), hub = clamp((uHub - length(p)) / s + 0.5, 0.0, 1.0) * (1.0 - mush);
  float lo = outer ? 0.05 : 0.1;
  vec3 c = mix(uBg, outer ? uDim : uAccent, lo + k1 * (0.95 - lo));
  c = mix(c, outer ? uAccent : uWarm, hub);
  return vec4(mix(c, outer ? uAccent : uFg, line), 1.0);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec3 c = mix(uBg, outer ? uDim : uAccent, lo + k1 * (0.95 - lo));', 'vec3 c = outer ? mix(uBg, uDim, lo + k1 * (0.95 - lo)) : tone(lo + k1 * (0.95 - lo));')

export const r2_hyp_01_pqr_tiling = {
  id: 'r2-hyp-01-pqr-tiling',
  name: 'Hyperbolic {p,q} tiling',
  repo: 'Poincaré disk, Wythoff, Schwarz triangle',
  summary: 'Regular hyperbolic {p,q} tiling in the Poincaré disk, folded per pixel through the mirrors of its Schwarz triangle. The view travels through the plane without end; past the horizon circle the same plane lies inverted.',
  helps: 'Cross-scale detail: the tiles shrink without limit toward the horizon, from both sides.',
  params: PARAMS,
  skip: ['seed', 'resolution'], /* worked out for every pixel from a formula: no chance in it, and no grid to refine */
  live: ['p', 'q', 'travel', 'rot', 'size', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const paint = crisp(sdf, SHADE, TONED)
    let ar = 1, ai = 0, br = 0.12, bi = 0.07, flip = 0
    let dirX = 1, dirY = 0, speed = 0, kick = 0, swell = 0
    let prevT = null, prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const p = Math.max(3, Math.round(num(params, 'p', 5)))
      let q = Math.max(3, Math.round(num(params, 'q', 4)))
      while ((p - 2) * (q - 2) <= 4) q++ /* flat and spherical pairs have no disk */
      const depth = 14 /* more than the fold ever needs */
      const interact = num(params, 'interact', 1)
      const size = num(params, 'size', 0.48)

      const cq = Math.cos(Math.PI / q), sp = Math.sin(Math.PI / p), cp = Math.cos(Math.PI / p)
      const k = 1 / Math.sqrt(cq * cq - sp * sp)
      const cx = cq * k, cr = sp * k, cr2 = cr * cr

      /* the hand steers: travel is toward the pointer, faster the farther out it is */
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      let tx = Math.cos(t * 0.23 + 0.6), ty = Math.sin(t * 0.31), want = 0.4 * num(params, 'travel', 0.6)
      if (ptr) {
        const u = ((ptr.x / sdf.w) * W - W / 2) / Math.min(W, H) * 2, v = ((ptr.y / sdf.h) * H - H / 2) / Math.min(W, H) * 2
        const m = Math.hypot(u, v)
        if (m > 0.02) { tx = u / m; ty = v / m }
        want = Math.min(1.2, m) * 1.1 * interact
      }
      if (edge) { kick = Math.min(3, kick + 1.6 * interact); swell = 1 }
      dirX += (tx - dirX) * 0.05; dirY += (ty - dirY) * 0.05
      speed += (want - speed) * 0.05
      kick *= 0.96; swell *= 0.965
      const go = Math.min(0.04, (speed + kick) * dt)
      const sg = flip ? -1 : 1
      const ex = dirX * go, ey = dirY * go * sg
      const na = ar + br * ex + bi * ey, nb = ai + bi * ex - br * ey
      const nc = ar * ex - ai * ey + br, nd = ar * ey + ai * ex + bi
      const h = num(params, 'rot', 0.12) * dt * 1.5 * sg, ch = Math.cos(h), sh = Math.sin(h)
      ar = na * ch - nb * sh; ai = na * sh + nb * ch
      br = nc * ch + nd * sh; bi = nd * ch - nc * sh

      /* bring the camera home: reflect until what it stands on is the first triangle */
      for (let g = 0; g < 60; g++) {
        const m = ar * ar + ai * ai
        const wx = (br * ar - bi * ai) / m, wy = (bi * ar + br * ai) / m
        if (wy < -1e-9) { ai = -ai; bi = -bi; flip ^= 1; continue }
        if (wy * cp - wx * sp > 1e-9) {
          const x1 = ar * cp + ai * sp, y1 = ar * sp - ai * cp, x2 = br * cp + bi * sp, y2 = br * sp - bi * cp
          ar = x1; ai = y1; br = x2; bi = y2; flip ^= 1; continue
        }
        if ((wx - cx) * (wx - cx) + wy * wy < cr2 - 1e-9) {
          const x1 = (cx * ai + bi) / cr, y1 = (cx * ar - br) / cr, x2 = (cx * bi + ai) / cr, y2 = (cx * br - ar) / cr
          ar = x1; ai = y1; br = x2; bi = y2; flip ^= 1; continue
        }
        break
      }
      const det = Math.sqrt(Math.max(1e-6, ar * ar + ai * ai - br * br - bi * bi))
      ar /= det; ai /= det; br /= det; bi /= det
      if (!Number.isFinite(ar + ai + br + bi)) { ar = 1; ai = 0; br = 0.12; bi = 0.07; flip = 0 }

      const hub = Math.min(cx - cr, 0.9) * (0.36 + 0.08 * Math.sin(t * 1.7) + 0.4 * swell)
      const edgeW = 0.018 + 0.02 * swell
      const small = 1 / Math.max(0.05, cx - cr)

      clear(ctx, W, H)
      paint(ctx, W, H, { set: { uA: [ar, ai], uB: [br, bi], uFlip: flip, uR: Math.min(W, H) * size, uMirror: [cx, cr2, sp, cp], uDepth: depth + 6, uHub: hub, uEdge: edgeW, uSmall: small } })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
