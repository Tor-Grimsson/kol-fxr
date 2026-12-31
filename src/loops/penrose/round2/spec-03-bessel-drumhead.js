// Circular drum. Its free vibrations are J_m(z_mn r) times cos or sin of m theta, each ringing at the frequency
// z_mn (a zero of J_m) and dying away. A blow at a point feeds every mode by that mode's own height there, so a
// strike off the middle and one on it sound, and look, different. Shown on the drum's own polar grid.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'rings', type: 'int', min: 12, max: 34, default: 24, step: 1, label: 'rings of dots' },
  { key: 'm1', type: 'int', min: 0, max: 5, default: 3, step: 1, label: 'held mode, spokes' },
  { key: 'n1', type: 'int', min: 1, max: 4, default: 2, step: 1, label: 'held mode, circles' },
  { key: 'speed', type: 'range', min: 0.1, max: 3, default: 0.8, step: 0.1, label: 'pitch' },
  { key: 'damp', type: 'range', min: 0.1, max: 3, default: 0.8, step: 0.1, label: 'damping' },
  { key: 'dot', type: 'range', min: 0.4, max: 1.4, default: 1, step: 0.05, label: 'dot size' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const ZEROS = [
  [2.4048, 5.5201, 8.6537, 11.7915], [3.8317, 7.0156, 10.1735, 13.3237], [5.1356, 8.4172, 11.6198, 14.796],
  [6.3802, 9.761, 13.0152, 16.2235], [7.5883, 11.0647, 14.3725, 17.616], [8.7715, 12.3386, 15.7002, 19.0094],
]
const MM = 6, NN = 4

function bessel(m, x) {
  let term = 1
  for (let k = 1; k <= m; k++) term *= x / 2 / k
  let sum = term
  for (let s = 1; s <= 40; s++) { term *= (-(x / 2) * (x / 2)) / (s * (s + m)); sum += term }
  return sum
}

export const r2_spec_03_bessel_drumhead = {
  id: 'r2-spec-03-bessel-drumhead',
  name: 'Bessel drumhead',
  repo: 'Chladni 1787, en.wikipedia.org/wiki/Vibrations_of_a_circular_membrane',
  summary: 'A round drum in slow motion, drawn as dots on rings: filled where the skin is up, open where it is down, gone where it stands still. The pointer leans on the skin, a press strikes it, and between strikes it plays itself.',
  helps: 'The still lines are cut by the form, so it looks out at the drum like a window.',
  params: PARAMS,
  live: ['m1', 'n1', 'speed', 'damp', 'dot', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const R = 0.6 * Math.max(W, H), rings = num(params, 'rings', 24), gap = R / (rings + 0.5)
    const pts = []
    for (let q = 0; q <= rings; q++) {
      const n = q ? q * 6 : 1
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (q % 2 ? 0.5 : 0) * ((Math.PI * 2) / n), x = W / 2 + Math.cos(a) * q * gap, y = H / 2 + Math.sin(a) * q * gap
        if (x > 0 && y > 0 && x < W && y < H && sdf.sample((x / W) * sdf.w, (y / H) * sdf.h) < -gap * 0.25) pts.push([x, y, a, q])
      }
    }
    const P = pts.length, x = new Float32Array(P), y = new Float32Array(P), ring = new Uint8Array(P), cs = new Float32Array(P * MM), sn = new Float32Array(P * MM), hgt = new Float32Array(P)
    pts.forEach((p, i) => { x[i] = p[0]; y[i] = p[1]; ring[i] = p[3]; for (let m = 0; m < MM; m++) { cs[i * MM + m] = Math.cos(m * p[2]); sn[i * MM + m] = Math.sin(m * p[2]) } })
    const J = new Float32Array((rings + 1) * MM * NN)
    for (let q = 0; q <= rings; q++) for (let m = 0; m < MM; m++) for (let n = 0; n < NN; n++) J[(q * MM + m) * NN + n] = bessel(m, (ZEROS[m][n] * q * gap) / R)
    const jAt = (r, m, n) => { const v = Math.max(0, Math.min(rings - 0.001, r / gap)), i = v | 0, f = v - i; return J[(i * MM + m) * NN + n] * (1 - f) + J[((i + 1) * MM + m) * NN + n] * f }
    // position and speed of every mode, cos part then sin part
    const pos = new Float32Array(MM * NN * 2), vel = new Float32Array(MM * NN * 2), kc = new Float32Array((rings + 1) * MM), ks = new Float32Array((rings + 1) * MM)
    let last = clock.nowSeconds(), next = 2.2, prevDown = false, waves = []

    function hit(px, py, power, lean) {
      const dx = (px / sdf.w) * W - W / 2, dy = (py / sdf.h) * H - H / 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx)
      if (r >= R) return
      for (let m = 0; m < MM; m++) for (let n = 0; n < NN; n++) {
        const w = jAt(r, m, n) * power * (m ? 2 : 1) * (lean ? 1 : ZEROS[m][n] / 6), i = (m * NN + n) * 2, to = lean ? pos : vel
        to[i] += w * Math.cos(m * a); to[i + 1] += w * Math.sin(m * a)
      }
    }
    hit(sdf.w * 0.36, sdf.h * 0.4, 6, false)

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.05, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), ptr = k > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (edge) { hit(ptr.x, ptr.y, 8 * k, false); waves.push([(ptr.x / sdf.w) * W, (ptr.y / sdf.h) * H, 0]) } else if (ptr) hit(ptr.x, ptr.y, -0.018 * k, true)
      if (t > next) {
        next = t + 1.6 + rng() * 1.6
        const X = sdf.w * (0.2 + 0.6 * rng()), Y = sdf.h * (0.2 + 0.6 * rng())
        hit(X, Y, 2 + rng() * 2, false)
        waves.push([(X / sdf.w) * W, (Y / sdf.h) * H, 0])
      }
      const speed = num(params, 'speed', 0.8), damp = num(params, 'damp', 0.8), hm = num(params, 'm1', 3), hn = num(params, 'n1', 2) - 1
      for (let m = 0; m < MM; m++) for (let n = 0; n < NN; n++) {
        const w = ZEROS[m][n] * speed, i = (m * NN + n) * 2, c = Math.cos(w * dt), s = Math.sin(w * dt), d = Math.exp(-damp * (0.35 + 0.07 * ZEROS[m][n] + (m + n ? 0 : 2)) * dt)
        for (let q = i; q < i + 2; q++) { const p = pos[q], v = vel[q] / w; pos[q] = Math.max(-4, Math.min(4, (p * c + v * s) * d)) || 0; vel[q] = Math.max(-60, Math.min(60, (v * c - p * s) * d * w)) || 0 }
      }
      const drive = 1.1 * Math.cos(ZEROS[hm][hn] * speed * t), da = t * 0.12
      for (let q = 0; q <= rings; q++) for (let m = 0; m < MM; m++) {
        let a = 0, b = 0
        for (let n = 0; n < NN; n++) { const j = J[(q * MM + m) * NN + n], i = (m * NN + n) * 2; a += pos[i] * j; b += pos[i + 1] * j }
        if (m === hm) { const j = J[(q * MM + m) * NN + hn] * drive; a += j * Math.cos(da * m); b += j * Math.sin(da * m) }
        kc[q * MM + m] = a; ks[q * MM + m] = b
      }
      for (let i = 0; i < P; i++) { let h = 0; const o = ring[i] * MM, e = i * MM; for (let m = 0; m < MM; m++) h += kc[o + m] * cs[e + m] + ks[o + m] * sn[e + m]; hgt[i] = Math.tanh(h * 1.7) }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      const big = gap * 0.5 * num(params, 'dot', 1), lw = gap * 0.13
      const all = (test, grow) => {
        ctx.beginPath()
        for (let i = 0; i < P; i++) { const h = hgt[i]; if (!test(h)) continue; const r = grow(Math.abs(h)); ctx.moveTo(x[i] + r, y[i]); ctx.arc(x[i], y[i], r, 0, 6.2832) }
      }
      const size = (h) => big * (0.2 + 0.8 * h)
      ctx.fillStyle = pc('warm', 1); all((h) => h > 0.06 && h <= 0.62, size); ctx.fill()
      ctx.fillStyle = pc('fg', 1); all((h) => h > 0.62, size); ctx.fill()
      ctx.strokeStyle = pc('dim', 1); ctx.lineWidth = lw; all((h) => h < -0.06, (h) => Math.max(lw * 0.5, size(h) - lw * 0.5)); ctx.stroke()
      ctx.fillStyle = pc('dim', 0.09); all((h) => Math.abs(h) <= 0.06, () => big * 0.18); ctx.fill()
      ctx.strokeStyle = pc('accent', 1)
      waves = waves.filter((w) => { w[2] += 0.02; if (w[2] >= 1) return false; ctx.globalAlpha = 1 - w[2]; ctx.lineWidth = gap * 0.35 * (1 - w[2]); ctx.beginPath(); ctx.arc(w[0], w[1], gap * (0.8 + 7 * w[2]), 0, 6.2832); ctx.stroke(); return true })
      ctx.globalAlpha = 1
    })
  },
}
