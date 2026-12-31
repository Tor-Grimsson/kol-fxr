import { TAU, clamp } from '../../editor/lib/util.js'
import { DIM, INK, bayer, frac, hash, letterRows, level, osc, peak } from './pixels.js'

// The interface board's widgets, drawn again from kol-lofi-ani's pixel screens (src/synth/widgets). Each is
// `draw(g, w, h, u, p, seed)`: a pure function of the time in the loop, the slot's size in pixels, its own knobs and its
// seed. Everything that moves turns a whole number of times a loop, so the last frame meets the first.
const K = (key, label, min, max, step, def) => ({ key, label, type: 'range', min, max, step, default: def, animatable: false })
const T = (key, label, def) => ({ key, label, type: 'toggle', default: def })
const S = (key, label, def, options) => ({ key, label, type: 'select', default: def, options: options.map(([value, name]) => ({ value, label: name })) })
const SPEED = K('speed', 'Speed', 1, 6, 1, 1)

const dots = (g, w, h, every = 6) => { for (let y = 3; y < h; y += every) for (let x = 3; x < w; x += every) g.dot(x, y, DIM) }

const radar = {
  id: 'radar', label: 'Radar',
  params: [K('rings', 'Rings', 1, 6, 1, 3), K('trail', 'Trail', 0.05, 1, 0.05, 0.4), K('blips', 'Blips', 0, 16, 1, 6), SPEED],
  draw(g, w, h, u, p, seed) {
    const R = Math.floor(Math.min(w, h) / 2) - 1, cx = Math.floor(w / 2), cy = Math.floor(h / 2)
    dots(g, w, h)
    g.ring(cx, cy, R, R, 0)
    for (let i = 1; i <= p.rings; i++) g.ring(cx, cy, (R * i) / p.rings, 1, DIM)
    g.line(cx - R, cy, cx + R, cy, DIM)
    g.line(cx, cy - R, cx, cy + R, DIM)
    const beam = frac(u * p.speed)
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      if (x * x + y * y > R * R) continue
      const behind = frac(beam - Math.atan2(y, x) / TAU)
      if (behind < p.trail && (1 - behind / p.trail) * 0.7 > bayer(x + R, y + R)) g.dot(cx + x, cy + y)
    }
    g.line(cx, cy, cx + Math.cos(beam * TAU) * R, cy + Math.sin(beam * TAU) * R)
    for (let i = 0; i < p.blips; i++) {
      const a = hash(seed, i, 1), r = R * (0.2 + 0.7 * hash(seed, i, 2)), seen = 1 - frac(beam - a)
      if (seen < 0.2) continue
      const s = seen > 0.6 ? 3 : 1
      g.rect(cx + Math.cos(a * TAU) * r - (s >> 1), cy + Math.sin(a * TAU) * r - (s >> 1), s, s)
    }
  },
}

const spectrum = {
  id: 'spectrum', label: 'Spectrum',
  params: [K('bars', 'Bars', 4, 48, 1, 16), K('arch', 'Arch', 0, 1, 0.05, 0.5), T('peaks', 'Peaks', true), SPEED],
  draw(g, w, h, u, p, seed) {
    const n = clamp(p.bars, 1, Math.max(1, Math.floor((w + 1) / 2)))
    const bw = Math.max(1, Math.floor((w + 1) / n) - 1), x0 = Math.floor((w - n * (bw + 1) + 1) / 2), tall = h - 3
    for (let i = 0; i < n; i++) {
      const env = 1 - p.arch * Math.abs((i + 0.5) / n - 0.5) * 1.6, x = x0 + i * (bw + 1)
      const v = Math.round(level(u, i, seed, p.speed) * env * tall)
      g.rect(x, h - 1, bw, 1, DIM)
      g.rect(x, h - 1 - v, bw, v)
      if (p.peaks) g.rect(x, h - 3 - Math.round(peak(u, i, seed, p.speed) * env * tall), bw, 1)
    }
  },
}

