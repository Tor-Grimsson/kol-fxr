import { Delaunay } from 'd3-delaunay'
import { num, bool } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc } from '../common.js'

// Centroidal Voronoi tessellation under a moving density. Every cell of a coarse lattice goes to its nearest site, and
// each site steps toward the density-weighted middle of what it was given (Lloyd). The density keeps travelling, so the
// sites chase it and never settle: they crowd where it is high and spread where it is low.

const PARAMS = [
  { key: 'N', type: 'int', min: 100, max: 900, default: 460, step: 20, label: 'sites' },
  { key: 'waveFreq', type: 'range', min: 0.2, max: 3, default: 1, step: 0.05, label: 'wave size' },
  { key: 'waveSpeed', type: 'range', min: 0, max: 3, default: 0.9, step: 0.05, label: 'wave speed' },
  { key: 'waveAmp', type: 'range', min: 0, max: 1, default: 0.85, step: 0.05, label: 'crowding' },
  { key: 'relax', type: 'range', min: 0.02, max: 1, default: 0.3, step: 0.02, label: 'chase' },
  { key: 'drawCells', type: 'boolean', default: true, label: 'cell walls' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const LV = 6

export const r2_geom_05_cvt_density = {
  id: 'r2-geom-05-cvt-density',
  name: 'Travelling density',
  repo: 'Du, Faber and Gunzburger 1999; Lloyd relaxation, d3-delaunay',
  summary: 'A centroidal Voronoi foam whose density field keeps moving. Each bubble walks to the weighted middle of its own cell, so they pack small and bright along the waves and open wide in the troughs, and never come to rest.',
  helps: 'A halftone that carries itself: the tone is made by where the bubbles choose to stand.',
  params: PARAMS,
  live: ['waveFreq', 'waveSpeed', 'waveAmp', 'relax', 'drawCells', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const sx = W / sdf.w, sy = H / sdf.h
    const N = num(params, 'N', 460)
    const pts = new Float64Array(N * 2)
    for (let i = 0; i < N; i++) { const [x, y] = sampleInside(sdf, rng); pts[i * 2] = x; pts[i * 2 + 1] = y }
    const del = new Delaunay(pts)
    const gk = 104 / Math.max(sdf.w, sdf.h)
    const gw = Math.max(8, Math.round(sdf.w * gk)), gh = Math.max(8, Math.round(sdf.h * gk))
    const cw = sdf.w / gw, ch = sdf.h / gh
    const inside = new Uint8Array(gw * gh)
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) inside[y * gw + x] = sdf.sample((x + 0.5) * cw, (y + 0.5) * ch) < 0 ? 1 : 0
    const mx = new Float64Array(N), my = new Float64Array(N), mw = new Float64Array(N), count = new Float32Array(N)
    const rad = new Float32Array(N), tone = new Float32Array(N)
    const size = Math.max(sdf.w, sdf.h)
    const bursts = []
    let phase = 0, prevT = null, prevDown = false, hx = sdf.w / 2, hy = sdf.h / 2, hk = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      phase += dt * num(params, 'waveSpeed', 0.9)
      const freq = (num(params, 'waveFreq', 1) * 7) / size, amp = num(params, 'waveAmp', 0.85), relax = num(params, 'relax', 0.3)
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      /* the hand is a crowd: sites gather to it; a press opens a hole that runs outward */
      if (ptr) { hx = ptr.x; hy = ptr.y }
      hk += ((ptr ? interact : 0) - hk) * 0.06
      if (edge) { bursts.push({ x: ptr.x, y: ptr.y, t0: t }); if (bursts.length > 3) bursts.shift() }
      while (bursts.length && t - bursts[0].t0 > 1.6) bursts.shift()

      mx.fill(0); my.fill(0); mw.fill(0); count.fill(0)
      const pr2 = (size * 0.13) ** 2
      let at = 0
      for (let gy = 0; gy < gh; gy++) {
        const y = (gy + 0.5) * ch
        for (let gx = 0; gx < gw; gx++) {
          if (!inside[gy * gw + gx]) continue
          const x = (gx + 0.5) * cw
          const a = Math.sin(x * freq + 1.3 * Math.sin(y * freq * 0.8 + phase * 0.7) + phase)
          const b = Math.sin(y * freq * 1.2 - phase * 0.8 + 1.1 * Math.sin(x * freq * 0.7 - phase * 0.5))
          const s = (a + b + 2) * 0.25
          let rho = 0.05 + amp * s * s * s * 1.6
          if (hk > 0.01) { const q = (x - hx) * (x - hx) + (y - hy) * (y - hy); rho += hk * 2.4 * Math.exp(-q / pr2) }
          for (const v of bursts) { const q = (Math.hypot(x - v.x, y - v.y) - (t - v.t0) * size * 0.5) / (size * 0.07); rho += 3 * interact * Math.exp(-q * q) * (1 - (t - v.t0) / 1.6); if (q < 0) rho *= 0.35 }
          at = del.find(x, y, at)
          mx[at] += x * rho; my[at] += y * rho; mw[at] += rho; count[at]++
        }
      }
      for (let i = 0; i < N; i++) {
        if (mw[i] > 1e-9) {
          const nx = pts[i * 2] + (mx[i] / mw[i] - pts[i * 2]) * relax, ny = pts[i * 2 + 1] + (my[i] / mw[i] - pts[i * 2 + 1]) * relax
          if (Number.isFinite(nx + ny) && sdf.sample(nx, ny) < 0) { pts[i * 2] = nx; pts[i * 2 + 1] = ny }
          const r = Math.sqrt((count[i] * cw * ch) / Math.PI), k = mw[i] / count[i]
          rad[i] += (r - rad[i]) * 0.12
          tone[i] += (Math.min(1, k * 0.85) - tone[i]) * 0.12
        } else { /* squeezed out of the lattice: start again somewhere open */
          const [x, y] = sampleInside(sdf, rng)
          pts[i * 2] = x; pts[i * 2 + 1] = y; rad[i] = 0
        }
      }
      del.update()

      clear(ctx, W, H)
      if (bool(params, 'drawCells', true)) {
        ctx.save()
        ctx.beginPath()
        ctx.scale(sx, sy)
        const { halfedges, triangles } = del
        const v = del.voronoi([0, 0, sdf.w, sdf.h]), cc = v.circumcenters
        for (let e = 0; e < halfedges.length; e++) {
          const o = halfedges[e]
          if (o < e) continue
          const a = ((e / 3) | 0) * 2, b = ((o / 3) | 0) * 2
          const m = triangles[e] * 2
          if (sdf.sample(cc[a], cc[a + 1]) >= 0 || sdf.sample(cc[b], cc[b + 1]) >= 0 || sdf.sample(pts[m], pts[m + 1]) >= 0) continue
          ctx.moveTo(cc[a], cc[a + 1]); ctx.lineTo(cc[b], cc[b + 1])
        }
        ctx.restore()
        ctx.strokeStyle = pc('dim', 0.17)
        ctx.lineWidth = Math.max(1.4, Math.min(W, H) * 0.003)
        ctx.stroke()
      }
      for (let l = 0; l < LV; l++) {
        ctx.beginPath()
        for (let i = 0; i < N; i++) {
          if (Math.min(LV - 1, Math.floor(tone[i] * LV)) !== l) continue
          const r = Math.max(1.6, rad[i] * sx * (0.42 + 0.4 * tone[i])), x = pts[i * 2] * sx, y = pts[i * 2 + 1] * sy
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2)
        }
        ctx.fillStyle = l < 2 ? pc('dim', 0.11 + l * 0.08) : l < 4 ? pc('warm', 0.6 + (l - 2) * 0.35) : l === 4 ? pc('accent', 1) : pc('fg', 1)
        ctx.fill()
      }
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
