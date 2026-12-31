// Physarum whose agents carry a phase. Deposit swells with sin(phase); the
// phases couple through a blurred cos/sin field laid down with the trail
// (Kuramoto-Sakaguchi, with a lag), and a few pacemakers run fast, so the beat
// leaves them as waves that travel along the veins.

import { num, bool } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, stampGrid } from '../common.js'
import { crisp } from '../crisp.js'

const PARAMS = [
  { key: 'agents', type: 'int', min: 500, max: 6000, default: 4500, step: 100, label: 'agents' },
  { key: 'sensAng', type: 'range', min: 0.1, max: 1.5, default: 0.5, step: 0.02, label: 'sensor angle' },
  { key: 'sensDist', type: 'range', min: 3, max: 30, default: 7.5, step: 0.5, label: 'sensor distance' },
  { key: 'deposit', type: 'range', min: 0.02, max: 0.3, default: 0.1, step: 0.01, label: 'deposit' },
  { key: 'decay', type: 'range', min: 0.8, max: 0.98, default: 0.9, step: 0.005, label: 'trail decay' },
  { key: 'omega', type: 'range', min: 0.01, max: 0.15, default: 0.06, step: 0.005, label: 'pulse speed' },
  { key: 'coupling', type: 'boolean', default: true, label: 'neighbours beat together' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, NMAX = 6000, TURN = 0.4, PACE = 3, FULL = 0.45, LAGC = Math.cos(1), LAGS = Math.sin(1)

// a vein is lit where the agents in it are at the top of their beat
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float v = field(uF0, at), c = field(uF1, at), s = field(uF2, at);
  float pulse = 0.5 + 0.5 * s / (length(vec2(c, s)) + 1e-4), hot = pulse * pulse * pulse * min(1.0, v * 2.2);
  return vec4(mix(mix(uBg, uWarm, 0.42 + 0.58 * pulse), uFg, hot), smoothstep(0.045, 0.1, v));
}`

export const r2_phys_01_peristaltic = {
  id: 'r2-phys-01-peristaltic',
  name: 'Peristaltic slime mould',
  repo: 'Jones 2010, Alim et al. 2013 PNAS',
  summary: 'Agents carry a phase and their deposit follows its sine, so peristaltic pulses travel along the veins they form. Kuramoto coupling lets neighbours fall into step with the pacemakers.',
  helps: 'Physarum that never goes static: the finished network is a circulation with visible heartbeats.',
  params: PARAMS,
  live: ['agents', 'sensAng', 'sensDist', 'deposit', 'decay', 'omega', 'coupling', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const m = 200 / Math.max(sdf.w, sdf.h)
    const gw = Math.max(16, Math.round(sdf.w * m)), gh = Math.max(16, Math.round(sdf.h * m)), size = gw * gh
    const kx = gw / sdf.w, ky = gh / sdf.h
    const isIn = new Uint8Array(size)
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) isIn[y * gw + x] = sdf.sample((x + 0.5) / kx, (y + 0.5) / ky) < 0 ? 1 : 0
    let trail = new Float32Array(size), fc = new Float32Array(size), fs = new Float32Array(size), back = new Float32Array(size)
    const row = new Float32Array(size)
    const ax = new Float32Array(NMAX), ay = new Float32Array(NMAX), aa = new Float32Array(NMAX), ap = new Float32Array(NMAX)
    const place = (i) => { const p = sampleInside(sdf, rng); ax[i] = p[0] * kx; ay[i] = p[1] * ky; aa[i] = rng() * TAU }
    for (let i = 0; i < NMAX; i++) { place(i); ap[i] = rng() * TAU }
    const pace = Array.from({ length: PACE }, () => sampleInside(sdf, rng)).map(([x, y]) => [x * kx, y * ky])

    // 3 by 3 box blur in two passes, times k, kept inside the mask
    const blur = (src, k) => {
      const q = k / 9
      for (let y = 0; y < gh; y++) for (let n = y * gw + 1, e = y * gw + gw - 1; n < e; n++) row[n] = src[n - 1] + src[n] + src[n + 1]
      for (let y = 1; y < gh - 1; y++) for (let n = y * gw + 1, e = y * gw + gw - 1; n < e; n++) back[n] = isIn[n] ? (row[n - gw] + row[n] + row[n + gw]) * q : 0
      const t = back; back = src; return t
    }
    // a vein past FULL repels, so the traffic spreads into a mesh instead of one trunk
    const at = (x, y) => { if (x < 0 || y < 0 || x >= gw || y >= gh) return 0; const v = trail[(y | 0) * gw + (x | 0)]; return v < FULL ? v : 2 * FULL - v }

    const paint = crisp(sdf, SHADE)
    let prevDown = false, wave = 0, wvx = 0, wvy = 0

    const move = () => {
      const N = Math.min(NMAX, num(params, 'agents', 4500)), SA = num(params, 'sensAng', 0.5), SD = num(params, 'sensDist', 7.5)
      const dep = num(params, 'deposit', 0.1), om = num(params, 'omega', 0.06), couple = bool(params, 'coupling', true)
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null
      const hx = ptr ? ptr.x * kx : gw * (0.5 + 0.32 * Math.sin(t * 0.21)), hy = ptr ? ptr.y * ky : gh * (0.5 + 0.32 * Math.cos(t * 0.17))

      // the hand feeds and is the strongest pacemaker; a press is one heartbeat that runs outwards
      stampGrid(gw, gh, { x: hx, y: hy }, gw * 0.07, (i, w) => { if (isIn[i]) trail[i] += w * (ptr ? 0.06 * interact : 0.015) })
      if (ptr && ptr.down && !prevDown) { wave = 1; wvx = hx; wvy = hy }
      prevDown = !!(ptr && ptr.down)
      if (wave) { wave += 2.4; if (wave > gh * 1.3) wave = 0 }
      const pr2 = (gw * 0.09) ** 2

      for (let i = 0; i < N; i++) {
        const a = aa[i], x = ax[i], y = ay[i]
        const sL = at(x + Math.cos(a - SA) * SD, y + Math.sin(a - SA) * SD)
        const sF = at(x + Math.cos(a) * SD, y + Math.sin(a) * SD)
        const sR = at(x + Math.cos(a + SA) * SD, y + Math.sin(a + SA) * SD)
        if (sF < sL || sF < sR) aa[i] += sL > sR ? -TURN : sR > sL ? TURN : rng() < 0.5 ? -TURN : TURN
        const nx = x + Math.cos(aa[i]), ny = y + Math.sin(aa[i])
        if (nx >= 0 && ny >= 0 && nx < gw && ny < gh && isIn[(ny | 0) * gw + (nx | 0)]) { ax[i] = nx; ay[i] = ny } else aa[i] = rng() * TAU
        if (rng() < 0.007) place(i)

        const n = (ay[i] | 0) * gw + (ax[i] | 0)
        let w = om
        let dx = ax[i] - hx, dy = ay[i] - hy
        if (dx * dx + dy * dy < pr2) w = om * 2.1
        for (let p = 0; p < PACE; p++) { dx = ax[i] - pace[p][0]; dy = ay[i] - pace[p][1]; if (dx * dx + dy * dy < pr2) w = om * 1.8 }
        const cp = Math.cos(ap[i]), sp = Math.sin(ap[i])
        if (couple) { const mag = Math.hypot(fc[n], fs[n]) + 1e-4; const S = fs[n] / mag, C = fc[n] / mag; w += 0.05 * ((S * cp - C * sp) * LAGC - (C * cp + S * sp) * LAGS) }
        if (wave) { const d = Math.hypot(ax[i] - wvx, ay[i] - wvy) - wave; if (d < 0 && d > -5) ap[i] = Math.PI / 2; else ap[i] += w } else ap[i] += w
        if (ap[i] > TAU) ap[i] -= TAU
        trail[n] = Math.min(3, trail[n] + dep * (0.55 + 0.45 * sp))
        fc[n] += cp; fs[n] += sp
      }
      trail = blur(trail, num(params, 'decay', 0.9))
      fc = blur(fc, 0.9); fs = blur(fs, 0.9)
    }
    for (let k = 0; k < 160; k++) move()

    return wrapLoop(() => {
      move()
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [trail, fc, fs], w: gw, h: gh })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