const gauge = {
  id: 'gauge', label: 'Gauge',
  params: [K('ticks', 'Ticks', 5, 41, 2, 21), K('sweep', 'Sweep', 90, 330, 10, 270), T('number', 'Number', true), SPEED],
  draw(g, w, h, u, p, seed) {
    const R = Math.floor(Math.min(w, h) / 2) - 1, cx = Math.floor(w / 2), cy = Math.floor(h / 2)
    const v = level(u, 0, seed, p.speed), sweep = (p.sweep * Math.PI) / 180
    const at = (f) => -Math.PI / 2 - sweep / 2 + sweep * f
    for (let i = 0; i < p.ticks; i++) {
      const f = i / (p.ticks - 1), c = Math.cos(at(f)), s = Math.sin(at(f)), lit = f <= v
      g.line(cx + c * R, cy + s * R, cx + c * (R - (lit ? 3 : 1)), cy + s * (R - (lit ? 3 : 1)), lit ? INK : DIM)
    }
    const rd = R - 5
    if (rd < 2) return
    g.ring(cx, cy, rd, 1, DIM)
    g.line(cx, cy, cx + Math.cos(at(v)) * (rd - 1), cy + Math.sin(at(v)) * (rd - 1))
    g.ring(cx, cy, 1, 1)
    if (p.number && rd > g.high + 7) {
      const s = g.count(String(Math.round(v * 99)).padStart(2, '0')), wide = g.wide(s)
      const y = cy + Math.round(rd * 0.45)
      g.rect(cx - (wide >> 1) - 1, y - 1, wide + 2, g.high + 2, 0)
      g.text(s, cx - (wide >> 1), y)
    }
  },
}

const waveform = {
  id: 'waveform', label: 'Waveform',
  params: [K('waves', 'Waves', 0.5, 8, 0.5, 2), K('height', 'Height', 0.1, 1, 0.05, 0.7), K('glow', 'Glow', 0, 8, 1, 3), T('cursor', 'Cursor', true), SPEED],
  draw(g, w, h, u, p, seed) {
    dots(g, w, h)
    const mid = (h - 1) / 2, amp = (h / 2 - 2) * p.height, a = hash(seed, 1), b = hash(seed, 2)
    const at = (x) => Math.round(mid + amp * (0.6 * osc(u, -p.speed, (p.waves * x) / w + a) + 0.4 * osc(u, p.speed + 1, (p.waves * 1.7 * x) / w + b)))
    let was = at(0)
    for (let x = 0; x < w; x++) {
      const y = at(x)
      for (let d = 1; d <= p.glow; d++) {
        const gray = (1 - d / (p.glow + 1)) * 0.55
        if (gray > bayer(x, y + d)) g.dot(x, y + d)
        if (gray > bayer(x, y - d)) g.dot(x, y - d)
      }
      g.line(x, was, x, y)
      was = y
    }
    if (p.cursor) { const x = Math.floor(u * p.speed * w) % w; for (let y = 1; y < h; y += 2) g.dot(x, y) }
  },
}

const levels = {
  id: 'levels', label: 'Level stack',
  params: [K('rows', 'Rows', 1, 16, 1, 6), K('segments', 'Segments', 4, 48, 1, 16), T('peaks', 'Peaks', true), SPEED],
  draw(g, w, h, u, p, seed) {
    const n = clamp(p.rows, 1, Math.max(1, Math.floor((h + 1) / 3)))
    const rh = Math.max(1, Math.floor((h + 1) / n) - 1), y0 = Math.floor((h - n * (rh + 1) + 1) / 2)
    const segs = clamp(p.segments, 1, Math.max(1, Math.floor((w + 1) / 2))), sw = Math.max(1, Math.floor((w + 1) / segs) - 1), x0 = Math.floor((w - segs * (sw + 1) + 1) / 2)
    for (let r = 0; r < n; r++) {
      const lit = Math.round(level(u, r, seed, p.speed) * segs), top = Math.min(segs - 1, Math.round(peak(u, r, seed, p.speed) * segs)), y = y0 + r * (rh + 1)
      for (let i = 0; i < segs; i++) {
        const x = x0 + i * (sw + 1)
        if (i < lit || (p.peaks && i === top)) g.rect(x, y, sw, rh)
        else g.rect(x, y + (rh >> 1), sw, 1, DIM)
      }
    }
  },
}

