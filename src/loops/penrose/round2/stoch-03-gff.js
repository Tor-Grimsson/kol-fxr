// Gaussian free field (Sheffield 2007): solve -lap h = div W on the form with h = 0 on its edge, W white noise on
// the lattice edges. If h1 and h2 are two such fields, cos(p) h1 + sin(p) h2 is one as well, for every p. So the
// angle turns for ever, and the field whose weight has just reached zero is swapped for a fresh one, unseen.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 50, max: 140, default: 100, step: 10, label: 'grid resolution' },
  { key: 'sweepSpd', type: 'range', min: 0.1, max: 4, default: 1, step: 0.1, label: 'change speed' },
  { key: 'levels', type: 'int', min: 4, max: 20, default: 11, step: 1, label: 'contour levels' },
  { key: 'smooth', type: 'int', min: 0, max: 20, default: 7, step: 1, label: 'field smoothing' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, ...GRADIENT([[0, 'dim', 0.67], [0.5, 'bg'], [1, 'warm', 0.67]]),
]

// land and sea, stronger the farther from the shore
const SHADE = `
vec4 shade(vec2 uv, vec2 at) { float v = field(uF0, at); return vec4(mix(uDim, uWarm, over(0.0, v)), 0.08 + grade(min(1.0, abs(v) / 2.6)) * 0.59); }`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec4(mix(uDim, uWarm, over(0.0, v)), 0.08 + grade(min(1.0, abs(v) / 2.6)) * 0.59)', 'vec4(tone(0.5 + (over(0.0, v) - 0.5) * (0.08 + grade(min(1.0, abs(v) / 2.6)) * 0.59) / 0.67), 1.0)')

