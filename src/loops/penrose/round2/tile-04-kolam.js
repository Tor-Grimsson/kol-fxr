import { num } from '../knobs.js'
import { clear, strokeOutline, wrapLoop, pc, maskOf } from '../common.js'

// Kolam as a mirror curve. Dots stand on a square lattice; the line passes the middle of every gap between two dots
// twice. At a gap it either crosses itself, or a mirror lies there and it turns back: along the gap (each side keeps to
// its own dot) or across it (the two dots are joined). The rim is all mirrors, so every line closes. Mirrors are laid
// symmetrically, as the drawn ones are.

const PARAMS = [
  { key: 'gridN', type: 'int', min: 4, max: 16, default: 7, label: 'dots across' },
  { key: 'mirrors', type: 'range', min: 0, max: 0.8, default: 0.42, step: 0.02, label: 'turns' },
  { key: 'drawSpeed', type: 'range', min: 0.1, max: 3, default: 1, step: 0.1, label: 'draw speed' },
  { key: 'rest', type: 'range', min: 0, max: 8, default: 2.5, step: 0.5, label: 'time when drawn' },
  { key: 'warp', type: 'range', min: 0, max: 1, default: 0.25, step: 0.05, label: 'sway' },
  { key: 'strokeW', type: 'range', min: 0.05, max: 0.35, default: 0.15, step: 0.01, label: 'line width' },
  { key: 'interact', type: 'range', min: 0, max: 3, step: 0.1, default: 1, label: 'interaction' },
]

const TAU = Math.PI * 2
const SUB = 5

