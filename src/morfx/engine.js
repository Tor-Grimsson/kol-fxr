/* MORFX'S ENGINE (review 2026-12-29 P7; the axes-only one is in _local/retired/138): type that melts under a field. A
   point moves through the frame over one loop. The field is read at every point of a letter's outline, not once a letter,
   so an outline bends: the side by the point goes to weight max and width, the far side stays at weight min. Then the
   letter swells and its parts melt together (metaballs: a distance field per letter, its hollows filled by a smooth union,
   grown by the field), its edge is traced back to a path, and the path is pushed off the point, steeply more the nearer
   it is, which shears a letter and draws its ends out to points. Each letter melts into itself; the lines are set again round
   the swollen letters, so neighbours keep their gap. One frame is an SVG string of paths, the same for the screen and for
   the export. Pure: `shape(ch, vf)` hands in the outlines (./outline.js). */
import { responseAt } from '../editor/params/resolve.js'
import { construction } from './construction.js'

const lerp = (a, b, k) => a + (b - a) * k
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
/* a letter's own random, the same every frame */
const hash = (i, seed) => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x) }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/* where the field's point is at t (0 to 1), on a path that closes */
export function pointAt(m, t, w, h) {
  const a = 2 * Math.PI * t, k = (1 - Math.cos(a)) / 2
  if (m.path === 'eight') return { x: w * (0.5 + 0.45 * Math.sin(a)), y: h * (0.5 + 0.48 * Math.sin(2 * a)) }
  if (m.path === 'circle') return { x: w / 2 + Math.cos(a) * w * 0.32, y: h / 2 + Math.sin(a) * h * 0.32 }
  if (m.path === 'across') return { x: lerp(w * 0.1, w * 0.9, k), y: h / 2 }
  return { x: lerp(w * 0.12, w * 0.88, k), y: lerp(h * 0.12, h * 0.88, k) }
}

/* THE FIELD at a place in the frame, 0 to 1. Its contours are the frame itself drawn smaller towards the point: 0 away at
   the point, 1 at the frame's edges, times `reach`. The falloff curve turns nearness into strength (read once a frame
   into a table). The corners are softened a little so no letter gets a crease, and by an edge of the frame the
   short side is taken as no less than 15 of a hundred, or a letter reaching past the point would cave in there. */
export function fieldOf(m, P, w, h) {
  const N = 256
  const table = Float64Array.from({ length: N + 1 }, (_, i) => responseAt(m.curve, i / N) * m.intensity)
  const fw = w * 0.15, fh = h * 0.15, l = Math.max(fw, P.x), r = Math.max(fw, w - P.x), u = Math.max(fh, P.y), d = Math.max(fh, h - P.y)
  return (x, y) => {
    const a = x < P.x ? (P.x - x) / l : (x - P.x) / r, b = y < P.y ? (P.y - y) / u : (y - P.y) / d
    const a2 = a * a, b2 = b * b
    const away = Math.sqrt(Math.cbrt(a2 * a2 * a2 + b2 * b2 * b2)) / m.reach
    const k = clamp(1 - away, 0, 1) * N, i = Math.min(N - 1, k | 0)
    return table[i] + (table[i + 1] - table[i]) * (k - i)
  }
}

/* the optical middle of a line over its baseline, in sizes */
const MID = 0.35
/* how far a line may run, in frame widths, before its letters give way */
const LINE = 0.88
const MASTERS = 5
const PASSES = 3
/* the widest the melt's grid goes while a long text plays, times its full size */
const COARSE = 3
/* how far a full pull or push carries, in sizes */
const PUSH = 1.5
/* the field is read with the line spread this much wider than at rest, about midway to its swollen width: a place that
   holds still, so a letter's size never moves what it is read from */
const SPREAD = 1.9
/* and the lines this much further apart, for the same reason */
const RISE = 1.5
/* how much wider than its width axis takes it a letter goes at full width, in sizes */
const WIDE = 0.5

