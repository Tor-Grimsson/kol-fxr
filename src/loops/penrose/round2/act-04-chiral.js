// Chiral active matter (Liebchen & Levis 2017): every swimmer turns at its own steady rate, so alone it draws a
// circle of radius v0 / omega. Neighbours of one hand fall into phase, orbits push each other apart, and the
// plane tiles with rings: a vortex lattice. Left and right hands sort into domains.
//
// SIZE, OFFSET AND ROTATION (plan 120 5.3) are the three things a ring has. Size is its radius. Rotation is how fast and
// which way round it is run. Offset is how far each turn lands from the last: a slow stream round the middle of the form
// carries every swimmer, so a ring opens into a row of loops. The pointer drives one of the three near it, by the "pointer drives" setting.

import { num, str } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, sdfGrad, pc } from '../common.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 60, max: 500, default: 260, step: 20, label: 'swimmers' },
  { key: 'v0', type: 'range', min: 0.5, max: 5, default: 2.4, step: 0.1, label: 'swim speed' },
  { key: 'omega', type: 'range', min: 0.02, max: 0.2, default: 0.07, step: 0.005, label: 'turn rate' },
  { key: 'Dr', type: 'range', min: 0, max: 0.3, default: 0.05, step: 0.01, label: 'heading noise' },
  { key: 'sync', type: 'range', min: 0, max: 0.2, default: 0.04, step: 0.01, label: 'phase coupling' },
  { key: 'mixed', type: 'range', min: 0, max: 1, default: 0.4, step: 0.1, label: 'left-handed share' },
  { key: 'trail', type: 'int', min: 8, max: 48, default: 38, step: 1, label: 'trail length' },
  { key: 'size', type: 'range', min: 0.4, max: 2.5, default: 1, step: 0.05, label: 'ring size' },
  { key: 'offset', type: 'range', min: 0, max: 1, default: 0, step: 0.05, label: 'ring offset' },
  { key: 'rotation', type: 'range', min: -2, max: 2, default: 1, step: 0.05, label: 'rotation' },
  { key: 'interactDrive', type: 'select', options: ['size', 'offset', 'rotation'], default: 'size', label: 'pointer drives', noRandom: true },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const MAXN = 500, T = 48, BANDS = 5

