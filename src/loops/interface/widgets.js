import { TAU, clamp } from '../../editor/lib/util.js'
import { DIM, INK, bayer, frac, hash, level, osc, peak, textWidth } from './pixels.js'

// The interface board's widgets, drawn again from kol-lofi-ani's pixel screens (src/synth/widgets). Each is
// `draw(g, w, h, u, p, seed)`: a pure function of the time in the loop, the slot's size in pixels, its own knobs and its
// seed. Everything that moves turns a whole number of times a loop, so the last frame meets the first.
const K = (key, label, min, max, step, def) => ({ key, label, type: 'range', min, max, step, default: def, animatable: false })
const T = (key, label, def) => ({ key, label, type: 'toggle', default: def })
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
    if (p.number && rd > 12) {
      const s = String(Math.round(v * 99)).padStart(2, '0')
      const y = cy + Math.round(rd * 0.45)
      g.rect(cx - (textWidth(s) >> 1) - 1, y - 1, textWidth(s) + 2, 7, 0)
      g.text(s, cx - (textWidth(s) >> 1), y)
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
      if (rd < 3) continue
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

export const WIDGETS = [radar, spectrum, gauge, waveform, levels, map, reel, sequencer]
export const widgetById = (id) => WIDGETS.find((w) => w.id === id) ?? WIDGETS[0]
export const widgetParams = (id, params) => ({ ...Object.fromEntries(widgetById(id).params.map((p) => [p.key, p.default])), ...params })