/* one letter: its outlines from field 0 to field 1, matched point for point */
function letterOf(m, font, shape, ch, i) {
  const axis = (tag) => font.axes.find((a) => a.tag === tag)
  const wght = axis('wght'), wdth = axis('wdth')
  const vfAt = (f) => {
    const vf = {}
    if (wght) vf.wght = clamp(lerp(m.weightMin, m.weightMax, f), wght.min, wght.max)
    if (wdth) vf.wdth = clamp(wdth.def + m.width * f * (m.width > 0 ? wdth.max - wdth.def : wdth.def - wdth.min), wdth.min, wdth.max)
    return vf
  }
  const masters = Array.from({ length: MASTERS }, (_, k) => shape(ch, vfAt(k / (MASTERS - 1))))
  return { ch, vfAt, masters, off: (hash(i, m.seed) - 0.5) * m.random, first: masters[0] }
}
const mix = (list, f, get) => { const k = f * (MASTERS - 1), i = Math.min(MASTERS - 2, k | 0); return lerp(get(list[i]), get(list[i + 1]), k - i) }

/* THE LAYOUT: every letter's bent outline in frame coordinates, before it melts. Where a letter stands sets its field and
   its field sets its size, so where it stands for the field is fixed: at rest, spread to about its swollen width. Were it
   read where the swollen letter ends up, a letter by the moving point would flip between two sizes from frame to frame. */
