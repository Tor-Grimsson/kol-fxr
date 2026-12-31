// D2Q9 lattice Boltzmann, BGK collision, pull streaming. Everything outside the
// mask is a reservoir at the inflow velocity, so the frame or the letter is a
// window on an upward wind tunnel; the posts bounce the populations back and
// shed the vortex street. The picture is smoke wires: points released along the
// lower edge and carried by the solved velocity.
// Speeds: 1 E, 2 N, 3 W, 4 S, 5 NE, 6 NW, 7 SW, 8 SE, with N = up the screen.

import { num, bool } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc, maskOf } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT } from '../palette.js'

const PARAMS = [
  { key: 'tau', type: 'range', min: 0.52, max: 1.2, default: 0.53, step: 0.01, label: 'viscosity' },
  { key: 'inflow', type: 'range', min: 0.02, max: 0.12, default: 0.09, step: 0.005, label: 'inflow speed' },
  { key: 'res', type: 'int', min: 60, max: 160, default: 120, step: 10, label: 'grid resolution' },
  { key: 'wires', type: 'int', min: 12, max: 60, default: 36, step: 2, label: 'smoke wires' },
  { key: 'dye', type: 'boolean', default: true, label: 'show smoke' },
  { key: 'vortvis', type: 'boolean', default: true, label: 'show vorticity' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  /* the spin of the water is the one field it paints: with it hidden these have nothing to act on */
  ...[SMOOTHING, ...GRADIENT([[0, 'warm', 0.78], [0.5, 'bg'], [1, 'dim', 0.78]], ['dim', 'warm'])].map((p) => ({ ...p, when: (l) => l.vortvis !== false && (p.when?.(l) ?? true) })),
]

const SUB = 6, LEN = 210, WMAX = 60, POSTS = 4, MINRUN = 9, W1 = 1 / 9, W2 = 1 / 36
const TAU = Math.PI * 2

// the spin of the water, one colour each way
const SHADE = `
vec4 shade(vec2 uv, vec2 at) { float w = field(uF0, at); return vec4(w > 0.0 ? uDim : uWarm, grade(min(0.78, abs(w) * 0.9))); }`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('vec4(w > 0.0 ? uDim : uWarm, grade(min(0.78, abs(w) * 0.9)))', 'vec4(tone(0.5 + sign(w) * grade(min(0.78, abs(w) * 0.9)) / 1.56), 1.0)')

export const r2_fluid_01_lbm = {
  id: 'r2-fluid-01-lbm',
  name: 'Lattice Boltzmann wake',
  repo: 'Lattice Boltzmann, Schroeder JS, D2Q9 BGK',
  summary: 'Lattice-Boltzmann wind tunnel with bounce-back on round posts. Smoke wires rise through the flow and roll up into the Kármán vortex street that each post sheds; the pointer is a post of its own.',
  helps: 'The letter is a window on the tunnel: the street crosses its strokes and the wires bend around every post.',
  params: PARAMS,
  skip: ['seed', 'resolution'], /* chance only places a post that fell outside a Shape, and its grid is its own setting */
  live: ['tau', 'inflow', 'wires', 'dye', 'vortvis', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const cut = maskOf(sdf)
    const nx = num(params, 'res', 120) + 2
    const ny = Math.round((nx - 2) * (H / W)) + 2
    const size = nx * ny
    const gx = sdf.w / (nx - 2), gy = sdf.h / (ny - 2) // sdf units per cell
    let f = Array.from({ length: 9 }, () => new Float32Array(size))
    let g = Array.from({ length: 9 }, () => new Float32Array(size))
    const ux = new Float32Array(size), uy = new Float32Array(size)
    const open = new Uint8Array(size)          // 1 = inside the mask
    const flag = new Uint8Array(size)          // 0 reservoir, 1 fluid, 2 post
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++)
      open[j * nx + i] = sdf.sample((i - 0.5) * gx, (j - 0.5) * gy) < 0 ? 1 : 0

    let U = num(params, 'inflow', 0.09)
    const eq = new Float32Array(9)
    const setEq = () => { // the reservoir's populations: density 1, velocity U up the screen
      const k = 1 - 1.5 * U * U, a = 4.5 * U * U
      eq[0] = (4 / 9) * k; eq[1] = eq[3] = W1 * k
      eq[2] = W1 * (k + 3 * U + a); eq[4] = W1 * (k - 3 * U + a)
      eq[5] = eq[6] = W2 * (k + 3 * U + a); eq[7] = eq[8] = W2 * (k - 3 * U + a)
    }
    const still = (n) => { for (let d = 0; d < 9; d++) { f[d][n] = eq[d]; g[d][n] = eq[d] } ux[n] = 0; uy[n] = -U }
    setEq()
    for (let n = 0; n < size; n++) { flag[n] = open[n]; still(n) }

    // posts in cell units: three resident, the last is the hand's
    const R0 = nx * 0.062
    const home = [[0.33, 0.8], [0.7, 0.66], [0.36, 0.42]].map(([a, b]) => {
      let x = a * sdf.w, y = b * sdf.h
      if (sdf.sample(x, y) > -R0 * gx * 0.5) [x, y] = sampleInside(sdf, rng)
      return [x / gx, y / gy]
    })
    const postX = new Float32Array(POSTS), postY = new Float32Array(POSTS), postR = new Float32Array(POSTS)

    const wx = new Float32Array(WMAX * LEN), wy = new Float32Array(WMAX * LEN)
    for (let w = 0; w < WMAX; w++) for (let k = 0; k < LEN; k++) { wx[w * LEN + k] = -1; wy[w * LEN + k] = ny - (k / LEN) * ny * 1.1 }
    const rx = new Float32Array(LEN + 1), ry = new Float32Array(LEN + 1)
    let head = 0, frame = 0, wires = 0

    const curl = new Float32Array(size)
    const paint = crisp(sdf, SHADE, TONED)

    function step(om) {
      const [f0, f1, f2, f3, f4, f5, f6, f7, f8] = f
      const [g0, g1, g2, g3, g4, g5, g6, g7, g8] = g
      for (let j = 1; j < ny - 1; j++) {
        for (let n = j * nx + 1, e = j * nx + nx - 1; n < e; n++) {
          if (flag[n] !== 1) continue
          let a = n - 1; const c1 = flag[a] === 2 ? f3[n] : f1[a]
          a = n + 1; const c3 = flag[a] === 2 ? f1[n] : f3[a]
          a = n + nx; const c2 = flag[a] === 2 ? f4[n] : f2[a]
          a = n - nx; const c4 = flag[a] === 2 ? f2[n] : f4[a]
          a = n + nx - 1; const c5 = flag[a] === 2 ? f7[n] : f5[a]
          a = n + nx + 1; const c6 = flag[a] === 2 ? f8[n] : f6[a]
          a = n - nx + 1; const c7 = flag[a] === 2 ? f5[n] : f7[a]
          a = n - nx - 1; const c8 = flag[a] === 2 ? f6[n] : f8[a]
          const c0 = f0[n]
          const r = c0 + c1 + c2 + c3 + c4 + c5 + c6 + c7 + c8
          if (!(r > 0.5 && r < 1.6)) { still(n); continue }
          const vx = Math.max(-0.28, Math.min(0.28, (c1 + c5 + c8 - c3 - c6 - c7) / r))
          const vn = Math.max(-0.28, Math.min(0.28, (c2 + c5 + c6 - c4 - c7 - c8) / r))
          ux[n] = vx; uy[n] = -vn
          const xx = 4.5 * vx * vx, nn = 4.5 * vn * vn
          const k = 1 - (xx + nn) / 3
          const a1 = om * W1 * r, a2 = om * W2 * r, kp = 1 - om
          const p = vx + vn, q = vx - vn, pp = 4.5 * p * p, qq = 4.5 * q * q
          g0[n] = kp * c0 + om * (4 / 9) * r * k
          g1[n] = kp * c1 + a1 * (k + 3 * vx + xx); g3[n] = kp * c3 + a1 * (k - 3 * vx + xx)
          g2[n] = kp * c2 + a1 * (k + 3 * vn + nn); g4[n] = kp * c4 + a1 * (k - 3 * vn + nn)
          g5[n] = kp * c5 + a2 * (k + 3 * p + pp); g7[n] = kp * c7 + a2 * (k - 3 * p + pp)
          g8[n] = kp * c8 + a2 * (k + 3 * q + qq); g6[n] = kp * c6 + a2 * (k - 3 * q + qq)
        }
      }
      const t = f; f = g; g = t
    }

    function layPosts() {
      for (let n = 0; n < size; n++) {
        let on = open[n]
        if (on) {
          const x = n % nx, y = (n / nx) | 0
          for (let p = 0; p < POSTS; p++) {
            const dx = x - postX[p], dy = y - postY[p]
            if (dx * dx + dy * dy < postR[p] * postR[p]) { on = 2; break }
          }
        }
        if (on === 1 && flag[n] === 2) still(n)
        if (on === 2) { ux[n] = 0; uy[n] = 0 }
        flag[n] = on
      }
    }

    function carry() {
      const nw = Math.min(WMAX, num(params, 'wires', 36))
      if (nw !== wires) { // a new spacing starts as straight wires
        wires = nw
        for (let w = 0; w < nw; w++) for (let k = 0; k < LEN; k++) wx[w * LEN + k] = 1 + ((w + 0.5) / nw) * (nx - 2)
      }
      for (let w = 0; w < nw; w++) {
        for (let k = w * LEN, e = k + LEN; k < e; k++) {
          const x = wx[k], y = wy[k]
          if (y < 1 || x < 1 || x > nx - 2 || y > ny - 2) { if (y > 0) wy[k] = y - U * SUB; continue }
          const i = x | 0, j = y | 0, fx = x - i, fy = y - j, n = j * nx + i
          if (flag[n] === 2) { wy[k] = -1; continue } // swallowed by a post
          const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy
          wx[k] = x + (ux[n] * a + ux[n + 1] * b + ux[n + nx] * c + ux[n + nx + 1] * d) * SUB
          wy[k] = y + (uy[n] * a + uy[n + 1] * b + uy[n + nx] * c + uy[n + nx + 1] * d) * SUB
        }
        if (frame & 1) { wx[w * LEN + head] = 1 + ((w + 0.5) / nw) * (nx - 2); wy[w * LEN + head] = ny - 1 }
      }
      if (frame & 1) head = (head + 1) % LEN
      frame++
    }

    let hx = nx * 0.6, hy = ny * 0.3, hr = 0, swell = 0, prevDown = false
    function tick() {
      const t = clock.nowSeconds() + frame * 1e-4
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      if (down && !prevDown) swell = 1
      prevDown = down
      swell *= 0.975
      if (ptr) {
        if (hr < 0.5) { hx = ptr.x / gx; hy = ptr.y / gy }
        const dx = ptr.x / gx - hx, dy = ptr.y / gy - hy, d = Math.hypot(dx, dy), s = Math.min(1, 0.9 / (d || 1))
        hx += dx * s; hy += dy * s
      }
      hr += ((ptr ? R0 * (0.6 + 0.4 * interact) : 0) - hr) * 0.06
      for (let p = 0; p < 3; p++) {
        postX[p] = home[p][0] + Math.sin(t * (0.5 + p * 0.13) + p * 2) * nx * 0.05
        postY[p] = home[p][1] + Math.cos(t * 0.31 + p * 1.7) * ny * 0.02
        postR[p] = R0 * (1 - 0.13 * p)
      }
      postX[3] = hx; postY[3] = hy; postR[3] = hr * (1 + swell * 1.2)
      layPosts()
      const nu = num(params, 'inflow', 0.09)
      if (nu !== U) { U = nu; setEq(); for (let n = 0; n < size; n++) if (!open[n]) still(n) }
      const om = 1 / num(params, 'tau', 0.53)
      for (let s = 0; s < SUB; s++) step(om)
      carry()
    }
    for (let k = 0; k < 100; k++) tick()

    const sx = W / (nx - 2), sy = H / (ny - 2), K = Math.min(W, H) / 540
    return wrapLoop(() => {
      tick()
      clear(ctx, W, H)
      if (bool(params, 'vortvis', true)) {
        for (let n = nx + 1; n < size - nx - 1; n++) curl[n] = flag[n] === 1 ? (uy[n + 1] - uy[n - 1] - ux[n + nx] + ux[n - nx]) * (2.2 / U) : 0
        paint(ctx, W, H, { fields: [curl], w: nx, h: ny, pad: 1 })
      }
      strokeOutline(ctx, sdf, W, H)
      if (bool(params, 'dye', true)) {
        ctx.lineJoin = 'round'
        ctx.lineWidth = 2.2 * K
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? pc('accent', 0.95) : pc('fg', 0.85)
          ctx.beginPath()
          for (let w = 0; w < wires; w++) {
            if ((w % 6 === 3) !== (pass === 1)) continue
            let lx = 0, ly = 0, run = 0
            for (let k = 1; k <= LEN; k++) {
              const n = w * LEN + ((head - k + LEN) % LEN)
              const x = wx[n], y = wy[n]
              const c = y > 1 && y < ny - 1 && x > 1 && x < nx - 1 && open[(y | 0) * nx + (x | 0)]
              if (!c) { run = 0; continue }
              if (run && Math.abs(x - lx) + Math.abs(y - ly) >= 10) run = 0
              rx[run] = (x - 0.5) * sx; ry[run] = (y - 0.5) * sy; run++
              if (run === MINRUN) { ctx.moveTo(rx[0], ry[0]); for (let v = 1; v < run; v++) ctx.lineTo(rx[v], ry[v]) } // torn scraps stay out
              else if (run > MINRUN) ctx.lineTo(rx[run - 1], ry[run - 1])
              lx = x; ly = y
            }
          }
          ctx.stroke()
        }
      }
      ctx.fillStyle = pc('fg', 1)
      ctx.beginPath()
      for (let p = 0; p < POSTS; p++) {
        if (postR[p] < 1) continue
        const x = (postX[p] - 0.5) * sx, y = (postY[p] - 0.5) * sy
        if (sdf.sample((postX[p] - 0.5) * gx, (postY[p] - 0.5) * gy) >= 0) continue
        ctx.moveTo(x + postR[p] * sx, y)
        ctx.arc(x, y, postR[p] * sx, 0, TAU)
      }
      ctx.fill()
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(cut, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
    })
  },
}
