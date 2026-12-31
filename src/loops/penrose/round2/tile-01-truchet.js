import { num, str } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

// Truchet tiles, Smith's arcs. Each square holds two quarter circles round opposite corners, so every side is crossed at
// its middle and any mix of the two orientations joins into closed curves. Tiles turn a quarter one after another; the
// curves are found by union over shared sides, and short closed ones are lit.

const PARAMS = [
  { key: 'tileSize', type: 'range', min: 32, max: 160, default: 76, step: 4, label: 'tile size' },
  { key: 'arcB', type: 'range', min: 0.6, max: 1, default: 1, step: 0.05, label: 'arc radius' },
  { key: 'drift', type: 'range', min: 0, max: 2, default: 0.6, step: 0.05, label: 'turning tiles' },
  { key: 'strokeW', type: 'range', min: 0.1, max: 0.6, default: 0.36, step: 0.02, label: 'band width' },
  { key: 'mode', type: 'select', options: ['arcs', 'diagonal', 'mixed'], default: 'arcs', label: 'tile' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const HP = Math.PI / 2

export const r2_tile_01_truchet = {
  id: 'r2-tile-01-truchet',
  name: 'Truchet arcs',
  repo: 'Truchet 1704; Smith 1987, curved Truchet tiles',
  summary: 'A grid of tiles with two quarter arcs each. Tiles turn a quarter at a time in slow gusts, and the bands reconnect: long ones wander through the frame, short ones close into rings and light up.',
  helps: 'Every turn of one tile rewires two whole curves.',
  params: PARAMS,
  live: ['arcB', 'drift', 'strokeW', 'mode', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const ts = num(params, 'tileSize', 76) * (Math.max(W, H) / Math.max(sdf.w, sdf.h))
    const cols = Math.ceil(W / ts) + 1, rows = Math.ceil(H / ts) + 1, n = cols * rows
    const x0 = (W - cols * ts) / 2, y0 = (H - rows * ts) / 2
    const o = new Uint8Array(n), angle = new Float32Array(n), left = new Float32Array(n), rest = new Float32Array(n), kind = new Uint8Array(n)
    for (let i = 0; i < n; i++) { o[i] = rng() < 0.5 ? 0 : 1; kind[i] = rng() < 0.35 ? 1 : 0 }
    const heat = new Float32Array(n * 2), goal = new Float32Array(n * 2)
    const par = new Int32Array(n * 2), size = new Int32Array(n * 2), ends = new Uint8Array(n * 2)
    const side = new Int32Array((cols + 1) * (rows + 1) * 2)
    const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a] } return a }

    /* arcs of a tile: at 0, arc a joins top and left, arc b right and bottom; at 1, a joins top and right, b left and bottom */
    const relink = () => {
      side.fill(-1)
      for (let i = 0; i < n * 2; i++) { par[i] = i; size[i] = 0; ends[i] = 0 }
      const join = (s, a) => { if (side[s] < 0) side[s] = a; else { const p = find(side[s]), q = find(a); if (p !== q) par[p] = q; side[s] = -2 - a } }
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x, top = (y * (cols + 1) + x) * 2, bottom = ((y + 1) * (cols + 1) + x) * 2, l = (y * (cols + 1) + x) * 2 + 1, r = (y * (cols + 1) + x + 1) * 2 + 1
        const a = i * 2, b = a + 1
        join(top, a); join(bottom, b); join(o[i] ? r : l, a); join(o[i] ? l : r, b)
      }
      for (let i = 0; i < side.length; i++) if (side[i] >= 0) ends[find(side[i])] = 1
      for (let i = 0; i < n * 2; i++) size[find(i)]++
      for (let i = 0; i < n * 2; i++) { const c = find(i); goal[i] = ends[c] ? 0 : size[c] <= 4 ? 1 : size[c] <= 16 ? 0.68 : 0.4 }
    }
    relink()
    heat.set(goal)
    const waves = []
    let prevT = null, prevDown = false, gust = 0.4

    const kick = (i, quarter = 1) => { if (left[i] === 0 && rest[i] <= 0) { left[i] = HP * quarter; rest[i] = 0.5 } }
    const arcs = (i, pick) => {
      const cx = x0 + ((i % cols) + 0.5) * ts, cy = y0 + (((i / cols) | 0) + 0.5) * ts, h = ts / 2
      const rot = angle[i], c = Math.cos(rot), s = Math.sin(rot)
      const mode = pick.mode, dia = mode === 'diagonal' || (mode === 'mixed' && kind[i])
      const base = o[i] ? HP : 0
      for (let a = 0; a < 2; a++) {
        if (pick.level(heat[i * 2 + a]) !== pick.want) continue
        /* arc 0 sits round the top left corner turned by the tile, arc 1 round the one across */
        const k = a ? -1 : 1, lx = -h * k, ly = -h * k
        const cb = o[i] ? 0 : 1, sb = o[i] ? 1 : 0
        const ux = lx * cb - ly * sb, uy = lx * sb + ly * cb
        const px = cx + ux * c - uy * s, py = cy + ux * s + uy * c
        if (dia) {
          const from = rot + base + (a ? Math.PI : 0)
          const e = h * pick.b
          ctx.moveTo(px + Math.cos(from) * e, py + Math.sin(from) * e); ctx.lineTo(px + Math.cos(from + HP) * e, py + Math.sin(from + HP) * e)
        } else {
          const from = rot + base + (a ? Math.PI : 0)
          ctx.moveTo(px + Math.cos(from) * h * pick.b, py + Math.sin(from) * h * pick.b)
          ctx.arc(px, py, h * pick.b, from, from + HP)
        }
      }
    }
    const pick = { mode: 'arcs', b: 1, want: 0, level: (h) => (h < 0.2 ? 0 : h < 0.55 ? 1 : h < 0.85 ? 2 : 3) }

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const interact = num(params, 'interact', 1), drift = num(params, 'drift', 0.6)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      const px = ptr ? (ptr.x / sdf.w) * W : 0, py = ptr ? (ptr.y / sdf.h) * H : 0
      /* gusts: a front crosses the frame and turns some of the tiles it passes */
      gust -= dt * drift
      if (gust <= 0) { gust = 0.9 + rng() * 0.9; waves.push({ x: rng() * W, y: rng() * H, t0: t, p: 0.34, v: 0.35 }) }
      if (edge) waves.push({ x: px, y: py, t0: t, p: 1, v: 0.75, hand: true })
      while (waves.length > 8) waves.shift()
      const far = Math.hypot(W, H)
      for (let w = waves.length - 1; w >= 0; w--) if ((t - waves[w].t0) * waves[w].v > (waves[w].hand ? 0.5 * interact : 0.7)) waves.splice(w, 1)
      let changed = false
      for (let i = 0; i < n; i++) {
        const cx = x0 + ((i % cols) + 0.5) * ts, cy = y0 + (((i / cols) | 0) + 0.5) * ts
        rest[i] -= dt
        for (const w of waves) { const q = Math.hypot(cx - w.x, cy - w.y) - (t - w.t0) * w.v * far; if (q < 0 && q > -dt * w.v * far - 0.01 && rng() < w.p) kick(i) }
        if (ptr && Math.hypot(cx - px, cy - py) < ts * (0.55 + 0.45 * interact)) kick(i)
        if (left[i] > 0) {
          const go = Math.min(left[i], (0.6 + 3.4 * Math.sin((1 - left[i] / HP) * Math.PI)) * dt * 2.6)
          left[i] -= go; angle[i] += go
          if (left[i] <= 1e-4) { left[i] = 0; angle[i] = 0; const s = heat[i * 2]; if (o[i]) { heat[i * 2] = heat[i * 2 + 1]; heat[i * 2 + 1] = s } o[i] ^= 1; changed = true }
        }
      }
      if (changed) relink()
      for (let i = 0; i < n * 2; i++) heat[i] += (goal[i] - heat[i]) * 0.08

      pick.mode = str(params, 'mode', 'arcs'); pick.b = num(params, 'arcB', 1)
      const band = ts * num(params, 'strokeW', 0.36)
      clear(ctx, W, H)
      ctx.lineCap = 'butt'
      const draw = (want, style, width) => {
        ctx.beginPath()
        pick.want = want
        for (let i = 0; i < n; i++) arcs(i, pick)
        ctx.strokeStyle = style; ctx.lineWidth = width
        ctx.stroke()
      }
      const look = [['dim', 0.2, 'accent', 0.9], ['warm', 1, 'bg', 1], ['accent', 1, 'bg', 1], ['fg', 1, 'accent', 1]]
      for (let l = 0; l < 4; l++) draw(l, pc(look[l][0], look[l][1]), band)
      for (let l = 0; l < 4; l++) draw(l, look[l][2] === 'bg' ? 'rgba(10,11,20,1)' : pc(look[l][2], look[l][3]), band * 0.24)

      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