export function layout(m, font, t, { w, h, shape }) {
  const P = pointAt(m, t, w, h)
  const field = fieldOf(m, P, w, h)
  const S = m.size
  let n = 0
  const lines = String(m.text || ' ').split('\n').map((line) => ({ q: 1, cells: [...line].map((ch) => letterOf(m, font, shape, ch, n++)) }))
  const radius = (f) => (f > 0 ? m.swell * S * 0.24 * f * Math.sqrt(f) : 0)   /* a running average can end a hair under 0 */
  /* pushed off the point, or pulled to it, by the field there: the near side goes furthest, so a letter beside the point
     shears and tapers and one round it swells evenly. What a place's offset from the point is multiplied by */
  const push = (f, x, y) => (m.pull ? (-m.pull * PUSH * S * f * f * f) / Math.sqrt((x - P.x) ** 2 + (y - P.y) ** 2 + S * S * 0.8) : 0)
  const tan = Math.tan((-m.slant * Math.PI) / 180)

  for (const line of lines) {
    let rest = 0
    for (const c of line.cells) { c.width = c.first.adv * S; rest += c.width; c.xy = new Float64Array(c.first.xy.length); c.f = 0 }
    line.rest = rest; line.width = rest; line.max = Math.max(rest, w * LINE); line.spread = rest ? clamp(line.max / rest, 1, SPREAD) : 1
  }
  lines.forEach((l, i) => {
    l.mid = h / 2 + (i - (lines.length - 1) / 2) * S * m.leading * RISE
    let x = w / 2 - (l.rest * l.spread) / 2
    for (const c of l.cells) { c.room = c.width * l.spread; c.cx = x + c.room / 2; x += c.room }
  })
  /* each point's field is read where the letter's resting outline stands, spread over the room the letter has now */
  const bend = (by) => {
    for (const line of lines) {
      let up0 = 0, down0 = 0
      line.width = 0
      for (const c of line.cells) {
        const at0 = c.first.xy, half = c.first.adv / 2 || 1, reach = c.room / 2, middle = c.cx
        c.f = clamp(field(middle, line.mid) + c.off, 0, 1)
        let x0 = Infinity, x1 = -Infinity
        /* the width it gains is the same for a narrow letter as for a wide one, as weight is */
        c.broad = Math.max(0.25 * S, mix(c.masters, c.f, (g) => (g.box ??= boxOf(g.xy)).x1 - g.box.x0) * S)
        c.peak = 0; c.fs ??= new Float64Array(at0.length / 2)
        for (let p = 0; p < at0.length; p += by) {
          const y0 = (at0[p + 1] + MID) * S
          const f = clamp(field(middle + ((at0[p] - half) / half) * reach, line.mid + y0) + c.off, 0, 1)
          c.fs[p / 2] = f
          if (f > c.peak) c.peak = f
          /* between the two masters either side of f */
          const at = f * (MASTERS - 1), i = Math.min(MASTERS - 2, at | 0), k1 = at - i, A = c.masters[i], B = c.masters[i + 1]
          let x = lerp(A.xy[p] - A.adv / 2, B.xy[p] - B.adv / 2, k1) * S, y = (lerp(A.xy[p + 1], B.xy[p + 1], k1) + MID) * S
          x += tan * f * (y - MID * S)
          y *= 1 + m.stretch * f
          x *= line.q
          x *= 1 + (WIDE * m.width * f * S) / c.broad
          c.xy[p] = x; c.xy[p + 1] = y
          const r = radius(f)
          const fx = c.cx + x, k = push(f, fx, line.mid + y)
          x0 = Math.min(x0, x - r + k * (fx - r - P.x)); x1 = Math.max(x1, x + r + k * (fx + r - P.x))
          up0 = Math.max(up0, -y0); down0 = Math.max(down0, y0)
        }
        const adv = mix(c.masters, c.f, (g) => g.adv) * S * line.q
        if (at0.length) {
          /* the side bearings the letter has at its own field, never less than a sliver */
          const box = (g) => (g.box ??= boxOf(g.xy)), keep = line.q * S
          const lsb = Math.max(0.012 * S * c.f, mix(c.masters, c.f, (g) => box(g).x0) * keep), rsb = Math.max(0.012 * S * c.f, mix(c.masters, c.f, (g) => g.adv - box(g).x1) * keep)
          c.lsb = lsb; c.rsb = rsb; c.width = lsb + x1 - x0 + rsb
        } else c.width = adv
        line.width += c.width
      }
      line.up0 = up0; line.down0 = down0
    }
  }
  /* a line that runs past its room is made again with narrower letters; a fourth of the points is enough to measure it */
  for (let i = 0; i < PASSES; i++) {
    bend(i < PASSES - 1 ? 8 : 2)
    if (i < PASSES - 1) for (const l of lines) l.q = clamp((l.q * l.max) / l.width, 0.3, 1)
  }
  const glyphs = lines.flatMap((l, li) => l.cells.map((c) => {
    for (let p = 0; p < c.xy.length; p += 2) { c.xy[p] += c.cx; c.xy[p + 1] += l.mid }
    return { ch: c.ch, f: c.f, peak: c.peak, vf: c.vfAt(c.f), xy: c.xy, fs: c.fs, ends: c.first.ends, off: c.off, cx: c.cx, mid: l.mid, line: li, lsb: c.lsb ?? 0, rsb: c.rsb ?? 0, width: c.width, missing: c.first.missing }
  }))
  return { P, field, radius, push, glyphs, lines }
}
function boxOf(xy) {
  let x0 = Infinity, x1 = -Infinity
  for (let i = 0; i < xy.length; i += 2) { if (xy[i] < x0) x0 = xy[i]; if (xy[i] > x1) x1 = xy[i] }
  return { x0, x1 }
}

/* THE MELT: a letter's outline to a distance field on a grid, its hollows filled where the field is strong, grown by the
   field, and the edge traced back; `coarse` widens the grid, never past a stroke's width or a thin letter falls to bits. Returns closed contours, each a flat list of points. */
