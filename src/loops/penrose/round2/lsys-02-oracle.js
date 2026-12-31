// Open L-system: before a module F is written, it asks its surroundings (Mech & Prusinkiewicz 1996, the ?E module).
// Three feelers, ahead and to either side, report wetness, crowding by other roots, stones and the outline. The tip turns to
// the best answer, forks where it is wet, and stops when every answer is bad. Older wood thickens with what hangs from it.

import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, sampleInside, pc } from '../common.js'

const PARAMS = [
  { key: 'plants', type: 'int', min: 1, max: 8, default: 5, step: 1, label: 'root systems' },
  { key: 'angle', type: 'range', min: 10, max: 60, default: 34, step: 1, label: 'fork angle' },
  { key: 'genRate', type: 'range', min: 0.2, max: 4, default: 1.4, step: 0.1, label: 'growth rate' },
  { key: 'thirst', type: 'range', min: 0, max: 3, default: 1.2, step: 0.1, label: 'pull of water' },
  { key: 'stones', type: 'int', min: 0, max: 14, default: 8, step: 1, label: 'stones' },
  { key: 'life', type: 'range', min: 4, max: 30, default: 10, step: 1, label: 'seconds a plant lives' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]
const CAP = 1900 /* modules a plant */
const TIPS = 44

export const r2_lsys_02_oracle = {
  id: 'r2-lsys-02-oracle',
  name: 'Open L-system oracle',
  repo: 'Mech & Prusinkiewicz SIGGRAPH 96',
  summary: 'Every module asks its surroundings before it grows: roots feel for water, turn away from stones, each other and the outline, fork where it is wet and stop where nothing is left.',
  helps: 'The boundary decides module by module, so roots run along an edge instead of being cut by it.',
  params: PARAMS,
  live: ['angle', 'genRate', 'thirst', 'life', 'interact'],
  sub: 'Reaction & Life',

  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const sx = W / sdf.w, sy = H / sdf.h, LEN = 7, S = Math.min(sdf.w, sdf.h)
    const CELL = 12, gw = Math.ceil(sdf.w / CELL) + 1, gh = Math.ceil(sdf.h / CELL) + 1, crowd = new Uint8Array(gw * gh), wet = new Float32Array(gw * gh)
    const p1 = rng() * 9, p2 = rng() * 9
    const spring = (x, y) => 0.5 + 0.5 * Math.sin(x * 0.31 + p1 + Math.sin(y * 0.19)) * Math.sin(y * 0.27 + p2)
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) wet[y * gw + x] = spring(x, y)
    const at = (x, y) => Math.max(0, Math.min(gh - 1, (y / CELL) | 0)) * gw + Math.max(0, Math.min(gw - 1, (x / CELL) | 0))

    const stones = []
    for (let j = 0, tries = 0; j < num(params, 'stones', 8) && tries < 300; tries++) {
      const [x, y] = sampleInside(sdf, rng), room = -sdf.sample(x, y), r = Math.min(room * 0.6, S * (0.03 + 0.06 * rng()))
      if (r < S * 0.022 || stones.some((s) => Math.hypot(s.x - x, s.y - y) < s.r + r + S * 0.06)) continue
      stones.push({ x, y, r }); j++
    }

    const make = () => ({
      X: new Float32Array(CAP), Y: new Float32Array(CAP), P: new Int32Array(CAP), load: new Float32Array(CAP), n: 0,
      tx: new Int32Array(TIPS), th: new Float32Array(TIPS), run: new Int32Array(TIPS), tips: 0, born: 0, fade: 0, dying: false, id: 0, wait: 0,
    })
    const plants = Array.from({ length: num(params, 'plants', 5) }, make)
    let ids = 1
    function free(p) { for (let i = 0; i < p.n; i++) { const c = at(p.X[i], p.Y[i]); if (crowd[c] === p.id) crowd[c] = 0 } }
    function plant(p, x, y, t) {
      p.id = (ids++ % 250) + 1; p.n = 1; p.X[0] = x; p.Y[0] = y; p.P[0] = -1; p.load.fill(0); p.born = t; p.fade = 1; p.dying = false; p.wait = 0
      const m = 5, a0 = rng() * 6.283
      p.tips = m
      for (let j = 0; j < m; j++) { p.tx[j] = 0; p.th[j] = a0 + (j / m) * 6.283; p.run[j] = 0 }
    }
    function site() {
      let bx = sdf.w / 2, by = sdf.h / 2, best = -1
      for (let q = 0; q < 14; q++) {
        const [x, y] = sampleInside(sdf, rng)
        let d = Math.min(-sdf.sample(x, y) * 1.5, S)
        for (const s of stones) d = Math.min(d, (Math.hypot(s.x - x, s.y - y) - s.r) * 2)
        for (const p of plants) if (p.fade > 0 && !p.dying) d = Math.min(d, Math.hypot(p.X[0] - x, p.Y[0] - y))
        if (d > best) { best = d; bx = x; by = y }
      }
      return [bx, by]
    }

    /* the oracle: how good is it to grow to (x, y)? below zero is no */
    let hx = 0, hy = 0, hr = 1, hold = 0
    function ask(p, x, y, thirst) {
      const d = sdf.sample(x, y)
      if (d > -3) return -1
      let v = 0.35 + Math.min(0.25, -d / 80)
      for (const s of stones) { const e = Math.hypot(s.x - x, s.y - y) - s.r; if (e < 5) return -1; if (e < 16) v -= 0.1 }
      const c = at(x, y), who = crowd[c]
      if (who && who !== p.id) return -0.5
      v += thirst * 0.35 * wet[c] - (who ? 0.45 : 0)
      const e = Math.hypot(hx - x, hy - y)
      return v + thirst * hold * 1.4 * Math.max(0, 1 - e / hr)
    }
    function grow(p, angle, thirst) {
      const fork = (angle * Math.PI) / 180
      let m = p.tips
      for (let j = m - 1; j >= 0; j--) {
        const i = p.tx[j], h = p.th[j], x = p.X[i], y = p.Y[i]
        let best = -9, turn = 0, sum = 0
        for (let q = -2; q <= 2; q++) {
          const a = h + q * 0.3, r = LEN * 2.6
          const v = ask(p, x + Math.cos(a) * r, y + Math.sin(a) * r, thirst) - Math.abs(q) * 0.03 + (rng() - 0.5) * 0.14
          sum += v
          if (v > best) { best = v; turn = q * 0.17 }
        }
        const a = h + turn + (rng() - 0.5) * 0.12, nx = x + Math.cos(a) * LEN, ny = y + Math.sin(a) * LEN
        if (best < 0.02 || p.n >= CAP || ask(p, nx, ny, thirst) <= -1) { m--; p.tx[j] = p.tx[m]; p.th[j] = p.th[m]; p.run[j] = p.run[m]; continue }
        const c = at(nx, ny), k = p.n++
        p.X[k] = nx; p.Y[k] = ny; p.P[k] = i
        for (let q = k, g = 0; q >= 0 && g < 400; q = p.P[q], g++) p.load[q]++
        if (!crowd[c]) crowd[c] = p.id
        wet[c] *= 0.86
        p.tx[j] = k; p.th[j] = a; p.run[j]++
        if (m < TIPS && p.run[j] > 5 && rng() < 0.05 + 0.13 * wet[c]) {
          p.tx[m] = k; p.th[m] = a + (rng() < 0.5 ? -1 : 1) * fork * (0.8 + rng() * 0.6); p.run[m] = 0; p.run[j] = 0; m++
        }
      }
      p.tips = m
    }

    plants.forEach((p, j) => {
      const [x, y] = site()
      plant(p, x, y, clock.nowSeconds() - j * 1.2)
      for (let g = 0; g < 14 + j * 11; g++) grow(p, 34, 1.2)
    })
    const ox = new Float32Array(TIPS), oy = new Float32Array(TIPS)
    let owed = 0, prevDown = false
    const WIDE = [0, 3, 8, 18, 40, 90, 200, 1e9]

    return wrapLoop(() => {
      const t = clock.nowSeconds(), interact = num(params, 'interact', 1)
      const ptr = interact > 0 && pointer ? pointer() : null
      const down = !!(ptr && ptr.down)
      /* the hand is a spring: roots turn to it; a press plants where it lands */
      hx = ptr ? ptr.x : sdf.w * (0.5 + 0.4 * Math.sin(t * 0.33)); hy = ptr ? ptr.y : sdf.h * (0.5 + 0.4 * Math.cos(t * 0.27))
      hold = ptr ? interact : 0.5; hr = S * (ptr ? 0.3 : 0.2)
      if (down && !prevDown && sdf.sample(ptr.x, ptr.y) < -4) {
        let old = plants[0]
        for (const p of plants) if (p.born < old.born) old = p
        free(old)
        plant(old, ptr.x, ptr.y, t)
        for (let g = 0; g < 6; g++) grow(old, num(params, 'angle', 34), num(params, 'thirst', 1.2))
      }
      prevDown = down

      owed += num(params, 'genRate', 1.4) * 0.08
      const life = num(params, 'life', 10)
      while (owed >= 1) {
        owed--
        for (const p of plants) if (p.fade > 0 && !p.dying && p.n < CAP) grow(p, num(params, 'angle', 34), num(params, 'thirst', 1.2))
      }
      for (const p of plants) {
        if (p.fade > 0 && !p.dying && (t - p.born > life || ((p.tips === 0 || p.n >= CAP) && ++p.wait > 70))) { p.dying = true; free(p) }
        if (p.dying) { p.fade -= 0.014; if (p.fade <= 0) { p.dying = false; p.fade = 0; const [x, y] = site(); plant(p, x, y, t) } }
      }
      for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) wet[i] += (spring(x, y) - wet[i]) * 0.0015

      clear(ctx, W, H)
      strokeOutline(ctx, sdf, W, H)
      ctx.fillStyle = pc('dim', 0.09)
      ctx.beginPath()
      for (const s of stones) { ctx.moveTo((s.x + s.r) * sx, s.y * sy); ctx.arc(s.x * sx, s.y * sy, s.r * sx, 0, 6.2832) }
      ctx.fill()
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      const u = Math.min(W, H) / 540
      for (const p of plants) {
        if (p.fade <= 0) continue
        /* a tip's last module is drawn as far as it has grown */
        for (let j = 0; j < p.tips; j++) { const i = p.tx[j], q = p.P[i]; ox[j] = p.X[i]; oy[j] = p.Y[i]; if (p.run[j] > 0 && !p.dying && p.n < CAP) { p.X[i] = p.X[q] + (p.X[i] - p.X[q]) * owed; p.Y[i] = p.Y[q] + (p.Y[i] - p.Y[q]) * owed } }
        for (let l = 0; l < WIDE.length - 1; l++) {
          ctx.beginPath()
          for (let i = 1; i < p.n; i++) {
            const m = p.load[i]
            if (m <= WIDE[l] || m > WIDE[l + 1]) continue
            const j = p.P[i]
            ctx.moveTo(p.X[j] * sx, p.Y[j] * sy); ctx.lineTo(p.X[i] * sx, p.Y[i] * sy)
          }
          ctx.strokeStyle = pc('fg', (0.62 + l * 0.06) * p.fade)
          ctx.lineWidth = (1.5 + l * l * 0.22 + l * 0.35) * u
          ctx.stroke()
        }
        if (!p.dying) {
          /* the feelers, and the tip that listens to them */
          ctx.beginPath()
          for (let j = 0; j < p.tips; j++) for (let q = -1; q <= 1; q++) {
            const i = p.tx[j], a = p.th[j] + q * 0.6
            ctx.moveTo(p.X[i] * sx, p.Y[i] * sy); ctx.lineTo((p.X[i] + Math.cos(a) * 15) * sx, (p.Y[i] + Math.sin(a) * 15) * sy)
          }
          ctx.strokeStyle = pc('accent', 0.75); ctx.lineWidth = 1.3 * u
          ctx.stroke()
        }
        ctx.beginPath()
        for (let j = 0; j < p.tips; j++) { const i = p.tx[j], x = p.X[i] * sx, y = p.Y[i] * sy; ctx.moveTo(x + 3 * u, y); ctx.arc(x, y, 3 * u, 0, 6.2832) }
        ctx.moveTo(p.X[0] * sx + 7 * u, p.Y[0] * sy); ctx.arc(p.X[0] * sx, p.Y[0] * sy, 7 * u, 0, 6.2832)
        ctx.fillStyle = pc('accent', p.fade)
        ctx.fill()
        for (let j = p.tips - 1; j >= 0; j--) { p.X[p.tx[j]] = ox[j]; p.Y[p.tx[j]] = oy[j] }
      }
    })
  },
}
