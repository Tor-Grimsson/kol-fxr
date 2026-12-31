import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

// Curves held by their tangent angle. A strand is not points but an angle theta(s) along its length; the points are the
// running sum of (cos theta, sin theta). theta obeys theta_t = D theta_ss - c theta_s - m theta: a bend made at the root
// travels down the strand, spreads as heat does, and dies away. Neighbouring roots are driven almost alike.

const PARAMS = [
  { key: 'strands', type: 'int', min: 10, max: 60, default: 30, step: 2, label: 'strands' },
  { key: 'noiseAmp', type: 'range', min: 0, max: 2, default: 1, step: 0.05, label: 'wiggle' },
  { key: 'speed', type: 'range', min: 0.1, max: 3, default: 1, step: 0.1, label: 'travel speed' },
  { key: 'diff', type: 'range', min: 0, max: 1, default: 0.3, step: 0.02, label: 'diffusion' },
  { key: 'comb', type: 'range', min: 0, max: 1, default: 0.35, step: 0.05, label: 'row offset' },
  { key: 'thick', type: 'range', min: 0.2, max: 1.4, default: 0.8, step: 0.05, label: 'strand width' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const M = 96

export const r2_curve_04_tangent_angle = {
  id: 'r2-curve-04-tangent-angle',
  name: 'Tangent-angle strands',
  repo: 'Crane, Pinkall and Schröder, Robust Fairing, ACM TOG 2013',
  summary: 'Each strand is stored as its tangent angle along its length, and that angle is carried and diffused by a one-dimensional heat equation. Wiggles start at the root, travel down the strand and fade out, and the whole field sways like combed hair.',
  helps: 'No strand ever stretches: only its direction changes, so the motion stays silky at any size.',
  params: PARAMS,
  skip: ['resolution'], /* a curve drawn at the layer's own size: the baked size never reaches the picture */
  live: ['noiseAmp', 'speed', 'diff', 'comb', 'thick', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const S = num(params, 'strands', 30) + 10
    const row = H / (S - 10)
    const th = new Float32Array(S * M), next = new Float32Array(M), X = new Float32Array(S * M), Y = new Float32Array(S * M)
    const ds = (W * 1.24) / M
    const p1 = rng() * 9, p2 = rng() * 9, p3 = rng() * 9
    const kind = new Uint8Array(S)
    for (let j = 0; j < S; j++) kind[j] = j % 7 === 3 ? 2 : j % 3 === 1 ? 1 : j % 11 === 6 ? 3 : 0
    let clockIn = 0, prevT = null, prevDown = false

    const advance = (dt, ptr, edge, interact) => {
      const speed = num(params, 'speed', 1), amp = num(params, 'noiseAmp', 1), comb = num(params, 'comb', 0.35)
      clockIn += dt * speed
      const c = Math.min(0.9, 46 * dt * speed), D = 0.24 * num(params, 'diff', 0.3)
      const q = clockIn, reach = Math.min(W, H) * 0.24
      const px = ptr ? (ptr.x / sdf.w) * W : 0, py = ptr ? (ptr.y / sdf.h) * H : 0
      for (let j = 0; j < S; j++) {
        const o = j * M, a = j * comb
        const root = amp * (0.62 * Math.sin(q * 2.6 + a * 0.55 + p1) + 0.42 * Math.sin(q * 4.3 - a * 0.8 + p2) + 0.3 * Math.sin(q * 1.1 + a * 0.27 + p3))
        next[0] = root
        for (let i = 1; i < M; i++) {
          const v = th[o + i], l = th[o + i - 1], r = i + 1 < M ? th[o + i + 1] : v
          next[i] = (v + c * (l - v) + D * (l - 2 * v + r)) * 0.9985
          if (ptr) { /* strands part round the hand, and a press throws a kink into them */
            const dx = X[o + i] - px, dy = Y[o + i] - py, d2 = (dx * dx + dy * dy) / (reach * reach)
            if (d2 < 5) {
              const g = Math.exp(-d2)
              next[i] += (dy < 0 ? 1 : -1) * (dx / reach) * g * 0.07 * interact
              if (edge) next[i] += Math.sin(dx / reach * 6) * g * 0.8 * interact
            }
          }
          if (!(next[i] < 2.2)) next[i] = next[i] > 0 ? 2.2 : 0
          else if (next[i] < -2.2) next[i] = -2.2
        }
        th.set(next, o)
        let x = -W * 0.08, y = (j - 4.5) * row, lift = 0
        for (let i = 0; i < M; i++) {
          x += Math.cos(th[o + i]) * ds; y += Math.sin(th[o + i]) * ds
          lift += y
          X[o + i] = x; Y[o + i] = y
        }
        /* it hangs from its middle, so a long bend tips the row instead of dropping it */
        const off = ((j - 4.5) * row - lift / M) * 0.85
        for (let i = 0; i < M; i++) Y[o + i] += off
      }
    }
    for (let i = 0; i < 400; i++) advance(1 / 60, null, false, 0)

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      advance(dt, ptr, edge, interact)

      clear(ctx, W, H)
      ctx.lineCap = ctx.lineJoin = 'round'
      const w = Math.max(3, row * num(params, 'thick', 0.8))
      for (let j = 0; j < S; j++) {
        const o = j * M
        ctx.beginPath()
        ctx.moveTo(X[o], Y[o])
        for (let i = 1; i < M - 1; i++) ctx.quadraticCurveTo(X[o + i], Y[o + i], (X[o + i] + X[o + i + 1]) / 2, (Y[o + i] + Y[o + i + 1]) / 2)
        ctx.strokeStyle = 'rgba(10,11,20,1)'
        ctx.lineWidth = w * 1.45
        ctx.stroke()
        ctx.strokeStyle = kind[j] === 0 ? pc('warm', 1) : kind[j] === 1 ? pc('dim', 0.2) : kind[j] === 2 ? pc('fg', 1) : pc('accent', 1)
        ctx.lineWidth = w * (kind[j] === 2 ? 0.55 : 1)
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
