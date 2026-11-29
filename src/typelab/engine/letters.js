/* Letter skeletons from parameters, font units, y up, origin at the
 * left edge of the ink (side-bearings are added by the engine).
 * Each letter returns { strokes: [{ knots, closed }] }. */

const k = (x, y, type = 'g4') => ({ x, y, type })

/* Shared measures for the lowercase. */
export function measures(p) {
  const W = p.weight
  const hair = Math.max(8, W * (1 - p.contrast))
  const counter = 300 * p.width
  return { W, hair, counter, over: p.overshoot, xh: p.xHeight }
}

const stem = (x, y0, y1) => ({ knots: [k(x, y0, 'corner'), k(x, y1, 'corner')], closed: false })

/* The n-arch: springs thin from the stem at arch height, over the top,
 * into the right leg — a straight tail down to the baseline ('left' knot = curve → line). */
function archStroke(sx, rx, p, m) {
  const top = m.xh + m.over - m.hair / 2
  const span = rx - sx
  const shoulder = Math.max(m.xh * 0.35, top - span * (0.3 + 0.35 * p.roundness))
  return {
    knots: [
      { x: sx, y: m.xh * p.arch, type: 'open', w: m.hair * 1.1 },
      k(sx + span * (0.46 + 0.1 * p.roundness), top),
      k(rx, shoulder, 'left'),
      k(rx, 0, 'open_end'),
    ],
    closed: false,
  }
}

function bowl(cx, cy, rx, ry, p) {
  const d = 0.7071 + (1 - p.roundness) * 0.2
  return {
    knots: [
      k(cx, cy + ry), k(cx - rx * d, cy + ry * d), k(cx - rx, cy), k(cx - rx * d, cy - ry * d),
      k(cx, cy - ry), k(cx + rx * d, cy - ry * d), k(cx + rx, cy), k(cx + rx * d, cy + ry * d),
    ],
    closed: true,
  }
}

/* A point on the bowl's centre line at angle a (radians, 0 = right, CCW);
 * roundness 1 = ellipse, 0 = squarer (superellipse). */
function bowlPoint(cx, cy, rx, ry, a, p) {
  const e = 2 / (2 + (1 - p.roundness) * 2.5)
  const c = Math.cos(a), s = Math.sin(a)
  return { x: cx + rx * Math.sign(c) * Math.abs(c) ** e, y: cy + ry * Math.sign(s) * Math.abs(s) ** e }
}

/* The bowl every round letter shares, centred on the x-height. */
function bowlMeasure(p, m, scale = 1.08) {
  const rx = (m.counter * scale + m.W) / 2
  return { rx, ry: (m.xh + 2 * m.over - m.hair) / 2, cy: m.xh / 2 }
}

/* An open bowl from angle a0 round to a1 (CCW, degrees) — c's and e's body. */
function openBowl(cx, cy, rx, ry, a0, a1, p) {
  const angles = [a0]
  for (let a = Math.ceil(a0 / 45) * 45; a < a1; a += 45) if (a - a0 > 12 && a1 - a > 12) angles.push(a)
  angles.push(a1)
  return {
    knots: angles.map((a, i) => ({ ...bowlPoint(cx, cy, rx, ry, (a * Math.PI) / 180, p), type: i === 0 ? 'open' : i === angles.length - 1 ? 'open_end' : 'g4' })),
    closed: false,
  }
}

/* Aperture: how far round from the right the terminals sit (degrees above/below horizontal). */
const apertureAngle = (p) => 18 + p.aperture * 62

/* 180° turn of a stroke about the x-height's centre — u is a rotated n. */
const rotate = (strokes, cx, cy) => strokes.map((st) => ({ ...st, knots: st.knots.map((q) => ({ ...q, x: 2 * cx - q.x, y: 2 * cy - q.y })) }))