export function melt(g, m, radius, coarse = 1) {
  const S = m.size, cell = Math.max(0.8 * coarse, Math.min(Math.max(S / 64, 2.5) * coarse, strokeOf(g) * (coarse > 1 ? 0.85 : 0.55)))
  const blur = Math.round((m.melt * S * 0.18) / cell)
  const { xy, ends, fs } = g
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (let i = 0; i < xy.length; i += 2) { x0 = Math.min(x0, xy[i]); x1 = Math.max(x1, xy[i]); y0 = Math.min(y0, xy[i + 1]); y1 = Math.max(y1, xy[i + 1]) }
  const pad = radius(g.peak) + cell * (coarse > 1 ? 2 + blur / 4 : 4 + blur / 2)
  x0 -= pad; y0 -= pad
  const W = Math.ceil((x1 + pad - x0) / cell) + 1, H = Math.ceil((y1 + pad - y0) / cell) + 1, N = W * H
  /* in grid units from here */
  const most = xy.length / 2, ax = new Float64Array(most), ay = new Float64Array(most), bx = new Float64Array(most), by = new Float64Array(most), af = new Float64Array(most), bf = new Float64Array(most)
  let from = 0, count = 0
  for (const end of ends) {
    for (let i = from, j; i < end; i = j === from ? end : j) {
      j = i + 1 < end ? i + 1 : from
      /* on a wider grid the steps shorter than a cell are taken as one */
      if (coarse > 1) while (j !== from && Math.abs(xy[2 * j] - xy[2 * i]) + Math.abs(xy[2 * j + 1] - xy[2 * i + 1]) < cell * 0.5) j = j + 1 < end ? j + 1 : from
      const px = (xy[2 * i] - x0) / cell, py = (xy[2 * i + 1] - y0) / cell, qx = (xy[2 * j] - x0) / cell, qy = (xy[2 * j + 1] - y0) / cell
      if (px !== qx || py !== qy) { ax[count] = px; ay[count] = py; bx[count] = qx; by[count] = qy; af[count] = fs[i]; bf[count++] = fs[j] }
    }
    from = end
  }
  /* inside or out: the winding along each row */
  const wind = new Int16Array(N)
  for (let s = 0; s < count; s++) {
    if (ay[s] === by[s]) continue
    const dir = by[s] > ay[s] ? 1 : -1, lo = Math.min(ay[s], by[s]), hi = Math.max(ay[s], by[s])
    for (let y = Math.max(0, Math.ceil(lo)); y < hi && y < H; y++) {
      const x = Math.max(0, Math.ceil(ax[s] + ((y - ay[s]) / (by[s] - ay[s])) * (bx[s] - ax[s])))
      if (x < W) wind[y * W + x] += dir
    }
  }
  /* the distance to the nearest edge, and the field felt there (the edge's, not the cell's: read at the cell, a letter grew
     a second blob round the point before it touched it): true beside each edge, then the nearest edge handed from cell to cell both ways */
  const near = new Int32Array(N).fill(-1), dist = new Float64Array(N).fill(1e9), felt = new Float64Array(N)
  const try1 = (x, y, i, s) => {
    const ex = bx[s] - ax[s], ey = by[s] - ay[s], k = clamp(((x - ax[s]) * ex + (y - ay[s]) * ey) / (ex * ex + ey * ey), 0, 1)
    const dx = x - ax[s] - ex * k, dy = y - ay[s] - ey * k, d = dx * dx + dy * dy
    if (d < dist[i]) { dist[i] = d; near[i] = s; felt[i] = af[s] + (bf[s] - af[s]) * k }
  }
  for (let s = 0; s < count; s++) {
    const xa = Math.max(0, Math.floor(Math.min(ax[s], bx[s])) - 1), xb = Math.min(W - 1, Math.ceil(Math.max(ax[s], bx[s])) + 1)
    const ya = Math.max(0, Math.floor(Math.min(ay[s], by[s])) - 1), yb = Math.min(H - 1, Math.ceil(Math.max(ay[s], by[s])) + 1)
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) try1(x, y, y * W + x, s)
  }
  const ask = (x, y, i, j) => { const s = near[j]; if (s >= 0 && s !== near[i]) try1(x, y, i, s) }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) { const i = y * W + x; if (y) { ask(x, y, i, i - W); if (x) ask(x, y, i, i - W - 1); if (x < W - 1) ask(x, y, i, i - W + 1) } if (x) ask(x, y, i, i - 1) }
    for (let x = W - 2; x >= 0; x--) ask(x, y, y * W + x, y * W + x + 1)
  }
  for (let y = H - 2; y >= 0; y--) {
    for (let x = 0; x < W; x++) { const i = y * W + x; ask(x, y, i, i + W); if (x) { ask(x, y, i, i + W - 1); ask(x, y, i, i - 1) } if (x < W - 1) ask(x, y, i, i + W + 1) }
    for (let x = W - 2; x >= 0; x--) ask(x, y, y * W + x, y * W + x + 1)
  }
  for (let y = 0; y < H; y++) { let k = 0; for (let x = 0; x < W; x++) { const i = y * W + x; k += wind[i]; dist[i] = Math.sqrt(dist[i]) * (k ? -1 : 1) } }

  /* the smooth union: the distance averaged over its surroundings is lower in a hollow between two parts, so the lower of
     the two fills the hollow and leaves the outside as it is */
  if (blur > 0) {
    let a = dist, b = new Float64Array(N)
    for (let pass = 0; pass < 2; pass++) { a = across(a, b === a ? new Float64Array(N) : b, W, H, blur); b = new Float64Array(N) }
    /* and a corner stands above it, so it is rounded off, as far as the letter is thick there: a blob comes round, a
       blade keeps its point */
    const thick = across(Float64Array.from(dist, (v) => Math.max(0, -v)), new Float64Array(N), W, H, blur)
    for (let i = 0; i < N; i++) {
      const gap = dist[i] - a[i], k = smooth(felt[i] * 1.6)
      dist[i] -= (gap > 0 ? gap : Math.max(gap, -thick[i] * 0.8)) * k
    }
  }
  /* the growth eased from cell to cell, or two edges with their own growth meet in a step */
  const ease = Math.round((S * 0.07) / cell)
  const grown = across(across(felt, new Float64Array(N), W, H, ease), new Float64Array(N), W, H, ease)
  for (let i = 0; i < N; i++) dist[i] -= radius(grown[i]) / cell
  /* the grid's rim is always outside, so every contour closes */
  for (let x = 0; x < W; x++) { dist[x] = Math.max(dist[x], 0.01); dist[N - 1 - x] = Math.max(dist[N - 1 - x], 0.01) }
  for (let y = 0; y < H; y++) { dist[y * W] = Math.max(dist[y * W], 0.01); dist[y * W + W - 1] = Math.max(dist[y * W + W - 1], 0.01) }
  return trace(dist, W, H, x0, y0, cell)
}
/* a letter's mean stroke: twice its area over the length of its outline */
function strokeOf({ xy, ends }) {
  let area = 0, len = 0, from = 0
  for (const end of ends) {
    for (let i = from; i < end; i++) {
      const j = i + 1 < end ? i + 1 : from, dx = xy[2 * j] - xy[2 * i], dy = xy[2 * j + 1] - xy[2 * i + 1]
      area += xy[2 * i] * dy - xy[2 * i + 1] * dx; len += Math.sqrt(dx * dx + dy * dy)
    }
    from = end
  }
  return len ? Math.abs(area) / len : 0
}
const smooth = (k) => { const c = clamp(k, 0, 1); return c * c * (3 - 2 * c) }

