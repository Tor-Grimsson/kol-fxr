// Linearized shallow water: h_tt = c^2 lap(h), leapfrog, walls that reflect the
// surface whole (Neumann). Four roaming paddles sweep their pitch slowly through
// the basin's resonances. Drawn as a stack of section lines, near over far.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, stampGrid, pc, maskOf } from '../common.js'

const PARAMS = [
  { key: 'speed', type: 'range', min: 0.2, max: 2.4, default: 1.2, step: 0.1, label: 'wave speed' },
  { key: 'damp', type: 'range', min: 0.99, max: 0.999, default: 0.997, step: 0.001, label: 'persistence' },
  { key: 'res', type: 'int', min: 80, max: 240, default: 120, step: 20, label: 'grid resolution' },
  { key: 'excite', type: 'range', min: 0.01, max: 0.5, default: 0.1, step: 0.01, label: 'paddle strength' },
  { key: 'lines', type: 'int', min: 20, max: 90, default: 54, step: 2, label: 'section lines' },
  { key: 'relief', type: 'range', min: 0.2, max: 3, default: 1.5, step: 0.1, label: 'relief' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_fluid_04_swe = {
  id: 'r2-fluid-04-swe',
  name: 'Shallow water resonance',
  repo: 'Linearized shallow water, ripple tank, Tessendorf 2001',
  summary: 'Linearized 2D wave equation with reflective walls. Roaming sources excite standing waves that belong to the shape of the basin, drawn as section lines over a rising and sinking surface.',
  helps: 'Each letter holds its own resonance, seen from the side as relief instead of from above as fringes.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['speed', 'damp', 'excite', 'lines', 'relief', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const cut = maskOf(sdf)
    const nx = num(params, 'res', 120) + 2, ny = Math.round((nx - 2) * (H / W)) + 2, size = nx * ny
    const gx = sdf.w / (nx - 2), gy = sdf.h / (ny - 2)
    let h = new Float32Array(size), hp = new Float32Array(size), hn = new Float32Array(size)
    const wet = new Uint8Array(size)
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++)
      wet[j * nx + i] = sdf.sample((i - 0.5) * gx, (j - 0.5) * gy) < 0 ? 1 : 0
    const add = (x, y, r, a) => stampGrid(nx, ny, { x, y }, r, (i, w) => { if (wet[i]) { const v = a * w * w * (3 - 2 * w); h[i] += v; hp[i] += v } })
    const src = Array.from({ length: 4 }, () => { const p = sampleInside(sdf, rng); return { x: p[0] / gx, y: p[1] / gy, ph: rng() * 6.28, f: 0.7 + rng() * 0.6 } })
    let n = 0, gain = 1, prevDown = false, lastX = 0, lastY = 0, had = false

    return wrapLoop(() => {
      const r = Math.min(0.68, num(params, 'speed', 1.2) * 0.28), r2 = r * r
      const damp = num(params, 'damp', 0.997), ex = num(params, 'excite', 0.1)
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null

      // the hand drags a hull through the surface; a press drops a stone
      if (ptr) {
        const x = ptr.x / gx, y = ptr.y / gy
        const v = had ? Math.min(3, Math.hypot(x - lastX, y - lastY)) : 0
        add(x, y, nx * 0.07, -(0.02 + 0.09 * v) * interact)
        if (ptr.down && !prevDown) add(x, y, nx * 0.13, -1.5 * Math.min(2, interact))
        lastX = x; lastY = y
      }
      had = !!ptr; prevDown = !!(ptr && ptr.down)

      for (let s = 0; s < 3; s++) {
        n++
        for (const q of src) {
          const w = (r * Math.PI * 2) / (nx * (0.3 + 0.1 * Math.sin(t * 0.11 + q.ph))) * q.f
          q.ph += w
          add(q.x + Math.sin(t * 0.2 + q.f * 9) * nx * 0.12, q.y + Math.cos(t * 0.17 + q.f * 7) * ny * 0.12, 5, ex * 0.35 * Math.sin(q.ph))
        }
        for (let j = 1; j < ny - 1; j++) for (let i = j * nx + 1, e = j * nx + nx - 1; i < e; i++) {
          if (!wet[i]) continue
          const c = h[i]
          const lap = (wet[i - 1] ? h[i - 1] : c) + (wet[i + 1] ? h[i + 1] : c) + (wet[i - nx] ? h[i - nx] : c) + (wet[i + nx] ? h[i + nx] : c) - 4 * c
          const v = c + (c - hp[i]) * damp + r2 * lap
          hn[i] = v > 6 ? 6 : v < -6 ? -6 : v === v ? v * 0.9995 : 0
        }
        const q = hp; hp = h; h = hn; hn = q
      }
      let rms = 0, wetN = 1
      for (let i = 0; i < size; i += 3) if (wet[i]) { rms += h[i] * h[i]; wetN++ }
      rms = Math.sqrt(rms / wetN)
      gain += (1 / Math.max(0.12, rms) - gain) * 0.03

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      const L = num(params, 'lines', 54), gap = H / L, sx = W / (nx - 2), K = Math.min(W, H) / 540
      const amp = gain * gap * 1.7 * num(params, 'relief', 1.5), lim = gap * 4.5
      const bg = pc('bg', 1), low = pc('dim', 0.2), top = pc('fg', 0.95)
      ctx.lineJoin = 'round'
      for (let l = 0; l < L; l++) {
        const y0 = (l + 0.75) * gap
        const gyv = (y0 / H) * (ny - 2) + 0.5, j = Math.max(1, Math.min(ny - 3, gyv | 0)), fy = Math.min(1, Math.max(0, gyv - j)), row = j * nx
        const at = (i) => { const v = (h[row + i] * (1 - fy) + h[row + i + nx] * fy) * amp / lim; return y0 - (lim * v) / Math.sqrt(1 + v * v) }
        // hide what is behind, then the line, then its crests
        ctx.fillStyle = bg
        ctx.beginPath()
        for (let i = 1; i < nx - 1; i++) {
          if (!wet[row + i]) continue
          let e = i
          ctx.moveTo((i - 0.5) * sx, y0 + gap * 2)
          while (e < nx - 1 && wet[row + e]) { ctx.lineTo((e - 0.5) * sx, at(e)); e++ }
          ctx.lineTo((e - 1.5) * sx, y0 + gap * 2)
          i = e
        }
        ctx.fill()
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? top : low
          ctx.lineWidth = (pass ? 3 : 2) * K
          ctx.beginPath()
          let on = false
          for (let i = 1; i < nx - 1; i++) {
            const y = wet[row + i] ? at(i) : NaN
            if (!(y === y) || (pass && y > y0 - gap * 0.9)) { on = false; continue }
            if (on) ctx.lineTo((i - 0.5) * sx, y); else ctx.moveTo((i - 0.5) * sx, y)
            on = true
          }
          ctx.stroke()
        }
      }
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(cut, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
    })
  },
}
