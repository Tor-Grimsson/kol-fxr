import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, roleRGB, maskOf, turnMatrix } from '../common.js'

// Torus link T(p,q). With d = gcd(p,q) the curve falls apart into d closed loops, each a T(p/d, q/d) shifted by
// 2 pi k / p round the tube, and no two of them can be pulled apart. Each loop is a flat ribbon lying in the surface:
// its width runs along normal x tangent, so it shows its face outside and its back inside.

const PARAMS = [
  { key: 'p', type: 'int', min: 1, max: 8, default: 3, label: 'winding p' },
  { key: 'q', type: 'int', min: 1, max: 12, default: 6, label: 'winding q' },
  { key: 'spin', type: 'range', min: 0, max: 2, default: 0.3, step: 0.05, label: 'spin speed' },
  { key: 'roll', type: 'range', min: -2, max: 2, default: 0.5, step: 0.05, label: 'roll through the hole' },
  { key: 'width', type: 'range', min: 0.1, max: 0.95, default: 0.55, step: 0.05, label: 'ribbon width' },
  { key: 'tube', type: 'range', min: 0.2, max: 0.7, default: 0.46, step: 0.02, label: 'tube size' },
  { key: 'cam', type: 'range', min: 3.5, max: 10, default: 4.6, step: 0.1, label: 'camera dist' },
  { key: 'yaw', type: 'range', min: -180, max: 180, default: 0, step: 1, label: 'view yaw' },
  { key: 'pitch', type: 'range', min: -85, max: 85, default: 0, step: 1, label: 'view pitch' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const TAU = Math.PI * 2
const QUADS = 600
const LIGHT = 40
const ROLES = ['warm', 'fg', 'accent', 'dim']

export const r2_topo_04_toruslink = {
  id: 'r2-topo-04-toruslink',
  name: 'Torus link ribbons',
  repo: 'Adams, The Knot Book ch. 5; en.wikipedia.org/wiki/Torus_knot',
  summary: 'The torus link T(p,q): gcd(p,q) closed ribbons that wind round one torus and through each other, and cannot be separated. The ribbons roll through the hole as the whole turns, each showing its face outside and its back within.',
  helps: 'Loops that chase each other like the bands of a machine, with the inside in plain view.',
  params: PARAMS,
  live: ['p', 'q', 'spin', 'roll', 'width', 'tube', 'cam', 'yaw', 'pitch', 'interact'],
  sub: 'Form & Geometry',
  cameraKeys: { yaw: 'yaw', pitch: 'pitch', dist: 'cam' },
  is3d: true,
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const g = cv.getContext('2d')
    const Q = QUADS + 16
    const P = new Float32Array(Q * 8), Z = new Float32Array(Q), tone = new Uint8Array(Q), who = new Uint8Array(Q)
    const order = new Uint16Array(Q)
    const m = new Float64Array(9)
    const shade = Array.from({ length: 8 }, () => new Array(LIGHT))
    let spin = 0, vel = 0, roll = 0, rollKick = 0, swell = 0, lx = 0, ly = 0, prevX = null, prevT = null, prevDown = false

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const p = Math.max(1, Math.round(num(params, 'p', 3))), q = Math.max(1, Math.round(num(params, 'q', 6))), interact = num(params, 'interact', 1)
      const cam = num(params, 'cam', 4.6), tube = num(params, 'tube', 0.46)
      const R = 2.2 / (1 + tube), r = R * tube
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      const k = Math.min(1.4, interact)
      lx += ((ptr ? (ptr.y / sdf.h - 0.5) * -1.4 * k : 0.32 * Math.sin(t * 0.37 + 1)) - lx) * 0.04
      ly += ((ptr ? (ptr.x / sdf.w - 0.5) * 1.4 * k : 0.34 * Math.cos(t * 0.29)) - ly) * 0.04
      if (ptr && prevX != null) vel += ((ptr.x - prevX) / sdf.w) * 4 * k
      prevX = ptr ? ptr.x : null
      if (edge) { rollKick = Math.min(9, rollKick + 5 * k); swell = 1 }
      vel = Math.max(-5, Math.min(5, vel)) * 0.985
      rollKick *= 0.972; swell *= 0.975
      spin += (num(params, 'spin', 0.3) + vel) * dt
      roll += (num(params, 'roll', 0.5) + rollKick) * dt
      turnMatrix(m, spin, lx - 0.35, ly, (num(params, 'yaw', 0) * Math.PI) / 180, (num(params, 'pitch', 0) * Math.PI) / 180)

      let a0 = p, b0 = q
      while (b0) { const s = b0; b0 = a0 % b0; a0 = s }
      const d = a0, pd = p / d, qd = q / d
      const N = Math.floor(QUADS / d)
      /* the ribbons share the tube: at full width they just touch */
      const half = (Math.PI * r * num(params, 'width', 0.55) * (1 + 0.35 * swell)) / p / Math.sqrt(1 + (qd * r / (pd * R)) ** 2)
      const SC = (Math.min(W, H) * 0.6 + Math.max(W, H) * 0.4) * 0.5 / 2.3 * 4.6
      let n = 0
      for (let s = 0; s < d; s++) {
        const shift = (TAU * s) / p + roll
        for (let i = 0; i <= N; i++) {
          const u = (i / N) * TAU, th = pd * u, ph = qd * u + shift
          const ct = Math.cos(th), st = Math.sin(th), cf = Math.cos(ph), sf = Math.sin(ph), c = R + r * cf
          const nx = cf * ct, ny = cf * st, nz = sf
          let tx = -c * pd * st - r * qd * sf * ct, ty = c * pd * ct - r * qd * sf * st, tz = r * qd * cf
          const tl = 1 / Math.sqrt(tx * tx + ty * ty + tz * tz); tx *= tl; ty *= tl; tz *= tl
          const wx = (ny * tz - nz * ty) * half, wy = (nz * tx - nx * tz) * half, wz = (nx * ty - ny * tx) * half
          const px = c * ct, py = c * st, pz = r * sf
          const ax = px + wx, ay = py + wy, az = pz + wz, bx = px - wx, by = py - wy, bz = pz - wz
          const za = m[6] * ax + m[7] * ay + m[8] * az, zb = m[6] * bx + m[7] * by + m[8] * bz
          const ka = SC / Math.max(0.6, cam - za), kb = SC / Math.max(0.6, cam - zb)
          const X0 = W / 2 + (m[0] * ax + m[1] * ay + m[2] * az) * ka, Y0 = H / 2 + (m[3] * ax + m[4] * ay + m[5] * az) * ka
          const X1 = W / 2 + (m[0] * bx + m[1] * by + m[2] * bz) * kb, Y1 = H / 2 + (m[3] * bx + m[4] * by + m[5] * bz) * kb
          if (i > 0) { const o = (n - 1) * 8; P[o + 4] = X1; P[o + 5] = Y1; P[o + 6] = X0; P[o + 7] = Y0 }
          if (i === N) continue
          const o = n * 8
          P[o] = X0; P[o + 1] = Y0; P[o + 2] = X1; P[o + 3] = Y1
          Z[n] = za + zb
          const gx = m[0] * nx + m[1] * ny + m[2] * nz, gy = m[3] * nx + m[4] * ny + m[5] * nz, gz = m[6] * nx + m[7] * ny + m[8] * nz
          const vx = m[0] * px + m[1] * py + m[2] * pz, vy = m[3] * px + m[4] * py + m[5] * pz, vz = m[6] * px + m[7] * py + m[8] * pz
          const front = -gx * vx - gy * vy + gz * (cam - vz) > 0
          const lit = (front ? 1 : -1) * (-0.45 * gx - 0.55 * gy + 0.7 * gz)
          /* a gleam travels along each ribbon */
          let gl = u / TAU - t * 0.12 + s * 0.37; gl -= Math.floor(gl)
          const L = (front ? 0.52 : 0.32) + (front ? 0.46 : 0.25) * Math.max(-0.6, lit) + (gl < 0.05 && front ? 0.25 : 0)
          tone[n] = Math.max(0, Math.min(LIGHT - 1, Math.round(L * (LIGHT - 1))))
          who[n] = (s % 4) + (front ? 0 : 4)
          n++
        }
      }
      const list = order.subarray(0, n)
      for (let i = 0; i < n; i++) list[i] = i
      list.sort((a, b) => Z[a] - Z[b])

      const bg = roleRGB('bg'), dim = roleRGB('dim')
      for (let c = 0; c < 8; c++) {
        const a = roleRGB(ROLES[c % 4])
        for (let l = 0; l < LIGHT; l++) {
          const f = 0.12 + (0.88 * l) / (LIGHT - 1), h = c > 3 ? 0.6 : 0
          shade[c][l] = `rgb(${[0, 1, 2].map((j) => Math.round(bg[j] + (a[j] + (dim[j] - a[j]) * h - bg[j]) * f)).join()})`
        }
      }
      g.clearRect(0, 0, W, H)
      g.lineJoin = 'round'
      const rim = Math.max(2, Math.min(W, H) * 0.007)
      const dark = `rgb(${bg.join()})`
      for (let k2 = 0; k2 < n; k2++) {
        const o = list[k2] * 8
        /* the two long edges first, in the background colour, so a ribbon cuts itself free of what is behind it */
        const wide = Math.hypot(P[o] - P[o + 2], P[o + 1] - P[o + 3])
        if (wide > rim * 1.5) {
          g.strokeStyle = dark; g.lineWidth = Math.min(rim * 2, (wide - rim) * 0.4)
          g.beginPath(); g.moveTo(P[o], P[o + 1]); g.lineTo(P[o + 6], P[o + 7]); g.moveTo(P[o + 2], P[o + 3]); g.lineTo(P[o + 4], P[o + 5]); g.stroke()
        }
        const col = shade[who[list[k2]]][tone[list[k2]]]
        g.beginPath(); g.moveTo(P[o], P[o + 1]); g.lineTo(P[o + 2], P[o + 3]); g.lineTo(P[o + 4], P[o + 5]); g.lineTo(P[o + 6], P[o + 7]); g.closePath()
        g.fillStyle = g.strokeStyle = col; g.lineWidth = 1
        g.fill(); g.stroke()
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
