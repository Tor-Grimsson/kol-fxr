import { createNoise2D, createNoise4D } from 'simplex-noise'
import { TAU } from '../../editor/lib/util.js'

/**
 * fieldCore — ONE vector field the flow loops share (plan 37 § 6.2, lobby
 * `effects-intake-motion-references-2026-10`). A field is a list of COMPONENTS summed at a point;
 * two renderers sit on top: a streamline integrator and a glyph instancer.
 *
 *   const f = [uniform(1, 0), cylinder(x, y, r, 1), charge(x, y, +1)]
 *   const [vx, vy] = sample(f, x, y)
 *
 * Components are plain `(x, y) => [vx, vy]` functions, so a loop builds its field per frame from u
 * (moving obstacles on closed paths) and stays a pure function of u — seamless and scrubbable.
 * `penrose/protos/07-flow-field` reads its angle field through `noiseAngle` here.
 */

/* ── components ─────────────────────────────────────────────────────────── */

export const uniform = (vx, vy) => fast(() => [vx, vy], () => { VX += vx; VY += vy })

/* a whirl around (cx, cy); `fall` softens the core so the centre is not a singularity */
export const vortex = (cx, cy, k, fall = 40) => (x, y) => {
  const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy + fall * fall
  return [(-dy * k * fall) / r2, (dx * k * fall) / r2]
}

/* A component's fast form (plan 105 3.3): `add(x, y)` adds its vector to the running sum VX, VY with no array made. A frame of
   streamlines samples the field some 800 000 times, and the arrays were most of its time. */
let VX = 0, VY = 0
const fast = (c, add) => Object.assign(c, { add })

/* a source (q > 0) or sink (q < 0) */
export const sourceSink = (cx, cy, q, fall = 20) => (x, y) => {
  const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy + fall * fall
  return [(q * dx * fall) / r2, (q * dy * fall) / r2]
}

/* a 2D point charge — field lines run + → −; strength falls as 1/r */
export const charge = (cx, cy, q, soft = 4) => fast((x, y) => {
  const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy + soft * soft
  return [(q * dx) / r2, (q * dy) / r2]
}, (x, y) => {
  const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy + soft * soft
  VX += (q * dx) / r2; VY += (q * dy) / r2
})

/* a cylinder of radius R in a uniform stream U along +x — the potential-flow DOUBLET only; add
   `uniform(U, 0)` once for the stream. Inside the cylinder the field is zeroed. */
export const cylinder = (cx, cy, R, U = 1) => fast((x, y) => {
  const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy
  if (r2 < R * R) return [-U, 0]
  const r4 = r2 * r2, k = U * R * R
  return [-k * (dx * dx - dy * dy) / r4, -k * (2 * dx * dy) / r4]
}, (x, y) => {
  const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy
  if (r2 < R * R) { VX -= U; return }
  const r4 = r2 * r2, k = U * R * R
  VX += -k * (dx * dx - dy * dy) / r4; VY += -k * (2 * dx * dy) / r4
})

/* seeded simplex noise as a direction field, looping in u: the noise is sampled on a circle in its
   3rd/4th dimensions, so u = 0 and u = 1 are the same field */
export function noiseFlow(rng, scale, strength = 1) {
  const n4 = createNoise4D(rng)
  return (u) => (x, y) => {
    const a = n4(x * scale, y * scale, Math.cos(u * TAU) * 0.6, Math.sin(u * TAU) * 0.6) * TAU
    return [Math.cos(a) * strength, Math.sin(a) * strength]
  }
}

/* the still angle field 07-flow-field steers by — same rng draw, same values as its own copy had */
export function noiseAngle(rng, scale) {
  const n2 = createNoise2D(rng)
  return (x, y) => n2(x * scale, y * scale) * TAU
}

export function sample(field, x, y) {
  sum(field, x, y)
  return [VX, VY]
}
function sum(field, x, y) {
  VX = 0; VY = 0
  for (let i = 0; i < field.length; i++) {
    const c = field[i]
    if (c.add) c.add(x, y)
    else { const v = c(x, y); VX += v[0]; VY += v[1] }
  }
}

/* ── renderer 1: streamlines (RK4 on the normalised direction, fixed arc step) ─────────────────── */

/* the unit direction at a point, left in VX, VY; false where the field stalls */
const dir = (field, x, y) => {
  sum(field, x, y)
  const m = Math.sqrt(VX * VX + VY * VY)
  if (m < 1e-9) return false
  VX /= m; VY /= m
  return true
}

/**
 * Trace one streamline from (x, y). Stops at the frame edge, a stall, `maxSteps`, or when
 * `stop(x, y)` says so (a sink reached, an obstacle hit). `sign` −1 traces upstream.
 */