/* a box average along the rows, then along the columns */
function across(src, tmp, W, H, r) {
  const out = new Float64Array(src.length), n = 2 * r + 1
  const run = (from, to, len, count, step, jump) => {
    for (let l = 0; l < count; l++) {
      const o = l * jump, last = o + (len - 1) * step
      let sum = from[o] * (r + 1)
      for (let k = 1; k <= r; k++) sum += from[k < len ? o + k * step : last]
      for (let k = 0; k < len; k++) {
        to[o + k * step] = sum / n
        sum += from[k + r + 1 < len ? o + (k + r + 1) * step : last] - from[k - r > 0 ? o + (k - r) * step : o]
      }
    }
  }
  run(src, tmp, W, H, 1, W)
  run(tmp, out, H, W, W, 1)
  return out
}

/* the zero line of a field, by marching squares, joined into closed contours in frame coordinates */
function trace(v, W, H, x0, y0, cell) {
  const next = new Map()
  const px = new Map()
  /* a crossing sits on a cell edge: 2i for the edge to the right of node i, 2i+1 for the edge below it */
  const cross = (i, j, id) => {
    if (!px.has(id)) { const k = v[i] / (v[i] - v[j]), x = (i % W) + (j === i + 1 ? k : 0), y = Math.floor(i / W) + (j === i + 1 ? 0 : k); px.set(id, [x0 + x * cell, y0 + y * cell]) }
    return id
  }
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = y * W + x, b = a + 1, c = a + W + 1, d = a + W
    const code = (v[a] < 0 ? 1 : 0) | (v[b] < 0 ? 2 : 0) | (v[c] < 0 ? 4 : 0) | (v[d] < 0 ? 8 : 0)
    if (code === 0 || code === 15) continue
    const T = () => cross(a, b, 2 * a), R = () => cross(b, c, 2 * b + 1), B = () => cross(d, c, 2 * d), L = () => cross(a, d, 2 * a + 1)
    /* the inside kept on one hand, so every contour runs head to tail */
    const go = (p, q) => next.set(p, q)
    switch (code) {
      case 1: go(T(), L()); break
      case 2: go(R(), T()); break
      case 3: go(R(), L()); break
      case 4: go(B(), R()); break
      case 5: if (v[a] + v[b] + v[c] + v[d] < 0) { go(B(), L()); go(T(), R()) } else { go(T(), L()); go(B(), R()) } break
      case 6: go(B(), T()); break
      case 7: go(B(), L()); break
      case 8: go(L(), B()); break
      case 9: go(T(), B()); break
      case 10: if (v[a] + v[b] + v[c] + v[d] < 0) { go(L(), T()); go(R(), B()) } else { go(R(), T()); go(L(), B()) } break
      case 11: go(R(), B()); break
      case 12: go(L(), R()); break
      case 13: go(T(), R()); break
      case 14: go(L(), T()); break
    }
  }
  const out = []
  for (const start of [...next.keys()]) {
    if (!next.has(start)) continue
    const pts = []
    let id = start
    while (next.has(id)) { const p = px.get(id); pts.push(p[0], p[1]); const to = next.get(id); next.delete(id); id = to }
    if (pts.length >= 8) out.push(pts)
  }
  return out
}