export const r2_stoch_03_gff = {
  id: 'r2-stoch-03-gff',
  name: 'Gaussian free field',
  repo: 'Sheffield 2007, Prob.Theory Rel.Fields 139:521',
  summary: 'The most random landscape that still holds together, pinned to zero at the edge of the form and drawn as a map: contour lines, with the coast at height zero in bold. It turns into new terrain without end. The pointer raises a peak, a press drops a wave.',
  helps: 'The edge is sea level, so contours crowd along it.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['sweepSpd', 'levels', 'smooth', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const c = Math.max(sdf.w, sdf.h) / num(params, 'res', 100), gw = Math.ceil(sdf.w / c) + 1, gh = Math.ceil(sdf.h / c) + 1, G = gw * gh
    const kx = (c * W) / sdf.w, ky = (c * H) / sdf.h, U = Math.min(W, H) / 768
    const cells = []
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) if (sdf.sample(x * c, y * c) < 0) cells.push(y * gw + x)
    const M = cells.length, isIn = new Uint8Array(G)
    for (const i of cells) isIn[i] = 1
    const f1 = new Float32Array(G), f2 = new Float32Array(G), next = new Float32Array(G), rhs = new Float32Array(G), blur = new Float32Array(G), h = new Float32Array(G)
    const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(6.28318 * rng())
    function draw() {
      rhs.fill(0); next.fill(0)
      for (let i = 0; i < G - gw; i++) { const a = gauss(), b = gauss(); rhs[i] += a + b; rhs[i + 1] -= a; rhs[i + gw] -= b }
    }
    function relax(n) {
      while (n-- > 0) for (let q = 0; q < M; q++) { const i = cells[q]; next[i] += 1.9 * ((rhs[i] + next[i - 1] + next[i + 1] + next[i - gw] + next[i + gw]) / 4 - next[i]) }
    }
    function land(to) {
      for (let n = num(params, 'smooth', 7); n > 0; n--) {
        for (let q = 0; q < M; q++) { const i = cells[q]; blur[i] = 0.5 * next[i] + 0.125 * (next[i - 1] + next[i + 1] + next[i - gw] + next[i + gw]) }
        next.set(blur)
      }
      let s = 0
      for (let q = 0; q < M; q++) s += next[cells[q]] ** 2
      s = 1 / (Math.sqrt(s / Math.max(1, M)) || 1)
      for (let i = 0; i < G; i++) to[i] = Number.isFinite(next[i]) ? next[i] * s : 0
      draw()
    }
    draw(); relax(220); land(f1); relax(220); land(f2)

    const paint = crisp(sdf, SHADE, TONED)
    let phase = 0.3, quarter = 0, lift = 0, hx = sdf.w / 2, hy = sdf.h / 2, wave = 999, wx = 0, wy = 0, prevDown = false

    function contour(level) {
      for (let y = 0; y < gh - 1; y++) {
        const o = y * gw
        for (let x = 0; x < gw - 1; x++) {
          const i = o + x, a = h[i] - level, b = h[i + 1] - level, d = h[i + gw] - level, e = h[i + gw + 1] - level
          const m = (a > 0 ? 1 : 0) | (b > 0 ? 2 : 0) | (e > 0 ? 4 : 0) | (d > 0 ? 8 : 0)
          if (m === 0 || m === 15 || !(isIn[i] || isIn[i + 1] || isIn[i + gw] || isIn[i + gw + 1])) continue
          const tX = (x + a / (a - b)) * kx, tY = y * ky, rX = (x + 1) * kx, rY = (y + b / (b - e)) * ky
          const bX = (x + d / (d - e)) * kx, bY = (y + 1) * ky, lX = x * kx, lY = (y + a / (a - d)) * ky
          switch (m) {
            case 1: case 14: ctx.moveTo(lX, lY); ctx.lineTo(tX, tY); break
            case 2: case 13: ctx.moveTo(tX, tY); ctx.lineTo(rX, rY); break
            case 4: case 11: ctx.moveTo(rX, rY); ctx.lineTo(bX, bY); break
            case 8: case 7: ctx.moveTo(bX, bY); ctx.lineTo(lX, lY); break
            case 3: case 12: ctx.moveTo(lX, lY); ctx.lineTo(rX, rY); break
            case 6: case 9: ctx.moveTo(tX, tY); ctx.lineTo(bX, bY); break
            case 5: ctx.moveTo(lX, lY); ctx.lineTo(tX, tY); ctx.moveTo(rX, rY); ctx.lineTo(bX, bY); break
            default: ctx.moveTo(tX, tY); ctx.lineTo(rX, rY); ctx.moveTo(bX, bY); ctx.lineTo(lX, lY)
          }
        }
      }
    }

    return wrapLoop(() => {
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null, t = clock.nowSeconds()
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      if (edge) { wave = 0; wx = live.x / c; wy = live.y / c }
      wave += 1
      lift += ((live ? 1.5 * k : 0.7) - lift) * 0.06
      const gx = live ? live.x : sdf.w * (0.5 + 0.32 * Math.sin(t * 0.4)), gy = live ? live.y : sdf.h * (0.5 + 0.34 * Math.cos(t * 0.31))
      hx += (gx - hx) * (live ? 0.3 : 0.03); hy += (gy - hy) * (live ? 0.3 : 0.03)

      relax(2)
      phase += 0.0032 * num(params, 'sweepSpd', 1)
      const q = Math.floor(phase / (Math.PI / 2))
      if (q !== quarter) { quarter = q; land(q % 2 ? f1 : f2) }
      const ca = Math.cos(phase), sa = Math.sin(phase), bx = hx / c, by = hy / c, front = wave * 0.55, gone = Math.exp(-wave * 0.012) * Math.min(3, 1.4 * k)
      for (let n = 0; n < M; n++) {
        const i = cells[n], x = i % gw, y = (i / gw) | 0, d2 = (x - bx) * (x - bx) + (y - by) * (y - by)
        // the free field's own point response, a logarithmic peak
        let v = f1[i] * ca + f2[i] * sa + (d2 < 900 ? lift * 0.25 * Math.log(900 / (d2 + 6)) * (1 - d2 / 900) : 0)
        if (wave < 400) { const r = Math.sqrt((x - wx) * (x - wx) + (y - wy) * (y - wy)) - front; if (r > -14 && r < 14) v += gone * Math.sin(r * 0.45) * (1 - Math.abs(r) / 14) }
        h[i] = v
      }

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [h], w: gw, h: gh, span: [W / kx, H / ky], off: [0, 0] })
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const L = num(params, 'levels', 11), gap = 5.2 / L
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? pc('warm', 0.95) : pc('dim', 0.2)
        ctx.lineWidth = 2.4 * U
        ctx.beginPath()
        for (let n = 1; n <= L / 2 + 1; n++) contour((pass ? 1 : -1) * n * gap)
        ctx.stroke()
      }
      ctx.strokeStyle = pc('fg', 1)
      ctx.lineWidth = 5 * U
      ctx.beginPath()
      contour(0.02)
      ctx.stroke()
    })
  },
}
