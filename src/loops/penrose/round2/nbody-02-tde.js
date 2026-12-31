// Tidal disruption: a star falls past a black hole as one body until it crosses
// the tidal radius; from there every grain is a free test particle and the
// difference in pull draws it into a stream. Bound debris swings back, loses its
// radial speed to shocks and settles in the disc, which drains into the hole.

import { num } from '../knobs.js'
import { strokeOutline, wrapLoop, pc } from '../common.js'

const PARAMS = [
  { key: 'starN', type: 'int', min: 100, max: 800, default: 600, step: 20, label: 'grains in a star' },
  { key: 'G', type: 'range', min: 0.4, max: 2.4, default: 1, step: 0.1, label: 'gravity' },
  { key: 'dt', type: 'range', min: 0.3, max: 2, default: 1, step: 0.1, label: 'time step' },
  { key: 'size', type: 'range', min: 0.5, max: 2, default: 1, step: 0.1, label: 'star size' },
  { key: 'every', type: 'int', min: 100, max: 900, default: 220, step: 20, label: 'frames between stars' },
  { key: 'trail', type: 'range', min: 0, max: 1, default: 0.86, step: 0.02, label: 'trail' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const TAU = Math.PI * 2, CAP = 5000, STARS = 8

export const r2_nbody_02_tde = {
  id: 'r2-nbody-02-tde',
  name: 'Tidal disruption',
  repo: 'Evans & Kochanek 1989, Rees 1988',
  summary: 'A star falling past a black hole is sheared into streams by the difference in pull across it. The near side falls back and feeds the disc, the far side escapes, and the next star is already on its way.',
  helps: 'A small drama every few seconds: the approach, the stretch, the stream, the disc.',
  params: PARAMS,
  live: ['starN', 'G', 'dt', 'size', 'every', 'trail', 'interact'],
  sub: 'Flow & Dynamics',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const M = Math.min(sdf.w, sdf.h), GM0 = 2600 * (M / 768) ** 3, RT = M * 0.34, RH = M * 0.044
    let ox = sdf.w / 2, oy = sdf.h / 2
    if (sdf.sample(ox, oy) > -RH * 1.5) { // not inside: the roomiest spot in the mask
      let best = 0
      for (let y = 4; y < sdf.h; y += 8) for (let x = 4; x < sdf.w; x += 8) { const s = sdf.sample(x, y); if (s < best) { best = s; ox = x; oy = y } }
    }
    let bx = ox, by = oy
    const x = new Float32Array(CAP), y = new Float32Array(CAP), vx = new Float32Array(CAP), vy = new Float32Array(CAP), px = new Float32Array(CAP), py = new Float32Array(CAP)
    const own = new Int8Array(CAP).fill(-2) // -2 empty, -1 free, else its star
    const kind = new Uint8Array(CAP)
    const st = Array.from({ length: STARS }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0 }))
    let next = 0, sn = 0, wait = 0, frame = 0, prevDown = false, flare = 0

    const launch = (GM, ang) => {
      const s = st[sn], id = sn; sn = (sn + 1) % STARS
      for (let i = 0; i < CAP; i++) if (own[i] === id) own[i] = -2
      const r0 = Math.hypot(sdf.w, sdf.h) * 0.52, rp = M * (0.14 + rng() * 0.09), a = r0 * 0.72, side = rng() < 0.8 ? 1 : -1
      const v = Math.sqrt(GM * (2 / r0 - 1 / a)), L = Math.sqrt(GM * a * (1 - (1 - rp / a) ** 2)), vt = Math.min(v, L / r0), vr = Math.sqrt(Math.max(0, v * v - vt * vt))
      const c = Math.cos(ang), q = Math.sin(ang)
      s.on = true; s.x = bx + c * r0; s.y = by + q * r0
      s.vx = -c * vr - q * vt * side; s.vy = -q * vr + c * vt * side
      const n = num(params, 'starN', 600), R = M * 0.052 * num(params, 'size', 1)
      for (let k = 0; k < n; k++) {
        const i = next; next = (next + 1) % CAP
        const r = R * Math.sqrt(rng()), b = rng() * TAU
        x[i] = px[i] = s.x + Math.cos(b) * r; y[i] = py[i] = s.y + Math.sin(b) * r; own[i] = id; kind[i] = 2
      }
    }

    const tick = () => {
      frame++
      const GM = GM0 * num(params, 'G', 1), dt = num(params, 'dt', 1), t = clock.nowSeconds()
      const interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      // the hand leads the hole and the disc has to follow; a press throws in another star
      const tx = ptr ? ptr.x : ox + Math.sin(t * 0.21) * M * 0.06, ty = ptr ? ptr.y : oy + Math.cos(t * 0.17) * M * 0.06
      const dx = tx - bx, dy = ty - by, d = Math.hypot(dx, dy) || 1, v = Math.min(d * 0.03, 0.9 * (ptr ? Math.max(0.3, interact) : 0.5))
      const hvx = (dx / d) * v * 0.9, hvy = (dy / d) * v * 0.9
      bx += (dx / d) * v; by += (dy / d) * v
      if (ptr && ptr.down && !prevDown) { launch(GM, rng() * TAU); wait = 0 }
      prevDown = !!(ptr && ptr.down)
      if (--wait < 0) { launch(GM, rng() * TAU); wait = num(params, 'every', 220) }
      flare *= 0.96

      const far = Math.max(sdf.w, sdf.h) * 1.1, h = dt / 2
      for (let k = 0; k < STARS; k++) {
        const s = st[k]
        if (!s.on) continue
        let mx = 0, my = 0
        for (let q = 0; q < 2; q++) { const ax = bx - s.x, ay = by - s.y, r2 = ax * ax + ay * ay + 30, f = (GM / (r2 * Math.sqrt(r2))) * h; s.vx += ax * f; s.vy += ay * f; s.x += s.vx * h; s.y += s.vy * h; mx += s.vx * h; my += s.vy * h }
        const torn = Math.hypot(bx - s.x, by - s.y) < RT
        if (torn) { s.on = false; flare = 1 }
        for (let i = 0; i < CAP; i++) {
          if (own[i] !== k) continue
          px[i] = x[i]; py[i] = y[i]; x[i] += mx; y[i] += my
          if (torn) { own[i] = -1; const g = 1 - ((x[i] - s.x) * (bx - s.x) + (y[i] - s.y) * (by - s.y)) / (RT * M * 0.052) * 0.09; vx[i] = s.vx * g + (rng() - 0.5) * 0.3; vy[i] = s.vy * g + (rng() - 0.5) * 0.3 } // the near side is left slow, the far side fast
        }
      }
      const cap = RH * 0.9
      for (let i = 0; i < CAP; i++) {
        if (own[i] !== -1) continue
        px[i] = x[i]; py[i] = y[i]
        if (kind[i] === 1) { x[i] += hvx; y[i] += hvy } // the disc rides along with the hole
        let r = 0
        for (let q = 0; q < 2; q++) { const ax = bx - x[i], ay = by - y[i], r2 = ax * ax + ay * ay + 30; r = Math.sqrt(r2); const f = (GM / (r2 * r)) * h; vx[i] += ax * f; vy[i] += ay * f; x[i] += vx[i] * h; y[i] += vy[i] * h }
        const ux = (x[i] - bx) / r, uy = (y[i] - by) / r, vr = vx[i] * ux + vy[i] * uy
        const bound = (vx[i] * vx[i] + vy[i] * vy[i]) / 2 < GM / r
        if (r < M * 0.36) { const k = r < M * 0.26 ? 0.012 : 0.003; vx[i] = (vx[i] - ux * vr * k) * 0.9994; vy[i] = (vy[i] - uy * vr * k) * 0.9994 }
        kind[i] = r < M * 0.25 ? 1 : bound ? 0 : 2
        if (r < RH || r > far || !(r > 0) || Math.abs(vx[i]) + Math.abs(vy[i]) > cap * 4) own[i] = -2
      }
    }
    for (let k = 0; k < 900; k++) tick()

    const sx = W / sdf.w, sy = H / sdf.h, K = Math.min(W, H) / 540
    return wrapLoop(() => {
      tick()
      ctx.fillStyle = `rgba(10,11,20,${(1 - num(params, 'trail', 0.86) * 0.95).toFixed(3)})`
      ctx.fillRect(0, 0, W, H)
      strokeOutline(ctx, sdf, W, H)
      ctx.lineCap = 'round'
      ctx.lineWidth = 2.5 * K
      for (let c = 0; c < 3; c++) {
        ctx.strokeStyle = c === 0 ? pc('accent', 0.85) : c === 1 ? pc('warm', 0.95) : pc('fg', 0.95)
        ctx.beginPath()
        for (let i = 0; i < CAP; i++) {
          if (own[i] === -2 || kind[i] !== c || sdf.sample(x[i], y[i]) >= 0) continue
          ctx.moveTo(px[i] * sx, py[i] * sy); ctx.lineTo(x[i] * sx + 0.01, y[i] * sy)
        }
        ctx.stroke()
      }
      ctx.fillStyle = pc('bg', 1)
      ctx.beginPath(); ctx.arc(bx * sx, by * sy, RH * sx * 1.25, 0, TAU); ctx.fill()
      ctx.strokeStyle = pc('fg', 0.95)
      ctx.lineWidth = (3 + 5 * flare) * K
      ctx.beginPath(); ctx.arc(bx * sx, by * sy, RH * sx * 1.25, 0, TAU); ctx.stroke()
    })
  },
}
