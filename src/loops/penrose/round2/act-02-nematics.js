// Active nematic (Doostmohammadi et al. 2018), as a continuum.
// The rods share one head-tail symmetric order field q = S e^(2i theta). Its own stress, -activity div Q,
// drives a flow; the flow carries and turns q, and elasticity heals it. Bend grows, tears into pairs of
// +1/2 comets (which swim) and -1/2 trefoils (which do not), and they meet and cancel.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc } from '../common.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 300, max: 3000, default: 1900, step: 100, label: 'rods' },
  { key: 'v0', type: 'range', min: 0.1, max: 2.5, default: 1, step: 0.1, label: 'activity' },
  { key: 'align', type: 'range', min: 0.05, max: 1, default: 0.4, step: 0.05, label: 'stiffness' },
  { key: 'noise', type: 'range', min: 0, max: 1, default: 0.2, step: 0.05, label: 'orientation noise' },
  { key: 'len', type: 'range', min: 10, max: 60, default: 34, step: 2, label: 'rod length' },
  { key: 'defects', type: 'boolean', default: true, label: 'mark defects' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const MAXN = 3000

export const r2_act_02_nematics = {
  id: 'r2-act-02-nematics',
  name: 'Active nematics',
  repo: 'Doostmohammadi et al. Nat. Commun. 9 3246 (2018)',
  summary: 'Head-tail symmetric rods that push on their own fluid. +1/2 comet defects swim, -1/2 trefoils drift; pairs keep tearing open and cancelling, which is active turbulence. The pointer stirs, a press punches in an aster.',
  helps: 'Defect paths trace the letterform; the turbulent regime fills it with churning eddies.',
  params: PARAMS,
  live: ['N', 'v0', 'align', 'noise', 'len', 'defects', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, pointer, clock }) {
    const sx = W / sdf.w, sy = H / sdf.h, U = Math.min(W, H) / 768
    const C = Math.max(sdf.w, sdf.h) / 84
    const gw = Math.ceil(sdf.w / C) + 1, gh = Math.ceil(sdf.h / C) + 1, G = gw * gh
    let a = new Float32Array(G), b = new Float32Array(G), a2 = new Float32Array(G), b2 = new Float32Array(G)
    let u = new Float32Array(G), v = new Float32Array(G), u2 = new Float32Array(G), v2 = new Float32Array(G)
    const fx = new Float32Array(G), fy = new Float32Array(G)
    const cells = [], isIn = new Uint8Array(G)
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (sdf.sample((x + 0.5) * C, (y + 0.5) * C) < C * 0.7) { isIn[y * gw + x] = 1; cells.push(y * gw + x) }
    const M = cells.length
    const L = new Int32Array(G), R = new Int32Array(G), T = new Int32Array(G), B = new Int32Array(G)
    for (const i of cells) {
      const x = i % gw, y = (i / gw) | 0
      L[i] = x > 0 && isIn[i - 1] ? i - 1 : i; R[i] = x < gw - 1 && isIn[i + 1] ? i + 1 : i
      T[i] = y > 0 && isIn[i - gw] ? i - gw : i; B[i] = y < gh - 1 && isIn[i + gw] ? i + gw : i
    }
    for (const i of cells) {
      const x = i % gw, y = (i / gw) | 0
      const th = 1.2 * Math.sin(x * 0.11 + 1.3 * Math.sin(y * 0.07)) + 1.1 * Math.cos(y * 0.13 + x * 0.05) + (rng() - 0.5)
      a[i] = Math.cos(2 * th); b[i] = Math.sin(2 * th)
    }

    const rx = new Float32Array(MAXN), ry = new Float32Array(MAXN), life = new Float32Array(MAXN), rate = new Float32Array(MAXN)
    const spawn = (i) => { const p = sampleInside(sdf, rng); rx[i] = p[0]; ry[i] = p[1]; life[i] = 0; rate[i] = 1 / (50 + rng() * 90) }
    for (let i = 0; i < MAXN; i++) { spawn(i); life[i] = rng() }
    const bucket = new Uint8Array(MAXN)

    let prevDown = false, ppx = 0, ppy = 0, had = false

    function flow(act, k, ptr, dx, dy) {
      for (let c = 0; c < M; c++) {
        const i = cells[c]
        fx[i] = -act * 0.5 * (a[R[i]] - a[L[i]] + b[B[i]] - b[T[i]])
        fy[i] = -act * 0.5 * (b[R[i]] - b[L[i]] - a[B[i]] + a[T[i]])
      }
      if (ptr) {
        const px = ptr.x / C, py = ptr.y / C, r = 11, r2 = r * r
        for (let y = Math.max(0, (py - r) | 0); y < Math.min(gh, py + r); y++) for (let x = Math.max(0, (px - r) | 0); x < Math.min(gw, px + r); x++) {
          const ex = x + 0.5 - px, ey = y + 0.5 - py, d2 = ex * ex + ey * ey
          if (d2 > r2) continue
          const w = (1 - d2 / r2) * k, i = y * gw + x
          fx[i] += w * (dx * 0.35 - ey * 0.012); fy[i] += w * (dy * 0.35 + ex * 0.012)
        }
      }
      const l2 = 5
      for (let n = 0; n < 3; n++) {
        for (let c = 0; c < M; c++) {
          const i = cells[c]
          u2[i] = (fx[i] + l2 * (u[L[i]] + u[R[i]] + u[T[i]] + u[B[i]])) / (1 + 4 * l2)
          v2[i] = (fy[i] + l2 * (v[L[i]] + v[R[i]] + v[T[i]] + v[B[i]])) / (1 + 4 * l2)
        }
        let s = u; u = u2; u2 = s; s = v; v = v2; v2 = s
      }
    }

    function turn(K, noise) {
      for (let c = 0; c < M; c++) {
        const i = cells[c], l = L[i], r = R[i], t = T[i], d = B[i], A = a[i], Q = b[i]
        const ui = Math.max(-0.4, Math.min(0.4, u[i])), vi = Math.max(-0.4, Math.min(0.4, v[i]))
        const ux = (u[r] - u[l]) * 0.5, uy = (u[d] - u[t]) * 0.5, vx = (v[r] - v[l]) * 0.5, vy = (v[d] - v[t]) * 0.5
        const om = Math.max(-0.3, Math.min(0.3, vx - uy)) + noise * (rng() - 0.5) * 0.35
        const re = 0.09 * (1 - A * A - Q * Q)
        let na = A - ui * (a[r] - a[l]) * 0.5 - vi * (a[d] - a[t]) * 0.5 + K * (a[l] + a[r] + a[t] + a[d] - 4 * A) + re * A - om * Q + 0.7 * (ux - vy) * 0.5
        let nb = Q - ui * (b[r] - b[l]) * 0.5 - vi * (b[d] - b[t]) * 0.5 + K * (b[l] + b[r] + b[t] + b[d] - 4 * Q) + re * Q + om * A + 0.7 * (uy + vx) * 0.5
        const m = na * na + nb * nb
        if (!(m < 1.44)) { const s = m > 0 ? 1.2 / Math.sqrt(m) : 0; na = na * s || 0; nb = nb * s || 0 }
        a2[i] = na; b2[i] = nb
      }
      let s = a; a = a2; a2 = s; s = b; b = b2; b2 = s
    }

    let dirX = 1, dirY = 0, S = 0, qB = 0
    function director(x, y) {
      const gx = Math.max(0, Math.min(gw - 1.01, x / C - 0.5)), gy = Math.max(0, Math.min(gh - 1.01, y / C - 0.5))
      const ix = gx | 0, iy = gy | 0, f = gx - ix, g = gy - iy, i = iy * gw + ix
      const A = (a[i] * (1 - f) + a[i + 1] * f) * (1 - g) + (a[i + gw] * (1 - f) + a[i + gw + 1] * f) * g
      const Q = (b[i] * (1 - f) + b[i + 1] * f) * (1 - g) + (b[i + gw] * (1 - f) + b[i + gw + 1] * f) * g
      S = Math.sqrt(A * A + Q * Q)
      const c = S > 1e-5 ? A / S : 1
      qB = S > 1e-5 ? Q / S : 0
      dirX = Math.sqrt(Math.max(0, (1 + c) / 2)); dirY = Math.sqrt(Math.max(0, (1 - c) / 2)) * (Q < 0 ? -1 : 1)
    }

    return wrapLoop(() => {
      const N = Math.min(MAXN, num(params, 'N', 1900)), k = num(params, 'interact', 1)
      const live = k > 0 && pointer ? pointer() : null
      const t = clock.nowSeconds()
      // no hand on it: a slow spoon keeps stirring
      const ptr = live ?? { x: sdf.w * (0.5 + 0.3 * Math.sin(t * 0.5)), y: sdf.h * (0.5 + 0.32 * Math.cos(t * 0.37)), down: false }
      const dx = had ? Math.max(-6, Math.min(6, (ptr.x - ppx) / C * 4)) : 0, dy = had ? Math.max(-6, Math.min(6, (ptr.y - ppy) / C * 4)) : 0
      had = true; ppx = ptr.x; ppy = ptr.y
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      if (edge) {
        const px = ptr.x / C, py = ptr.y / C, r = 9 + 5 * k
        for (let c = 0; c < M; c++) {
          const i = cells[c], ex = (i % gw) + 0.5 - px, ey = ((i / gw) | 0) + 0.5 - py, d = Math.hypot(ex, ey)
          if (d > r) continue
          const th = 2 * Math.atan2(ey, ex)
          a[i] = Math.cos(th); b[i] = Math.sin(th)
        }
      }
      flow(num(params, 'v0', 1) * 0.75, live ? k : 0.5, ptr, dx, dy)
      turn(0.04 + 0.2 * num(params, 'align', 0.4), num(params, 'noise', 0.2))

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)

      const half = num(params, 'len', 34) / 6
      for (let i = 0; i < N; i++) {
        const cx = Math.max(0, Math.min(gw - 1, (rx[i] / C) | 0)), cy = Math.max(0, Math.min(gh - 1, (ry[i] / C) | 0)), ci = cy * gw + cx
        // the flow gathers; short lives and a light ride keep the rods even
        rx[i] += u[ci] * C * 0.4; ry[i] += v[ci] * C * 0.4; life[i] += rate[i]
        if (life[i] >= 1 || sdf.sample(rx[i], ry[i]) >= 0) spawn(i)
        director(rx[i], ry[i])
        // brightness as between crossed polarisers
        const fade = Math.min(1, 6 * life[i], 6 * (1 - life[i]))
        bucket[i] = Math.min(5, (fade * (0.4 + 0.6 * qB * qB) * 6) | 0)
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.lineWidth = 3.4 * U
      for (let q = 0; q < 6; q++) {
        ctx.strokeStyle = pc('fg', 0.1 + q * 0.17)
        ctx.beginPath()
        for (let i = 0; i < N; i++) {
          if (bucket[i] !== q) continue
          director(rx[i], ry[i])
          const ox = dirX, oy = dirY
          for (let s = -1; s <= 1; s += 2) {
            let x = rx[i], y = ry[i], hx = ox * s, hy = oy * s
            ctx.moveTo(x * sx, y * sy)
            for (let n = 0; n < 3; n++) {
              x += hx * half; y += hy * half
              if (sdf.sample(x, y) >= 0) break
              ctx.lineTo(x * sx, y * sy)
              director(x, y)
              const f = dirX * hx + dirY * hy < 0 ? -1 : 1
              hx = dirX * f; hy = dirY * f
            }
          }
        }
        ctx.stroke()
      }

      if (params.defects === false) return
      const comet = pc('accent', 1), tre = pc('dim', 1), R0 = 9 * U
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath()
        for (let y = 1; y < gh - 2; y++) for (let x = 1; x < gw - 2; x++) {
          const i = y * gw + x, i1 = i + 1, i2 = i + gw + 1, i3 = i + gw
          if (!isIn[i] || !isIn[i1] || !isIn[i2] || !isIn[i3]) continue
          const s0 = a[i] * b[i1] - b[i] * a[i1], s1 = a[i1] * b[i2] - b[i1] * a[i2], s2 = a[i2] * b[i3] - b[i2] * a[i3], s3 = a[i3] * b[i] - b[i3] * a[i]
          const w = s0 > 0 && s1 > 0 && s2 > 0 && s3 > 0 ? 1 : s0 < 0 && s1 < 0 && s2 < 0 && s3 < 0 ? -1 : 0
          if (w !== (pass ? 1 : -1)) continue
          const ax = (a[i1] + a[i2] - a[i] - a[i3]) / 2, ay = (a[i3] + a[i2] - a[i] - a[i1]) / 2
          const bx = (b[i1] + b[i2] - b[i] - b[i3]) / 2, by = (b[i3] + b[i2] - b[i] - b[i1]) / 2
          const ma = (a[i] + a[i1] + a[i2] + a[i3]) / 4, mb = (b[i] + b[i1] + b[i2] + b[i3]) / 4, det = ax * by - ay * bx || 1e-6
          const ox = Math.max(-0.5, Math.min(0.5, (-ma * by + mb * ay) / det)), oy = Math.max(-0.5, Math.min(0.5, (-mb * ax + ma * bx) / det))
          const X = (x + 1 + ox) * C, Y = (y + 1 + oy) * C
          if (sdf.sample(X, Y) >= -4) continue
          const px = X * sx, py = Y * sy
          if (pass) {
            let hx = -(ax + by), hy = -(bx - ay)
            const m = Math.hypot(hx, hy) || 1
            hx /= m; hy /= m
            const an = Math.atan2(hy, hx)
            ctx.moveTo(px - hx * R0 * 3.4, py - hy * R0 * 3.4)
            ctx.arc(px, py, R0, an - 1.9, an + 1.9)
            ctx.closePath()
          } else {
            const an = Math.atan2(ay + bx, ax - by) / 3
            for (let n = 0; n < 6; n++) {
              const q = an + (n * Math.PI) / 3, r = n % 2 ? R0 * 0.5 : R0 * 1.7
              if (n) ctx.lineTo(px + Math.cos(q) * r, py + Math.sin(q) * r); else ctx.moveTo(px + Math.cos(q) * r, py + Math.sin(q) * r)
            }
            ctx.closePath()
          }
        }
        ctx.fillStyle = pass ? comet : tre
        ctx.fill()
      }
    })
  },
}
