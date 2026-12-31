// Explosive percolation (Achlioptas, D'Souza & Spencer 2009) on a square lattice. Each step draws two open bonds at
// random and closes the one that joins the smaller pair, by the product of the two cluster sizes. That holds every
// cluster small for a long time, and then a few last bonds join nearly all of them at once.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'N', type: 'int', min: 14, max: 48, default: 30, step: 2, label: 'lattice size' },
  { key: 'stepsPerSec', type: 'range', min: 0.2, max: 4, default: 1, step: 0.1, label: 'growth speed' },
  { key: 'pipe', type: 'range', min: 0.3, max: 0.9, default: 0.66, step: 0.02, label: 'pipe width' },
  { key: 'hold', type: 'range', min: 0, max: 4, default: 1, step: 0.1, label: 'hold after the blast' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

export const r2_net_05_explperc = {
  id: 'r2-net-05-explperc',
  name: 'Explosive percolation',
  repo: 'Achlioptas, D\'Souza & Spencer, Science 323 (2009)',
  summary: 'Two bonds are drawn at every step and the one that makes the smaller cluster wins. Everything stays an archipelago of like-sized islands until the last few bonds join it all at once; then a front breaks it up again. The pointer keeps bonds open around it, a press closes them all.',
  helps: 'The form is a mosaic of islands for most of the run, then one piece.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['stepsPerSec', 'pipe', 'hold', 'interact'],
  sub: 'Pattern & Signal',
  init({ ctx, sdf, W, H, rng, params, pointer, clock }) {
    const c = Math.max(sdf.w, sdf.h) / num(params, 'N', 30), gw = Math.floor(sdf.w / c), gh = Math.floor(sdf.h / c), ox = (sdf.w - gw * c) / 2, oy = (sdf.h - gh * c) / 2
    const kx = W / sdf.w, ky = H / sdf.h, D = Math.min(sdf.w, sdf.h)
    const id = new Int32Array(gw * gh).fill(-1), xs = [], ys = [], ba = [], bb = []
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const X = ox + (x + 0.5) * c, Y = oy + (y + 0.5) * c; if (sdf.sample(X, Y) < -c * 0.2) { id[y * gw + x] = xs.length; xs.push(X); ys.push(Y) } }
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = id[y * gw + x]
      if (i < 0) continue
      if (x < gw - 1 && id[y * gw + x + 1] >= 0) { ba.push(i); bb.push(id[y * gw + x + 1]) }
      if (y < gh - 1 && id[(y + 1) * gw + x] >= 0) { ba.push(i); bb.push(id[(y + 1) * gw + x]) }
    }
    const N = xs.length, B = ba.length, shut = new Uint8Array(B), len = new Float32Array(B), up = new Int32Array(N), size = new Int32Array(N), tone = new Float32Array(N), key = new Int32Array(N)
    const find = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i] } return i }
    const join = (b) => { shut[b] = 1; const p = find(ba[b]), q = find(bb[b]); if (p !== q) { if (size[p] < size[q]) { up[p] = q; size[q] += size[p] } else { up[q] = p; size[p] += size[q] } } }
    const recount = () => { for (let i = 0; i < N; i++) { up[i] = i; size[i] = 1 } for (let b = 0; b < B; b++) if (shut[b]) join(b) }
    recount()
    let max = 1, root = 0, state = 0, wait = 0, front = 0, fx = 0, fy = 0, debt = 0, flash = 0, prevDown = false, last = clock.nowSeconds()

    function step(dt) {
      const k = num(params, 'interact', 1), live = k > 0 && pointer ? pointer() : null, t = clock.nowSeconds()
      const hx = live ? live.x : sdf.w * (0.5 + 0.34 * Math.sin(t * 0.5)), hy = live ? live.y : sdf.h * (0.5 + 0.36 * Math.cos(t * 0.38)), hold = D * (live ? 0.13 * Math.sqrt(k) : 0.07)
      const down = !!(live && live.down), edge = down && !prevDown
      prevDown = down
      let dirty = false
      const mid = (b) => Math.hypot((xs[ba[b]] + xs[bb[b]]) / 2 - hx, (ys[ba[b]] + ys[bb[b]]) / 2 - hy)
      if (!down) for (let b = 0; b < B; b++) if (shut[b] && mid(b) < hold) { shut[b] = 0; dirty = true }
      if (state === 2) {
        front += c * 0.24
        for (let b = 0; b < B; b++) if (shut[b]) { const d = Math.hypot(xs[ba[b]] - fx, ys[ba[b]] - fy); if (d < front && d > front - c * 3 && rng() < 0.06) { shut[b] = 0; dirty = true } }
        if (front > sdf.w + sdf.h) state = 0
      }
      if (dirty) recount()
      if (edge) { for (let b = 0; b < B; b++) if (!shut[b] && mid(b) < D * 0.24 * Math.min(2, k)) join(b); flash = 1 }
      if (state !== 1) debt += dt * num(params, 'stepsPerSec', 1) * B * 0.13 * (state === 2 ? 0.35 : 1)
      while (debt >= 1) {
        debt--
        let best = -1, score = Infinity
        for (let q = 0, tries = 0; q < 2 && tries < 40; tries++) {
          const b = (rng() * B) | 0
          if (shut[b] || (!down && mid(b) < hold)) continue
          const p = find(ba[b]), r = find(bb[b]), s = p === r ? size[p] * size[p] : size[p] * size[r]
          if (s < score) { score = s; best = b }
          q++
        }
        if (best >= 0) join(best)
      }
      max = 1
      for (let i = 0; i < N; i++) { key[i] = N; if (up[i] === i && size[i] > max) { max = size[i]; root = i } }
      if (state === 0 && max > N * 0.55) { state = 1; wait = num(params, 'hold', 1); flash = 1 }
      if (state === 1) { wait -= dt; if (wait <= 0) { state = 2; front = 0; fx = xs[(rng() * N) | 0]; fy = ys[(rng() * N) | 0] } }
      for (let i = 0; i < N; i++) { const r = find(i); if (i < key[r]) key[r] = i }
      const giant = max > N * 0.3
      for (let i = 0; i < N; i++) tone[i] += ((giant && find(i) === root ? 1 : 0) - tone[i]) * 0.09
      for (let b = 0; b < B; b++) len[b] += (shut[b] - len[b]) * 0.14
      flash *= 0.95
    }
    for (let n = 0; n < 260; n++) step(1 / 120)

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      step(Math.min(0.1, Math.max(0, t - last)))
      last = t
      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H, 'rgba(240,230,210,0.3)', 1.8)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const w = c * kx * num(params, 'pipe', 0.66)
      // 0 lone sites, 1 to 4 islands told apart by where they start, 5 the giant
      const band = (i) => { if (tone[i] > 0.5) return 5; const r = find(i); return size[r] < 3 ? 0 : 1 + ((key[r] * 7 + ((key[r] / 9) | 0)) % 4) }
      const paint = ['dim', 'dim', 'warm', 'dim', 'fg', 'accent'], alpha = [0.09, 0.2, 1, 0.12, 1, 1]
      for (let q = 0; q < 6; q++) {
        ctx.strokeStyle = pc(paint[q], alpha[q])
        ctx.lineWidth = q === 5 ? w * (1 + 0.45 * flash) : w
        ctx.beginPath()
        for (let i = 0; i < N; i++) if (band(i) === q) { ctx.moveTo(xs[i] * kx, ys[i] * ky); ctx.lineTo(xs[i] * kx + 0.01, ys[i] * ky) }
        for (let b = 0; b < B; b++) {
          const i = ba[b], j = bb[b]
          if (len[b] < 0.04 || band(i) !== q) continue
          ctx.moveTo(xs[i] * kx, ys[i] * ky); ctx.lineTo((xs[i] + (xs[j] - xs[i]) * len[b]) * kx, (ys[i] + (ys[j] - ys[i]) * len[b]) * ky)
        }
        ctx.stroke()
      }
    })
  },
}