/* Stem + bowl letters: the stem on the left (b p) or the right (d q). */
function stemBowl(p, side, y0, y1) {
  const m = measures(p)
  const { rx, ry, cy } = bowlMeasure(p, m, 1)
  const sx = m.W / 2
  if (side === 'left') return { strokes: [stem(sx, y0, y1), bowl(sx + rx, cy, rx, ry, p)] }
  const cx = m.W / 2 + rx
  return { strokes: [bowl(cx, cy, rx, ry, p), stem(cx + rx, y0, y1)] }
}

export const LETTERS = {
  n: (p) => {
    const m = measures(p)
    const sx = m.W / 2, rx = m.W + m.counter + m.W / 2
    return { strokes: [stem(sx, 0, m.xh), archStroke(sx, rx, p, m)] }
  },
  h: (p) => {
    const m = measures(p)
    const sx = m.W / 2, rx = m.W + m.counter + m.W / 2
    return { strokes: [stem(sx, 0, p.ascender), archStroke(sx, rx, p, m)] }
  },
  o: (p) => {
    const m = measures(p)
    const rx = (m.counter * 1.08 + m.W) / 2
    const ry = (m.xh + 2 * m.over - m.hair) / 2
    return { strokes: [bowl(m.W / 2 + rx, m.xh / 2, rx, ry, p)] }
  },
  l: (p) => ({ strokes: [stem(p.weight / 2, 0, p.ascender)] }),
  i: (p) => {
    const m = measures(p)
    const d = m.W * 1.2, r = d / 4
    const cy = m.xh + Math.max(60, (p.ascender - m.xh) * 0.3) + d / 2
    const dot = { closed: true, knots: [0, 90, 180, 270].map((a) => ({ x: m.W / 2 + r * Math.cos((a * Math.PI) / 180), y: cy + r * Math.sin((a * Math.PI) / 180), type: 'g4', w: d / 2 })) }
    return { strokes: [stem(m.W / 2, 0, m.xh), dot] }
  },
  m: (p) => {
    const m = measures(p)
    const narrow = { ...m, counter: m.counter * 0.78 }
    const sx = m.W / 2, mx = sx + m.W + narrow.counter, rx = mx + m.W + narrow.counter
    return { strokes: [stem(sx, 0, m.xh), archStroke(sx, mx, p, narrow), archStroke(mx, rx, p, narrow)] }
  },
  u: (p) => {
    const m = measures(p)
    const sx = m.W / 2, rx = m.W + m.counter + m.W / 2
    return { strokes: rotate([stem(sx, 0, m.xh), archStroke(sx, rx, p, m)], (sx + rx) / 2, m.xh / 2) }
  },
  b: (p) => stemBowl(p, 'left', 0, p.ascender),
  p: (p) => stemBowl(p, 'left', p.descender, p.xHeight),
  d: (p) => stemBowl(p, 'right', 0, p.ascender),
  q: (p) => stemBowl(p, 'right', p.descender, p.xHeight),
  c: (p) => {
    const m = measures(p)
    const { rx, ry, cy } = bowlMeasure(p, m)
    const a = apertureAngle(p)
    return { strokes: [openBowl(m.W / 2 + rx, cy, rx, ry, a, 360 - a, p)] }
  },
  e: (p) => {
    const m = measures(p)
    const { rx, ry, cy } = bowlMeasure(p, m)
    const cx = m.W / 2 + rx
    const by = m.xh * 0.52
    const a = apertureAngle(p) * 0.8
    const right = bowlPoint(cx, cy, rx, ry, Math.asin(Math.max(-1, Math.min(1, (by - cy) / ry))), p)
    const body = openBowl(cx, cy, rx, ry, 10, 360 - a, p)
    body.knots[0] = { x: right.x, y: by, type: 'open' }
    const bar = { closed: false, knots: [{ x: cx - rx, y: by, type: 'corner', w: m.hair }, { x: right.x, y: by, type: 'corner', w: m.hair }] }
    return { strokes: [bar, body] }
  },
}
