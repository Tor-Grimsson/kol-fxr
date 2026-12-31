// Physarum with two memories. The recent trail fades in a second; a tenth of
// every deposit sinks into a long-term field that fades over minutes. Agents
// steer by a blend of both. A route worn past its limit stops attracting, so the
// highways silt up and shift. The long memory is drawn as map strata.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, stampGrid, pc } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING, GRADIENT, steps } from '../palette.js'

const TAU = Math.PI * 2, NMAX = 5000, BANDS = 5
const PARAMS = [
  { key: 'agents', type: 'int', min: 300, max: 5000, default: 3600, step: 100, label: 'agents' },
  { key: 'sensAng', type: 'range', min: 0.1, max: 1.5, default: 0.6, step: 0.05, label: 'sensor angle' },
  { key: 'sensDist', type: 'range', min: 3, max: 30, default: 10, step: 0.5, label: 'sensor distance' },
  { key: 'deposit', type: 'range', min: 0.01, max: 0.3, default: 0.08, step: 0.01, label: 'deposit' },
  { key: 'memWeight', type: 'range', min: 0, max: 1, default: 0.45, step: 0.05, label: 'memory weight' },
  { key: 'ltDecay', type: 'range', min: 0.98, max: 0.999, default: 0.994, step: 0.001, label: 'memory persistence' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING, steps(BANDS), ...GRADIENT([[0, 'bg'], [1, 'dim', 0.9]], ['dim']),
]

// flat strata with a lit edge between them
const SHADE = `
uniform float uPeak, uBands;
vec4 shade(vec2 uv, vec2 at) {
  float v = min(uBands, sqrt(max(0.0, field(uF0, at)) / uPeak) * uBands), b = floor(v);
  vec3 c = mix(uBg, uDim, pow(grade(b / uBands), 0.8) * 0.9);
  float n = max(1.0, round(v)), d = abs(v - n) / (fwidth(v) + 1e-5) / uPx;
  return vec4(mix(c, uFg, 0.4 * clamp(2.0 - d, 0.0, 1.0)), 1.0);
}`
/* the same with the Finish gradient in place of its own colours */
const TONED = SHADE
  .replace('mix(uBg, uDim, pow(grade(b / uBands), 0.8) * 0.9)', 'tone(pow(grade(b / uBands), 0.8))')

export const r2_phys_05_memory = {
  id: 'r2-phys-05-memory',
  name: 'Slime mould memory',
  repo: 'Boussard et al. 2019, Phil Trans R Soc B',
  summary: 'Dual trail strata: a fast-fading recent field and a slow long-term one. Heavily used routes build up into highways that steer the agents who come later, until they silt up and the traffic moves on.',
  helps: 'A map that draws itself: strata for the memory, bright travellers for the present.',
  params: PARAMS,
  live: ['agents', 'sensAng', 'sensDist', 'deposit', 'memWeight', 'ltDecay', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const m = 240 / Math.max(sdf.w, sdf.h)
    const gw = Math.max(16, Math.round(sdf.w * m)), gh = Math.max(16, Math.round(sdf.h * m)), size = gw * gh
    const kx = gw / sdf.w, ky = gh / sdf.h
    const isIn = new Uint8Array(size)
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) isIn[y * gw + x] = sdf.sample((x + 0.5) / kx, (y + 0.5) / ky) < 0 ? 1 : 0
    let recent = new Float32Array(size), long = new Float32Array(size), back = new Float32Array(size)
    const row = new Float32Array(size), sense = new Float32Array(size)
    const ax = new Float32Array(NMAX), ay = new Float32Array(NMAX), aa = new Float32Array(NMAX), ox = new Float32Array(NMAX), oy = new Float32Array(NMAX)
    const place = (i) => { const p = sampleInside(sdf, rng); ax[i] = ox[i] = p[0] * kx; ay[i] = oy[i] = p[1] * ky; aa[i] = rng() * TAU }
    for (let i = 0; i < NMAX; i++) place(i)
    const at = (x, y) => (x < 0 || y < 0 || x >= gw || y >= gh ? -1 : sense[(y | 0) * gw + (x | 0)])
    const blur = (src, mix, k) => { // towards the 3 by 3 mean by mix, then times k
      const q = mix / 9, p = 1 - mix
      for (let n = 1; n < size - 1; n++) row[n] = src[n - 1] + src[n] + src[n + 1]
      for (let n = gw; n < size - gw; n++) back[n] = isIn[n] ? (src[n] * p + (row[n - gw] + row[n] + row[n + gw]) * q) * k : 0
      const t = back; back = src; return t
    }
    const paint = crisp(sdf, SHADE, TONED)
    let prevDown = false, frame = 0

    const tick = () => {
      frame++
      const N = Math.min(NMAX, num(params, 'agents', 3600)), SA = num(params, 'sensAng', 0.6), SD = num(params, 'sensDist', 10)
      const dep = num(params, 'deposit', 0.08), mw = num(params, 'memWeight', 0.45)
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null
      const hx = ptr ? ptr.x * kx : gw * (0.5 + 0.36 * Math.sin(t * 0.27)), hy = ptr ? ptr.y * ky : gh * (0.5 + 0.36 * Math.sin(t * 0.2 + 1))
      // the hand wears a path of its own; a press wipes the memory around it and scatters the traffic
      stampGrid(gw, gh, { x: hx, y: hy }, gw * 0.05, (i, w) => { if (isIn[i]) { recent[i] += w * (ptr ? 0.1 * interact : 0.02); long[i] += w * (ptr ? 0.012 * interact : 0.002) } })
      if (ptr && ptr.down && !prevDown) {
        const R = gw * 0.2 * Math.min(2, 0.5 + interact * 0.5)
        stampGrid(gw, gh, { x: hx, y: hy }, R, (i, w) => { const k = Math.max(0, 1 - w * 3); long[i] *= k; recent[i] *= k })
        for (let i = 0; i < N; i++) { const dx = ax[i] - hx, dy = ay[i] - hy; if (dx * dx + dy * dy < R * R) aa[i] = Math.atan2(dy, dx) }
      }
      prevDown = !!(ptr && ptr.down)

      for (let i = 0; i < size; i++) { const l = long[i]; sense[i] = isIn[i] ? (1 - mw) * (recent[i] < 0.35 ? recent[i] : 0.7 - recent[i]) + mw * 1.6 * l * (1 - l * 0.75) : -1 }
      for (let i = 0; i < N; i++) {
        const a = aa[i], x = ax[i], y = ay[i]
        ox[i] = x; oy[i] = y
        const sL = at(x + Math.cos(a - SA) * SD, y + Math.sin(a - SA) * SD), sF = at(x + Math.cos(a) * SD, y + Math.sin(a) * SD), sR = at(x + Math.cos(a + SA) * SD, y + Math.sin(a + SA) * SD)
        if (sF < sL || sF < sR) aa[i] += sL > sR ? -0.35 : sR > sL ? 0.35 : rng() < 0.5 ? -0.35 : 0.35
        aa[i] += (rng() - 0.5) * 0.2
        const X = x + Math.cos(aa[i]) * 1.2, Y = y + Math.sin(aa[i]) * 1.2
        if (X >= 0 && Y >= 0 && X < gw && Y < gh && isIn[(Y | 0) * gw + (X | 0)]) { ax[i] = X; ay[i] = Y } else aa[i] = rng() * TAU
        if (rng() < 0.006) place(i)
        const n = (ay[i] | 0) * gw + (ax[i] | 0)
        recent[n] = Math.min(1.5, recent[n] + dep)
        long[n] = Math.min(1.6, long[n] + dep * 0.1)
      }
      recent = blur(recent, 1, 0.91)
      long = blur(long, 0.35, num(params, 'ltDecay', 0.994))
    }
    for (let k = 0; k < 300; k++) tick()

    let peak = 0.3
    const sx = W / gw, sy = H / gh, K = Math.min(W, H) / 540
    return wrapLoop(() => {
      tick()
      let mx = 0
      for (let i = 0; i < size; i += 5) if (long[i] > mx) mx = long[i]
      peak += (Math.max(0.05, mx * 0.75) - peak) * 0.05
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [long], w: gw, h: gh, set: { uPeak: peak, uBands: num(params, 'colourSteps', BANDS) } })
      strokeOutline(ctx, sdf, W, H)
      ctx.lineCap = 'round'
      ctx.strokeStyle = pc('accent', 0.95)
      ctx.lineWidth = 2.6 * K
      ctx.beginPath()
      const N = Math.min(NMAX, num(params, 'agents', 3600))
      for (let i = 0; i < N; i += 2) {
        const dx = ax[i] - ox[i], dy = ay[i] - oy[i]
        ctx.moveTo((ax[i] - dx * 1.6) * sx, (ay[i] - dy * 1.6) * sy); ctx.lineTo((ax[i] + dx * 0.4 + 0.01) * sx, (ay[i] + dy * 0.4) * sy)
      }
      ctx.stroke()
    })
  },
}