const num = (v) => Math.round(v * 10) / 10
/* a closed contour as one smooth path, a curve through the middle of every step */
function smoothPath(p) {
  const n = p.length
  let d = `M${num((p[n - 2] + p[0]) / 2)} ${num((p[n - 1] + p[1]) / 2)}`
  for (let i = 0; i < n; i += 2) { const j = (i + 2) % n; d += `Q${num(p[i])} ${num(p[i + 1])} ${num((p[i] + p[j]) / 2)} ${num((p[i + 1] + p[j + 1]) / 2)}` }
  return `${d}Z`
}
/* an outline as it is, step by step */
function plainPath(p) {
  let d = ''
  for (let i = 0; i < p.length; i += 2) d += `${i ? 'L' : 'M'}${num(p[i])} ${num(p[i + 1])}`
  return `${d}Z`
}

/* THE LETTERS OF A FRAME, melted and set: each one's closed contours. One the field does not touch keeps its own outline. A
   melted letter's true size is known only now, so each line is closed up or opened to it, and given way sideways where
   it would run past its room. */
export function letters(m, font, t, box) {
  const { P, field, radius, push, glyphs, lines } = layout(m, font, t, box)
  /* a long text while it plays is melted on a wider grid, so the frame rate holds; still, and written out, it is full */
  const many = glyphs.filter((g) => g.xy.length).length, coarse = box.quick ? clamp(Math.sqrt(many / 10), 1, COARSE) : 1
  for (const g of glyphs) {
    if (g.missing || !g.xy.length) { g.loops = []; continue }
    g.plain = g.peak < 0.01
    g.loops = g.plain ? g.ends.map((end, i) => Array.from(g.xy.subarray(2 * (g.ends[i - 1] ?? 0), 2 * end))) : melt(g, m, radius, coarse)
    if (m.pull && !g.plain) for (const l of g.loops) for (let i = 0; i < l.length; i += 2) {
      const k = push(clamp(field(l[i], l[i + 1]) + g.off, 0, 1), l[i], l[i + 1])
      l[i] += k * (l[i] - P.x); l[i + 1] += k * (l[i + 1] - P.y)
    }
    let x0 = Infinity, x1 = -Infinity
    for (const l of g.loops) { const b = boxOf(l); x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1) }
    if (x1 > x0) { g.x0 = x0; g.width = g.lsb + x1 - x0 + g.rsb }
  }
  lines.forEach((line, li) => {
    const row = glyphs.filter((g) => g.line === li)
    const wide = row.reduce((a, g) => a + g.width, 0), q = Math.min(1, line.max / wide)
    let x = box.w / 2 - (wide * q) / 2
    for (const g of row) {
      const to = x + g.lsb * q
      if (g.loops.length) for (const l of g.loops) for (let i = 0; i < l.length; i += 2) l[i] = to + (l[i] - g.x0) * q
      g.cx = x + (g.width * q) / 2; x += g.width * q
    }
  })
  /* and the lines set again over each other at their true heights, the block centred */
  const deep = lines.map((line, li) => {
    let y0 = Infinity, y1 = -Infinity
    for (const g of glyphs) if (g.line === li) for (const l of g.loops) for (let i = 1; i < l.length; i += 2) { y0 = Math.min(y0, l[i]); y1 = Math.max(y1, l[i]) }
    return y1 > y0 ? { up: line.mid - y0, down: y1 - line.mid, up0: line.up0, down0: line.down0 } : { up: 0, down: 0, up0: 0, down0: 0 }
  })
  let y = 0
  const mids = deep.map((d, i) => { if (i) y += m.size * m.leading + deep[i - 1].down - deep[i - 1].down0 + d.up - d.up0; return y })
  const shift = box.h / 2 - (y + deep.at(-1).down - deep.at(-1).down0 - deep[0].up + deep[0].up0) / 2
  for (const g of glyphs) {
    const by = mids[g.line] + shift - g.mid
    for (const l of g.loops) for (let i = 1; i < l.length; i += 2) l[i] += by
    g.mid += by
  }
  return { P, glyphs }
}
const pathOf = (g) => g.loops.map(g.plain ? plainPath : smoothPath).join('')

/* one frame as SVG; `guides` draws the field's construction (the screen's, never the export's) */
export function frameSvg(m, font, t, { w, h, shape, guides = false, quick = false }) {
  const { P, glyphs } = letters(m, font, t, { w, h, shape, quick })
  const drawn = glyphs.map((g) => (g.missing
    ? `<text x="${num(g.cx)}" y="${num(g.mid + MID * m.size)}" text-anchor="middle" font-family="system-ui" font-size="${m.size}">${esc(g.ch)}</text>`
    : g.loops.length ? `<path d="${pathOf(g)}"/>` : '')).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="${w}" height="${h}" fill="${m.ground}"/>
<svg width="${w}" height="${h}" style="overflow:hidden"><g fill="${m.ink}">${drawn}</g></svg>${guides ? construction(m, P, w, h) : ''}</svg>`
}
