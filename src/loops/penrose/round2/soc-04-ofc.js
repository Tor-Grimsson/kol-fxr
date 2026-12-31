// Olami-Feder-Christensen earthquakes. Stress is loaded evenly; a site past the threshold breaks, drops to zero and hands
// alpha of its stress to each of four neighbours, which may break in turn. Below alpha = 1/4 energy is lost and the model
// still finds its own critical point. Every break also kicks an elastic sheet, z'' = c^2 lap z - k z - d z', and the picture is that
// sheet seen from the side as stacked traces: quiet ground, a quake, and the wave it sends out.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, roleRGB } from '../common.js'

const PARAMS = [
  { key: 'rows', type: 'int', min: 24, max: 64, default: 36, step: 2, label: 'traces' },
  { key: 'alpha', type: 'range', min: 0.1, max: 0.25, default: 0.21, step: 0.005, label: 'stress passed on' },
  { key: 'load', type: 'range', min: 0.0005, max: 0.01, default: 0.002, step: 0.0005, label: 'loading rate' },
  { key: 'height', type: 'range', min: 0.2, max: 3, default: 1.2, step: 0.1, label: 'wave height' },
  { key: 'ring', type: 'range', min: 0.9, max: 0.995, default: 0.97, step: 0.005, label: 'ringing' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_soc_04_ofc = {
  id: 'r2-soc-04-ofc',
  name: 'OFC earthquake',
  repo: 'Olami, Feder & Christensen 1992',
  summary: 'Stress builds evenly until a site breaks and passes part of it on. Most breaks are small, a few cross the whole region, and each one sends a wave through a sheet drawn as stacked seismograph traces.',
  helps: 'Long quiet, sudden release: the slow build shows as the ground lifting.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['alpha', 'load', 'height', 'ring', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const rows = num(params, 'rows', 36), sx = W / sdf.w, sy = H / sdf.h, gapY = sdf.h / (rows + 1)
    const cell = Math.max(5, gapY / 2.2), gw = Math.ceil(sdf.w / cell) + 2, gh = rows * 2 + 4, stepX = sdf.w / (gw - 2), stepY = gapY / 2, N = gw * gh
    const F = new Float32Array(N), z = new Float32Array(N), v = new Float32Array(N), glow = new Float32Array(N), isIn = new Uint8Array(N)
    let cells = new Int32Array(N), n = 0
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) {
      const i = y * gw + x
      if (sdf.sample((x - 0.5) * stepX, y * stepY) < 0) { isIn[i] = 1; cells[n++] = i; F[i] = rng() }
    }
    cells = cells.slice(0, n)
    const stack = new Int32Array(N * 4)

    function quake(alpha) {
      let top = 0, size = 0
      for (let c = 0; c < n; c++) if (F[cells[c]] >= 1) stack[top++] = cells[c]
      while (top > 0 && size < 20000) {
        const i = stack[--top], f = F[i]
        if (f < 1) continue
        F[i] = 0; size++
        glow[i] = 1; v[i] -= 0.55
        const g = alpha * f
        for (let q = 0; q < 4; q++) {
          const j = q === 0 ? i - 1 : q === 1 ? i + 1 : q === 2 ? i - gw : i + gw
          if (!isIn[j]) continue
          F[j] += g
          if (F[j] >= 1 && top < stack.length) stack[top++] = j
        }
      }
      return size
    }
    /* run in, so the first frame is already critical */
    for (let it = 0; it < 900; it++) { for (let c = 0; c < n; c++) F[cells[c]] += 0.01; quake(num(params, 'alpha', 0.21)) }
    glow.fill(0); v.fill(0)
    let prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1), alpha = num(params, 'alpha', 0.21), load = num(params, 'load', 0.002)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      const hx = ptr ? ptr.x : sdf.w * (0.5 + 0.38 * Math.sin(t * 0.4)), hy = ptr ? ptr.y : sdf.h * (0.5 + 0.38 * Math.cos(t * 0.29))
      /* the hand is a plate pushing in: stress climbs under it; a press breaks a whole patch at once */
      const r = Math.min(sdf.w, sdf.h) * (ptr ? 0.12 + 0.05 * interact : 0.14), push = ptr ? 0.02 * interact : 0.008, hit = down && !prevDown ? 1 : 0
      prevDown = down
      for (let c = 0; c < n; c++) {
        const i = cells[c], dx = ((i % gw) - 0.5) * stepX - hx, dy = ((i / gw) | 0) * stepY - hy, d = dx * dx + dy * dy, w = d < r * r ? 1 - Math.sqrt(d) / r : 0
        F[i] += load + push * w
        if (hit && w > 0.2) { F[i] = 1.01; v[i] -= 2.5 * w * interact }
      }
      quake(alpha)

      const ring = num(params, 'ring', 0.97)
      for (let it = 0; it < 2; it++) {
        for (let c = 0; c < n; c++) { const i = cells[c], l = z[i - 1] + z[i + 1] + z[i - gw] + z[i + gw] - 4 * z[i]; v[i] = (v[i] + 0.22 * l - 0.004 * z[i]) * ring }
        for (let c = 0; c < n; c++) { const i = cells[c]; z[i] += v[i]; if (!(z[i] > -12 && z[i] < 12)) { z[i] = 0; v[i] = 0 } }
      }
      for (let c = 0; c < n; c++) glow[cells[c]] *= 0.955

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const lift = gapY * num(params, 'height', 1.2) * sy
      const [r0, g0, b0] = roleRGB('bg')
      ctx.lineJoin = 'bevel'
      ctx.lineCap = 'butt'
      const ground = `rgb(${r0},${g0},${b0})`, line = pc('fg', 0.8), broken = pc('warm', 1)
      const thin = Math.max(1.4, Math.min(W, H) * 0.0036)
      /* back to front: each trace hides what stands behind it */
      for (let row = 1; row <= rows; row++) {
        const y0 = row * gapY * sy, base = row * 2 * gw
        let from = -1
        for (let x = 1; x < gw; x++) {
          const on = x < gw - 1 && isIn[base + x]
          if (on && from < 0) from = x
          if (on || from < 0) continue
          const to = x
          if (to - from > 1) {
            const Y = (q) => { const i = base + q; return y0 - lift * (Math.max(-1.2, Math.min(3.2, -z[i] * 0.55)) + F[i] * 0.28) }
            ctx.beginPath()
            ctx.moveTo((from - 0.5) * stepX * sx, y0 + lift * 0.6)
            for (let q = from; q < to; q++) ctx.lineTo((q - 0.5) * stepX * sx, Y(q))
            ctx.lineTo((to - 1.5) * stepX * sx, y0 + lift * 0.6)
            ctx.closePath()
            ctx.fillStyle = ground
            ctx.fill()
            ctx.beginPath()
            ctx.moveTo((from - 0.5) * stepX * sx, Y(from))
            for (let q = from + 1; q < to; q++) ctx.lineTo((q - 0.5) * stepX * sx, Y(q))
            ctx.strokeStyle = line
            ctx.lineWidth = thin
            ctx.stroke()
            /* where it broke a moment ago */
            ctx.beginPath()
            let pen = false
            for (let q = from; q < to; q++) {
              if (glow[base + q] > 0.25 || glow[base + q + gw] > 0.25) { if (pen) ctx.lineTo((q - 0.5) * stepX * sx, Y(q)); else ctx.moveTo((Math.max(from, q - 1) - 0.5) * stepX * sx, Y(Math.max(from, q - 1))), ctx.lineTo((q - 0.5) * stepX * sx, Y(q)); pen = true } else pen = false
            }
            ctx.strokeStyle = broken
            ctx.lineWidth = thin * 2.2
            ctx.stroke()
          }
          from = -1
        }
      }
    })
  },
}
