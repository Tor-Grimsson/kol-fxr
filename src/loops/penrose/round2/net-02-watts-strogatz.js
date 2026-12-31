// Watts-Strogatz small world. N nodes on a ring, each tied to its k nearest. Every tie holds its own random number
// u and a far node; while the rewiring probability p is above u its loose end slides over to that node, and slides
// home when p falls. A signal hops from node to node: on the ring it crawls, with a few shortcuts it is everywhere.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 20, max: 160, default: 84, step: 4, label: 'nodes' },
  { key: 'k', type: 'int', min: 2, max: 12, default: 6, step: 2, label: 'ties per node' },
  { key: 'sweepSpeed', type: 'range', min: 0, max: 0.5, default: 0.1, step: 0.01, label: 'rewiring sweep' },
  { key: 'p', type: 'range', min: 0, max: 1, default: 0.6, step: 0.05, label: 'most rewired' },
  { key: 'pulse', type: 'range', min: 0.5, max: 10, default: 3.5, step: 0.5, label: 'signal speed' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_net_02_ws = {
  id: 'r2-net-02-ws',
  name: 'Small-world rewiring',
  repo: 'Watts & Strogatz, Nature 393 (1998)',
  summary: 'A ring where everyone knows only the neighbours, then a few ties swing across it and the whole ring is a handful of steps wide. The sweep opens and closes, signals run through it. The pointer pulls the nearest ties loose, a press sends a signal from there.',
  helps: 'The ring runs along the edge of the form, the shortcuts cross its inside.',
  params: PARAMS,
  live: ['sweepSpeed', 'p', 'pulse', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const N = num(params, 'N', 84), K = Math.min(num(params, 'k', 6), N - 2) / 2, U = Math.min(W, H) / 768
    // the outer edge of the form, met from outside, then N even steps along it
    const RAYS = 360, ex = new Float32Array(RAYS), ey = new Float32Array(RAYS), cx = sdf.w / 2, cy = sdf.h / 2, far = Math.hypot(cx, cy)
    for (let i = 0; i < RAYS; i++) {
      const c = Math.cos((i / RAYS) * 6.28318), s = Math.sin((i / RAYS) * 6.28318)
      let r = far
      while (r > 4 && !(Math.abs(c * r) < cx && Math.abs(s * r) < cy && sdf.sample(cx + c * r, cy + s * r) < -Math.min(cx, cy) * 0.07)) r -= 2
      ex[i] = cx + c * r; ey[i] = cy + s * r
    }
    for (let n = 0; n < 24; n++) { let px = ex[RAYS - 1], py = ey[RAYS - 1]; const x0 = ex[0], y0 = ey[0]; for (let i = 0; i < RAYS; i++) { const x = ex[i], y = ey[i], nx = i < RAYS - 1 ? ex[i + 1] : x0, ny = i < RAYS - 1 ? ey[i + 1] : y0; ex[i] = (px + 2 * x + nx) / 4; ey[i] = (py + 2 * y + ny) / 4; px = x; py = y } }
    const X = new Float32Array(N + 1), Y = new Float32Array(N + 1)
    let around = 0
    for (let i = 0; i < RAYS; i++) around += Math.hypot(ex[(i + 1) % RAYS] - ex[i], ey[(i + 1) % RAYS] - ey[i])
    for (let i = 0, n = 0, gone = 0; i < RAYS && n < N; i++) {
      const dx = ex[(i + 1) % RAYS] - ex[i], dy = ey[(i + 1) % RAYS] - ey[i], d = Math.hypot(dx, dy) || 1e-6
      while (n < N && gone + d >= (n / N) * around) { const f = ((n / N) * around - gone) / d; X[n] = (ex[i] + dx * f) * (W / sdf.w); Y[n] = (ey[i] + dy * f) * (H / sdf.h); n++ }
      gone += d
    }
    X[N] = X[0]; Y[N] = Y[0]
    const CX = W / 2, CY = H / 2

    const E = N * K, A = new Int32Array(E), home = new Int32Array(E), away = new Float32Array(E), u = new Float32Array(E), at = new Float32Array(E)
    const elsewhere = () => { const f = Math.round(K + 2 + rng() * (N - 2 * K - 4)); return f > N / 2 ? f - N : f }
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const e = i * K + j; A[e] = i; home[e] = j + 1; u[e] = 0.02 + 0.98 * rng(); away[e] = elsewhere() }
    const queue = new Int32Array(N), hot = new Float32Array(N), loose = new Float32Array(N), signals = []
    function send(src) {
      if (signals.length > 4) signals.shift()
      const d = new Int16Array(N).fill(-1), ends = new Int32Array(E)
      for (let e = 0; e < E; e++) ends[e] = (((A[e] + Math.round(home[e] + (away[e] - home[e]) * at[e])) % N) + N) % N
      let h = 0, n = 1
      queue[0] = src; d[src] = 0
      while (h < n) { const i = queue[h++]; for (let e = 0; e < E; e++) { const o = A[e] === i ? ends[e] : ends[e] === i ? A[e] : -1; if (o >= 0 && d[o] < 0) { d[o] = d[i] + 1; queue[n++] = o } } }
      signals.push({ d, ends, t: 0, max: Math.max(1, d[queue[n - 1]]) })
    }
    let last = clock.nowSeconds(), sweep = 0.12, prevDown = false, wait = 0.4, qx = 0, qy = 0, mx = 0, my = 0
    const bend = (e) => {
      const off = home[e] + (away[e] - home[e]) * at[e], a = A[e], w = (((a + off) % N) + N) % N, i = w | 0, f = w - i
      qx = X[i] * (1 - f) + X[i + 1] * f; qy = Y[i] * (1 - f) + Y[i + 1] * f
      const pull = 0.16 + 0.1 * home[e] * (1 - at[e]) + 0.42 * Math.min(1, Math.abs(off) / (N * 0.3))
      mx = (X[a] + qx) / 2; my = (Y[a] + qy) / 2
      mx += (CX - mx) * pull; my += (CY - my) * pull
    }

    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - last))
      last = t
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null
      const hx = ((live ? live.x : sdf.w * (0.5 + 0.42 * Math.cos(t * 0.3))) / sdf.w) * W, hy = ((live ? live.y : sdf.h * (0.5 + 0.42 * Math.sin(t * 0.3))) / sdf.h) * H
      const edge = !!(live && live.down) && !prevDown
      prevDown = !!(live && live.down)
      sweep += dt * num(params, 'sweepSpeed', 0.1)
      const p = num(params, 'p', 0.6) * (0.5 - 0.5 * Math.cos(sweep * 6.28318)), reach = Math.min(W, H) * 0.34
      let near = 0, nd = Infinity
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(X[i] - hx, Y[i] - hy)
        if (d < nd) { nd = d; near = i }
        loose[i] = Math.max(0, 1 - d / reach) * (live ? 0.8 * k : 0.15)
        hot[i] *= 0.94
      }
      if (edge) for (let e = 0; e < E; e++) if (Math.hypot(X[A[e]] - hx, Y[A[e]] - hy) < reach * 0.6 * k) away[e] = elsewhere()
      for (let e = 0; e < E; e++) at[e] += ((u[e] < p + loose[A[e]] ? 1 : 0) - at[e]) * 0.05
      wait -= dt
      if (edge) send(near); else if (wait <= 0) { send((rng() * N) | 0); wait = 1.6 }

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      for (let q = 0; q < 2; q++) {
        ctx.strokeStyle = q ? pc('fg', 0.62) : pc('dim', 1)
        ctx.lineWidth = (q ? 3.2 : 3.6) * U
        ctx.beginPath()
        for (let e = 0; e < E; e++) { if ((at[e] > 0.12 ? 1 : 0) !== q) continue; bend(e); ctx.moveTo(X[A[e]], Y[A[e]]); ctx.quadraticCurveTo(mx, my, qx, qy) }
        ctx.stroke()
      }

      ctx.fillStyle = pc('warm', 1)
      ctx.beginPath()
      for (let s = signals.length - 1; s >= 0; s--) {
        const g = signals[s]
        g.t += dt * num(params, 'pulse', 3.5) * 2
        if (g.t > g.max + 1) { signals.splice(s, 1); continue }
        const h = Math.floor(g.t), f = g.t - h
        for (let i = 0; i < N; i++) if (g.d[i] === h && f < 0.35) hot[i] = 1
        for (let e = 0; e < E; e++) {
          const a = g.d[A[e]], b = g.d[g.ends[e]]
          if (a === b || Math.min(a, b) !== h) continue
          bend(e)
          const w = a < b ? f : 1 - f, o = 1 - w, x = o * o * X[A[e]] + 2 * o * w * mx + w * w * qx, y = o * o * Y[A[e]] + 2 * o * w * my + w * w * qy
          ctx.moveTo(x + 6.5 * U, y); ctx.arc(x, y, 6.5 * U, 0, 6.2832)
        }
      }
      ctx.fill()
      for (let q = 0; q < 2; q++) {
        ctx.fillStyle = q ? pc('warm', 1) : pc('accent', 1)
        ctx.beginPath()
        for (let i = 0; i < N; i++) { if ((hot[i] > 0.15 ? 1 : 0) !== q) continue; const r = (7.5 + 8 * hot[i]) * U; ctx.moveTo(X[i] + r, Y[i]); ctx.arc(X[i], Y[i], r, 0, 6.2832) }
        ctx.fill()
      }
    })
  },
}
