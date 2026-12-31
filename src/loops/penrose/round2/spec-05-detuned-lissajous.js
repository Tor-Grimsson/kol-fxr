// The Lissajous table: one figure per cell, the column setting the frequency across and the row the frequency down.
// Every row is a touch out of tune, so its phase slips and each figure turns through all the shapes of its ratio;
// the pens run on one clock, which is why whole columns and rows move together.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'cols', type: 'int', min: 2, max: 7, default: 4, step: 1, label: 'columns' },
  { key: 'a', type: 'int', min: 1, max: 5, default: 1, step: 1, label: 'first frequency across' },
  { key: 'b', type: 'int', min: 1, max: 5, default: 1, step: 1, label: 'first frequency down' },
  { key: 'eps', type: 'range', min: 0, max: 0.3, default: 0.08, step: 0.01, label: 'detune' },
  { key: 'speed', type: 'range', min: 0.1, max: 3, default: 1, step: 0.1, label: 'pen speed' },
  { key: 'trail', type: 'range', min: 0.1, max: 1, default: 0.6, step: 0.05, label: 'bright trail' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const TAU = Math.PI * 2, STEPS = 132

export const r2_spec_05_detuned_lissajous = {
  id: 'r2-spec-05-detuned-lissajous',
  name: 'Detuned Lissajous',
  repo: 'Lissajous 1857, Bowditch 1815, mathworld.wolfram.com/LissajousCurve',
  summary: 'A table of Lissajous figures, one frequency ratio per cell. Each is slightly out of tune, so it keeps turning through every shape of its ratio. The pointer swells the figures near it and pulls them further out of tune, a press sends a phase wave across the table.',
  helps: 'Cells outside the form drop out, so the form is set in figures.',
  params: PARAMS,
  skip: ['seed', 'resolution'], /* no chance in it, and a curve drawn at the layer's own size */
  live: ['a', 'b', 'eps', 'speed', 'trail', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const cols = Math.max(2, num(params, 'cols', 4)), m = Math.min(W, H) * 0.045, cw = (W - 2 * m) / cols, rows = Math.max(1, Math.round((H - 2 * m) / cw)), ch = (H - 2 * m) / rows
    const U = Math.min(W, H) / 768, cells = []
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = m + (c + 0.5) * cw, y = m + (r + 0.5) * ch
      let hit = 0
      for (let q = 0; q < 25; q++) if (sdf.sample(((x + ((q % 5) / 4 - 0.5) * cw * 0.8) / W) * sdf.w, ((y + (((q / 5) | 0) / 4 - 0.5) * ch * 0.8) / H) * sdf.h) < 0) hit++
      if (hit > 3) cells.push({ c, r, x, y, phase: 0.5 + c * 0.55 + r * 0.35, big: 0.8, kick: 0, whole: hit === 25 })
    }
    const sinT = new Float32Array(4096)
    for (let i = 0; i < 4096; i++) sinT[i] = Math.sin((i / 4096) * TAU)
    const sin = (v) => sinT[((v / TAU) * 4096) & 4095]
    const inForm = (x, y) => sdf.sample((x / W) * sdf.w, (y / H) * sdf.h) < 0
    let last = clock.nowSeconds(), pen = 0, prevDown = false, wave = 1e6, wx = 0, wy = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null
      const hx = ((live ? live.x : sdf.w * (0.5 + 0.36 * Math.sin(t * 0.7))) / sdf.w) * W, hy = ((live ? live.y : sdf.h * (0.5 + 0.38 * Math.sin(t * 0.53 + 1))) / sdf.h) * H
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      if (edge) { wave = 0; wx = hx; wy = hy }
      const before = wave
      wave += 14 * U
      pen += dt * num(params, 'speed', 1) * 1.7
      const a0 = num(params, 'a', 1), b0 = num(params, 'b', 1), eps = num(params, 'eps', 0.08), bright = num(params, 'trail', 0.6)
      const reach = cw * 1.7
      for (const q of cells) {
        const d = Math.hypot(q.x - hx, q.y - hy), w = Math.max(0, 1 - d / reach) * (live ? Math.min(1.6, k) : 0.6)
        q.big += (0.9 + 0.2 * w - q.big) * 0.08
        const dw = Math.hypot(q.x - wx, q.y - wy)
        if (dw >= before && dw < wave) q.kick += 0.16 * k
        q.kick *= 0.965
        q.phase += dt * eps * (3 + q.r + 0.4 * q.c) * (1 + 5 * w) * 2 + q.kick
        q.hot = w
      }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const rx = cw * 0.46, ry = ch * 0.46
      const run = (q, from, to) => {
        const fa = a0 + q.c, fb = b0 + q.r, X = rx * q.big, Y = ry * q.big
        for (let i = 0, on = false; i <= to - from; i++) {
          const u = pen - ((from + i) / STEPS) * TAU, x = q.x + X * sin(fa * u + q.phase), y = q.y + Y * sin(fb * u)
          if (!q.whole && !inForm(x, y)) { on = false; continue }
          if (on) ctx.lineTo(x, y); else ctx.moveTo(x, y)
          on = true
        }
      }
      ctx.strokeStyle = pc('dim', 0.2)
      ctx.lineWidth = 3.4 * U
      ctx.beginPath()
      for (const q of cells) run(q, 0, STEPS)
      ctx.stroke()
      const len = Math.round(STEPS * bright)
      for (let s = 3; s >= 0; s--) for (let hot = 0; hot < 2; hot++) {
        ctx.strokeStyle = pc(hot ? 'warm' : 'fg', 1 - s * 0.24)
        ctx.lineWidth = (6.4 - s * 0.9) * U
        ctx.beginPath()
        for (const q of cells) if ((q.hot > 0.3 || q.kick > 0.05 ? 1 : 0) === hot) run(q, Math.round((s * len) / 4), Math.round(((s + 1) * len) / 4))
        ctx.stroke()
      }
      ctx.fillStyle = pc('accent', 1)
      ctx.beginPath()
      for (const q of cells) {
        const x = q.x + rx * q.big * sin((a0 + q.c) * pen + q.phase), y = q.y + ry * q.big * sin((b0 + q.r) * pen)
        if (inForm(x, y)) { ctx.moveTo(x + 9 * U, y); ctx.arc(x, y, 9 * U, 0, TAU) }
      }
      ctx.fill()
    })
  },
}
