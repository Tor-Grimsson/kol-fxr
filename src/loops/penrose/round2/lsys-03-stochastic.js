// Stochastic L-system: one grammar, several productions for the same symbol, chosen by chance.
//   A -> F [+A] [-A] A  with p,   A -> F A  otherwise,   p = sigmoid(k (depth inside the outline - middle depth))
// A plate of specimens grown from the same few rules: no two agree, and the bushy ones sit deep inside the form.
// Each grows, flowers, drops and is sown again on its own clock.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'across', type: 'int', min: 2, max: 8, default: 4, step: 1, label: 'specimens across' },
  { key: 'angle', type: 'range', min: 10, max: 60, default: 30, step: 1, label: 'branch angle' },
  { key: 'k', type: 'range', min: 0.005, max: 0.05, default: 0.015, step: 0.005, label: 'how fast the edge thins them' },
  { key: 'genRate', type: 'range', min: 0.3, max: 4, default: 1.2, step: 0.1, label: 'growth rate' },
  { key: 'taper', type: 'range', min: 0.6, max: 0.95, default: 0.82, step: 0.01, label: 'length taper' },
  { key: 'wind', type: 'range', min: 0, max: 2, default: 0.8, step: 0.1, label: 'sway' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const CAP = 130, GEN = 6

export const r2_lsys_03_stochastic = {
  id: 'r2-lsys-03-stochastic',
  name: 'Stochastic specimens',
  repo: 'Prusinkiewicz & Lindenmayer ABOP Ch.1 + Cieslak 2019',
  summary: 'A plate of plants from one grammar with chance in it: the odds of branching rise with depth inside the outline, so the middle is bushy and the edge is sparse. Each grows, flowers, drops and is sown again.',
  helps: 'Every seed is another herbarium sheet.',
  params: PARAMS,
  live: ['genRate', 'wind', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(2.2, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const sx = W / sdf.w, sy = H / sdf.h, across = num(params, 'across', 4) * fine
    const angle = (num(params, 'angle', 30) * Math.PI) / 180, k = num(params, 'k', 0.015), taper = num(params, 'taper', 0.82)
    const cell = Math.min(sdf.w, sdf.h) / across, cols = Math.max(1, Math.round(sdf.w / cell)), rows = Math.max(1, Math.round(sdf.h / cell))
    const cw = sdf.w / cols, ch = sdf.h / rows
    const specs = []
    const f32 = () => new Float32Array(CAP)
    const put = (x, y) => specs.push({
      x, y, deep: -sdf.sample(x, y - ch * 0.4), n: 0, leaf: 0, head: 0, hue: 0, age: 0, drop: -1, fall: 0, lean: 0,
      X0: f32(), Y0: f32(), X1: f32(), Y1: f32(), P: new Int32Array(CAP), g: new Uint8Array(CAP), at: f32(), kids: new Uint8Array(CAP), ex: f32(), ey: f32(), on: f32(),
    })
    const fits = (x, y) => sdf.sample(x, y - ch * 0.4) < -cell * 0.12 && sdf.sample(x, y) < 0
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c + 0.5) * cw, y = (r + 0.87) * ch; if (fits(x, y)) put(x, y) }
    /* a ring or a letter breaks the rows: fill the gaps by hand, front ones last */
    let area = 0
    for (let y = 4; y < sdf.h; y += 8) for (let x = 4; x < sdf.w; x += 8) if (sdf.sample(x, y) < 0) area += 64
    for (let q = 0; q < 900 && specs.length < (area / (cw * ch)) * 0.9; q++) {
      const x = rng() * sdf.w, y = rng() * sdf.h
      if (fits(x, y) && specs.every((s) => Math.hypot(s.x - x, s.y - y) > cell * 0.6)) put(x, y)
    }
    if (!specs.length) put(sdf.w / 2, sdf.h / 2)
    specs.sort((a, b) => a.y - b.y)
    let mid = 0
    for (const s of specs) mid += s.deep / specs.length

    /* derive the whole word now; growth only decides how much of it is drawn. y points up, in cell heights. */
    function sow(s, x = 0) {
      const p = 1 / (1 + Math.exp(-k * (s.deep - mid) - 0.2)), curl = (rng() - 0.5) * 0.3, spread = angle * (0.75 + rng() * 0.6), len0 = 0.17 + rng() * 0.05
      s.leaf = (rng() * 4) | 0; s.head = (rng() * 4) | 0; s.hue = rng() < 0.6 ? 0 : 1; s.n = 0; s.age = x; s.drop = -1; s.kids.fill(0)
      const branch = (parent, x0, y0, a, g, len, t0) => {
        if (s.n >= CAP || g > GEN) return
        const i = s.n++, l = len * (0.85 + rng() * 0.3), x1 = x0 + Math.sin(a) * l, y1 = y0 + Math.cos(a) * l
        s.X0[i] = x0; s.Y0[i] = y0; s.X1[i] = x1; s.Y1[i] = y1; s.P[i] = parent; s.g[i] = g; s.at[i] = t0 + rng() * 0.2
        if (parent >= 0) s.kids[parent]++
        const next = t0 + 0.75, L = len * taper
        if (g < 2 || rng() < 0.93) branch(i, x1, y1, a * 0.93 + curl * (0.6 + rng() * 0.8), g + 1, L, next)
        if (g > 0 && rng() < p) branch(i, x1, y1, a - spread * (0.7 + rng() * 0.6), g + 1, L * 0.86, next + 0.2)
        if (g > 0 && rng() < p * 0.85) branch(i, x1, y1, a + spread * (0.7 + rng() * 0.6), g + 1, L * 0.86, next + 0.3)
      }
      branch(-1, 0, 0, (rng() - 0.5) * 0.2, 0, len0, 0)
      let top = 0.01, wide = 0.01
      for (let i = 0; i < s.n; i++) { top = Math.max(top, s.Y1[i]); wide = Math.max(wide, Math.abs(s.X1[i])) }
      /* fit the cell, never blown up */
      const f = Math.min(1.1, 0.76 / top, (0.42 * cw) / ch / wide)
      for (let i = 0; i < s.n; i++) { s.X0[i] *= f; s.Y0[i] *= f; s.X1[i] *= f; s.Y1[i] *= f }
    }
    const SPAN = 14
    specs.forEach((s) => sow(s, 2 + rng() * (SPAN - 3)))

    let prevDown = false, t0 = clock.nowSeconds()
    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - t0)) * 2, interact = num(params, 'interact', 1), rate = num(params, 'genRate', 1.2), wind = num(params, 'wind', 0.8)
      t0 = t
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down), press = down && !prevDown
      prevDown = down
      const px = ptr ? ptr.x : sdf.w * (0.5 + 0.6 * Math.sin(t * 0.5)), py = ptr ? ptr.y : sdf.h * (0.5 + 0.4 * Math.cos(t * 0.37)), reach = cell * (ptr ? 1.3 + 0.5 * interact : 1.2)
      for (const s of specs) {
        const dx = s.x - px, dy = s.y - ch * 0.4 - py, near = Math.max(0, 1 - Math.hypot(dx, dy) / reach)
        /* the hand parts them like grass and hurries them on; a press cuts what is under it, and it is sown again */
        s.lean += ((dx > 0 ? 1 : -1) * near * (ptr ? 0.75 * interact : 0.3) - s.lean) * 0.08
        s.age += dt * rate * (1 + near * (ptr ? 1.5 * interact : 0.4))
        if (press && near > 0.25 && s.drop < 0) s.drop = 0
        if (s.age > SPAN && s.drop < 0) s.drop = 0
        if (s.drop >= 0) { s.drop += dt * 0.9; if (s.drop > 1.25) sow(s, 0) }
        const fall = s.drop > 0 ? s.drop : 0, g = ch * sy, bx = s.x * sx, by = s.y * sy
        s.fall = fall
        for (let i = 0; i < s.n; i++) {
          const q = Math.max(0, Math.min(1, (s.age - s.at[i]) / 0.75)), e = 1 - (1 - q) * (1 - q), j = s.P[i]
          s.on[i] = q
          const h = s.Y1[i], bend = (s.lean + wind * 0.09 * Math.sin(t * 1.7 + s.x * 0.01 + h * 2)) * h * h
          const x1 = bx + (s.X1[i] + bend) * g, y1 = by - (h - Math.abs(bend) * 0.35) * g + fall * fall * g * 0.12 * s.g[i]
          const x0 = j < 0 ? bx : s.ex[j], y0 = j < 0 ? by : s.ey[j]
          s.ex[i] = x0 + (x1 - x0) * e; s.ey[i] = y0 + (y1 - y0) * e
        }
      }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const u = (cell * Math.min(sx, sy)) / 135
      ctx.lineCap = 'round'
      for (const s of specs) {
        const a = Math.max(0, 1 - s.fall), bx = s.x * sx, by = s.y * sy
        for (let w = 0; w < 3; w++) {
          ctx.beginPath()
          for (let i = 0; i < s.n; i++) {
            if (s.on[i] <= 0 || Math.min(2, s.g[i] >> 1) !== w) continue
            const j = s.P[i]
            if (j < 0) ctx.moveTo(bx, by); else ctx.moveTo(s.ex[j], s.ey[j])
            ctx.lineTo(s.ex[i], s.ey[i])
          }
          ctx.strokeStyle = pc('fg', a * 0.85); ctx.lineWidth = (4.4 - w * 1.2) * u
          ctx.stroke()
        }
        /* leaves, one shape a plant */
        ctx.beginPath()
        for (let i = 1; i < s.n; i++) {
          const q = Math.max(0, Math.min(1, (s.age - s.at[i] - 0.8) / 1.2))
          if (q <= 0 || s.kids[i] === 0) continue
          const j = s.P[i], dx = s.ex[i] - (j < 0 ? bx : s.ex[j]), dy = s.ey[i] - (j < 0 ? by : s.ey[j]), l = Math.hypot(dx, dy) || 1, side = i & 1 ? 1 : -1
          const L = (s.leaf === 1 ? 19 : 14) * u * q, wd = (s.leaf === 0 ? 5.5 : s.leaf === 1 ? 3 : 7) * u * q
          for (let two = 0; two < (s.leaf === 2 ? 2 : 1); two++) {
            const m = two ? -side : side, ax = (dx / l) * 0.5 - (dy / l) * m * 0.86, ay = (dy / l) * 0.5 + (dx / l) * m * 0.86, x = s.ex[i], y = s.ey[i]
            if (s.leaf === 3) { ctx.moveTo(x + ax * L * 0.8 + 4 * u * q, y + ay * L * 0.8); ctx.arc(x + ax * L * 0.8, y + ay * L * 0.8, 4 * u * q, 0, 6.2832); continue }
            ctx.moveTo(x, y)
            ctx.quadraticCurveTo(x + ax * L * 0.5 - ay * wd, y + ay * L * 0.5 + ax * wd, x + ax * L, y + ay * L)
            ctx.quadraticCurveTo(x + ax * L * 0.5 + ay * wd, y + ay * L * 0.5 - ax * wd, x, y)
          }
        }
        ctx.fillStyle = pc('dim', a * 0.2)
        ctx.fill()
        /* heads at the ends */
        ctx.beginPath()
        for (let i = 1; i < s.n; i++) {
          if (s.kids[i] !== 0) continue
          const q = Math.max(0, Math.min(1, (s.age - s.at[i] - 1) / 1.4)), r = (s.head === 1 ? 7.5 : 5.5) * u * q * (1 + 0.6 * s.fall)
          if (q <= 0) continue
          const x = s.ex[i], y = s.ey[i] + s.fall * s.fall * ch * sy * 0.4
          if (s.head === 2) for (let m = 0; m < 5; m++) { const b = m * 1.2566 + i; ctx.moveTo(x + Math.cos(b) * r * 1.1 + r * 0.55, y + Math.sin(b) * r * 1.1); ctx.arc(x + Math.cos(b) * r * 1.1, y + Math.sin(b) * r * 1.1, r * 0.55, 0, 6.2832) }
          else if (s.head === 3) for (let m = 0; m < 7; m++) { const b = -1.5708 + (m - 3) * 0.45; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b - 0.09) * r * 2.2, y + Math.sin(b - 0.09) * r * 2.2); ctx.lineTo(x + Math.cos(b + 0.09) * r * 2.2, y + Math.sin(b + 0.09) * r * 2.2) }
          else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832) }
        }
        ctx.fillStyle = pc(s.hue ? 'accent' : 'warm', a)
        ctx.fill()
      }
    })
  },
}
