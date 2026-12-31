import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

// Willmore flow: a closed curve sheds bending energy, the integral of curvature squared. For small steps on an evenly
// spaced curve that is the fourth difference, dx = -k (x[-2] - 4x[-1] + 6x - 4x[+1] + x[+2]), stable under k = 1/16:
// sharp bends melt at once and wide ones linger. The curve is struck again and again, and lets a copy of itself go
// every few steps; the copies swell outward, still melting, so the frame fills with its history like an agate.

const PARAMS = [
  { key: 'bendK', type: 'range', min: 0, max: 1, default: 0.5, step: 0.05, label: 'stiffness' },
  { key: 'noiseAmp', type: 'range', min: 0, max: 2, default: 1, step: 0.1, label: 'strike size' },
  { key: 'every', type: 'range', min: 0.4, max: 6, default: 1.6, step: 0.2, label: 'time between strikes' },
  { key: 'speed', type: 'range', min: 0.1, max: 3, default: 1, step: 0.1, label: 'ring speed' },
  { key: 'rings', type: 'int', min: 8, max: 48, default: 26, step: 2, label: 'rings' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const M = 180
const BANDS = ['dim', 'accent', 'bg', 'warm', 'dim', 'bg', 'fg', 'bg', 'dim', 'warm', 'bg']

export const r2_curve_02_willmore = {
  id: 'r2-curve-02-willmore',
  name: 'Willmore agate',
  repo: 'Willmore energy; Bobenko and Schröder, SGP 2005',
  summary: 'A closed curve is struck out of shape and relaxes by its bending energy: sharp corners melt first, broad dents last. Every few moments it sheds a copy that swells outward and goes on relaxing, so the bands are the record of the melting.',
  helps: 'Slow and mineral. The middle is now, the rim is a while ago.',
  params: PARAMS,
  live: ['bendK', 'noiseAmp', 'every', 'speed', 'rings', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const CAP = 52
    const X = new Float32Array(CAP * M), Y = new Float32Array(CAP * M)
    const cx = new Float32Array(CAP), cy = new Float32Array(CAP), size = new Float32Array(CAP), serial = new Int32Array(CAP)
    const x = new Float32Array(M), y = new Float32Array(M), nx = new Float32Array(M), ny = new Float32Array(M), push = new Float32Array(M)
    const unit = Math.min(W, H)
    const R0 = unit * 0.075, FAR = Math.hypot(W, H) * 1.05
    const [hx0, hy0] = (() => { let bx = W / 2, by = H / 2, best = 0; for (let v = 8; v < sdf.h; v += 16) for (let u = 8; u < sdf.w; u += 16) { const s = sdf.sample(u, v) + 0.12 * Math.hypot(u - sdf.w / 2, v - sdf.h / 2); if (s < best) { best = s; bx = (u / sdf.w) * W; by = (v / sdf.h) * H } } return [bx, by] })()
    let ox = hx0, oy = hy0, head = 0, count = 0, made = 0, since = 0, wait = 0, prevT = null, prevDown = false

    const strike = (amp, from = null) => {
      if (from != null) { /* one hard dent where it was hit */
        for (let i = 0; i < M; i++) { let a = (i / M) * Math.PI * 2 - from; a = Math.atan2(Math.sin(a), Math.cos(a)); push[i] -= amp * 0.75 * Math.exp(-a * a * 5) }
      }
      for (let k = 2; k < 9; k++) {
        const a = ((rng() - 0.5) * 1.5 * amp) / Math.sqrt(k), p = rng() * Math.PI * 2
        for (let i = 0; i < M; i++) push[i] += a * 0.5 * Math.sin((i / M) * Math.PI * 2 * k + p)
      }
    }
    const bend = (X, Y, o, k) => {
      for (let i = 0; i < M; i++) {
        const a = o + (i + M - 2) % M, b = o + (i + M - 1) % M, c = o + i, d = o + (i + 1) % M, e = o + (i + 2) % M
        nx[i] = X[c] - k * (X[a] - 4 * X[b] + 6 * X[c] - 4 * X[d] + X[e])
        ny[i] = Y[c] - k * (Y[a] - 4 * Y[b] + 6 * Y[c] - 4 * Y[d] + Y[e])
      }
      for (let i = 0; i < M; i++) { X[o + i] = nx[i]; Y[o + i] = ny[i] }
    }
    for (let i = 0; i < M; i++) { x[i] = Math.cos((i / M) * Math.PI * 2); y[i] = Math.sin((i / M) * Math.PI * 2) }

    const step = (dt, grow, bendK) => {
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      const t = clock.nowSeconds()
      /* the heart of the stone follows the hand; the rings it already let go do not */
      const k = Math.min(1, interact)
      const gx = ptr ? hx0 + ((ptr.x / sdf.w) * W - hx0) * k : hx0 + W * 0.12 * Math.sin(t * 0.37)
      const gy = ptr ? hy0 + ((ptr.y / sdf.h) * H - hy0) * k : hy0 + H * 0.1 * Math.cos(t * 0.29)
      ox += (gx - ox) * 0.008; oy += (gy - oy) * 0.008
      wait -= dt
      const amp = num(params, 'noiseAmp', 1)
      if (edge) strike(1.6 * interact, rng() * Math.PI * 2)
      if (wait <= 0) { strike(amp); wait = num(params, 'every', 1.6) * (0.7 + 0.6 * rng()) }

      let mean = 0, mxs = 0, mys = 0
      for (let i = 0; i < M; i++) {
        const r = Math.hypot(x[i], y[i]) || 1, f = push[i] * 0.07
        push[i] -= f
        const w = Math.max(0.55, Math.min(1.7, r + f + (1 - r) * 0.012)) / r
        x[i] *= w; y[i] *= w
        mxs += x[i]; mys += y[i]
      }
      for (let i = 0; i < 6; i++) bend(x, y, 0, 0.06 * bendK)
      for (let i = 0; i < M; i++) { x[i] -= mxs / M; y[i] -= mys / M; mean += Math.hypot(x[i], y[i]) }
      mean /= M
      if (!(mean > 0.05 && mean < 20)) { for (let i = 0; i < M; i++) { x[i] = Math.cos((i / M) * Math.PI * 2); y[i] = Math.sin((i / M) * Math.PI * 2); push[i] = 0 } mean = 1 }
      for (let i = 0; i < M; i++) { x[i] /= mean; y[i] /= mean }

      const n = Math.round(num(params, 'rings', 26)), whole = Math.log(FAR / R0)
      since += grow
      if (since >= whole / n) {
        since = 0
        head = (head + CAP - 1) % CAP
        cx[head] = ox; cy[head] = oy; size[head] = R0; serial[head] = made++
        X.set(x, head * M); Y.set(y, head * M)
        count = Math.min(CAP, count + 1)
      }
      const g = Math.exp(grow)
      for (let j = 0; j < count; j++) {
        const s = (head + j) % CAP
        size[s] *= g
        bend(X, Y, s * M, 0.03 * bendK)
      }
      while (count && size[(head + count - 1) % CAP] > FAR * 1.35) count--
    }
    /* the frame is full from the first look */
    for (let i = 0; i < 420; i++) step(1 / 60, 0.0085, 0.5)

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      step(dt, dt * 0.42 * num(params, 'speed', 1), num(params, 'bendK', 0.5))

      clear(ctx, W, H)
      ctx.lineJoin = 'round'
      const thin = Math.max(1.4, unit * 0.0032)
      for (let j = count - 1; j >= -1; j--) {
        const s = (head + j + CAP) % CAP, live = j < 0
        const A = live ? x : X, B = live ? y : Y, o = live ? 0 : s * M, r = live ? R0 : size[s], u = live ? ox : cx[s], v = live ? oy : cy[s]
        ctx.beginPath()
        for (let i = 0; i < M; i++) i ? ctx.lineTo(u + A[o + i] * r, v + B[o + i] * r) : ctx.moveTo(u + A[o] * r, v + B[o] * r)
        ctx.closePath()
        const role = live ? 'accent' : BANDS[serial[s] % BANDS.length]
        ctx.fillStyle = role === 'bg' ? 'rgba(10,11,20,1)' : pc(role, 1)
        ctx.fill()
        ctx.strokeStyle = 'rgba(10,11,20,1)'
        ctx.lineWidth = thin
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