export function streamline(field, x, y, { step = 2, maxSteps = 600, w, h, stop, sign = 1 } = {}) {
  const pts = [[x, y]]
  for (let i = 0; i < maxSteps; i++) {
    if (!dir(field, x, y)) break
    const ax = VX, ay = VY
    if (!dir(field, x + sign * ax * step / 2, y + sign * ay * step / 2)) break
    const bx = VX, by = VY
    if (!dir(field, x + sign * bx * step / 2, y + sign * by * step / 2)) break
    const cx = VX, cy = VY
    if (!dir(field, x + sign * cx * step, y + sign * cy * step)) break
    x += sign * step * (ax + 2 * bx + 2 * cx + VX) / 6
    y += sign * step * (ay + 2 * by + 2 * cy + VY) / 6
    if (w != null && (x < -step || y < -step || x > w + step || y > h + step)) break
    pts.push([x, y])
    if (stop?.(x, y)) break
  }
  return pts
}

export function strokeLine(ctx, pts) {
  if (pts.length < 2) return
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
  ctx.stroke()
}

/* an arrowhead at a line's fraction t, pointing downstream */
export function arrowAt(ctx, pts, t, size) {
  if (pts.length < 3) return
  const i = Math.max(1, Math.min(pts.length - 1, Math.floor(pts.length * t)))
  const [x, y] = pts[i], [px, py] = pts[i - 1]
  const a = Math.atan2(y - py, x - px)
  ctx.beginPath()
  ctx.moveTo(x + Math.cos(a) * size, y + Math.sin(a) * size)
  ctx.lineTo(x + Math.cos(a + 2.5) * size, y + Math.sin(a + 2.5) * size)
  ctx.lineTo(x + Math.cos(a - 2.5) * size, y + Math.sin(a - 2.5) * size)
  ctx.closePath()
  ctx.fill()
}

/* ── renderer 2: glyph instancer — one glyph per grid cell, turned to the field, sized by its strength ── */

/* THE GLYPH, DRAWN ONCE (plan 105 3.3). Each of some 2 000 marks a frame is its own size, angle and colour, so as text each
   was rasterised alone, on every frame: 75 to 540 ms. Now the glyph is drawn once in 64 colours at sizes a tenth apart, and
   each mark is the one twice its size, turned and halved: a mark is some 5 px, and resampled at its own size it blurs. */
const SHADES = 64
const sheets = new Map()
function sheetOf({ glyph, font, top, colorAt, colors }) {
  const key = `${glyph}|${font}|${top}|${colors}|${document.fonts?.check?.(`16px ${font}`, glyph) ?? ''}`
  const hit = sheets.get(key)
  if (hit) return hit
  const probe = document.createElement('canvas').getContext('2d')
  const levels = []
  for (let px = top; levels.length < 20 && px >= 3; px /= 1.1) {
    probe.font = `${px}px ${font}`; probe.textAlign = 'center'; probe.textBaseline = 'middle'
    const b = probe.measureText(glyph)
    const half = Math.ceil(Math.max(b.actualBoundingBoxLeft, b.actualBoundingBoxRight, b.actualBoundingBoxAscent, b.actualBoundingBoxDescent)) + 2, side = half * 2
    const cv = Object.assign(document.createElement('canvas'), { width: side * 8, height: side * (SHADES / 8) }), g = cv.getContext('2d')
    g.font = probe.font; g.textAlign = 'center'; g.textBaseline = 'middle'
    for (let i = 0; i < SHADES; i++) { g.fillStyle = colorAt(i / (SHADES - 1)); g.fillText(glyph, (i % 8) * side + half, Math.floor(i / 8) * side + half) }
    levels.push({ px, side, cv })
  }
  sheets.set(key, levels)
  if (sheets.size > 6) sheets.delete(sheets.keys().next().value)
  return levels
}

/* `colors` names the ramp `colorAt` draws, for the sheet's key */
export function instanceGlyphs(ctx, field, { w, h, cols, glyph, font, size, scaleBy = 0, colorAt, colors }) {
  const cell = w / cols
  const rows = Math.ceil(h / cell)
  const t = ctx.getTransform?.(), scale = t ? Math.hypot(t.a, t.b) || 1 : 1
  const levels = sheetOf({ glyph, font, top: Math.max(8, Math.ceil(2 * size * cell * scale)), colorAt, colors })
  if (!levels.length || !String(glyph).trim()) return
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * cell, y = (j + 0.5) * cell
      sum(field, x, y)
      const vx = VX, vy = VY, m = Math.sqrt(vx * vx + vy * vy)
      const k = m / (1 + m) /* field strength squashed to 0..1 — the mapping property */
      const s = size * cell * (1 - scaleBy + scaleBy * k)
      if (s < 0.5) continue
      /* the smallest picture that is at least twice the mark */
      let at = levels[0]
      for (const l of levels) if (l.px >= 2 * s * scale) at = l
      const shade = Math.round(k * (SHADES - 1)), box = (at.side * s) / at.px
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.atan2(vy, vx))
      ctx.drawImage(at.cv, (shade % 8) * at.side, Math.floor(shade / 8) * at.side, at.side, at.side, -box / 2, -box / 2, box, box)
      ctx.restore()
    }
  }
}

/* ── shared helpers ─────────────────────────────────────────────────────── */

/* a point riding a closed lissajous path in u — every moving thing in a flow loop rides one */
export const orbitAt = (u, cx, cy, ax, ay, fx, fy, ph) => [
  cx + ax * Math.cos(u * TAU * fx + ph),
  cy + ay * Math.sin(u * TAU * fy + ph * 1.7),
]
