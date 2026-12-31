import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, roleRGB, maskOf, turnMatrix } from '../common.js'

// Torus knot T(p,q): ((R + r cos qu) cos pu, (R + r cos qu) sin pu, r sin qu). It is drawn as one striped rope: the
// pieces go down far to near, each first clearing a margin on both sides of itself, so every crossing shows its gap.

const PARAMS = [
  { key: 'p', type: 'int', min: 2, max: 7, default: 3, label: 'winding p' },
  { key: 'q', type: 'int', min: 2, max: 9, default: 5, label: 'winding q' },
  { key: 'spin', type: 'range', min: 0, max: 2, default: 0.35, step: 0.05, label: 'spin speed' },
  { key: 'thick', type: 'range', min: 0.1, max: 0.6, default: 0.36, step: 0.02, label: 'rope width' },
  { key: 'stripes', type: 'int', min: 0, max: 80, default: 36, step: 2, label: 'stripes' },
  { key: 'R', type: 'range', min: 0.5, max: 2.5, default: 1.6, step: 0.1, label: 'major radius' },
  { key: 'r', type: 'range', min: 0.1, max: 1.2, default: 0.7, step: 0.05, label: 'minor radius' },
  { key: 'cam', type: 'range', min: 3.5, max: 10, default: 5, step: 0.1, label: 'camera dist' },
  { key: 'yaw', type: 'range', min: -180, max: 180, default: 0, step: 1, label: 'view yaw' },
  { key: 'pitch', type: 'range', min: -85, max: 85, default: 0, step: 1, label: 'view pitch' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const SEG = 320
const TAU = Math.PI * 2
const LIGHT = 24

export const r2_topo_01_torusknot = {
  id: 'r2-topo-01-torusknot',
  name: 'Torus knot rope',
  repo: 'Rolfsen, Knots and Links; blackpawn.com/texts/pqtorus',
  summary: 'The torus knot T(p,q) as one closed striped rope turning in space. Pieces are drawn far to near with a gap cut round each, so every crossing reads as over or under, and a swell runs along the rope.',
  helps: 'One line that never ends, tied in real depth.',
  params: PARAMS,
  live: ['p', 'q', 'spin', 'thick', 'stripes', 'R', 'r', 'cam', 'yaw', 'pitch', 'interact'],
  sub: 'Form & Geometry',
  cameraKeys: { yaw: 'yaw', pitch: 'pitch', dist: 'cam' },
  is3d: true,
  init({ ctx, sdf, W, H, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const cv = document.createElement('canvas')
    cv.width = W; cv.height = H
    const g = cv.getContext('2d')
    const X = new Float32Array(SEG + 1), Y = new Float32Array(SEG + 1), Z = new Float32Array(SEG + 1), S = new Float32Array(SEG + 1), B = new Float32Array(SEG + 1)
    const order = new Uint16Array(SEG)
    const m = new Float64Array(9)
    const shade = Array.from({ length: 4 }, () => new Array(LIGHT))
    let spin = 0, vel = 0, flow = 0, lx = 0, ly = 0, prevX = null, prevT = null, prevDown = false
    const beats = [{ u: 0, a: 0.35, v: 0.5 }]

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const p = Math.round(num(params, 'p', 3)), q = Math.round(num(params, 'q', 5)), interact = num(params, 'interact', 1)
      const cam = num(params, 'cam', 5), R0 = num(params, 'R', 1.6), r0 = num(params, 'r', 0.7), sum = R0 + r0
      const R = (R0 / sum) * 2.2, r = (r0 / sum) * 2.2
      const thick = num(params, 'thick', 0.36), stripes = Math.round(num(params, 'stripes', 36))
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      /* a weighted thing: the hand leans it and flicks it, and it coasts */
      const k = Math.min(1.4, interact)
      lx += ((ptr ? (ptr.y / sdf.h - 0.5) * -1.7 * k : 0.62 * Math.sin(t * 0.43)) - lx) * 0.04
      ly += ((ptr ? (ptr.x / sdf.w - 0.5) * 1.7 * k : 0.62 * Math.cos(t * 0.31)) - ly) * 0.04
      if (ptr && prevX != null) vel += ((ptr.x - prevX) / sdf.w) * 4 * k
      prevX = ptr ? ptr.x : null
      if (edge) { beats.push({ u: 0, a: 1.1 * Math.min(1.8, interact), v: 1.1 }); if (beats.length > 5) beats.splice(1, 1); vel += 1.4 * k }
      vel = Math.max(-5, Math.min(5, vel)) * 0.985
      spin += (num(params, 'spin', 0.35) + vel) * dt
      flow += dt * 0.9
      for (let i = beats.length - 1; i >= 0; i--) { const b = beats[i]; b.u += b.v * dt * 0.5; if (i) { b.a *= 0.992; if (b.a < 0.05) beats.splice(i, 1) } }
      turnMatrix(m, spin, lx + 0.25, ly, (num(params, 'yaw', 0) * Math.PI) / 180, (num(params, 'pitch', 0) * Math.PI) / 180)

      const SC = (Math.min(W, H) * 0.6 + Math.max(W, H) * 0.4) * 0.5 / 2.3 * 5
      for (let i = 0; i <= SEG; i++) {
        const u = (i / SEG) * TAU, c = R + r * Math.cos(q * u)
        const a = c * Math.cos(p * u), b = c * Math.sin(p * u), d = r * Math.sin(q * u)
        const z = m[6] * a + m[7] * b + m[8] * d, w = SC / Math.max(0.6, cam - z)
        X[i] = W / 2 + (m[0] * a + m[1] * b + m[2] * d) * w
        Y[i] = H / 2 + (m[3] * a + m[4] * b + m[5] * d) * w
        Z[i] = z; S[i] = w
        let s = 1
        for (const e of beats) { let f = i / SEG - e.u; f -= Math.round(f); s += e.a * Math.exp(-f * f * 900) }
        B[i] = s
      }
      for (let i = 0; i < SEG; i++) order[i] = i
      order.sort((a, b) => Z[a] + Z[a + 1] - Z[b] - Z[b + 1])

      const bg = roleRGB('bg'), cols = [roleRGB('fg'), roleRGB('accent'), roleRGB('warm'), roleRGB('fg')]
      for (let c = 0; c < 4; c++) for (let l = 0; l < LIGHT; l++) {
        const f = 0.22 + (0.78 * l) / (LIGHT - 1), a = cols[c]
        shade[c][l] = `rgb(${Math.round(bg[0] + (a[0] - bg[0]) * f)},${Math.round(bg[1] + (a[1] - bg[1]) * f)},${Math.round(bg[2] + (a[2] - bg[2]) * f)})`
      }
      g.clearRect(0, 0, W, H)
      for (let n = 0; n < SEG; n++) {
        const i = order[n], w = S[i] * thick * (0.72 + 0.28 * B[i])
        const x0 = X[i], y0 = Y[i], x1 = X[i + 1], y1 = Y[i + 1], ex = (x1 - x0) * 0.5, ey = (y1 - y0) * 0.5
        g.globalCompositeOperation = 'destination-out'
        g.lineCap = 'butt'; g.lineWidth = w * 1.42
        g.beginPath(); g.moveTo(x0 - ex * 0.5, y0 - ey * 0.5); g.lineTo(x1 + ex * 0.5, y1 + ey * 0.5); g.stroke()
        g.globalCompositeOperation = 'source-over'
        const band = stripes ? (((i / SEG) * stripes - flow) % 2 + 2) % 2 < 1 ? 0 : B[i] > 1.25 ? 2 : 1 : 1
        const l = Math.max(0, Math.min(LIGHT - 1, Math.round(((Z[i] + 2.2) / 4.4) * (LIGHT - 1))))
        /* a dark side and a lit body make it round; a piece seen end on gets a round end */
        if (Math.hypot(ex, ey) < w * 0.06) g.lineCap = 'round'
        g.lineWidth = w; g.strokeStyle = shade[band][Math.max(0, l - 8)]
        g.beginPath(); g.moveTo(x0 - ex, y0 - ey); g.lineTo(x1 + ex, y1 + ey); g.stroke()
        g.lineWidth = w * 0.7; g.strokeStyle = shade[band][l]
        /* the light is moved off centre only across the rope, or the pieces would not meet */
        const len = Math.hypot(ex, ey) || 1, s = (w * 0.1 * (ex - ey)) / len / len, ox = -ey * -s, oy = ex * -s
        g.beginPath(); g.moveTo(x0 - ex + ox, y0 - ey + oy); g.lineTo(x1 + ex + ox, y1 + ey + oy); g.stroke()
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
