// Lengyel-Epstein, the CIMA reaction, the first chemistry to show a real Turing pattern.
//   u' = a - u - 4uv / (1 + u^2) - w + lap u,   v' = sigma (b (u - uv / (1 + u^2) + w) + c lap v)
// w is light: the reaction is photosensitive, so a lamp bleaches the pattern and it grows back when the lamp moves on.
// The feed leans across the frame, so mazes and dots stand side by side.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop } from '../common.js'
import { crisp } from '../crisp.js'
import { SMOOTHING } from '../palette.js'

const PARAMS = [
  { key: 'res', type: 'int', min: 90, max: 180, default: 140, step: 10, label: 'grid' },
  { key: 'speed', type: 'int', min: 2, max: 16, default: 10, step: 1, label: 'reaction rate' },
  { key: 'a', type: 'range', min: 10, max: 15, default: 12, step: 0.1, label: 'feed' },
  { key: 'b', type: 'range', min: 0.2, max: 0.4, default: 0.3, step: 0.01, label: 'coupling' },
  { key: 'lean', type: 'range', min: 0, max: 1, default: 0.6, step: 0.05, label: 'maze to dot spread' },
  { key: 'light', type: 'range', min: 0, max: 4, default: 2, step: 0.1, label: 'lamp strength' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
  SMOOTHING,
]

// ink spots with a soft rim
const SHADE = `
vec4 shade(vec2 uv, vec2 at) {
  float u = field(uF0, at) * 0.204;
  return vec4(mix(mix(uBg, uDim, smoothstep(0.3, 0.38, u) * 0.75), uAccent, smoothstep(0.485, 0.525, u)), 1.0);
}`

export const r2_rd_03_le = {
  id: 'r2-rd-03-le',
  name: 'Lengyel-Epstein',
  repo: 'Lengyel & Epstein 1991 (CIMA reaction)',
  summary: 'Turing patterns of the CIMA reaction, from mazes to dots in one frame. A travelling lamp bleaches them and they grow back.',
  helps: 'Flat, cut-out shapes that keep dissolving and re-forming behind the light.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['speed', 'a', 'b', 'lean', 'light', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    /* a thin form gets a finer grid, so a letter's stroke still holds a pattern */
    let broad = 1
    for (let y = 0; y < sdf.h; y += 8) for (let x = 0; x < sdf.w; x += 8) broad = Math.max(broad, -sdf.sample(x, y))
    const fine = Math.max(1, Math.min(2, (0.17 * Math.min(sdf.w, sdf.h)) / broad))
    const k = (num(params, 'res', 140) * fine) / Math.max(sdf.w, sdf.h)
    const gw = Math.max(8, Math.round(sdf.w * k)), gh = Math.max(8, Math.round(sdf.h * k)), N = gw * gh
    const U = new Float32Array(N), V = new Float32Array(N), U2 = new Float32Array(N), V2 = new Float32Array(N), L = new Float32Array(N), A = new Float32Array(N)
    let cells = new Int32Array(N), n = 0
    const a0 = num(params, 'a', 12)
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      const i = y * gw + x, us = a0 / 5
      U[i] = U2[i] = us + (rng() - 0.5) * 0.8; V[i] = V2[i] = 1 + us * us
      if (sdf.sample((x + 0.5) / k, (y + 0.5) / k) < 1 / k && x > 0 && y > 0 && x < gw - 1 && y < gh - 1) cells[n++] = i
      else U[i] = U2[i] = us
    }
    cells = cells.slice(0, n)

    const SIG = 18, DT = 0.0125
    function step(b) {
      for (let c = 0; c < n; c++) {
        const i = cells[c], u = U[i], v = V[i], w = L[i], r = (u * v) / (1 + u * u)
        const du = A[i] - u - 4 * r - w + U[i - 1] + U[i + 1] + U[i - gw] + U[i + gw] - 4 * u
        const dv = SIG * (b * (u - r + w) + V[i - 1] + V[i + 1] + V[i - gw] + V[i + gw] - 4 * v)
        const un = u + DT * du, vn = v + DT * dv
        U2[i] = un > 0 ? (un < 12 ? un : 12) : 0
        V2[i] = vn > 0 ? (vn < 40 ? vn : 40) : 0
      }
      for (let c = 0; c < n; c++) { const i = cells[c]; U[i] = U2[i]; V[i] = V2[i] }
    }
    function feed(a, lean, t) {
      const ca = Math.cos(t * 0.11 + 0.9), sa = Math.sin(t * 0.11 + 0.9)
      for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) A[i] = a + lean * 2.6 * ((x / gw - 0.5) * ca + (y / gh - 0.5) * sa)
    }
    feed(a0, num(params, 'lean', 0.6), 0)
    for (let it = 0; it < 1400; it++) step(num(params, 'b', 0.3))

    const paint = crisp(sdf, SHADE)
    let prevDown = false, flash = 0, fx = 0, fy = 0, frame = 0

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1), light = num(params, 'light', 2)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      if (down && !prevDown) { flash = 1; fx = ptr.x * k; fy = ptr.y * k }
      prevDown = down
      flash = Math.max(0, flash - 0.012)
      if (frame++ % 8 === 0) feed(num(params, 'a', 12), num(params, 'lean', 0.6), t)

      const lx = ptr ? ptr.x * k : (0.5 + 0.42 * Math.sin(t * 0.43)) * gw, ly = ptr ? ptr.y * k : (0.5 + 0.42 * Math.sin(t * 0.29 + 1)) * gh
      const S = Math.max(gw, gh), r1 = S * (ptr ? 0.07 + 0.05 * interact : 0.12), r2 = S * 0.1 + (1 - flash) * S * 0.9
      const I = light * (ptr ? 0.6 + 0.4 * interact : 1), F = flash * 5 * interact
      for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) {
        const dx = x - lx, dy = y - ly, d = (dx * dx + dy * dy) / (r1 * r1)
        let w = d < 1 ? I * (1 - d) * (1 - d) * 1.6 : 0
        if (F > 0) { const e = Math.abs(Math.hypot(x - fx, y - fy) - r2) / (S * 0.06); if (e < 1) w += F * (1 - e) }
        L[i] = w
      }
      const steps = num(params, 'speed', 10), b = num(params, 'b', 0.3)
      for (let it = 0; it < steps; it++) step(b)

      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [U], w: gw, h: gh })
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
