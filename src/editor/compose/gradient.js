/**
 * GRADIENT FILLS (plan 59 W3.1, Figma's four): linear, radial, angular, diamond. One SVG string draws the paint for the
 * stage (a CSS background, paintFill.js) and the export (build.js), so the two agree by construction.
 *
 *   fill = { type: 'gradient', kind, stops: [{ pos 0..1, color, opacity? }], handles: [[u, v] x3] }
 *
 * The handles are in the layer's unit box (0..1 of w and h), so the paint follows a resize. Handle 0 is the start (the
 * centre for radial, angular and diamond), handle 1 ends the first axis (t = 1), handle 2 ends the second axis (a linear
 * gradient ignores it: its iso-lines stand square to the first axis). In the frame the handles span, t is:
 *   linear u   radial sqrt(u² + v²)   diamond |u| + |v|   angular the turn from the first axis toward the second
 * Linear and radial are SVG's own gradients; diamond is four quadrants, each an SVG linear gradient (t = ±u ± v is
 * linear in each); angular has no SVG form and is 360 one-degree wedges, each the colour at its middle (a step of
 * 1/360 of the ramp, under one 8-bit level for a black to white). A file with the old fields (from, to, angle; kinds
 * elliptical and conical) reads as two stops and default handles.
 */
export const GRADIENT_KINDS = [
  { value: 'linear', label: 'Linear' },
  { value: 'radial', label: 'Radial' },
  { value: 'angular', label: 'Angular' },
  { value: 'diamond', label: 'Diamond' },
  /* plan 115 5.1 (his P17): KOL's mesh and freeform, their points on the fill (`mesh`, `freeform`), drawn by KOL's own
     painters through ./gradientRaster.js */
  { value: 'mesh', label: 'Mesh' },
  { value: 'freeform', label: 'Freeform' },
]

/* the painter of a mesh or freeform paint, `(g, w, h) => svg markup`, set by ./gradientRaster.js in the browser (it needs a
   canvas and KOL); unset (node's checks) the paint is its first stop */
let raster = null
export const setGradientRaster = (fn) => { raster = fn }
/* the same picture as a canvas, for what paints on the graphics card (loops/lib/paints.js); null where there is no page */
let canvasOf = null
export const setGradientCanvas = (fn) => { canvasOf = fn }
export const gradientCanvas = (g, w, h) => canvasOf?.(g, w, h) ?? null
const LEGACY_KINDS = { elliptical: 'radial', conical: 'angular' }

export function defaultHandles(kind, angle = 0) {
  if (kind !== 'linear') return [[0.5, 0.5], [1, 0.5], [0.5, 1]]
  const a = (angle * Math.PI) / 180, c = Math.cos(a) / 2, s = Math.sin(a) / 2
  return [[0.5 - c, 0.5 - s], [0.5 + c, 0.5 + s], [0.5 + s, 0.5 - c]]
}

/* the gradient a fill means, whatever its age: kind, stops sorted by position, three handles */
export function gradientOf(f = {}) {
  const kind = LEGACY_KINDS[f.kind] ?? (GRADIENT_KINDS.some((k) => k.value === f.kind) ? f.kind : 'linear')
  const stops = Array.isArray(f.stops) && f.stops.length >= 2 ? f.stops
    : [{ pos: 0, color: f.from ?? '#000000' }, { pos: 1, color: f.to ?? '#FFFFFF' }]
  const handles = Array.isArray(f.handles) && f.handles.length === 3 ? f.handles : defaultHandles(kind, Number(f.angle) || 0)
  return { kind, stops: [...stops].sort((a, b) => a.pos - b.pos), handles, mesh: f.mesh, freeform: f.freeform }
}

/* '#rgb' '#rrggbb' '#rrggbbaa' → [r, g, b, a]; anything else is black */
export function parseHex(hex) {
  let h = typeof hex === 'string' && hex.startsWith('#') ? hex.slice(1) : ''
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return [0, 0, 0, 1]
  const n = (i) => parseInt(h.slice(i, i + 2), 16)
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]
}
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase()

/* the colour at t along sorted stops, interpolated in sRGB as SVG and CSS do: { hex, opacity } */
export function colorAt(stops, t) {
  const at = (s) => { const [r, g, b, a] = parseHex(s.color); return [r, g, b, a * (s.opacity ?? 1)] }
  if (t <= stops[0].pos) { const c = at(stops[0]); return { hex: toHex(c.slice(0, 3)), opacity: c[3] } }
  const last = stops[stops.length - 1]
  if (t >= last.pos) { const c = at(last); return { hex: toHex(c.slice(0, 3)), opacity: c[3] } }
  let i = 0
  while (i < stops.length - 2 && t > stops[i + 1].pos) i++
  const a = stops[i], b = stops[i + 1], k = b.pos > a.pos ? (t - a.pos) / (b.pos - a.pos) : 0
  const ca = at(a), cb = at(b), c = ca.map((v, j) => v + (cb[j] - v) * k)
  return { hex: toHex(c.slice(0, 3)), opacity: c[3] }
}