export const r2_tile_04_kolam = {
  id: 'r2-tile-04-kolam',
  name: 'Kolam',
  repo: 'South Indian kolam; Gerdes, mirror curves; Chavey, Bridges 2009',
  summary: 'Lines drawn round a lattice of dots, as kolam are drawn in rice flour at a doorstep: each closes on itself, crosses or turns at every gap, and the whole is symmetric. A finished one is lifted from its beginning while the next is drawn.',
  helps: 'Close to handwriting: the pleasure is in watching the line find its way home.',
  params: PARAMS,
  skip: ['resolution'], /* its grid is its own setting, so the baked size never reaches the picture */
  live: ['mirrors', 'drawSpeed', 'rest', 'warp', 'strokeW', 'interact'],
  sub: 'Form & Geometry',
  init({ ctx, sdf, W, H, rng, params, clock, pointer }) {
    const mask = maskOf(sdf)
    const nx = Math.round(num(params, 'gridN', 7)), cell = W / (nx + 0.35), ny = Math.max(3, Math.floor(H / cell + 0.25))
    const x0 = (W - nx * cell) / 2, y0 = (H - ny * cell) / 2, cellY = cell

    /* a cell has four short segments, one round each corner of its diamond: 0 top right, 1 bottom right, 2 bottom left,
       3 top left. Segment s runs from side s to side s + 1, sides being 0 top, 1 right, 2 bottom, 3 left. */
    const EX = [0.5, 1, 0.5, 0], EY = [0, 0.5, 1, 0.5]
    const build = (sx, sy) => {
      const turns = num(params, 'mirrors', 0.42)
      const V = new Uint8Array((nx + 1) * ny), G = new Uint8Array(nx * (ny + 1)) /* 0 cross, 1 wall between the dots, 2 the dots joined */
      const roll = () => (rng() < turns ? (rng() < 0.55 ? 1 : 2) : 0)
      for (let y = 0; y < Math.ceil(ny / 2); y++) for (let x = 0; x <= nx >> 1; x++) { const k = x === 0 ? 1 : roll(); V[y * (nx + 1) + x] = V[y * (nx + 1) + nx - x] = V[(ny - 1 - y) * (nx + 1) + x] = V[(ny - 1 - y) * (nx + 1) + nx - x] = k }
      for (let y = 0; y <= ny >> 1; y++) for (let x = 0; x < Math.ceil(nx / 2); x++) { const k = y === 0 ? 1 : roll(); G[y * nx + x] = G[y * nx + nx - 1 - x] = G[(ny - y) * nx + x] = G[(ny - y) * nx + nx - 1 - x] = k }
      const seen = new Uint8Array(nx * ny * 4), lines = []
      /* begin at the cells nearest the hand, so a pressed kolam grows from under it */
      const from = Array.from({ length: nx * ny }, (_, i) => i).sort((a, b) => Math.hypot((a % nx) + 0.5 - sx, ((a / nx) | 0) + 0.5 - sy) - Math.hypot((b % nx) + 0.5 - sx, ((b / nx) | 0) + 0.5 - sy))
      for (const c0 of from) for (let s0 = 0; s0 < 4; s0++) {
        if (seen[c0 * 4 + s0]) continue
        const q = [] /* side midpoints passed, and the segment middles between them */
        let c = c0, s = s0, fwd = true
        for (let guard = 0; guard < nx * ny * 4 + 4; guard++) {
          seen[c * 4 + s] = 1
          const cx = c % nx, cy = (c / nx) | 0, a = fwd ? s : (s + 1) % 4, b = fwd ? (s + 1) % 4 : s
          q.push(cx + (EX[a] + EX[b]) / 2, cy + (EY[a] + EY[b]) / 2, cx + EX[b], cy + EY[b])
          const k = b === 1 ? V[cy * (nx + 1) + cx + 1] : b === 3 ? V[cy * (nx + 1) + cx] : b === 0 ? G[cy * nx + cx] : G[(cy + 1) * nx + cx]
          if (k === 1) { s = fwd ? (s + 1) % 4 : (s + 3) % 4 } /* round the same dot */
          else {
            const to = b === 1 ? c + 1 : b === 3 ? c - 1 : b === 0 ? c - nx : c + nx, side = (b + 2) % 4
            /* came in on one flank of the gap: straight on lands on the other flank, joined stays on the same one */
            const flank = b === 0 || b === 2 ? EX[a] > 0.5 : EY[a] > 0.5
            const want = k === 2 ? flank : !flank
            const s1 = side, s2 = (side + 3) % 4 /* the two segments that touch this side */
            const other = (seg) => (seg === side ? (side + 1) % 4 : seg)
            const o1 = other(s1), up = b === 0 || b === 2 ? EX[o1] > 0.5 : EY[o1] > 0.5
            if (up === want) { s = s1; fwd = true } else { s = s2; fwd = false }
            c = to
          }
          if (c === c0 && s === s0) break
        }
        const m = q.length / 4, pts = new Float32Array((m * SUB + 1) * 2)
        let n = 0
        for (let i = 0; i < m; i++) {
          const j = ((i + 1) % m) * 4, ax = q[i * 4], ay = q[i * 4 + 1], bx = q[i * 4 + 2], by = q[i * 4 + 3], ex = q[j], ey = q[j + 1]
          for (let k = 0; k < SUB; k++) { const t = k / SUB, u = 1 - t; pts[n++] = u * u * ax + 2 * u * t * bx + t * t * ex; pts[n++] = u * u * ay + 2 * u * t * by + t * t * ey }
        }
        pts[n++] = pts[0]; pts[n++] = pts[1]
        lines.push({ pts, n: n / 2, late: 0 })
      }
      lines.forEach((l, i) => { l.late = (i / lines.length) * 0.45; l.role = l.n > 60 * SUB ? 0 : l.n > 12 * SUB ? 1 : 2 })
      return { lines, head: 0, tail: 0, age: 0 }
    }
    let sets = [build(nx / 2, ny / 2)], prevT = null, prevDown = false, hx = 0, hy = 0, hk = 0
    const glow = new Float32Array(nx * ny)

    return wrapLoop(() => {
      const t = clock.nowSeconds()
      const dt = prevT == null ? 0 : Math.max(0, Math.min(0.05, t - prevT))
      prevT = t
      const interact = num(params, 'interact', 1), speed = num(params, 'drawSpeed', 1) * 0.3, warp = num(params, 'warp', 0.25)
      const ptr = interact > 0 && pointer ? pointer() : null
      const edge = !!(ptr && ptr.down) && !prevDown
      prevDown = !!(ptr && ptr.down)
      if (ptr) { hx = (ptr.x / sdf.w) * W; hy = (ptr.y / sdf.h) * H }
      hk += ((ptr ? interact : 0) - hk) * 0.06

      const cur = sets[sets.length - 1]
      if (edge || (cur.head >= 1.45 && cur.age > num(params, 'rest', 2.5))) {
        const at = edge || ptr ? [(hx - x0) / cell, (hy - y0) / cellY] : [rng() * nx, rng() * ny]
        for (const s of sets) s.leaving = edge ? 1.8 : 1
        sets.push(build(at[0], at[1]))
        sets[sets.length - 1].pace = edge ? 1.8 : 1
        if (sets.length > 3) sets.shift()
      }
      for (const s of sets) {
        s.head = Math.min(1.45, s.head + dt * speed * 1.45 * (s.pace ?? 1))
        if (s.head >= 1.45) s.age += dt
        if (s.leaving) s.tail += dt * speed * 1.45 * s.leaving
      }
      sets = sets.filter((s) => s.tail < 1.45)

      /* sway, and the hand bulges the lattice like a lens */
      const reach = cell * 2.1, bulge = cell * 0.55 * Math.min(1.6, hk)
      let ox = 0, oy = 0
      const put = (gx, gy) => {
        const x = x0 + gx * cell, y = y0 + gy * cellY
        ox = x + warp * cell * 0.32 * Math.sin(gy * 0.9 + t * 0.9); oy = y + warp * cell * 0.32 * Math.cos(gx * 0.8 + t * 0.75)
        if (bulge > 0.1) { const dx = ox - hx, dy = oy - hy, q = Math.hypot(dx, dy) || 1, f = (bulge * (q / reach) * 2.4 * Math.exp(-(q * q) / (reach * reach))) / q; ox += dx * f; oy += dy * f }
      }

      clear(ctx, W, H)
      ctx.lineJoin = ctx.lineCap = 'round'
      const lw = Math.max(2, cell * num(params, 'strokeW', 0.15))
      for (let k = 0; k < glow.length; k++) glow[k] *= 0.985
      /* dots under the line */
      ctx.beginPath()
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        put(i + 0.5, j + 0.5)
        const r = cell * (0.085 + 0.06 * glow[j * nx + i])
        ctx.moveTo(ox + r, oy); ctx.arc(ox, oy, r, 0, TAU)
      }
      ctx.fillStyle = pc('accent', 1)
      ctx.fill()
      for (let role = 2; role >= 0; role--) {
        ctx.beginPath()
        for (const s of sets) for (const l of s.lines) {
          if (l.role !== role) continue
          const a = Math.max(0, Math.min(1, s.tail - l.late)) * (l.n - 1), b = Math.max(0, Math.min(1, s.head - l.late)) * (l.n - 1)
          if (b - a < 0.01) continue
          const i0 = Math.floor(a), i1 = Math.ceil(b)
          for (let i = i0; i <= i1; i++) {
            let u = i
            if (i === i0) u = a; else if (i === i1) u = b
            const c = Math.min(l.n - 2, Math.floor(u)), f = u - c
            const gx = l.pts[c * 2] + (l.pts[c * 2 + 2] - l.pts[c * 2]) * f, gy = l.pts[c * 2 + 1] + (l.pts[c * 2 + 3] - l.pts[c * 2 + 1]) * f
            put(gx, gy)
            i === i0 ? ctx.moveTo(ox, oy) : ctx.lineTo(ox, oy)
            if (i === i1 && b < l.n - 1.01) glow[Math.min(ny - 1, Math.max(0, gy | 0)) * nx + Math.min(nx - 1, Math.max(0, gx | 0))] = 1
          }
        }
        ctx.strokeStyle = role === 0 ? pc('fg', 1) : role === 1 ? pc('warm', 1) : pc('dim', 0.2)
        ctx.lineWidth = lw
        ctx.stroke()
      }
      /* the hand that draws: a grain of light on every open end */
      ctx.beginPath()
      for (const s of sets) for (const l of s.lines) {
        const b = Math.max(0, Math.min(1, s.head - l.late)) * (l.n - 1)
        if (b <= 0 || b >= l.n - 1.01) continue
        const c = Math.floor(b), f = b - c
        put(l.pts[c * 2] + (l.pts[c * 2 + 2] - l.pts[c * 2]) * f, l.pts[c * 2 + 1] + (l.pts[c * 2 + 3] - l.pts[c * 2 + 1]) * f)
        ctx.moveTo(ox + lw, oy); ctx.arc(ox, oy, lw, 0, TAU)
      }
      ctx.fillStyle = pc('accent', 1)
      ctx.fill()

      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(mask, 0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      strokeOutline(ctx, sdf, W, H)
    })
  },
}
