// Context sensitive L-system: a signal climbs the plant one internode at a time, S < F > : F -> S, losing a little at each.
// An apex only grows when a pulse reaches it above the threshold, so growth comes in beats. A branch the signal no longer
// reaches is starved and dies back from its end. The root's strength swells and sinks, so the whole tree breathes.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc } from '../common.js'

const PARAMS = [
  { key: 'pulse', type: 'range', min: 0.3, max: 3, default: 1.1, step: 0.1, label: 'pulses a second' },
  { key: 'speed', type: 'range', min: 0.2, max: 3, default: 1, step: 0.1, label: 'signal speed' },
  { key: 'decay', type: 'range', min: 0.9, max: 0.99, default: 0.965, step: 0.005, label: 'signal kept per joint' },
  { key: 'threshold', type: 'range', min: 0.05, max: 0.5, default: 0.2, step: 0.01, label: 'starving level' },
  { key: 'angle', type: 'range', min: 10, max: 60, default: 32, step: 1, label: 'branch angle' },
  { key: 'arms', type: 'int', min: 3, max: 9, default: 6, step: 1, label: 'arms' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const CAP = 1500, PULSES = 24, DEPTH = 140

export const r2_lsys_05_signal = {
  id: 'r2-lsys-05-signal',
  name: 'Signal wave',
  repo: 'Prusinkiewicz & Lindenmayer ABOP Ch.3 (2L-systems)',
  summary: 'Pulses run from the root to every tip, fading joint by joint. A tip grows only on the beat of a pulse, and a branch the signal no longer reaches dies back, so the tree swells and shrinks.',
  helps: 'Growth and pruning at the same time, both driven by a signal you can watch travel.',
  params: PARAMS,
  live: ['pulse', 'speed', 'decay', 'threshold', 'angle', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(2.2, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const sx = W / sdf.w, sy = H / sdf.h, S = Math.min(sdf.w, sdf.h), LEN = (S * 0.032) / fine
    const X = new Float32Array(CAP), Y = new Float32Array(CAP), A = new Float32Array(CAP), P = new Int32Array(CAP), G = new Int32Array(CAP) /* joints from the root */
    const kids = new Uint8Array(CAP), live = new Uint8Array(CAP), fed = new Float32Array(CAP), size = new Float32Array(CAP), hot = new Float32Array(CAP), hop = new Int32Array(CAP)
    const spare = new Int32Array(CAP), heat = new Float32Array(DEPTH), lands = new Uint8Array(DEPTH)
    let nSpare = 0, count = 0
    /* where it lives: the deepest point of the outline, so a ring or a letter has a root too */
    let rx = sdf.w / 2, ry = sdf.h / 2, deep = -sdf.sample(rx, ry)
    if (deep < S * 0.2) for (let j = 0; j < 400; j++) { const [x, y] = sampleInside(sdf, rng), d = -sdf.sample(x, y); if (d > deep) { deep = d; rx = x; ry = y } }

    const CELL = LEN * 0.9, gw = Math.ceil(sdf.w / CELL) + 1, gh = Math.ceil(sdf.h / CELL) + 1, taken = new Int16Array(gw * gh)
    const at = (x, y) => Math.max(0, Math.min(gh - 1, (y / CELL) | 0)) * gw + Math.max(0, Math.min(gw - 1, (x / CELL) | 0))
    /* pulses: where each started, when, how strong. `from` below 0 is the root. */
    const pt = new Float32Array(PULSES).fill(-1), ps = new Float32Array(PULSES)
    let np = 0

    function add(p, x, y, a) {
      if (nSpare === 0) return -1
      const i = spare[--nSpare]
      X[i] = x; Y[i] = y; A[i] = a; P[i] = p; G[i] = p < 0 ? 0 : G[p] + 1; kids[i] = 0; live[i] = 1; fed[i] = 1; size[i] = 0; hot[i] = 0
      if (p >= 0) kids[p]++
      taken[at(x, y)]++
      count++
      return i
    }
    function cut(i) {
      live[i] = 0; count--
      taken[at(X[i], Y[i])]--
      if (P[i] >= 0) kids[P[i]]--
      spare[nSpare++] = i
    }
    let hx = 0, hy = 0, pull = 0
    function sprout(i, spread) {
      const room = (a) => {
        const x = X[i] + Math.cos(a) * LEN, y = Y[i] + Math.sin(a) * LEN
        if (sdf.sample(x, y) > -LEN * 0.4) return -1
        const x2 = X[i] + Math.cos(a) * LEN * 2, y2 = Y[i] + Math.sin(a) * LEN * 2
        return 1 - 0.45 * taken[at(x, y)] - 0.3 * taken[at(x2, y2)]
      }
      let a = A[i]
      const dx = hx - X[i], dy = hy - Y[i], d = Math.hypot(dx, dy) || 1
      if (d < S * 0.35) { const w = pull * (1 - d / (S * 0.35)) * 0.4; a = Math.atan2(Math.sin(a) + (dy / d) * w * 2, Math.cos(a) + (dx / d) * w * 2) }
      let best = -9, turn = 0
      for (let q = -2; q <= 2; q++) { const v = room(a + q * 0.26) - Math.abs(q) * 0.04 + rng() * 0.15; if (v > best) { best = v; turn = q * 0.26 } }
      if (best < 0.3) return
      a += turn * 0.8 + (rng() - 0.5) * 0.14
      add(i, X[i] + Math.cos(a) * LEN, Y[i] + Math.sin(a) * LEN, a)
      if (rng() < 0.3) { const b = a + (rng() < 0.5 ? -1 : 1) * spread * (0.8 + rng() * 0.6); if (room(b) > 0.5) add(i, X[i] + Math.cos(b) * LEN, Y[i] + Math.sin(b) * LEN, b) }
    }
    const start = () => {
      nSpare = 0; count = 0; taken.fill(0); live.fill(0)
      for (let i = CAP - 1; i >= 0; i--) spare[nSpare++] = i
      add(-1, rx, ry, 0)
      const arms = num(params, 'arms', 6), a0 = rng() * 6.283
      for (let j = 0; j < arms; j++) { const a = a0 + (j / arms) * 6.283; if (sdf.sample(rx + Math.cos(a) * LEN, ry + Math.sin(a) * LEN) < 0) add(0, rx + Math.cos(a) * LEN, ry + Math.sin(a) * LEN, a) }
    }
    start()
    for (let g = 0; g < 15; g++) for (let i = 1; i < CAP; i++) if (live[i] && kids[i] === 0 && G[i] <= g + 1) sprout(i, 0.55)
    size.fill(1)

    let beat = 0, prevDown = false, t0 = clock.nowSeconds(), shock = -1
    return wrapLoop(() => {
      const t = clock.nowSeconds(), dt = Math.min(0.1, Math.max(0, t - t0)) * 2, interact = num(params, 'interact', 1)
      t0 = t
      const speed = num(params, 'speed', 1) * 16 * dt, decay = num(params, 'decay', 0.965), low = num(params, 'threshold', 0.2), spread = (num(params, 'angle', 32) * Math.PI) / 180
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      hx = ptr ? ptr.x : sdf.w * (0.5 + 0.4 * Math.sin(t * 0.37)); hy = ptr ? ptr.y : sdf.h * (0.5 + 0.42 * Math.cos(t * 0.29)); pull = ptr ? interact : 0.6

      beat += dt * num(params, 'pulse', 1.1)
      if (beat >= 1) { beat %= 1; pt[np] = 0; ps[np] = 0.85 + 0.4 * Math.sin(t * 0.55); np = (np + 1) % PULSES }
      /* a press fires the nearest joint: the shock runs both ways through the tree, and that branch is fed */
      if (down && !prevDown) {
        let best = 0, bd = 1e9
        for (let i = 0; i < CAP; i++) if (live[i]) { const d = Math.hypot(X[i] - ptr.x, Y[i] - ptr.y); if (d < bd) { bd = d; best = i } }
        hop.fill(1 << 20)
        for (let i = best, q = 0; i >= 0; i = P[i], q++) hop[i] = q
        shock = 0
      }
      prevDown = down
      for (let q = 0; q < PULSES; q++) if (pt[q] >= 0) { pt[q] += speed; if (pt[q] > 140) pt[q] = -1 }
      if (shock >= 0) {
        for (let pass = 0; pass < 2; pass++) for (let i = 0; i < CAP; i++) if (live[i] && P[i] >= 0 && hop[P[i]] + 1 < hop[i]) hop[i] = hop[P[i]] + 1
        shock += speed * 1.4
        if (shock > 90) shock = -1
      }

      /* what the root's pulses do at each depth: how hot, and whether a beat lands there now */
      for (let g = 0; g < DEPTH; g++) {
        let h = 0, b = 0
        const kept = Math.pow(decay, g)
        for (let q = 0; q < PULSES; q++) {
          if (pt[q] < 0) continue
          const d = pt[q] - g
          if (d < -1 || d > 5) continue
          const s = ps[q] * kept, e = d < 0 ? 1 + d : 1 - d / 5
          if (s * e > h) h = s * e
          if (d >= 0 && d < speed && s > low) b = 1
        }
        heat[g] = h; lands[g] = b
      }
      for (let i = 1; i < CAP; i++) {
        if (!live[i]) continue
        size[i] += (1 - size[i]) * 0.12
        fed[i] -= dt * 0.16
        const g = Math.min(DEPTH - 1, G[i])
        let h = heat[g]
        if (lands[g]) { fed[i] = 1; if (kids[i] === 0 && count < CAP - 4) sprout(i, spread) }
        if (shock >= 0) { const d = Math.abs(shock - hop[i]); if (d < 4) { h = Math.max(h, 1.2 * (1 - d / 4)); fed[i] = 1; if (d < speed && kids[i] === 0 && interact > 0) sprout(i, spread) } }
        const near = Math.hypot(X[i] - hx, Y[i] - hy)
        if (near < S * 0.16 && pull) fed[i] = Math.max(fed[i], 0.5)
        hot[i] = h
        if (fed[i] < 0 && kids[i] === 0) { size[i] -= 0.2; if (size[i] < 0.05) cut(i) }
      }
      if (count < 12) start()

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      ctx.lineCap = 'round'
      const u = Math.min(W, H) / 540 / Math.sqrt(fine)
      const seg = (i) => { const p = P[i], e = size[i]; ctx.moveTo(X[p] * sx, Y[p] * sy); ctx.lineTo((X[p] + (X[i] - X[p]) * e) * sx, (Y[p] + (Y[i] - Y[p]) * e) * sy) }
      for (let l = 0; l < 4; l++) {
        ctx.beginPath()
        for (let i = 1; i < CAP; i++) if (live[i] && P[i] >= 0 && Math.min(3, (G[i] / 7) | 0) === l) seg(i)
        ctx.strokeStyle = pc('dim', 0.2); ctx.lineWidth = (8.5 - l * 1.7) * u
        ctx.stroke()
      }
      for (let l = 0; l < 4; l++) {
        const lo = 0.1 + l * 0.2, hi = l === 3 ? 9 : lo + 0.2
        ctx.beginPath()
        for (let i = 1; i < CAP; i++) if (live[i] && P[i] >= 0 && hot[i] >= lo && hot[i] < hi) seg(i)
        ctx.strokeStyle = pc(l > 2 ? 'fg' : 'warm', Math.min(1, 0.7 + l * 0.15)); ctx.lineWidth = (3.5 + l * 2.2) * u
        ctx.stroke()
      }
      ctx.beginPath()
      for (let i = 1; i < CAP; i++) if (live[i] && kids[i] === 0) { const r = (2.2 + 4.5 * Math.min(1, hot[i] * 1.6)) * u * size[i], x = X[i] * sx, y = Y[i] * sy; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832) }
      ctx.fillStyle = pc('accent', 1)
      ctx.fill()
      const r = (13 + 7 * Math.max(0, 1 - beat * 3)) * u
      ctx.beginPath(); ctx.arc(rx * sx, ry * sy, r, 0, 6.2832)
      ctx.fillStyle = pc('warm', 1); ctx.fill()
    })
  },
}