/* smooth noise on a lattice that comes round again after `n` columns */
function land(x, y, n, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const at = (i, j) => hash(seed, ((i % n) + n) % n, j)
  const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * sx, b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * sx
  return a + (b - a) * sy
}
const map = {
  id: 'map', label: 'Map',
  params: [K('scale', 'Scale', 8, 48, 1, 22), K('contours', 'Contours', 2, 12, 1, 6), K('sea', 'Sea', 0, 1, 0.05, 0.45), K('drift', 'Drift', 0, 3, 1, 1), T('mark', 'Marker', true)],
  draw(g, w, h, u, p, seed) {
    const n = Math.ceil(w / p.scale) + 2, shift = u * n * p.drift, high = new Float64Array((w + 1) * (h + 1))
    for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) {
      const X = x / p.scale + shift, Y = y / p.scale
      high[y * (w + 1) + x] = 0.7 * land(X, Y, n, seed) + 0.3 * land(X * 2, Y * 2, n * 2, seed + 977)
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = high[y * (w + 1) + x], l = Math.floor(v * p.contours)
      const edge = l !== Math.floor(high[y * (w + 1) + x + 1] * p.contours) || l !== Math.floor(high[(y + 1) * (w + 1) + x] * p.contours)
      if (v > p.sea) { if (edge) g.dot(x, y); else if (0.2 > bayer(x, y)) g.dot(x, y, DIM) }
      else if (edge && (x + y) % 2 === 0) g.dot(x, y, DIM)
    }
    if (!p.mark) return
    const mx = Math.round(w / 2 + w * 0.3 * osc(u, 1, hash(seed, 1))), my = Math.round(h / 2 + h * 0.3 * osc(u, 2, hash(seed, 2)))
    g.rect(mx - 4, my - 4, 9, 9, 0)
    g.line(mx - 4, my, mx + 4, my)
    g.line(mx, my - 4, mx, my + 4)
    g.dot(mx, my, 0)
  },
}

const reel = {
  id: 'reel', label: 'Tape reel',
  params: [K('reels', 'Reels', 1, 3, 1, 2), K('spokes', 'Spokes', 2, 10, 1, 6), T('tape', 'Tape', true), SPEED],
  draw(g, w, h, u, p) {
    const wide = w >= h, n = p.reels, along = (wide ? w : h) / n
    const R = Math.floor(Math.min(along, wide ? h : w) / 2) - 1, turn = u * p.speed
    const mids = Array.from({ length: n }, (_, i) => (wide ? [Math.floor(along * (i + 0.5)), Math.floor(h / 2)] : [Math.floor(w / 2), Math.floor(along * (i + 0.5))]))
    if (p.tape && n > 1) {
      const [a, b] = [mids[0], mids[n - 1]], run = Math.floor(turn * 48)
      const len = wide ? b[0] - a[0] : b[1] - a[1]
      for (let i = 0; i <= len; i++) {
        const ink = (((i - run) % 8) + 8) % 8 < 3 ? INK : DIM
        if (wide) g.dot(a[0] + i, a[1] + R, ink)
        else g.dot(a[0] + R, a[1] + i, ink)
      }
    }
    for (const [cx, cy] of mids) {
      for (let i = 0; i < 32; i++) g.dot(cx + Math.cos((i / 32) * TAU) * R, cy + Math.sin((i / 32) * TAU) * R, DIM)
      const rd = R - 4
      if (rd < 3) { g.dot(cx, cy); continue }
      g.ring(cx, cy, rd, 2, DIM)
      for (let i = 0; i < p.spokes; i++) {
        const a = (frac(turn) + i / p.spokes) * TAU
        g.line(cx, cy, cx + Math.cos(a) * (rd - 1), cy + Math.sin(a) * (rd - 1))
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3 - frac(turn)) * TAU
        g.rect(Math.round(cx + Math.cos(a) * (rd - 5)) - 1, Math.round(cy + Math.sin(a) * (rd - 5)) - 1, 2, 2)
      }
      g.rect(cx - 2, cy - 2, 5, 5)
      g.dot(cx, cy, 0)
    }
  },
}