export const r2_act_04_chiral = {
  id: 'r2-act-04-chiral',
  name: 'Chiral swimmers',
  repo: 'Liebchen & Levis Phys. Rev. Lett. 119 058002 (2017)',
  summary: 'Circle swimmers with a built-in turn. Neighbours fall into step and their orbits tile the plane with rings, one colour per hand. The pointer winds the orbits tight, a press flips the hands around it.',
  helps: 'Rings pack along the edge of the form, so a stroke becomes a chain of vortices.',
  params: PARAMS,
  live: ['N', 'v0', 'omega', 'Dr', 'sync', 'mixed', 'trail', 'size', 'offset', 'rotation', 'interactDrive', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, pointer, clock, probe }) {
    const sx = W / sdf.w, sy = H / sdf.h, U = Math.min(W, H) / 768, D = Math.min(sdf.w, sdf.h)
    const x = new Float32Array(MAXN), y = new Float32Array(MAXN), a = new Float32Array(MAXN)
    const cx = new Float32Array(MAXN), cy = new Float32Array(MAXN), hand = new Int8Array(MAXN)
    const fast = new Float32Array(MAXN).fill(1)
    const spin = new Float32Array(MAXN), gx = new Float32Array(MAXN), gy = new Float32Array(MAXN), turn = new Float32Array(MAXN), crowd = new Float32Array(MAXN)
    const hx = new Float32Array(MAXN * T), hy = new Float32Array(MAXN * T)
    let head = 0, frame = 0, prevDown = false, lastX = null, lastY = 0, dragX = 0, dragY = 0
    for (let i = 0; i < MAXN; i++) {
      const p = sampleInside(sdf, rng)
      x[i] = p[0]; y[i] = p[1]; a[i] = rng() * Math.PI * 2; spin[i] = 1
      hand[i] = Math.sin(p[0] / D * 5 + 2) + Math.cos(p[1] / D * 5) < 1.4 - num(params, 'mixed', 0.4) * 2.8 ? 1 : -1
      for (let j = 0; j < T; j++) { hx[i * T + j] = x[i]; hy[i * T + j] = y[i] }
    }
    const roles = ['warm', 'dim']

    function step() {
      /* a larger ring is the same swim speed on a slower turn */
      const size = Math.max(0.1, num(params, 'size', 1)), rotation = num(params, 'rotation', 1), offset = num(params, 'offset', 0), drive = str(params, 'interactDrive', 'size')
      const N = Math.min(MAXN, num(params, 'N', 260)), v0 = num(params, 'v0', 2.4), om = num(params, 'omega', 0.07) / size
      const Dr = num(params, 'Dr', 0.05), sync = num(params, 'sync', 0.04), mixed = num(params, 'mixed', 0.4), k = num(params, 'interact', 1)
      const live = k > 0 && pointer ? pointer() : null, t = clock.nowSeconds()
      const ptr = live ?? { x: sdf.w * (0.5 + 0.34 * Math.sin(t * 0.43)), y: sdf.h * (0.5 + 0.36 * Math.sin(t * 0.31 + 1)), down: false }
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      const pull = live ? k : 0.6, reach = D * 0.26, R = Math.min(D * 0.12, v0 / om)
      /* how the pointer itself moves, for the rings it carries */
      dragX += ((lastX == null ? 0 : Math.max(-12, Math.min(12, ptr.x - lastX))) - dragX) * 0.2
      dragY += ((lastX == null ? 0 : Math.max(-12, Math.min(12, ptr.y - lastY))) - dragY) * 0.2
      lastX = ptr.x; lastY = ptr.y
      const wind = offset * v0 * 0.45
      for (let i = 0; i < N; i++) {
        const r = (v0 / (om * spin[i])) * hand[i]
        cx[i] = x[i] - Math.sin(a[i]) * r; cy[i] = y[i] + Math.cos(a[i]) * r
        gx[i] = gy[i] = turn[i] = crowd[i] = 0
      }
      const near = 1.75 * R, near2 = near * near, far2 = near2 * 2.6
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const dx = cx[i] - cx[j], dy = cy[i] - cy[j], d2 = dx * dx + dy * dy
        if (d2 > far2 || d2 < 1e-4) continue
        crowd[i] += hand[j]; crowd[j] += hand[i]
        if (hand[i] === hand[j]) { const s = Math.sin(a[j] - a[i]); turn[i] += s; turn[j] -= s }
        if (d2 < near2) {
          const d = Math.sqrt(d2), m = Math.min(1.2, 0.05 * (near / d - 1))
          gx[i] += (dx / d) * m; gy[i] += (dy / d) * m; gx[j] -= (dx / d) * m; gy[j] -= (dy / d) * m
        }
      }
      for (let i = 0; i < N; i++) {
        const dx = cx[i] - ptr.x, dy = cy[i] - ptr.y, d = Math.hypot(dx, dy) || 1
        let want = 1, quick = 1, carryX = 0, carryY = 0
        if (d < reach) {
          const w = 1 - d / reach
          /* near the pointer: rings wound tight, or run faster, or carried along with it */
          if (drive === 'rotation') quick = 1 + 2.2 * pull * w
          else if (drive === 'offset') { carryX = dragX * w * 0.9 * pull; carryY = dragY * w * 0.9 * pull }
          else want = 1 + 1.7 * pull * w
          gx[i] += (-dy / d) * w * 0.9 * pull; gy[i] += (dx / d) * w * 0.9 * pull
          if (edge) { hand[i] = -hand[i]; gx[i] += (dx / d) * w * 26 * k; gy[i] += (dy / d) * w * 26 * k }
        }
        spin[i] += (want - spin[i]) * 0.05
        fast[i] += (quick - fast[i]) * 0.05
        const run = rotation * fast[i]
        /* the stream that offsets every turn runs round the middle, so it piles nobody up against a wall */
        const mx = x[i] - sdf.w / 2, my = y[i] - sdf.h / 2, md = Math.hypot(mx, my) || 1, calm = Math.min(1, md / (D * 0.15))
        const windX = (-my / md) * wind * calm, windY = (mx / md) * wind * calm
        // a swimmer now and then takes the hand of its neighbours, or a random one, so domains form and never freeze
        if (rng() < 0.004) hand[i] = rng() < 0.12 || !crowd[i] ? (rng() < mixed ? -1 : 1) : crowd[i] < 0 ? -1 : 1
        a[i] += hand[i] * om * spin[i] * run + sync * Math.max(-3, Math.min(3, turn[i])) * 0.3 + Dr * (rng() - 0.5)
        const vx = Math.cos(a[i]) * v0 * run + Math.max(-30, Math.min(30, gx[i])) + windX + carryX, vy = Math.sin(a[i]) * v0 * run + Math.max(-30, Math.min(30, gy[i])) + windY + carryY
        const nx = x[i] + vx, ny = y[i] + vy
        if (sdf.sample(nx, ny) < -3) { x[i] = nx; y[i] = ny } else {
          const [ex, ey] = sdfGrad(sdf, x[i], y[i]), m = Math.hypot(ex, ey) || 1
          x[i] -= (ex / m) * v0; y[i] -= (ey / m) * v0
          if (sdf.sample(x[i], y[i]) >= 0) { const p = sampleInside(sdf, rng); x[i] = p[0]; y[i] = p[1]; for (let j = 0; j < T; j++) { hx[i * T + j] = p[0]; hy[i * T + j] = p[1] } }
        }
      }
      if (frame++ % 2 === 0) {
        head = (head + 1) % T
        for (let i = 0; i < MAXN; i++) { hx[i * T + head] = x[i]; hy[i * T + head] = y[i] }
      }
      if (probe) Object.assign(probe, { N, x, y, a, cx, cy, hand })
      return N
    }
    for (let n = 0; n < 160; n++) step()

    return wrapLoop(() => {
      const N = step(), len = Math.max(BANDS, Math.min(T - 1, num(params, 'trail', 38)))
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      for (let q = BANDS - 1; q >= 0; q--) {
        const j0 = Math.round((q * len) / BANDS), j1 = Math.round(((q + 1) * len) / BANDS)
        ctx.lineWidth = (6 - q * 0.8) * U
        for (let s = 0; s < 2; s++) {
          ctx.strokeStyle = pc(roles[s], s ? 0.24 - q * 0.04 : 1 - q * 0.19)
          ctx.beginPath()
          for (let i = 0; i < N; i++) {
            if ((hand[i] === 1 ? 0 : 1) !== s) continue
            const o = i * T
            for (let j = j0; j <= j1; j++) {
              const h = o + ((head - j + T) % T)
              if (j === j0) ctx.moveTo(q ? hx[h] * sx : x[i] * sx, q ? hy[h] * sy : y[i] * sy); else ctx.lineTo(hx[h] * sx, hy[h] * sy)
            }
          }
          ctx.stroke()
        }
      }
      ctx.fillStyle = pc('fg', 1)
      ctx.beginPath()
      for (let i = 0; i < N; i++) { ctx.moveTo(x[i] * sx + 6 * U, y[i] * sy); ctx.arc(x[i] * sx, y[i] * sy, 6 * U, 0, 6.2832) }
      ctx.fill()
    })
  },
}
