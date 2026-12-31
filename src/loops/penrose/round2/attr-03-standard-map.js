// Chirikov-Taylor map on the torus: p' = p + K sin x, x' = x + p'. Each orbit
// carries a tangent vector; its mean log stretch tells an island orbit from one
// lost in the chaotic sea, and that is what the colours show. Orbits die and are
// born again, so new islands fill as K breaks the old ones.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc } from '../common.js'
import { trail } from './trail.js'

const PARAMS = [
  { key: 'K', type: 'range', min: 0.1, max: 2.5, default: 0.97, step: 0.01, label: 'kick strength' },
  { key: 'drift', type: 'range', min: 0, max: 0.5, default: 0.12, step: 0.01, label: 'kick drift speed' },
  { key: 'seeds', type: 'int', min: 20, max: 400, default: 170, step: 10, label: 'orbit count' },
  { key: 'iters', type: 'int', min: 4, max: 60, default: 20, step: 2, label: 'iterations a frame' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, NMAX = 400

export const r2_attr_03_standard_map = {
  id: 'r2-attr-03-standard-map',
  name: 'Standard map',
  repo: 'Chirikov 1969, en.wikipedia.org/wiki/Standard_map',
  summary: 'Chirikov-Taylor standard map. Orbits that keep to an invariant curve draw nested islands; orbits that lose theirs scatter as the chaotic sea. The kick strength drifts back and forth through the KAM breakdown.',
  helps: 'The moment the last KAM torus shatters is one of the most readable transitions in dynamical systems.',
  params: PARAMS,
  live: ['K', 'drift', 'seeds', 'iters', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const x = new Float64Array(NMAX), p = new Float64Array(NMAX), a = new Float32Array(NMAX), b = new Float32Array(NMAX)
    const ly = new Float32Array(NMAX), age = new Int32Array(NMAX), life = new Int32Array(NMAX), role = new Uint8Array(NMAX)
    const born = (i, X, Y) => {
      x[i] = ((X % TAU) + TAU) % TAU; p[i] = ((Y % TAU) + TAU) % TAU
      a[i] = 1; b[i] = 0; ly[i] = 0; age[i] = 0; life[i] = 200 + rng() * 500
      role[i] = 1 + ((rng() * 3) | 0)
    }
    for (let i = 0; i < NMAX; i++) { born(i, rng() * TAU, rng() * TAU); age[i] = rng() * 300 }
    let push = 0, hand = 0, prevDown = false, scroll = 0, lastT = clock.nowSeconds(), shake = 0
    const sx = sdf.w / W, sy = sdf.h / H, D = Math.min(W, H) / 540
    const tr = trail(W, H), ink = tr.ctx

    return wrapLoop(() => {
      const t = clock.nowSeconds(), el = Math.min(0.1, Math.max(0, t - lastT)); lastT = t
      const interact = num(params, 'interact', 1), n = Math.min(NMAX, num(params, 'seeds', 170)), it = num(params, 'iters', 20)
      const ptr = interact > 0 && pointer ? pointer() : null
      // across the frame is the kick itself; new orbits start under the hand; a press jolts the kick and spills a handful
      hand += ((ptr ? Math.min(1, interact) : 0) - hand) * 0.05
      if (ptr) push += (0.2 + (ptr.x / sdf.w) * 1.4 - push) * 0.06
      const idle = num(params, 'K', 0.97) + Math.sin(t * num(params, 'drift', 0.12) * 4) * 0.42
      if (ptr && ptr.down && !prevDown) {
        shake = 0.7 * Math.min(2, interact)
        for (let k = 0; k < 26; k++) born((rng() * n) | 0, (ptr.x / sdf.w) * TAU + scroll + (rng() - 0.5) * 0.7, (ptr.y / sdf.h) * TAU + (rng() - 0.5) * 0.7)
      }
      prevDown = !!(ptr && ptr.down)
      shake *= 0.96
      const K = Math.max(0.05, Math.min(3.5, idle * (1 - hand) + push * hand + shake))
      scroll += el * 0.09 // the torus slides sideways under the frame

      tr.fade(0.05)

      for (let c = 0; c < 4; c++) {
        ink.fillStyle = c === 0 ? pc('dim', 0.17) : c === 1 ? pc('fg', 0.9) : c === 2 ? pc('accent', 0.95) : pc('warm', 0.95)
        const s = (c ? 2.7 : 2) * D
        ink.beginPath()
        for (let i = 0; i < n; i++) {
          const sea = ly[i] / (age[i] * it + 60) > 0.045 // read before the pass: ly and age only move in the orbit's own pass
          if ((sea ? 0 : role[i]) !== c || age[i] < 0) continue
          let X = x[i], P = p[i], A = a[i], B = b[i]
          for (let k = 0; k < it; k++) {
            const kc = K * Math.cos(X)
            P += K * Math.sin(X); if (P < 0) P += TAU; else if (P >= TAU) P -= TAU; if (P < 0 || P >= TAU) P = ((P % TAU) + TAU) % TAU
            X += P; if (X >= TAU) X -= TAU; if (X < 0 || X >= TAU) X = ((X % TAU) + TAU) % TAU
            B += kc * A; A += B
            let u = X - scroll; u -= Math.floor(u / TAU) * TAU
            const px = (u / TAU) * W, py = (P / TAU) * H
            if (sdf.sample(px * sx, py * sy) < 0) ink.rect(px - s / 2, py - s / 2, s, s)
          }
          const g = Math.hypot(A, B) || 1
          ly[i] += Math.log(g); a[i] = A / g; b[i] = B / g
          x[i] = X; p[i] = P
          age[i] = -1 - age[i] // stepped this frame
        }
        ink.fill()
      }
      clear(ctx, W, H)
      ctx.drawImage(tr.canvas, 0, 0)
      strokeOutline(ctx, sdf, W, H)
      for (let i = 0; i < n; i++) {
        if (age[i] < 0) age[i] = -age[i]
        if (age[i] > life[i]) {
          if (ptr && rng() < 0.6) born(i, (ptr.x / sdf.w) * TAU + scroll + (rng() - 0.5) * 1.1, (ptr.y / sdf.h) * TAU + (rng() - 0.5) * 1.1)
          else born(i, rng() * TAU, rng() * TAU)
        }
      }
    })
  },
}
