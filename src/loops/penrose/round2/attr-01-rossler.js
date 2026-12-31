// Rossler 1976: x' = -y - z, y' = x + a y, z' = b + z (x - c), by RK4. The long
// tails are kept in attractor space and projected afresh each frame, so the flat
// spiral and the fold that lifts off it stay one solid thing while it turns.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

const PARAMS = [
  { key: 'a', type: 'range', min: 0.1, max: 0.3, default: 0.2, step: 0.005, label: 'spiral growth' },
  { key: 'b', type: 'range', min: 0.05, max: 0.4, default: 0.2, step: 0.005, label: 'lift' },
  { key: 'c', type: 'range', min: 3, max: 14, default: 5.7, step: 0.1, label: 'fold threshold' },
  { key: 'dt', type: 'range', min: 0.005, max: 0.08, default: 0.035, step: 0.005, label: 'time step' },
  { key: 'trails', type: 'int', min: 1, max: 8, default: 4, step: 1, label: 'trail count' },
  { key: 'tail', type: 'int', min: 200, max: 3000, default: 1700, step: 100, label: 'tail length' },
  { key: 'yaw', type: 'range', min: -180, max: 180, default: 0, step: 1, label: 'view yaw' },
  { key: 'pitch', type: 'range', min: -85, max: 85, default: 0, step: 1, label: 'view pitch' },
  { key: 'dist', type: 'range', min: 0.4, max: 2.5, default: 1, step: 0.05, label: 'view distance' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, TMAX = 8, LEN = 3000, STEPS = 3, BANDS = 4

export const r2_attr_01_rossler = {
  id: 'r2-attr-01-rossler',
  name: 'Rössler fold',
  repo: 'Rössler 1976, en.wikipedia.org/wiki/Rössler_attractor',
  summary: '3D Rössler attractor integrated by RK4. The flat spiral reads like a groove; every few turns a strand lifts off, folds over the top and lands back near the centre.',
  helps: 'Sweeping disc and rising arm give a clear slow rhythm, the most legible of the attractors.',
  params: PARAMS,
  skip: ['resolution'], /* a curve drawn at the layer's own size: the baked size never reaches the picture */
  live: ['a', 'b', 'c', 'dt', 'trails', 'tail', 'yaw', 'pitch', 'dist', 'interact'],
  sub: 'Flow & Dynamics',
  cameraKeys: { yaw: 'yaw', pitch: 'pitch', dist: 'dist' }, /* the view is three live settings, so the camera tool turns and zooms it */
  is3d: true,
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const cut = maskOf(sdf)
    const P = new Float32Array(TMAX * LEN * 3)
    const S = new Float64Array(TMAX * 3)
    const spawn = (k) => { S[k * 3] = 1 + rng() * 5; S[k * 3 + 1] = rng() * 5; S[k * 3 + 2] = 0.1 }
    const shove = new Float32Array(TMAX) // a press lifts the heads over a dozen frames, never in one jump
    let head = 0
    const adv = (a, b, c, dt) => {
      for (let k = 0; k < TMAX; k++) {
        const o = k * 3, x = S[o], y = S[o + 1], z = S[o + 2], h = dt / 2
        const ax = -y - z, ay = x + a * y, az = b + z * (x - c)
        let u = x + h * ax, v = y + h * ay, w = z + h * az
        const bx = -v - w, by = u + a * v, bz = b + w * (u - c)
        u = x + h * bx; v = y + h * by; w = z + h * bz
        const cx = -v - w, cy = u + a * v, cz = b + w * (u - c)
        u = x + dt * cx; v = y + dt * cy; w = z + dt * cz
        S[o] = x + (dt / 6) * (ax + 2 * bx + 2 * cx - v - w)
        S[o + 1] = y + (dt / 6) * (ay + 2 * by + 2 * cy + u + a * v)
        S[o + 2] = z + (dt / 6) * (az + 2 * bz + 2 * cz + b + w * (u - c))
        if (!(Math.abs(S[o]) + Math.abs(S[o + 1]) + Math.abs(S[o + 2]) < 160)) spawn(k)
        const q = (k * LEN + head) * 3
        P[q] = S[o]; P[q + 1] = S[o + 1]; P[q + 2] = S[o + 2]
      }
      head = (head + 1) % LEN
    }
    for (let k = 0; k < TMAX; k++) spawn(k)
    for (let i = 0; i < LEN + 400; i++) adv(0.2, 0.2, 5.7, 0.035)

    let yawOff = 0, lift = 0, cOff = 0, yaw = 0, kick = 0, size = 11, prevDown = false, lastT = clock.nowSeconds()
    const K = Math.min(W, H) / 540
    return wrapLoop(() => {
      const t = clock.nowSeconds(), el = Math.min(0.1, Math.max(0, t - lastT)); lastT = t
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      // across turns it, up and down moves the fold threshold; a press throws every head off the disc
      const fx = ptr ? ptr.x / sdf.w - 0.5 : 0, fy = ptr ? ptr.y / sdf.h - 0.5 : 0
      yawOff += (fx * 2.6 * interact - yawOff) * 0.05
      lift += ((ptr ? -fy * 0.7 * Math.min(1.5, interact) : 0.14 * Math.sin(t * 0.23)) - lift) * 0.04
      cOff += ((ptr ? -fy * 3 * interact : 1.2 * Math.sin(t * 0.13)) - cOff) * 0.02
      if (ptr && ptr.down && !prevDown) { kick = 1; for (let k = 0; k < TMAX; k++) shove[k] = (0.5 + rng() * 0.5) * Math.min(2, interact) }
      prevDown = !!(ptr && ptr.down)
      for (let k = 0; k < TMAX; k++) { S[k * 3 + 2] += shove[k]; shove[k] *= 0.9 }
      kick *= 0.95
      yaw += el * (0.28 + kick * 4)
      const a = num(params, 'a', 0.2), b = num(params, 'b', 0.2), c = Math.max(3, Math.min(14, num(params, 'c', 5.7) + cOff)), dt = num(params, 'dt', 0.035)
      for (let s = 0; s < STEPS; s++) adv(a, b, c, dt)

      const T = Math.min(TMAX, num(params, 'trails', 4)), tail = Math.min(LEN - 1, num(params, 'tail', 1700))
      let r = 6
      for (let k = 0; k < T; k++) for (let i = 1; i < tail; i += 23) { const q = (k * LEN + ((head - i + LEN) % LEN)) * 3; r = Math.max(r, Math.hypot(P[q], P[q + 1])) }
      size += (r - size) * 0.03
      // the view: its yaw and pitch add to the turn and the tilt the piece has by itself, its distance scales the whole
      const vyaw = (num(params, 'yaw', 0) * Math.PI) / 180, dist = Math.max(0.2, num(params, 'dist', 1))
      const sc = (W * 0.47) / size / dist, tilt = Math.max(0.35, Math.min(1.35, 0.78 + lift)) + (num(params, 'pitch', 0) * Math.PI) / 180
      const st = Math.sin(tilt), ct = Math.cos(tilt), cy = Math.cos(yaw + yawOff + vyaw), sy = Math.sin(yaw + yawOff + vyaw)
      const zc = Math.min(sc * ct * 1.35, (H * 0.6) / 30 / dist), oy = H * (0.5 + 0.12 / dist)

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'
      // bands: old groove, fresh groove, the lifting arm, the top of the fold
      const col = [pc('dim', 0.13), pc('fg', 0.8), pc('warm', 0.95), pc('accent', 1)], wd = [1.5, 1.7, 2.6, 3.8]
      for (let band = 0; band < BANDS; band++) {
        ctx.strokeStyle = col[band]; ctx.lineWidth = wd[band] * K
        ctx.beginPath()
        for (let k = 0; k < T; k++) {
          let on = false
          for (let i = 1; i < tail; i++) {
            const q = (k * LEN + ((head - i + LEN) % LEN)) * 3, z = P[q + 2]
            const w = z > 8 ? 3 : z > 1.2 ? 2 : i < tail * 0.45 ? 1 : 0
            const u = P[q] * cy - P[q + 1] * sy, v = P[q] * sy + P[q + 1] * cy
            const px = W / 2 + u * sc, py = oy + v * sc * st - z * zc
            if (on) ctx.lineTo(px, py)
            else if (w === band) ctx.moveTo(px, py)
            on = w === band
          }
        }
        ctx.stroke()
      }
      ctx.fillStyle = pc('fg', 1)
      ctx.beginPath()
      for (let k = 0; k < T; k++) {
        const o = k * 3, u = S[o] * cy - S[o + 1] * sy, v = S[o] * sy + S[o + 1] * cy
        const px = W / 2 + u * sc, py = oy + v * sc * st - S[o + 2] * zc, rr = (6 + Math.min(8, S[o + 2] * 0.5)) * K
        ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, TAU)
      }
      ctx.fill()
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(cut, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
    })
  },
}
