import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

// Birkhoff-Rott vortex sheets, Krasny's smoothed kernel, periodic across the frame. With x and y scaled so the frame is
// 2 pi wide, a sheet element of strength g moves every other point by
//   u = -g/2 sinh(dy) / (cosh(dy) - cos(dx) + d^2),   v = g/2 sin(dx) / (the same).
// A flat sheet is unstable and rolls into spirals. Points are added where it stretches; a sheet that has wound up runs
// back to flat and starts over, and the sheets take turns at that.

const TAU = Math.PI * 2

const PARAMS = [
  { key: 'sheets', type: 'int', min: 1, max: 7, default: 6, label: 'sheets' },
  { key: 'waves', type: 'int', min: 1, max: 5, default: 2, label: 'eddies per sheet' },
  { key: 'delta', type: 'range', min: 0.1, max: 0.6, default: 0.22, step: 0.02, label: 'core size' },
  { key: 'gamma', type: 'range', min: 0.2, max: 3, default: 1.6, step: 0.1, label: 'circulation' },
  { key: 'life', type: 'range', min: 4, max: 24, default: 8, step: 1, label: 'time before it unwinds' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const CAP = 320, N0 = 80

export const r2_curve_05_vortex_sheet = {
  id: 'r2-curve-05-vortex-sheet',
  name: 'Vortex sheet roll-up',
  repo: 'Birkhoff and Rott; Krasny, J. Comput. Phys. 1986',
  summary: 'Layers of fluid slide past each other, and the sheets between them are followed by the Birkhoff-Rott equation with a smoothed kernel. The Kelvin-Helmholtz instability winds each sheet into spirals; a wound sheet runs back to flat and rolls up anew.',
  helps: 'Ink layers folding into each other, one sheet always further along than the next.',
  params: PARAMS,
  skip: ['resolution'], /* a curve drawn at the layer's own size: the baked size never reaches the picture */
  live: ['delta', 'gamma', 'life', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const L = Math.round(num(params, 'sheets', 6)), waves = Math.round(num(params, 'waves', 2))
    const K = TAU / W
    const sheet = []
    const flat = (s) => {
      s.n = N0; s.age = 0; s.back = 0
      const p = rng() * TAU, q = rng() * TAU, a = 0.15 + 0.05 * rng()
      for (let i = 0; i < N0; i++) {
        const al = i / N0
        s.a[i] = al
        s.x[i] = al * TAU + a * Math.sin(al * TAU * waves + p)
        s.y[i] = s.base + a * Math.sin(al * TAU * waves + p) + 0.025 * Math.sin(al * TAU * (waves + 1) + q)
      }
    }
    for (let l = 0; l < L; l++) {
      const s = { x: new Float64Array(CAP), y: new Float64Array(CAP), a: new Float64Array(CAP), n: 0, base: ((l + 0.5) / L) * H * K, sign: l & 1 ? -1 : 1, age: 0, back: 0 }
      flat(s)
      sheet.push(s)
    }
    const T = L * CAP
    const x = new Float64Array(T), y = new Float64Array(T), g = new Float64Array(T), sn = new Float64Array(T), cs = new Float64Array(T), sh = new Float64Array(T), ch = new Float64Array(T), u = new Float64Array(T), v = new Float64Array(T)
    const bx = new Float64Array(CAP), by = new Float64Array(CAP), ba = new Float64Array(CAP)
    let prevT = null, prevDown = false, frame = 0, twist = 0, tx = Math.PI, ty = 1

    const move = (dt, ptr, edge) => {
      const d2 = num(params, 'delta', 0.22) ** 2, gam = num(params, 'gamma', 1.6), life = num(params, 'life', 8), interact = num(params, 'interact', 1)
      let n = 0
      for (const s of sheet) {
        const full = s.back ? 0 : Math.min(1, s.age * 3)
        for (let i = 0; i < s.n; i++, n++) {
          x[n] = s.x[i]; y[n] = s.y[i]
          const a0 = i ? s.a[i - 1] : s.a[s.n - 1] - 1, a1 = i + 1 < s.n ? s.a[i + 1] : s.a[0] + 1
          g[n] = s.sign * gam * full * (a1 - a0) * 0.5
          sn[n] = Math.sin(x[n]); cs[n] = Math.cos(x[n])
          const e = Math.exp(Math.max(-30, Math.min(30, y[n] - H * K * 0.5))), f = 1 / e
          sh[n] = (e - f) * 0.5; ch[n] = (e + f) * 0.5
        }
      }
      u.fill(0, 0, n); v.fill(0, 0, n)
      /* both of a pair at once: what one does to the other is the mirror of the reverse */
      for (let i = 0; i < n; i++) {
        const si = sn[i], ci = cs[i], hi = sh[i], ki = ch[i], gi = g[i]
        let ui = 0, vi = 0
        for (let j = i + 1; j < n; j++) {
          const w = 0.5 / (ki * ch[j] - hi * sh[j] - ci * cs[j] - si * sn[j] + d2)
          const a = (hi * ch[j] - ki * sh[j]) * w, b = (si * cs[j] - ci * sn[j]) * w
          ui -= a * g[j]; vi += b * g[j]
          u[j] += a * gi; v[j] -= b * gi
        }
        u[i] += ui; v[i] += vi
      }
      /* the hand is a vortex of its own; a press flips it over, hard */
      const hand = ptr ? 0.7 * interact : 0
      if (edge) twist = 5 * interact
      twist *= 0.97
      if (ptr) { tx = (ptr.x / sdf.w) * TAU; ty = (ptr.y / sdf.h) * H * K }
      const str = hand - twist
      n = 0
      for (const s of sheet) {
        s.age += dt
        for (let i = 0; i < s.n; i++, n++) {
          let a = u[n], b = v[n]
          if (Math.abs(str) > 0.01) {
            const dy = y[n] - ty, w = (0.5 * str) / (Math.cosh(Math.max(-20, Math.min(20, dy))) - Math.cos(x[n] - tx) + 0.12)
            a -= Math.sinh(Math.max(-20, Math.min(20, dy))) * w * Math.exp(-dy * dy * 0.6); b += Math.sin(x[n] - tx) * w * Math.exp(-dy * dy * 0.6)
          }
          const m = Math.hypot(a, b)
          if (!(m < 6)) { a = m > 0 ? (a / m) * 6 : 0; b = m > 0 ? (b / m) * 6 : 0 }
          s.x[i] += a * dt; s.y[i] += b * dt
        }
        if (!s.back && (s.age > life || s.n > CAP - 8)) s.back = 1e-6
        if (s.back) {
          s.back += dt * 1.1
          /* slack taken out along the sheet unwinds a spiral without tearing it */
          for (let k = 0; k < 110; k++) {
            let px = s.x[s.n - 1] - TAU, py = s.y[s.n - 1]
            const fx = s.x[0] + TAU, fy = s.y[0]
            for (let i = 0; i < s.n; i++) {
              const qx = i + 1 < s.n ? s.x[i + 1] : fx, qy = i + 1 < s.n ? s.y[i + 1] : fy, ax = s.x[i], ay = s.y[i]
              s.x[i] += (px + qx - 2 * ax) * 0.4; s.y[i] += (py + qy - 2 * ay) * 0.4
              px = ax; py = ay
            }
          }
          const f = Math.min(1, Math.max(0, s.back - 0.6) ** 2 * 0.25)
          for (let i = 0; i < s.n; i++) { s.x[i] += (s.a[i] * TAU - s.x[i]) * f; s.y[i] += (s.base - s.y[i]) * f }
          if (s.back > 1.5) flat(s)
        } else if ((frame + (s.sign > 0 ? 0 : 2)) % 4 === 0) {
          let m = 0
          for (let i = 0; i < s.n && m < CAP - 2; i++) {
            const last = i + 1 === s.n, qx = last ? s.x[0] + TAU : s.x[i + 1], qy = last ? s.y[0] : s.y[i + 1], qa = last ? s.a[0] + 1 : s.a[i + 1]
            bx[m] = s.x[i]; by[m] = s.y[i]; ba[m++] = s.a[i]
            const gap = Math.hypot(qx - s.x[i], qy - s.y[i])
            if (gap > 0.14 && s.n + 4 < CAP) {
              const px = i ? s.x[i - 1] : s.x[s.n - 1] - TAU, py = i ? s.y[i - 1] : s.y[s.n - 1]
              const r = (i + 2) % s.n, rx = s.x[r] + (i + 2 >= s.n ? TAU : 0), ry = s.y[r]
              bx[m] = (9 * (s.x[i] + qx) - px - rx) / 16; by[m] = (9 * (s.y[i] + qy) - py - ry) / 16; ba[m++] = (s.a[i] + qa) * 0.5
            }
          }
          s.x.set(bx); s.y.set(by); s.a.set(ba); s.n = m
        }
      }
      frame++
    }
    /* set off one after the other, so there is always a spiral and always a fresh start */
    for (let l = 0; l < L; l++) sheet[l].age = (((l * 2) % (L + 1)) * num(params, 'life', 8)) / (L + 1)
    for (let i = 0; i < 420; i++) move(1 / 120, null, false)

    const ROLE = ['dim', 'accent', 'bg', 'warm', 'dim', 'fg', 'accent']

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.03, t - prevT))
      prevT = t
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      move(dt, ptr, edge)

      clear(ctx, W, H)
      ctx.lineJoin = ctx.lineCap = 'round'
      const k = W / TAU
      for (let l = 0; l < L; l++) {
        const s = sheet[l]
        ctx.beginPath()
        ctx.moveTo((s.x[0] - TAU) * k, s.y[0] * k)
        for (let c = -1; c <= 1; c++) for (let i = 0; i < s.n; i++) ctx.lineTo((s.x[i] + c * TAU) * k, s.y[i] * k)
        ctx.lineTo((s.x[0] + 2 * TAU) * k, s.y[0] * k)
        ctx.strokeStyle = pc('fg', 1)
        ctx.lineWidth = Math.max(4, W * 0.011)
        ctx.stroke()
        ctx.lineTo(W * 3, H * 2); ctx.lineTo(-W * 2, H * 2); ctx.closePath()
        ctx.fillStyle = ROLE[l] === 'bg' ? 'rgba(10,11,20,1)' : pc(ROLE[l], 1)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
