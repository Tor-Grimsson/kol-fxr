import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc, maskOf } from '../common.js'

// Power diagram (Laguerre-Voronoi). Each site owns the points where |x - s|^2 - r^2 is smallest, so a wall between two
// sites is still straight and square to the line between them, but slides toward the lighter one, and a light site can
// lose its cell altogether. Each cell is the frame clipped by one half-plane per other site, nearest first.

const PARAMS = [
  { key: 'N', type: 'int', min: 20, max: 200, default: 70, step: 10, label: 'sites' },
  { key: 'weightAmp', type: 'range', min: 0, max: 200, default: 110, step: 5, label: 'swell' },
  { key: 'freq', type: 'range', min: 0.1, max: 2.5, default: 0.7, step: 0.05, label: 'breathing' },
  { key: 'drift', type: 'range', min: 0, max: 1, default: 0.4, step: 0.05, label: 'site drift' },
  { key: 'gap', type: 'range', min: 0, max: 20, default: 7, step: 1, label: 'wall width' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_geom_01_power = {
  id: 'r2-geom-01-power',
  name: 'Power diagram',
  repo: 'Aurenhammer 1987, Laguerre-Voronoi',
  summary: 'Weighted Voronoi cells: every site carries a radius that swells and sinks, and the straight walls slide with it. Heavy cells crowd their neighbours out until some close up and vanish, then come back.',
  helps: 'A cross-section of tissue that breathes; cells are born and die at their corners.',
  params: PARAMS,
  live: ['weightAmp', 'freq', 'drift', 'gap', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const sx = W / sdf.w, sy = H / sdf.h
    const N = num(params, 'N', 70)
    const mask = maskOf(sdf)
    const hx = new Float64Array(N), hy = new Float64Array(N), x = new Float64Array(N), y = new Float64Array(N)
    const ph = new Float64Array(N), pa = new Float64Array(N), sp = new Float64Array(N), r = new Float64Array(N), hot = new Float64Array(N)
    for (let i = 0; i < N; i++) {
      let best = -1
      for (let k = 0; k < 12; k++) {
        const [u, v] = sampleInside(sdf, rng)
        let near = 1e9
        for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot(u - hx[j], v - hy[j]))
        if (near > best) { best = near; hx[i] = u; hy[i] = v }
      }
      ph[i] = rng() * Math.PI * 2; pa[i] = rng() * Math.PI * 2; sp[i] = 0.7 + 0.7 * rng()
    }
    const spacing = Math.sqrt((sdf.w * sdf.h) / N)
    const LV = 5
    const path = Array.from({ length: LV + 1 }, () => ({ n: 0, at: new Int32Array(N + 1), pts: new Float32Array(N * 48) }))
    let ax = new Float64Array(128), ay = new Float64Array(128), cxs = new Float64Array(128), cys = new Float64Array(128)
    const nxs = new Float32Array(N), nys = new Float32Array(N), nr = new Float32Array(N)
    const waves = [] /* presses: { x, y, t0 } */
    let prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const amp = num(params, 'weightAmp', 110), freq = num(params, 'freq', 0.7), drift = num(params, 'drift', 0.4)
      const gap = num(params, 'gap', 7) * 0.5, interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (edge) { waves.push({ x: ptr.x, y: ptr.y, t0: t }); if (waves.length > 4) waves.shift() }
      while (waves.length && t - waves[0].t0 > 2) waves.shift()

      const reach = spacing * 1.7
      for (let i = 0; i < N; i++) {
        const a = pa[i] + t * freq * 0.5 * sp[i]
        x[i] = hx[i] + Math.cos(a) * drift * spacing * 0.6
        y[i] = hy[i] + Math.sin(a * 1.31) * drift * spacing * 0.6
        /* the hand is weight: cells under it swell, a press sends a swell outward */
        let want = 0
        if (ptr) { const q = Math.hypot(x[i] - ptr.x, y[i] - ptr.y); want = Math.exp(-(q * q) / (reach * reach)) * spacing * 0.8 * interact }
        hot[i] += (want - hot[i]) * 0.07
        let w = amp * (0.5 + 0.5 * Math.sin(t * freq * 2 * sp[i] + ph[i])) + hot[i]
        for (const v of waves) { const q = Math.hypot(x[i] - v.x, y[i] - v.y) - (t - v.t0) * sdf.w * 0.7; w += Math.exp(-(q * q) / (spacing * spacing)) * spacing * 1.2 * interact * (1 - (t - v.t0) / 2) }
        r[i] = Number.isFinite(w) ? Math.max(0, w) : 0
      }

      for (const p of path) p.n = 0
      nr.fill(0)
      for (let i = 0; i < N; i++) {
        let n = 4
        ax[0] = 0; ay[0] = 0; ax[1] = sdf.w; ay[1] = 0; ax[2] = sdf.w; ay[2] = sdf.h; ax[3] = 0; ay[3] = sdf.h
        for (let j = 0; j < N && n; j++) {
          if (j === i) continue
          const dx = x[j] - x[i], dy = y[j] - y[i], q = Math.hypot(dx, dy)
          if (q < 1e-6) continue
          const nx = dx / q, ny = dy / q, lim = (q * q + r[i] * r[i] - r[j] * r[j]) / (2 * q) - gap
          let m = 0, any = false
          let qx = ax[n - 1], qy = ay[n - 1], qd = (qx - x[i]) * nx + (qy - y[i]) * ny - lim
          for (let k = 0; k < n; k++) {
            const px = ax[k], py = ay[k], pd = (px - x[i]) * nx + (py - y[i]) * ny - lim
            if ((pd > 0) !== (qd > 0)) { const f = qd / (qd - pd); cxs[m] = qx + (px - qx) * f; cys[m++] = qy + (py - qy) * f; any = true }
            if (pd <= 0) { cxs[m] = px; cys[m++] = py } else any = true
            qx = px; qy = py; qd = pd
          }
          if (!any) continue
          let s = ax; ax = cxs; cxs = s; s = ay; ay = cys; cys = s
          n = Math.min(m, 100)
        }
        if (n < 3) continue
        let area = 0, mx = 0, my = 0
        for (let k = 0, l = n - 1; k < n; l = k++) { const c = ax[l] * ay[k] - ax[k] * ay[l]; area += c; mx += (ax[l] + ax[k]) * c; my += (ay[l] + ay[k]) * c }
        if (area < 60) continue
        nxs[i] = mx / (3 * area) * sx; nys[i] = my / (3 * area) * sy; nr[i] = Math.sqrt(area) * 0.11 * sx
        const f = r[i] / (amp + 1)
        const p = path[hot[i] > spacing * 0.35 || f > 1.02 ? LV : Math.min(LV - 1, Math.floor(f * LV))]
        const at = p.n ? p.at[p.n] : 0
        n = Math.min(n, 24)
        for (let k = 0; k < n; k++) { p.pts[at + k * 2] = ax[k] * sx; p.pts[at + k * 2 + 1] = ay[k] * sy }
        p.at[p.n] = at; p.at[++p.n] = at + n * 2
      }

      clear(ctx, W, H)
      ctx.lineJoin = 'round'
      ctx.lineWidth = Math.max(2, spacing * 0.09 * sx)
      for (let l = 0; l <= LV; l++) {
        const p = path[l]
        if (!p.n) continue
        ctx.beginPath()
        for (let c = 0; c < p.n; c++) {
          for (let k = p.at[c]; k < p.at[c + 1]; k += 2) k === p.at[c] ? ctx.moveTo(p.pts[k], p.pts[k + 1]) : ctx.lineTo(p.pts[k], p.pts[k + 1])
          ctx.closePath()
        }
        ctx.fillStyle = ctx.strokeStyle = l === LV ? pc('fg', 1) : l === LV - 1 ? pc('accent', 1) : l < 2 ? pc('dim', 0.09 + l * 0.06) : pc('warm', 0.45 + (l - 2) * 0.4)
        ctx.fill()
      }
      /* a nucleus in every cell that is open */
      ctx.fillStyle = 'rgba(10,11,20,0.9)'
      ctx.beginPath()
      for (let i = 0; i < N; i++) {
        if (nr[i] < 1.5) continue
        ctx.moveTo(nxs[i] + nr[i], nys[i]); ctx.arc(nxs[i], nys[i], nr[i], 0, Math.PI * 2)
      }
      ctx.fill()

      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
