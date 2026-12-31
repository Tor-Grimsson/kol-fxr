// Steerable NCA: every cell keeps its own heading and sees its neighbours in its own frame, not the grid's.
// Of the channels here only the heading and its turning rate are kept: perception is the mean of sin and cos of the angle
// between a cell and its eight neighbours, rotated into the cell, and the update turns it, theta' = K sin(mean - theta - chirality).
// With chirality the aligned domains cannot all agree, and spirals of turning needles stand where they meet.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 20, max: 60, default: 36, step: 4, label: 'needles down' },
  { key: 'chiral', type: 'range', min: -1, max: 1, default: 0.6, step: 0.05, label: 'chirality' },
  { key: 'rate', type: 'range', min: 0.1, max: 1, default: 0.4, step: 0.05, label: 'chance to update' },
  { key: 'bind', type: 'range', min: 0.02, max: 0.4, default: 0.12, step: 0.02, label: 'pull of the neighbours' },
  { key: 'length', type: 'range', min: 0.4, max: 1.6, default: 1.1, step: 0.05, label: 'needle length' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const D = [[-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1], [-1, -1, 0.5], [1, -1, 0.5], [-1, 1, 0.5], [1, 1, 0.5]]

export const r2_nca_04_steerable = {
  id: 'r2-nca-04-steerable',
  name: 'Steerable NCA',
  repo: 'Randazzo, Mordvintsev & Fouts ALIFE 2023, arXiv 2302.10197',
  summary: 'Cells with a heading of their own: each sees its neighbours in its own frame and turns toward them, with a bias to one side. Aligned domains form, slip and wind into spirals.',
  helps: 'Iron filings with an opinion. The needles trace the outline and never lie still.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['chiral', 'rate', 'bind', 'length', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(1.7, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const rows = num(params, 'res', 36) * fine, cell = Math.max(sdf.w, sdf.h) / rows, gw = Math.max(3, Math.round(sdf.w / cell)) + 2, gh = Math.max(3, Math.round(sdf.h / cell)) + 2, N = gw * gh
    const cx = sdf.w / (gw - 2), cy = sdf.h / (gh - 2)
    const Th = new Float32Array(N), Nx = new Float32Array(N), Wv = new Float32Array(N), C = new Float32Array(N), Sn = new Float32Array(N), isIn = new Uint8Array(N), gain = new Float32Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x
      if (sdf.sample((x - 0.5) * cx, (y - 0.5) * cy) < 0) { isIn[i] = 1; cells[n++] = i; Th[i] = rng() * 6.2832; gain[i] = 0.75 + rng() * 0.5 }
    }
    cells = cells.slice(0, n)
    const O = Int32Array.from(D, (d) => d[1] * gw + d[0]), M = Float32Array.from(D, (d) => d[2])

    let hx = 0, hy = 0, pull = 0, t = 0
    function step(chiral, rate, bind) {
      for (let c = 0; c < n; c++) { const i = cells[c]; C[i] = Math.cos(Th[i]); Sn[i] = Math.sin(Th[i]) }
      const lag = chiral * 0.6, R = Math.min(sdf.w, sdf.h) * 0.24
      for (let c = 0; c < n; c++) {
        const i = cells[c], th = Th[i]
        if (rng() > rate) { Nx[i] = th; continue }
        const ct = C[i], st = Sn[i], cl = Math.cos(lag), sl = Math.sin(lag)
        let a = 0, m = 0
        for (let q = 0; q < 8; q++) {
          const j = i + O[q]
          if (!isIn[j]) continue
          /* the neighbour in this cell's frame: sin and cos of the difference, less the lag */
          const s = Sn[j] * ct - C[j] * st, k = C[j] * ct + Sn[j] * st
          a += M[q] * (s * cl - k * sl); m += M[q]
        }
        let w = -chiral * 0.012 * gain[i] + (m ? (a / m) * bind : 0)
        const dx = ((i % gw) - 0.5) * cx - hx, dy = (((i / gw) | 0) - 0.5) * cy - hy, d = Math.hypot(dx, dy)
        if (d < R * 2 && pull) {
          /* the hand is a magnet: needles round it stand in rings */
          const want = Math.atan2(dy, dx) + 1.5708, e = pull * Math.exp((-d * d) / (R * R))
          w += Math.sin(want - th) * e * 0.35
        }
        const f = rate > 0.01 ? 0.4 / rate : 1
        Wv[i] += (w - Wv[i]) * 0.3
        Nx[i] = th + w * Math.min(2, f)
      }
      for (let c = 0; c < n; c++) Th[cells[c]] = Nx[cells[c]]
    }
    for (let it = 0; it < 260; it++) step(num(params, 'chiral', 0.6), num(params, 'rate', 0.4), num(params, 'bind', 0.12))

    const G = 6, gx = new Uint8Array(N)
    let prevDown = false
    return wrapLoop(() => {
      t = clock.nowSeconds()
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      hx = ptr ? ptr.x : sdf.w * (0.5 + 0.36 * Math.sin(t * 0.39)); hy = ptr ? ptr.y : sdf.h * (0.5 + 0.38 * Math.cos(t * 0.31)); pull = ptr ? 0.8 * interact : 0.3
      if (down && !prevDown) {
        /* a press shakes the tray: headings scatter, hardest where it lands */
        const r = Math.min(sdf.w, sdf.h) * (0.25 + 0.12 * interact)
        for (const i of cells) { const d = Math.hypot(((i % gw) - 0.5) * cx - hx, (((i / gw) | 0) - 0.5) * cy - hy); if (d < r) Th[i] += (rng() - 0.5) * 9 * (1 - d / r) }
      }
      prevDown = down
      step(num(params, 'chiral', 0.6), num(params, 'rate', 0.4), num(params, 'bind', 0.12))

      /* colour is the winding: how far a cell stands from its neighbours */
      for (let c = 0; c < n; c++) {
        const i = cells[c]
        let a = 0, b = 0
        for (let q = 0; q < 4; q++) { const j = isIn[i + O[q]] ? i + O[q] : i; a += Math.cos(Th[j]); b += Math.sin(Th[j]) }
        const order = Math.hypot(a, b) / 4, face = 0.5 + 0.5 * Math.cos(Th[i] - 0.8)
        gx[i] = order < 0.6 ? 5 : Math.min(4, (face * 5) | 0)
      }
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const L = Math.min(cx * (W / sdf.w), cy * (H / sdf.h)), len = (L * num(params, 'length', 1.1)) / 2, wide = L * 0.17
      for (let g = 0; g < G; g++) {
        ctx.beginPath()
        for (let c = 0; c < n; c++) {
          const i = cells[c]
          if (gx[i] !== g) continue
          const x = (((i % gw) - 0.5) * cx * W) / sdf.w, y = ((((i / gw) | 0) - 0.5) * cy * H) / sdf.h, a = Math.cos(Th[i]), b = Math.sin(Th[i])
          /* a compass needle: a long point ahead, a blunt tail */
          ctx.moveTo(x + a * len, y + b * len); ctx.lineTo(x - b * wide - a * len * 0.45, y + a * wide - b * len * 0.45); ctx.lineTo(x - a * len, y - b * len); ctx.lineTo(x + b * wide - a * len * 0.45, y - a * wide - b * len * 0.45); ctx.closePath()
        }
        ctx.fillStyle = g === 5 ? pc('accent', 1) : g < 2 ? pc('dim', 0.12 + 0.08 * g) : pc('fg', 0.25 + 0.25 * (g - 1))
        ctx.fill()
      }
    })
  },
}
