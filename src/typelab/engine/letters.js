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

/* The dot of i and j, over the stem at x. */
function dot(x, p, m) {
  const d = m.W * 1.2, r = d / 4
  const cy = m.xh + Math.max(60, (p.ascender - m.xh) * 0.3) + d / 2
  return { closed: true, knots: [0, 90, 180, 270].map((a) => ({ x: x + r * Math.cos((a * Math.PI) / 180), y: cy + r * Math.sin((a * Math.PI) / 180), type: 'g4', w: d / 2 })) }
}

/* A straight line through corner knots; a knot given `bevel` turns with a cut instead of the miter's spike (v w y z). */
const line = (pts) => ({ closed: false, knots: pts.map(([x, y, bevel]) => ({ x, y, type: 'corner', ...(bevel ? { join: 'bevel' } : {}) })) })

const vee = (pts, m) => { const st = line(pts); return { ...st, knots: st.knots.map((q) => (q.join ? { ...q, w: m.W } : q)) } }

/* A stem that runs into a hook at its foot (j, t, the tail of g): straight from (x, y0) to (x, y1), then round to a
 * terminal dx along (negative: to the left), the bottom of the turn at yb. */
function hookFoot(x, y0, y1, dx, yb, ty, m) {
  return {
    closed: false,
    knots: [k(x, y0, 'corner'), k(x, y1, 'right'), k(x + dx * 0.5, yb + m.hair / 2), k(x + dx, ty, 'open_end')],
  }
}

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
  /* Dylgjur's h (plan 87 2.2): the stroke leaves the stem at arch height, swings down into a bowl under the x-height's
   * middle and climbs as a straight leg to the ascender */
  h: (p) => {
    const m = measures(p)
    const sx = m.W / 2, span = m.W + m.counter
    const leave = { x: sx, y: m.xh * p.arch, type: 'open', w: m.hair * 1.1 }
    const floor = k(sx + span * (0.48 + 0.08 * p.roundness), m.xh * 0.42)
    const fall = { ...k(sx + m.W / 2 + (floor.x - sx - m.W / 2) * 0.15, leave.y - (leave.y - floor.y) * 0.5), w: (m.W + m.hair) / 2 }
    return { strokes: [stem(sx, 0, p.ascender), { closed: false, knots: [leave, fall, floor, k(sx + span * 0.77, m.xh * 0.62, 'left'), k(sx + span, p.ascender, 'open_end')] }] }
  },
  o: (p) => {
    const m = measures(p)
    const rx = (m.counter * 1.08 + m.W) / 2
    const ry = (m.xh + 2 * m.over - m.hair) / 2
    return { strokes: [bowl(m.W / 2 + rx, m.xh / 2, rx, ry, p)] }
  },
  /* Dylgjur's l (plan 87 2.2): a stem to the x-height that leans back and curls over to the right at the top, its
   * terminal cut as wide as the stem */
  l: (p) => {
    const m = measures(p)
    const sx = m.W / 2, top = p.ascender - m.hair / 2, rise = p.ascender - m.xh
    return {
      strokes: [{
        closed: false,
        knots: [k(sx, 0, 'corner'), k(sx, m.xh, 'right'), k(sx - m.W * 0.12, m.xh + rise * 0.5), k(sx + m.W * 0.6, top), { x: sx + m.W + m.counter * 0.3, y: top - m.hair, type: 'open_end', w: m.W }],
      }],
    }
  },
  i: (p) => {
    const m = measures(p)
    return { strokes: [stem(m.W / 2, 0, m.xh), dot(m.W / 2, p, m)] }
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
  /* Dylgjur's e (plan 87 2.2): one line that starts and ends at the swash's hairpin. Out to the shoulder (the aperture
   * sets how high it sits), over the top, down the left, round the bottom and up the right to where it turns, and back
   * in along the swash; the shoulder and the turn take their own widths, so the swash stays a hairline */
  e: (p) => {
    const m = measures(p)
    const { rx, ry, cy } = bowlMeasure(p, m, 1)
    const cx = m.W / 2 + rx
    const by = m.xh * 0.42
    const at = (deg, type = 'g4') => ({ ...bowlPoint(cx, cy, rx, ry, (deg * Math.PI) / 180, p), type })
    const turn = Math.asin(Math.max(-1, Math.min(1, (by - cy) / ry))) * (180 / Math.PI)
    const pin = (type) => ({ x: cx - rx * 0.15, y: by, type, w: m.hair })
    const knots = [pin('open'), { ...at(apertureAngle(p) * 0.5), w: (m.W + m.hair) / 2 }, ...[90, 135, 180, -135, -90, -45].map((a) => at(a)), { ...at(turn, 'corner'), w: m.hair }, pin('open_end')]
    return { strokes: [{ closed: false, knots }] }
  },

  /* plan 87 1.1: the rest of the lowercase, from the same parts */
  a: (p) => {
    const m = measures(p)
    const rx = m.W / 2 + m.counter * 0.95 + m.W
    const top = m.xh + m.over - m.hair / 2
    const hook = { closed: false, knots: [k(m.W / 2 + m.counter * 0.12, m.xh * (0.9 - 0.25 * p.aperture), 'open'), k((m.W / 2 + rx) / 2, top), k(rx, m.xh * 0.62, 'left'), k(rx, 0, 'open_end')] }
    const bTop = m.xh * 0.56, bBot = -m.over + m.hair / 2
    return { strokes: [hook, bowl((m.W / 2 + rx) / 2, (bTop + bBot) / 2, (rx - m.W / 2) / 2, (bTop - bBot) / 2, p)] }
  },
  f: (p) => {
    const m = measures(p)
    const sx = m.W / 2 + m.counter * 0.3, top = p.ascender - m.hair / 2
    const body = { closed: false, knots: [k(sx, 0, 'corner'), k(sx, p.ascender * 0.72, 'right'), k(sx + m.counter * 0.35, top), k(sx + m.counter * 0.7, p.ascender - (p.ascender - m.xh) * 0.3, 'open_end')] }
    return { strokes: [body, line([[sx - m.counter * 0.3, m.xh - m.hair / 2], [sx + m.counter * 0.45, m.xh - m.hair / 2]])] }
  },
  g: (p) => {
    const m = measures(p)
    const { rx, ry, cy } = bowlMeasure(p, m, 1)
    const cx = m.W / 2 + rx
    return { strokes: [bowl(cx, cy, rx, ry, p), hookFoot(cx + rx, m.xh, p.descender * 0.45, -rx * 1.7, p.descender, p.descender * 0.6, m)] }
  },
  j: (p) => {
    const m = measures(p)
    const sx = m.W / 2 + m.counter * 0.45
    return { strokes: [hookFoot(sx, m.xh, p.descender * 0.45, -m.counter * 0.6, p.descender, p.descender * 0.65, m), dot(sx, p, m)] }
  },
  k: (p) => {
    const m = measures(p)
    const sx = m.W / 2, rx = sx + m.W + m.counter * 0.8
    const jx = sx + m.W / 2, jy = m.xh * 0.38
    return { strokes: [stem(sx, 0, p.ascender), line([[rx, m.xh], [jx, jy]]), line([[jx + (rx - jx) * 0.3, jy + (m.xh - jy) * 0.3], [rx + m.W * 0.2, 0]])] }
  },
  r: (p) => {
    const m = measures(p)
    const sx = m.W / 2, span = m.W + m.counter * 0.7
    const top = m.xh + m.over - m.hair / 2
    return { strokes: [stem(sx, 0, m.xh), { closed: false, knots: [{ x: sx, y: m.xh * p.arch, type: 'open', w: m.hair * 1.1 }, k(sx + span * 0.5, top), k(sx + span, m.xh * (0.85 - 0.15 * p.aperture), 'open_end')] }] }
  },
  s: (p) => {
    const m = measures(p)
    const rx = (m.counter * 0.8 + m.W) / 2, cx = m.W / 2 + rx
    const top = m.xh + m.over - m.hair / 2, bot = -m.over + m.hair / 2
    const end = 0.1 + 0.15 * p.aperture
    return { strokes: [{ closed: false, knots: [
      k(cx + rx * 0.9, m.xh * (1 - end), 'open'), k(cx, top), k(cx - rx * 0.85, m.xh * 0.74),
      k(cx, m.xh * 0.5), k(cx + rx * 0.85, m.xh * 0.26), k(cx, bot), k(cx - rx * 0.9, m.xh * end, 'open_end'),
    ] }] }
  },
  t: (p) => {
    const m = measures(p)
    const sx = m.W / 2 + m.counter * 0.3
    const body = hookFoot(sx, m.xh + (p.ascender - m.xh) * 0.5, m.xh * 0.25, m.counter * 0.5, -m.over, m.xh * 0.15, m)
    return { strokes: [body, line([[sx - m.counter * 0.3, m.xh - m.hair / 2], [sx + m.counter * 0.45, m.xh - m.hair / 2]])] }
  },
  /* v and w: the turns at the foot (and w's middle) take the stem's width and a bevel */
  v: (p) => {
    const m = measures(p)
    const x0 = m.W / 2, span = m.counter * 1.05 + m.W
    return { strokes: [vee([[x0, m.xh], [x0 + span / 2, 0, true], [x0 + span, m.xh]], m)] }
  },
  w: (p) => {
    const m = measures(p)
    const x0 = m.W / 2, s = (m.counter * 0.75 + m.W) / 2
    return { strokes: [vee([[x0, m.xh], [x0 + s, 0, true], [x0 + 2 * s, m.xh * 0.85, true], [x0 + 3 * s, 0, true], [x0 + 4 * s, m.xh]], m)] }
  },
  x: (p) => {
    const m = measures(p)
    const x0 = m.W / 2, span = m.counter * 0.95 + m.W
    return { strokes: [line([[x0, m.xh], [x0 + span, 0]]), line([[x0 + span, m.xh], [x0, 0]])] }
  },
  y: (p) => {
    const m = measures(p)
    const x0 = m.W / 2, span = m.counter * 1.05 + m.W, mid = x0 + span / 2
    const slope = span / 2 / m.xh
    const tail = { closed: false, knots: [k(x0 + span, m.xh, 'corner'), k(mid, 0, 'right'), k(mid + p.descender * slope * 0.85, p.descender * 0.75), k(mid - m.counter * 0.5, p.descender + m.hair / 2, 'open_end')] }
    return { strokes: [tail, line([[x0, m.xh], [mid, 0]])] }
  },
  z: (p) => {
    const m = measures(p)
    const x0 = m.W / 2, span = m.counter * 0.85 + m.W, t = m.xh - m.hair / 2, b = m.hair / 2
    return { strokes: [line([[x0, t], [x0 + span, t, true], [x0, b, true], [x0 + span, b]])] }
  },
}