/* the frame the handles span, in the box's px: matrix(a b c d e f) maps (u, v) to px */
export function gradientFrame(g, w, h) {
  const P = g.handles.map(([u, v]) => [u * w, v * h])
  if (g.kind === 'linear') P[2] = [P[0][0] - (P[1][1] - P[0][1]), P[0][1] + (P[1][0] - P[0][0])]
  return [P[1][0] - P[0][0], P[1][1] - P[0][1], P[2][0] - P[0][0], P[2][1] - P[0][1], P[0][0], P[0][1]]
}

/* t at a px point of the box (the check, and anything that samples the paint) */
export function gradientT(g, w, h, x, y) {
  const [a, b, c, d, e, f] = gradientFrame(g, w, h)
  const det = a * d - b * c
  if (Math.abs(det) < 1e-9) return 0
  const dx = x - e, dy = y - f, u = (d * dx - c * dy) / det, v = (-b * dx + a * dy) / det
  if (g.kind === 'linear') return u
  if (g.kind === 'radial') return Math.hypot(u, v)
  if (g.kind === 'diamond') return Math.abs(u) + Math.abs(v)
  return ((Math.atan2(v, u) / (2 * Math.PI)) + 1) % 1
}

const n = (v) => Math.round(v * 10000) / 10000
const stopTags = (stops) => stops.map((s) => { const c = colorAt([s], 0); return `<stop offset="${n(s.pos)}" stop-color="${c.hex}"${c.opacity < 1 ? ` stop-opacity="${n(c.opacity)}"` : ''}/>` }).join('')

/* the paint as SVG markup in the box's px (origin 0,0), ids prefixed with `id`; stop colours must be resolved (hex) */
export function gradientSvg(fill, w, h, id = 'g') {
  const g = gradientOf(fill)
  if (g.kind === 'mesh' || g.kind === 'freeform') {
    const drawn = raster?.(g, w, h)
    if (drawn) return drawn
    const s = colorAt(g.stops, 0)
    return `<rect width="${n(w)}" height="${n(h)}" fill="${s.hex}"${s.opacity < 1 ? ` fill-opacity="${n(s.opacity)}"` : ''}/>`
  }
  const [a, b, c, d, e, f] = gradientFrame(g, w, h)
  const det = a * d - b * c
  if (Math.abs(det) < 1e-9) {
    const s = colorAt(g.stops, 0)
    return `<rect width="${n(w)}" height="${n(h)}" fill="${s.hex}"${s.opacity < 1 ? ` fill-opacity="${n(s.opacity)}"` : ''}/>`
  }
  /* the half-extent, in frame units, that covers the box */
  let R = 1
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
    const dx = x - e, dy = y - f
    R = Math.max(R, Math.abs((d * dx - c * dy) / det), Math.abs((-b * dx + a * dy) / det))
  }
  R = n(R + 1)
  let body
  if (g.kind === 'linear' || g.kind === 'radial') {
    const grad = g.kind === 'linear'
      ? `<linearGradient id="${id}-0" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">${stopTags(g.stops)}</linearGradient>`
      : `<radialGradient id="${id}-0" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">${stopTags(g.stops)}</radialGradient>`
    body = `<defs>${grad}</defs><rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="url(#${id}-0)"/>`
  } else if (g.kind === 'diamond') {
    /* each quadrant a little past its axes (about a px), so no hairline shows between them */
    const eps = n(1 / Math.max(1e-6, Math.min(Math.hypot(a, b), Math.hypot(c, d))))
    body = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy], i) => (
      `<linearGradient id="${id}-${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${sx / 2}" y2="${sy / 2}">${stopTags(g.stops)}</linearGradient>`
      + `<polygon points="${-eps * sx},${-eps * sy} ${R * sx},${-eps * sy} ${R * sx},${R * sy} ${-eps * sx},${R * sy}" fill="url(#${id}-${i})"/>`
    )).join('')
  } else {
    const N = 360, Rw = n(R * 1.5), pt = (k) => `${n(Rw * Math.cos((2 * Math.PI * k) / N))},${n(Rw * Math.sin((2 * Math.PI * k) / N))}`
    const parts = []
    for (let i = 0; i < N; i++) {
      const s = colorAt(g.stops, (i + 0.5) / N)
      /* each wedge runs half a degree into the next (the last stops at the seam), so no hairline shows between them */
      parts.push(`<polygon points="0,0 ${pt(i)} ${pt(i === N - 1 ? i + 1 : i + 1.5)}" fill="${s.hex}"${s.opacity < 1 ? ` fill-opacity="${n(s.opacity)}"` : ''}/>`)
    }
    body = parts.join('')
  }
  return `<g transform="matrix(${[a, b, c, d, e, f].map(n).join(' ')})">${body}</g>`
}

/* the stops as a left-to-right CSS ramp (the bar in the picker) */
export const stopsCss = (stops) => `linear-gradient(90deg, ${[...stops].sort((a, b) => a.pos - b.pos).map((s) => {
  const [r, g, b, al] = parseHex(s.color)
  return `rgba(${r}, ${g}, ${b}, ${n(al * (s.opacity ?? 1))}) ${n(s.pos * 100)}%`
}).join(', ')})`