const DENSITY = [1.6, 0.9, 0.75, 0.55]
const sequencer = {
  id: 'sequencer', label: 'Sequencer',
  params: [K('steps', 'Steps', 4, 32, 1, 16), K('tracks', 'Tracks', 1, 12, 1, 4), K('fill', 'Fill', 0.05, 0.6, 0.05, 0.35), SPEED],
  draw(g, w, h, u, p, seed) {
    const cols = clamp(p.steps, 1, Math.max(1, Math.floor((w + 1) / 3))), rows = clamp(p.tracks, 1, Math.max(1, Math.floor((h + 1) / 3)))
    const cw = Math.floor((w + 1) / cols) - 1, ch = Math.floor((h + 1) / rows) - 1
    const x0 = Math.floor((w - cols * (cw + 1) + 1) / 2), y0 = Math.floor((h - rows * (ch + 1) + 1) / 2), step = Math.floor(u * p.speed * cols) % cols
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c * (cw + 1), y = y0 + r * (ch + 1), on = hash(seed, c, r) < p.fill * DENSITY[r % DENSITY.length], head = c === step
      if (on) { g.rect(x, y, cw, ch); if (head && cw > 2 && ch > 2) g.rect(x + 1, y + 1, cw - 2, ch - 2, 0) }
      else if (head) { g.rect(x, y, cw, ch, DIM); g.rect(x, y, 1, ch); g.rect(x + cw - 1, y, 1, ch) }
      else for (const [i, j] of [[0, 0], [cw - 1, 0], [0, ch - 1], [cw - 1, ch - 1]]) g.dot(x + i, y + j, DIM)
    }
  },
}

/* which of `n` even steps of the loop it is */
const stepOf = (u, n) => Math.floor(frac(u) * n) % n

const matrix = {
  id: 'matrix', label: 'Matrix',
  params: [K('cell', 'Cell', 2, 10, 1, 5), K('fill', 'Fill', 0.05, 0.8, 0.05, 0.3), SPEED],
  draw(g, w, h, u, p, seed) {
    const cell = clamp(p.cell, 1, Math.max(1, Math.min(w, h))), cols = Math.floor((w + 1) / cell), rows = Math.floor((h + 1) / cell)
    const x0 = Math.floor((w - cols * cell + 1) / 2), y0 = Math.floor((h - rows * cell + 1) / 2), now = stepOf(u, p.speed * 8)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const v = hash(seed + now * 131, c, r), x = x0 + c * cell, y = y0 + r * cell, size = Math.max(1, cell - 1)
      if (v < p.fill) g.rect(x, y, size, size)
      else if (v < p.fill * 1.6) g.rect(x, y, size, size, DIM)
      else g.dot(x, y, DIM)
    }
  },
}

const counter = {
  id: 'counter', label: 'Counter',
  params: [K('digits', 'Digits', 2, 10, 1, 6), T('clock', 'Clock', false), T('down', 'Count down', false), SPEED],
  draw(g, w, h, u, p, seed) {
    /* what fits: a digit is three wide and one apart, a clock's colon the same */
    const fits = Math.max(1, Math.floor((w + 1) / 4))
    let n = Math.min(p.digits, fits)
    if (p.clock) while (n > 2 && n + Math.ceil(n / 2) - 1 > fits) n--
    const ticks = p.speed * 8, tick = stepOf(u, ticks), from = Math.floor(hash(seed, 1) * 10 ** n)
    const count = from + (p.down ? ticks - tick : tick)
    let s = ''
    if (p.clock) {
      let left = count % 86400
      for (let i = 0; i < Math.ceil(n / 2); i++) { const base = i < 2 ? 60 : 100; s = String(left % base).padStart(2, '0') + (s && `:${s}`); left = Math.floor(left / base) }
    } else s = String(count % 10 ** n).padStart(n, '0')
    /* in a script: its own digits from the machine's font, each as large as its place, a clock's colon two dots */
    const place = Math.min(h, Math.floor(w / s.length))
    if (g.script?.ink(g.script.digits[0], Math.max(3, place - 1))) {
      const x0 = Math.floor((w - s.length * place) / 2), y0 = Math.floor((h - place) / 2), d = Math.max(1, Math.round(place / 8))
      ;[...s].forEach((c, i) => {
        const x = x0 + i * place, set = c === ':' ? null : g.script.ink(g.script.digits[c], Math.max(3, place - 1))
        if (set) g.stamp(set, x + ((place - set.w) >> 1), y0)
        else for (const f of [0.3, 0.7]) g.rect(x + ((place - d) >> 1), y0 + Math.round(place * f) - (d >> 1), d, d)
      })
      return
    }
    const k = Math.max(1, Math.min(Math.floor((w + 1) / (s.length * 4 - 1)), Math.floor(h / 5)))
    const x0 = Math.floor((w - (s.length * 4 - 1) * k) / 2), y0 = Math.floor((h - 5 * k) / 2)
    ;[...s].forEach((c, i) => letterRows(c).forEach((bits, j) => {
      for (let b = 0; b < 3; b++) {
        const on = (bits >> (2 - b)) & 1
        if (on || c !== ':') g.rect(x0 + (i * 4 + b) * k, y0 + j * k, k > 2 ? k - 1 : k, k > 2 ? k - 1 : k, on ? INK : DIM)
      }
    }))
  },
}

