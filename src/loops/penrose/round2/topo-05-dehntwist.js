import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, roleRGB, maskOf, turnMatrix } from '../common.js'

// Dehn twist. Cut a torus along a meridian, turn one side of the cut by an angle and glue it back: the stripes that ran
// round the long way now climb by that turn on every lap. Part way through a turn they do not meet at the cut; when the
// turn is a whole number of stripe pairs they do, and after a full turn the torus is whole again but its curves are not
// the ones it had. The shear is (u, v) -> (u, v + T f(u)), f rising from 0 to 1 round the ring.

const PARAMS = [
  { key: 'lines', type: 'int', min: 4, max: 32, default: 14, step: 2, label: 'stripes' },
  { key: 'speed', type: 'range', min: 0, max: 1.5, default: 0.3, step: 0.05, label: 'twist speed' },
  { key: 'amp', type: 'range', min: 0, max: 4, default: 2, step: 0.1, label: 'most turns' },
  { key: 'collar', type: 'range', min: 0, max: 1, default: 0.45, step: 0.05, label: 'twist held near the cut' },
  { key: 'spin', type: 'range', min: 0, max: 2, default: 0.3, step: 0.05, label: 'spin speed' },
  { key: 'tube', type: 'range', min: 0.3, max: 0.85, default: 0.6, step: 0.05, label: 'tube size' },
  { key: 'cam', type: 'range', min: 3.5, max: 10, default: 4.2, step: 0.1, label: 'camera dist' },
  { key: 'yaw', type: 'range', min: -180, max: 180, default: 0, step: 1, label: 'view yaw' },
  { key: 'pitch', type: 'range', min: -85, max: 85, default: 0, step: 1, label: 'view pitch' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const TAU = Math.PI * 2
const U = 96
const LIGHT = 40

export const r2_topo_05_dehntwist = {
  id: 'r2-topo-05-dehntwist',
  name: 'Dehn twist',
  repo: 'Thurston, Three-Dimensional Geometry ch. 2; en.wikipedia.org/wiki/Dehn_twist',
  summary: 'A striped solid torus, cut along one ring and twisted there. The stripes wind up into spirals and slip past each other at the cut, which glows until they meet again; then the seam closes and the torus is whole with different curves on it.',
  helps: 'Stripes lock, slide and lock again: a surface that comes back to itself changed.',
  params: PARAMS,
  live: ['lines', 'speed', 'amp', 'collar', 'spin', 'tube', 'cam', 'yaw', 'pitch', 'interact'],
  sub: 'Form & Geometry',
  cameraKeys: { yaw: 'yaw', pitch: 'pitch', dist: 'cam' },
  is3d: true,
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const g = cv.getContext('2d')
    const VM = 64
    const X = new Float32Array((U + 1) * (VM + 1)), Y = new Float32Array(X.length), Z = new Float32Array(X.length), L = new Float32Array(X.length), F = new Float32Array(X.length)
    const depth = new Float32Array(U * VM), order = new Uint16Array(U * VM)
    const m = new Float64Array(9)
    const shade = Array.from({ length: 3 }, () => new Array(LIGHT))
    let spin = 0, vel = 0, twist = 0, target = 0, extra = 0, lx = 0, ly = 0, prevX = null, prevT = null, prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const stripes = Math.round(num(params, 'lines', 14) / 2) * 2, interact = num(params, 'interact', 1)
      const sub = stripes <= 10 ? 4 : stripes <= 20 ? 3 : 2, V = Math.min(VM, stripes * sub)
      const tube = num(params, 'tube', 0.6), cam = num(params, 'cam', 4.2), collar = num(params, 'collar', 0.45), amp = num(params, 'amp', 2)
      const R = 2.3 / (1 + tube), r = R * tube
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      const k = Math.min(1.4, interact)
      /* across the frame is the twist itself; a press puts one more whole turn in */
      if (edge) extra += Math.sign(twist || 1) * Math.max(1, Math.round(interact))
      extra *= 0.994
      target = (ptr ? (ptr.x / sdf.w - 0.5) * 2.4 * amp * k : amp * Math.sin(t * num(params, 'speed', 0.3))) + extra
      twist += (target - twist) * 0.045
      lx += ((ptr ? (ptr.y / sdf.h - 0.5) * -1.1 * k : 0.2 * Math.sin(t * 0.33)) - lx) * 0.04
      ly += (0.28 * Math.cos(t * 0.27) - ly) * 0.04
      if (ptr && prevX != null) vel += ((ptr.x - prevX) / sdf.w) * 1.5 * k
      prevX = ptr ? ptr.x : null
      vel = Math.max(-3, Math.min(3, vel)) * 0.985
      spin += (num(params, 'spin', 0.3) + vel) * dt
      turnMatrix(m, spin, lx - 0.45, ly, (num(params, 'yaw', 0) * Math.PI) / 180, (num(params, 'pitch', 0) * Math.PI) / 180)

      const SC = (Math.min(W, H) * 0.6 + Math.max(W, H) * 0.4) * 0.5 / 2.1 * 4.2
      for (let i = 0; i <= U; i++) {
        const u = i / U, ct = Math.cos(u * TAU), st = Math.sin(u * TAU)
        const soft = u * u * u * (u * (u * 6 - 15) + 10)
        const lift = twist * (u + (soft - u) * collar) + 0.02 * t
        for (let j = 0; j <= V; j++) {
          const v = (j / V + lift) * TAU, cf = Math.cos(v), sf = Math.sin(v), c = R + r * cf, o = i * (VM + 1) + j
          const px = c * ct, py = c * st, pz = r * sf, nx = cf * ct, ny = cf * st, nz = sf
          const z = m[6] * px + m[7] * py + m[8] * pz, w = SC / Math.max(0.6, cam - z)
          const vx = m[0] * px + m[1] * py + m[2] * pz, vy = m[3] * px + m[4] * py + m[5] * pz
          X[o] = W / 2 + vx * w; Y[o] = H / 2 + vy * w; Z[o] = z
          const gx = m[0] * nx + m[1] * ny + m[2] * nz, gy = m[3] * nx + m[4] * ny + m[5] * nz, gz = m[6] * nx + m[7] * ny + m[8] * nz
          F[o] = -gx * vx - gy * vy + gz * (cam - z)
          L[o] = Math.max(0, -0.5 * gx - 0.55 * gy + 0.67 * gz)
        }
      }
      let n = 0
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
        const o = i * (VM + 1) + j, a = o + VM + 1
        if (F[o] < 0 && F[o + 1] < 0 && F[a] < 0 && F[a + 1] < 0) continue
        depth[i * VM + j] = Z[o] + Z[a + 1]
        order[n++] = i * VM + j
      }
      const list = order.subarray(0, n)
      list.sort((a, b) => depth[a] - depth[b])

      /* how far the stripes are from meeting at the cut: 0 closed, 1 wide open */
      let miss = ((twist * stripes) / 2) % 1
      miss = Math.abs(miss - Math.round(miss)) * 2
      const bg = roleRGB('bg'), cols = [roleRGB('accent'), roleRGB('dim'), roleRGB('warm')]
      for (let c = 0; c < 3; c++) for (let l = 0; l < LIGHT; l++) {
        const f = (c === 1 ? 0.1 : 0.2) + ((c === 1 ? 0.75 : 0.8) * l) / (LIGHT - 1), a = cols[c]
        shade[c][l] = `rgb(${Math.round(bg[0] + (a[0] - bg[0]) * f)},${Math.round(bg[1] + (a[1] - bg[1]) * f)},${Math.round(bg[2] + (a[2] - bg[2]) * f)})`
      }
      g.clearRect(0, 0, W, H)
      for (let q = 0; q < n; q++) {
        const id = list[q], i = (id / VM) | 0, j = id - i * VM, o = i * (VM + 1) + j, a = o + VM + 1
        const seam = (i === 0 || i === U - 1) && miss > 0.06
        const l = Math.max(0, Math.min(LIGHT - 1, Math.round((0.12 + 0.88 * (L[o] + L[a + 1]) * 0.5) * (LIGHT - 1))))
        g.fillStyle = shade[seam ? 2 : ((j / sub) | 0) & 1][seam ? Math.round((0.3 + 0.7 * miss) * (LIGHT - 1)) : l]
        /* each piece a touch larger than it is, so no background shows between two */
        const mx = (X[o] + X[o + 1] + X[a] + X[a + 1]) / 4, my = (Y[o] + Y[o + 1] + Y[a] + Y[a + 1]) / 4
        g.beginPath()
        for (let c = 0; c < 4; c++) {
          const e = c === 0 ? o : c === 1 ? o + 1 : c === 2 ? a + 1 : a, dx = X[e] - mx, dy = Y[e] - my, k = 1 + 0.9 / (Math.hypot(dx, dy) + 0.3)
          c ? g.lineTo(mx + dx * k, my + dy * k) : g.moveTo(mx + dx * k, my + dy * k)
        }
        g.fill()
      }
      clear(ctx, W, H)
      ctx.drawImage(cv, 0, 0)
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
