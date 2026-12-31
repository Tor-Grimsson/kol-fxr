// Diffusion-limited aggregation handing over to Physarum. Random walkers stick
// to a growing coral on contact; its young twigs feed a trail and bud agents,
// and the agents tie the tips together. A grown coral stops being sticky and
// draws back from its last twig to the root while the next one seeds in the open.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, stampGrid, pc } from '../common.js'
import { crisp } from '../crisp.js'

const PARAMS = [
  { key: 'dlaMax', type: 'int', min: 500, max: 5000, default: 3000, step: 250, label: 'coral twigs' },
  { key: 'agents', type: 'int', min: 200, max: 4000, default: 2600, step: 100, label: 'vein agents' },
  { key: 'sensAng', type: 'range', min: 0.1, max: 1.5, default: 0.45, step: 0.05, label: 'sensor angle' },
  { key: 'sensDist', type: 'range', min: 3, max: 30, default: 9, step: 0.5, label: 'sensor distance' },
  { key: 'deposit', type: 'range', min: 0.01, max: 0.3, default: 0.08, step: 0.01, label: 'deposit' },
  { key: 'decay', type: 'range', min: 0.85, max: 0.99, default: 0.93, step: 0.005, label: 'trail decay' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, NC = 6, CAP = 1000, AMAX = 4000, WALK = 560, LINK = 2.9, FULL = 0.4, STAND = 240

const SHADE = `
vec4 shade(vec2 uv, vec2 at) { return vec4(uDim, smoothstep(0.05, 0.2, field(uF0, at))); }`

export const r2_phys_04_dlahybrid = {
  id: 'r2-phys-04-dlahybrid',
  name: 'Coral and veins',
  repo: 'eCAADe 2018, Jones 2010',
  summary: 'Diffusion-limited aggregation grows fractal corals; physarum agents bud from their twigs and bridge the branch tips with veins. Each crisp backbone then draws back twig by twig while a new coral seeds in the open.',
  helps: 'Two matters in one frame: fractal structure handing off to living veins.',
  params: PARAMS,
  live: ['dlaMax', 'agents', 'sensAng', 'sensDist', 'deposit', 'decay', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const m = 200 / Math.max(sdf.w, sdf.h)
    const gw = Math.max(16, Math.round(sdf.w * m)), gh = Math.max(16, Math.round(sdf.h * m)), size = gw * gh
    const kx = gw / sdf.w, ky = gh / sdf.h
    const isIn = new Uint8Array(size)
    for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) isIn[y * gw + x] = sdf.sample((x + 0.5) / kx, (y + 0.5) / ky) < 0 ? 1 : 0

    // NC corals of CAP twigs: position, parent, carried mass. cn = twigs standing, up = still growing
    const nx = new Float32Array(NC * CAP), ny = new Float32Array(NC * CAP), par = new Int32Array(NC * CAP), mass = new Uint16Array(NC * CAP), born = new Int32Array(NC * CAP)
    const cn = new Int32Array(NC), up = new Uint8Array(NC), since = new Int32Array(NC)
    const occ = new Int32Array(size).fill(-1)
    let now = 0, bud = 0, begun = 0
    const wx = new Float32Array(WALK), wy = new Float32Array(WALK)
    const ax = new Float32Array(AMAX), ay = new Float32Array(AMAX), aa = new Float32Array(AMAX)
    let trail = new Float32Array(size), back = new Float32Array(size)
    const row = new Float32Array(size)
    const spot = () => { const p = sampleInside(sdf, rng); return [Math.min(gw - 1, p[0] * kx), Math.min(gh - 1, p[1] * ky)] }
    for (let i = 0; i < WALK; i++) [wx[i], wy[i]] = spot()
    for (let i = 0; i < AMAX; i++) { [ax[i], ay[i]] = spot(); aa[i] = rng() * TAU }

    const lay = (c, x, y, p) => {
      const i = c * CAP + cn[c]++
      nx[i] = x; ny[i] = y; par[i] = p; mass[i] = 1; born[i] = now
      occ[(y | 0) * gw + (x | 0)] = i
      for (let q = p; q >= 0; q = par[q]) mass[q]++
      if (p >= 0 && rng() < 0.35) { const b = bud++ % Math.max(1, Math.min(AMAX, num(params, 'agents', 2600))); ax[b] = x; ay[b] = y; aa[b] = Math.atan2(y - ny[p], x - nx[p]) }
    }
    const loosen = (c) => { up[c] = 0; since[c] = now; for (let i = 0; i < size; i++) if (occ[i] >= c * CAP && occ[i] < (c + 1) * CAP) occ[i] = -1 }
    const plant = (c, x, y) => { loosen(c); cn[c] = 0; up[c] = 1; since[c] = now; lay(c, x, y, -1) }
    const plantOpen = (c) => { // the emptiest of twelve tries
      let bx = gw / 2, by = gh / 2, bd = -1
      for (let k = 0; k < 12; k++) {
        const [x, y] = spot(); let d = 1e9
        for (let q = 0; q < NC; q++) for (let j = 0; j < cn[q]; j += 6) { const i = q * CAP + j; d = Math.min(d, (nx[i] - x) ** 2 + (ny[i] - y) ** 2) }
        if (d > bd) { bd = d; bx = x; by = y }
      }
      plant(c, bx, by)
    }

    const at = (x, y) => { if (x < 0 || y < 0 || x >= gw || y >= gh) return 0; const v = trail[(y | 0) * gw + (x | 0)]; return v < FULL ? v : 2 * FULL - v }
    const paint = crisp(sdf, SHADE)
    let prevDown = false

    const grow = (steps, hx, hy, pull) => {
      const lim = Math.min(CAP, Math.max(60, num(params, 'dlaMax', 3000) / 4))
      for (let i = 0; i < WALK; i++) {
        let x = wx[i], y = wy[i]
        for (let s = 0; s < steps; s++) {
          const a = rng() * TAU, dx = hx - x, dy = hy - y, d = Math.hypot(dx, dy) || 1, q = d < gw * 0.45 ? pull / d : 0
          const X = x + Math.cos(a) * 1.6 + dx * q, Y = y + Math.sin(a) * 1.6 + dy * q
          if (X < 2 || Y < 2 || X >= gw - 2 || Y >= gh - 2 || !isIn[(Y | 0) * gw + (X | 0)]) continue
          x = X; y = Y
          const cx = x | 0, cy = y | 0
          let hit = -1, hd = 9
          for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
            const Q = cx + u, R = cy + v
            if (Q < 0 || R < 0 || Q >= gw || R >= gh) continue
            const o = occ[R * gw + Q]
            if (o >= 0) { const e = (nx[o] - x) ** 2 + (ny[o] - y) ** 2; if (e < hd) { hd = e; hit = o } }
          }
          if (hit < 0) continue
          const c = (hit / CAP) | 0, l = Math.sqrt(hd)
          if (l > 0.4 && cn[c] < CAP) {
            const U = nx[hit] + ((x - nx[hit]) / l) * LINK, V = ny[hit] + ((y - ny[hit]) / l) * LINK, n = (V | 0) * gw + (U | 0)
            if (U > 1 && V > 1 && U < gw - 1 && V < gh - 1 && isIn[n] && occ[n] < 0) { lay(c, U, V, hit); if (cn[c] >= lim) loosen(c) }
          }
          ;[x, y] = spot()
          break
        }
        wx[i] = x; wy[i] = y
      }
    }

    const tick = () => {
      now++
      const interact = num(params, 'interact', 1), t = clock.nowSeconds()
      const ptr = interact > 0 && pointer ? pointer() : null
      const hx = ptr ? ptr.x * kx : gw * (0.5 + 0.35 * Math.sin(t * 0.23)), hy = ptr ? ptr.y * ky : gh * (0.5 + 0.35 * Math.cos(t * 0.19))
      // the hand draws the walkers and the veins; a press plants a coral under it
      stampGrid(gw, gh, { x: hx, y: hy }, gw * 0.05, (i, w) => { if (isIn[i]) trail[i] += w * (ptr ? 0.06 * interact : 0.01) })
      if (ptr && ptr.down && !prevDown && hx > 2 && hy > 2 && hx < gw - 2 && hy < gh - 2 && isIn[(hy | 0) * gw + (hx | 0)]) {
        let c = 0; for (let k = 1; k < NC; k++) if (since[k] < since[c]) c = k
        plant(c, hx, hy)
      }
      prevDown = !!(ptr && ptr.down)

      grow(8, hx, hy, ptr ? 0.3 * interact : 0)
      for (let c = 0; c < begun; c++) {
        if (up[c]) { if (now - since[c] > 1500) loosen(c); continue }
        if (now - since[c] > STAND) cn[c] = Math.max(0, cn[c] - 3) // it stands a while, then draws back the way it grew
        if (!cn[c]) plantOpen(c)
      }

      const SA = num(params, 'sensAng', 0.45), SD = num(params, 'sensDist', 9), dep = num(params, 'deposit', 0.08)
      const N = Math.min(AMAX, num(params, 'agents', 2600))
      for (let i = 0; i < N; i++) {
        const a = aa[i], x = ax[i], y = ay[i]
        const sL = at(x + Math.cos(a - SA) * SD, y + Math.sin(a - SA) * SD), sF = at(x + Math.cos(a) * SD, y + Math.sin(a) * SD), sR = at(x + Math.cos(a + SA) * SD, y + Math.sin(a + SA) * SD)
        if (sF < sL || sF < sR) aa[i] += sL > sR ? -0.35 : sR > sL ? 0.35 : rng() < 0.5 ? -0.35 : 0.35
        const X = x + Math.cos(aa[i]), Y = y + Math.sin(aa[i])
        if (X >= 0 && Y >= 0 && X < gw && Y < gh && isIn[(Y | 0) * gw + (X | 0)]) { ax[i] = X; ay[i] = Y } else aa[i] = rng() * TAU
        if (rng() < 0.005) [ax[i], ay[i]] = spot()
        const n = (ay[i] | 0) * gw + (ax[i] | 0)
        trail[n] = Math.min(2, trail[n] + dep)
      }
      for (let c = 0; c < NC; c++) for (let k = 0; k < cn[c]; k += 2) { const i = c * CAP + k; if (mass[i] < 2) trail[(ny[i] | 0) * gw + (nx[i] | 0)] += dep * 0.8 }
      const q = num(params, 'decay', 0.93) / 9
      for (let n = 1; n < size - 1; n++) row[n] = trail[n - 1] + trail[n] + trail[n + 1]
      for (let n = gw; n < size - gw; n++) back[n] = isIn[n] ? (row[n - gw] + row[n] + row[n + gw]) * q : 0
      const s = back; back = trail; trail = s
    }
    // start mid-life: the corals set off one after another
    for (let c = 0; c < NC; c++) { plantOpen(c); begun = c + 1; for (let k = 0; k < 90; k++) tick() }

    const sx = W / gw, sy = H / gh, K = Math.min(W, H) / 540
    const WIDE = [1.8, 3.2, 5.6]
    return wrapLoop(() => {
      tick()
      clear(ctx, W, H)
      paint(ctx, W, H, { fields: [trail], w: gw, h: gh })
      strokeOutline(ctx, sdf, W, H)
      ctx.lineCap = 'round'
      for (let w = 0; w < 6; w++) { // three branch weights, standing in fg, drawing back in warm
        const alive = w < 3
        ctx.strokeStyle = alive ? pc('fg', 0.95) : pc('warm', 0.95)
        ctx.lineWidth = WIDE[w % 3] * K * (alive ? 1 : 0.8)
        ctx.beginPath()
        for (let c = 0; c < NC; c++) {
          if ((up[c] === 1 || now - since[c] < STAND) !== alive) continue
          for (let i = c * CAP + 1, e = c * CAP + cn[c]; i < e; i++) {
            if ((mass[i] > 70 ? 2 : mass[i] > 9 ? 1 : 0) !== w % 3 || par[i] < 0) continue
            ctx.moveTo(nx[par[i]] * sx, ny[par[i]] * sy); ctx.lineTo(nx[i] * sx, ny[i] * sy)
          }
        }
        ctx.stroke()
      }
      ctx.fillStyle = pc('accent', 0.95)
      ctx.beginPath()
      for (let c = 0; c < NC; c++) for (let k = Math.max(0, cn[c] - 22); k < cn[c]; k++) { // the newest twigs still wet
        const i = c * CAP + k
        if (!up[c] === 1 || now - born[i] > 50) continue
        ctx.moveTo(nx[i] * sx + 3.4 * K, ny[i] * sy); ctx.arc(nx[i] * sx, ny[i] * sy, 3.4 * K, 0, TAU)
      }
      ctx.fill()
    })
  },
}