const bitmap = {
  id: 'bitmap', label: 'Bitmap',
  params: [S('style', 'Style', 'radial', [['radial', 'Radial'], ['spiral', 'Spiral'], ['eye', 'Eye'], ['burst', 'Burst']]), K('arms', 'Arms', 1, 16, 1, 6), K('rings', 'Rings', 1, 10, 1, 4), SPEED],
  draw(g, w, h, u, p, seed) {
    const R = Math.min(w, h) / 2, turn = Math.PI * (u * p.speed), at = hash(seed, 1) * Math.PI
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x - w / 2 + 0.5, dy = y - h / 2 + 0.5, r = Math.hypot(dx, dy) / R
      if (r > 1) continue
      const a = Math.atan2(dy, dx), arm = (k) => Math.abs(Math.cos(a * p.arms * k + turn + at))
      let v
      if (p.style === 'spiral') v = Math.abs(Math.sin(a * p.arms + r * p.rings * 2.5 - turn * 2 + at))
      else if (p.style === 'eye') v = r < 0.22 ? 3 : r < 0.62 ? 0.5 + 0.8 * Math.abs(Math.sin(a * p.arms + turn + at)) : Math.max(0, 1 - ((r - 0.62) / 0.38) * 1.2)
      else if (p.style === 'burst') v = 1.4 * Math.abs(Math.sin(r * p.rings * Math.PI - turn * 2)) * arm(0.5)
      else v = arm(1) * 0.65 + Math.abs(Math.sin(r * p.rings * Math.PI - turn)) * 0.35
      if (v * (1 - r * 0.65) > bayer(x, y)) g.dot(x, y)
    }
  },
}

