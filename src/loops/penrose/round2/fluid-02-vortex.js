// Lagrangian point vortices with the Rosenhead-Moore kernel: every blob moves in
// the summed swirl of the others, u = gamma * perp(r) / (|r|^2 + delta^2). The
// blobs are few and strong; passive streaks sample the same sum, which is what
// makes the field visible.

import { num, bool } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, sdfGrad, pc } from '../common.js'
import { trail } from './trail.js'

const PARAMS = [
  { key: 'count', type: 'int', min: 6, max: 90, default: 30, step: 2, label: 'vortex count' },
  { key: 'delta', type: 'range', min: 10, max: 60, default: 24, step: 1, label: 'core radius' },
  { key: 'streaks', type: 'int', min: 400, max: 3000, default: 1500, step: 100, label: 'streaks' },
  { key: 'inject', type: 'range', min: 0, max: 4, default: 1, step: 0.1, label: 'renewal rate' },
  { key: 'diffuse', type: 'range', min: 0, max: 0.8, default: 0.15, step: 0.05, label: 'diffusion' },
  { key: 'trails', type: 'boolean', default: true, label: 'trails' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, VMAX = 90, SMAX = 3000

export const r2_fluid_02_vortex = {
  id: 'r2-fluid-02-vortex',
  name: 'Vortex particles',
  repo: 'Cottet & Koumoutsakos, Vortex Methods, Rosenhead-Moore kernel',
  summary: 'Pure Lagrangian vortex blobs; velocity recovered through a regularized Biot-Savart sum, no grid and no pressure solve. The vortices wander, pair, orbit and coalesce, and thousands of short streaks show the swirl between them.',
  helps: 'Spirals the size of a hand at full scale, brush strokes up close.',
  params: PARAMS,
  live: ['count', 'delta', 'streaks', 'inject', 'diffuse', 'trails', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const sx = W / sdf.w, sy = H / sdf.h, S = Math.min(sdf.w, sdf.h), K = Math.min(W, H) / 540
    const vx = new Float32Array(VMAX + 1), vy = new Float32Array(VMAX + 1), vg = new Float32Array(VMAX + 1)
    const aim = new Float32Array(VMAX) // circulation each blob grows towards
    const mx = new Float32Array(VMAX), my = new Float32Array(VMAX)
    const tx = new Float32Array(SMAX), ty = new Float32Array(SMAX), life = new Float32Array(SMAX)
    const ox = new Float32Array(SMAX), oy = new Float32Array(SMAX), kind = new Uint8Array(SMAX)
    const born = (i, x, y, k = 1) => {
      vx[i] = x; vy[i] = y; vg[i] = 0
      const big = rng() < 0.3 ? 1.5 : 0.6
      aim[i] = (i & 1 ? 1 : -1) * S * 0.13 * big * (0.7 + rng() * 0.6) * k
    }
    const drop = (i) => { const p = sampleInside(sdf, rng); tx[i] = ox[i] = p[0]; ty[i] = oy[i] = p[1]; life[i] = 40 + rng() * 160 }
    for (let i = 0; i < VMAX; i++) { const p = sampleInside(sdf, rng); born(i, p[0], p[1]); vg[i] = aim[i] }
    for (let i = 0; i < SMAX; i++) drop(i)
    let prevDown = false, hand = 1, next = 0
    const tr = trail(W, H), g = tr.ctx

    return wrapLoop(() => {
      const N = Math.min(VMAX, num(params, 'count', 30)), M = Math.min(SMAX, num(params, 'streaks', 1500))
      const delta = num(params, 'delta', 24), d2 = delta * delta
      const rate = num(params, 'inject', 1), diffuse = num(params, 'diffuse', 0.15)
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const t = clock.nowSeconds()

      // the hand is one more vortex; a press leaves a ring of strong ones and turns its spin round
      const down = !!(ptr && ptr.down)
      if (down && !prevDown) {
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * TAU, i = next++ % N
          born(i, ptr.x + Math.cos(a) * delta * 2, ptr.y + Math.sin(a) * delta * 2)
          aim[i] = hand * S * 0.28 * Math.min(2, interact); vg[i] = aim[i]
        }
        hand = -hand
      }
      prevDown = down
      vx[N] = ptr ? ptr.x : sdf.w * (0.5 + 0.34 * Math.sin(t * 0.37))
      vy[N] = ptr ? ptr.y : sdf.h * (0.5 + 0.34 * Math.sin(t * 0.29 + 1))
      vg[N] = hand * S * (ptr ? 0.3 * interact : 0.1)

      const cap = S * 0.008
      for (let i = 0; i < N; i++) {
        let ux = 0, uy = 0
        for (let j = 0; j <= N; j++) {
          if (j === i) continue
          const dx = vx[i] - vx[j], dy = vy[i] - vy[j], r2 = dx * dx + dy * dy
          const f = vg[j] / (r2 + d2)
          ux -= f * dy; uy += f * dx
          // two of one sign inside a core coalesce: the stronger keeps both, the weaker starts over
          if (j < i && r2 < d2 * 0.12 && vg[i] * vg[j] > 0) {
            aim[j] = Math.max(-S * 0.3, Math.min(S * 0.3, aim[i] + aim[j]))
            const p = sampleInside(sdf, rng); born(i, p[0], p[1]); ux = uy = 0
            break
          }
        }
        const v = Math.hypot(ux, uy), c = v > cap ? cap / v : 1
        mx[i] = ux * c + (rng() - 0.5) * diffuse * 4; my[i] = uy * c + (rng() - 0.5) * diffuse * 4
      }
      for (let i = 0; i < N; i++) {
        vx[i] += mx[i]; vy[i] += my[i]
        vg[i] += (aim[i] - vg[i]) * 0.02
        const s = sdf.sample(vx[i], vy[i])
        if (s > -delta) { const g = sdfGrad(sdf, vx[i], vy[i]); vx[i] -= g[0] * 1.2; vy[i] -= g[1] * 1.2 }
        if (s > delta || !(vx[i] > -1e4) || rng() < rate * 0.0006) { const p = sampleInside(sdf, rng); born(i, p[0], p[1]) }
      }

      const scap = S * 0.013
      for (let i = 0; i < M; i++) {
        if (--life[i] < 0) { drop(i); continue }
        const x = tx[i], y = ty[i]
        let ux = 0, uy = 0, w = 0
        for (let j = 0; j <= N; j++) {
          const dx = x - vx[j], dy = y - vy[j], f = vg[j] / (dx * dx + dy * dy + d2)
          ux -= f * dy; uy += f * dx; w += f
        }
        const v = Math.hypot(ux, uy), c = v > scap ? scap / v : 1
        ox[i] = x; oy[i] = y
        tx[i] = x + ux * c; ty[i] = y + uy * c
        w *= delta * 0.9
        kind[i] = w > 0.55 ? 0 : w < -0.55 ? 1 : 2
        if (sdf.sample(tx[i], ty[i]) >= 0) drop(i)
      }

      if (bool(params, 'trails', true)) tr.fade(0.055); else tr.wipe()
      g.lineCap = 'round'
      const len = bool(params, 'trails', true) ? 1 : 5
      for (let c = 2; c >= 0; c--) {
        g.strokeStyle = c === 0 ? pc('accent', 0.95) : c === 1 ? pc('dim', 0.2) : pc('fg', 0.6)
        g.lineWidth = (c === 2 ? 1.6 : 2.8) * K
        g.beginPath()
        for (let i = 0; i < M; i++) {
          if (kind[i] !== c) continue
          g.moveTo((tx[i] - (tx[i] - ox[i]) * len) * sx, (ty[i] - (ty[i] - oy[i]) * len) * sy)
          g.lineTo(tx[i] * sx, ty[i] * sy)
        }
        g.stroke()
      }
      clear(ctx, W, H)
      ctx.drawImage(tr.canvas, 0, 0)
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