const SIGNS = { mixed: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', hex: '0123456789ABCDEF', dna: 'ACGT' }
const code = {
  id: 'code', label: 'Code',
  params: [S('signs', 'Signs', 'mixed', [['mixed', 'Letters and digits'], ['letters', 'Letters'], ['hex', 'Hex'], ['dna', 'DNA']]), K('group', 'Group', 1, 8, 1, 3), T('scroll', 'Scroll', true), SPEED],
  draw(g, w, h, u, p, seed) {
    /* a sign's place: the pixel letters' 4 by 7, or the script's own, which also has the signs. A script that runs right
       to left starts its lines at the right */
    const by = g.script, cw = g.high === 5 ? 4 : g.high + 1, lh = g.high + 2
    const set = (by?.signs ?? SIGNS)[p.signs] ?? (by?.signs ?? SIGNS).mixed, cols = Math.max(1, Math.floor((w + 1) / cw)), rows = Math.max(1, Math.floor((h + 2) / lh))
    const lines = p.speed * 16, now = stepOf(u, lines), y0 = Math.floor((h - rows * lh + 2) / 2)
    for (let r = 0; r < rows; r++) {
      const line = p.scroll ? (r + now) % lines : r, roll = p.scroll ? 0 : now
      for (let c = 0; c < cols; c++) {
        const gap = c % (p.group + 1) === p.group, word = Math.floor(c / (p.group + 1)), x = by?.rtl ? w - (c + 1) * cw + 1 : c * cw, y = y0 + r * lh
        if (gap) { if (c < cols - 1) g.dot(x + ((cw - 1) >> 1), y + lh - 3, DIM); continue }
        const sign = set[Math.floor(hash(seed + line * 57 + roll * 7919, c, 3) * set.length)]
        g.text(sign, x + ((cw - 1 - g.wide(sign)) >> 1), y, hash(seed + line * 57, word, 5) < 0.3 ? DIM : INK)
      }
    }
  },
}

const progress = {
  id: 'progress', label: 'Progress',
  params: [K('rows', 'Rows', 1, 8, 1, 3), K('marks', 'Marks', 1, 8, 1, 4), SPEED],
  draw(g, w, h, u, p, seed) {
    const n = clamp(p.rows, 1, Math.max(1, Math.floor((h + 2) / 5))), rh = Math.floor((h + 2) / n) - 2, y0 = Math.floor((h - n * (rh + 2) + 2) / 2)
    for (let r = 0; r < n; r++) {
      const y = y0 + r * (rh + 2), end = Math.floor(frac(u * p.speed * (1 + (r % 3)) + (r ? hash(seed, r) : 0)) * w), pad = rh > 4 ? 2 : 0
      for (let x = 0; x < w; x += 4) g.dot(x, y + (rh >> 1), DIM)
      g.rect(0, y + pad, end, rh - pad * 2)
      for (let i = 1; i < p.marks; i++) { const x = Math.round((i / p.marks) * w); g.rect(x, y, 1, rh, x < end ? 0 : INK) }
      g.rect(end, y, 1, rh)
    }
  },
}

const helix = {
  id: 'helix', label: 'Helix',
  params: [K('turns', 'Turns', 0.5, 6, 0.5, 2.5), K('dots', 'Dots', 8, 96, 1, 64), K('rungs', 'Rungs', 0, 12, 1, 5), SPEED],
  draw(g, w, h, u, p, seed) {
    /* it stands along the longer side; `at` turns the place for a wide slot */
    const wide = w > h, long = wide ? w : h, half = Math.floor((wide ? h : w) / 2), R = Math.min(half - 2, long * 0.3)
    const at = (a, b) => (wide ? [b, a] : [a, b]), turn = u * p.speed + hash(seed, 1)
    const beads = Array.from({ length: p.dots }, (_, i) => {
      const f = p.dots > 1 ? i / (p.dots - 1) : 0, a = (f * p.turns + turn) * TAU
      return { along: Math.round(2 + f * (long - 5)), off: Math.sin(a) * R, near: Math.cos(a) }
    })
    for (const front of [false, true]) {
      /* a rung goes through the middle: its near half is ink, its far half dim */
      if (p.rungs) beads.forEach((b, i) => {
        if (i % p.rungs) return
        const side = b.near > 0 === front ? 1 : -1
        g.line(...at(half, b.along), ...at(half + b.off * side, b.along), front ? INK : DIM)
      })
      for (const b of beads) for (const side of [1, -1]) {
        if (b.near * side > 0 !== front) continue
        const size = b.near * side > 0.2 ? 2 : 1, [x, y] = at(half + b.off * side, b.along)
        g.rect(Math.round(x) - size + 1, Math.round(y) - size + 1, size, size, front ? INK : DIM)
      }
    }
  },
}

/* the seven bodies: a point for each place (a, b) of a sheet, beating with `t`, a whole number of turns a loop. `reach` is
   how far each goes sideways and up, perspective and all, so it fills its slot */
const { sin, cos, abs, max, pow, PI, floor } = Math
const BODIES = {
  manta: { label: 'Manta', reach: [1.75, 1.05], at(a, b, t, amp) {
    const U = a * 2 - 1, V = b * 2 - 1
    return [U * 1.35, sin(t + U * PI * 0.2) * pow(abs(U), 1.3) * amp + pow(max(0, 1 - U * U * 0.55 - V * V * 0.9), 0.5) * 0.18, V * 0.65]
  } },
  whale: { label: 'Whale', reach: [2.7, 1.1], at(a, b, t, amp) {
    const U = a * 2 - 1, thick = pow(max(0, 1 - U * U), 0.55) * 0.42, tail = max(0, (U - 0.55) / 0.45)
    return [U * 2.1, (b * 2 - 1) * thick + sin(t) * amp * tail * tail * 1.2, cos(b * PI) * thick]
  } },
  wing: { label: 'Wing', reach: [1.85, 1.05], at(a, b, t, amp) {
    const U = a * 2 - 1, V = b * 2 - 1
    return [U * 1.4, sin(t + U * PI * 0.35) * abs(U) * amp + pow(max(0, 1 - V * V * 0.7), 0.6) * 0.08, V * 0.95 - 0.1]
  } },
  blob: { label: 'Blob', reach: [1.5, 1.4], at(a, b, t, amp) {
    const r = 1 + sin(a * 4 * PI + t * 2) * 0.12 + sin(b * 3 * PI + t) * 0.1 + sin(a * 2 * PI + b * 5 - t) * 0.15 * amp
    return [r * sin(b * PI) * cos(a * TAU), r * cos(b * PI), r * sin(b * PI) * sin(a * TAU)]
  } },
  torus: { label: 'Torus', reach: [2.0, 1.35], at(a, b) {
    const r = 1.15 + 0.42 * cos(b * TAU)
    return [r * cos(a * TAU), 0.42 * sin(b * TAU), r * sin(a * TAU)]
  } },
  core: { label: 'Core', reach: [1.7, 1.1], at(a, b, t, amp) {
    const U = a * 2 - 1, V = b * 2 - 1, shell = pow(pow(U, 4) + pow(V, 4), 0.25) || 1, x = U / shell, z = V / shell
    const r = 1 + max(0, cos(Math.atan2(z, x) * 4)) * 0.35 + sin(t) * 0.12 * amp
    return [x * r, max(0, 1 - U * U - V * V) * 0.35 * (b < 0.5 ? 1 : -1), z * r]
  } },
  squid: { label: 'Squid', reach: [1.6, 1.5], at(a, b, t, amp) {
    const i = Math.min(7, floor(a * 8)), way = (i / 8) * TAU, long = b * 2, curl = sin(b * PI * 2.5 + t + i * 0.8) * amp * b * 0.9
    const r = 0.25 + long * 0.35 + (b < 0.15 ? (0.15 - b) * 1.2 : 0)
    return [cos(way) * r - sin(way) * curl, 1 - long, sin(way) * r + cos(way) * curl]
  } },
}
const CAMERA = 4.2
const creature = {
  id: 'creature', label: 'Creature',
  params: [
    S('body', 'Body', 'manta', Object.entries(BODIES).map(([id, b]) => [id, b.label])),
    K('points', 'Points', 10, 48, 1, 30), K('beat', 'Beat', 0, 12, 1, 5), K('swing', 'Swing', 0, 1, 0.05, 0.4),
    T('tumble', 'Tumble', false), T('heart', 'Heart', false), SPEED,
  ],
  draw(g, w, h, u, p, seed) {
    const body = BODIES[p.body] ?? BODIES.manta, k = Math.min(w / 2 / body.reach[0], h / 2 / body.reach[1])
    const turn = (u * p.speed + hash(seed, 1)) * TAU, tilt = p.tumble ? sin(u * TAU) * 0.45 - 0.55 : -0.5, beat = u * p.beat * TAU
    const cy = cos(turn), sy = sin(turn), cx = cos(tilt), sx = sin(tilt), pts = []
    const put = ([x, y, z]) => {
      const far = x * sy + z * cy, deep = y * sx + far * cx, s = (CAMERA / (CAMERA + deep)) * k
      pts.push([w / 2 + (x * cy - z * sy) * s, h / 2 + (y * cx - far * sx) * s, deep])
    }
    const n = p.points
    for (let i = 0; i < n * n; i++) put(body.at((i % n) / (n - 1), floor(i / n) / (n - 1), beat, p.swing))
    if (p.heart) for (let i = 0; i < 196; i++) {
      const a = ((i % 14) / 14) * TAU, b = (floor(i / 14) / 13) * PI
      put([0.35 * sin(b) * cos(a), 0.35 * cos(b), 0.35 * sin(b) * sin(a)])
    }
    const near = Math.min(...pts.map((q) => q[2])), edge = near + (Math.max(...pts.map((q) => q[2])) - near) * 0.45
    for (const [x, y, d] of pts) if (d > edge) g.dot(x, y, DIM)
    for (const [x, y, d] of pts) if (d <= edge) g.dot(x, y)
  },
}

export const WIDGETS = [radar, spectrum, gauge, waveform, levels, map, reel, sequencer, matrix, counter, bitmap, code, progress, helix, creature]
export const widgetById = (id) => WIDGETS.find((w) => w.id === id) ?? WIDGETS[0]
export const widgetParams = (id, params) => ({ ...Object.fromEntries(widgetById(id).params.map((p) => [p.key, p.default])), ...params })
