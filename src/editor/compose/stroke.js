import { drawsAsOutline } from './shape-math'
import { centreLine, lenOf, widthAt, widthOutlineD } from './vector/widthOutline.js'
import { applyVectorFx } from './vectorEffects'

/* STROKE POSITION AND SIDES (plan-2026-11-20-kolbox-everything-left W6.1, Figma's Stroke row). One geometry for the
 * canvas (LayerRenderer) and the export (build.js), in the layer's own px (its box at 0,0).
 *
 *   strokeAlign   'inside' | 'center' | 'outside', on a rectangle, an ellipse and a frame. Unset reads 'inside', the
 *                 way those three always drew, so an old file draws as it did.
 *   strokeSides   [top, right, bottom, left] widths, on a rectangle and a frame (Figma's Individual strokes); unset,
 *                 every side is `strokeWidth`.
 *
 * `strokeRing` is null where the old drawing holds (inside, every side alike): the caller draws as before. */
const OUT = { inside: 0, center: 0.5, outside: 1 }

export const canAlignStroke = (l) => !!l && (l.type === 'frame' || (l.type === 'shape' && (l.kind === 'rect' || l.kind === 'ellipse') && !drawsAsOutline(l)))
export const canSideStroke = (l) => !!l && (l.type === 'frame' || (l.type === 'shape' && l.kind === 'rect' && !drawsAsOutline(l)))
export const strokeAlignOf = (l) => (canAlignStroke(l) && OUT[l.strokeAlign] != null ? l.strokeAlign : 'inside')
export const strokeSidesOf = (l) => (canSideStroke(l) && Array.isArray(l.strokeSides) && l.strokeSides.length === 4 ? l.strokeSides : null)
const widthOf = (l) => (l.stroke && (l.strokeWidth ?? 0) > 0 ? l.strokeWidth : 0)

/* how far the stroke reaches past the box, [top, right, bottom, left] */
export function strokeOutset(l) {
  const sides = strokeSidesOf(l)
  const sw = widthOf(l)
  if (!sw && !sides) return [0, 0, 0, 0]
  const o = OUT[strokeAlignOf(l)]
  return (sides ?? [sw, sw, sw, sw]).map((v) => (l.stroke ? v * o : 0))
}

/* the stroke's own shape, or null for the old drawing:
 *   { kind: 'ring', d }                       sides: the band between two boxes, painted with fill-rule evenodd
 *   { kind: 'rect', x, y, w, h, rx, sw }      one width, centred on a line moved out by the position
 *   { kind: 'ellipse', cx, cy, rx, ry, sw } */
export function strokeRing(l, w, h) {
  if (!l.stroke) return null
  const sides = strokeSidesOf(l)
  const align = strokeAlignOf(l)
  if (sides) {
    const [t, r, b, lf] = sides.map((v) => Math.max(0, Number(v) || 0))
    const o = OUT[align]
    const ox = -lf * o, oy = -t * o, ow = w + (lf + r) * o, oh = h + (t + b) * o
    const ix = ox + lf, iy = oy + t, iw = Math.max(0, ow - lf - r), ih = Math.max(0, oh - t - b)
    return { kind: 'ring', d: `M${ox} ${oy}h${ow}v${oh}h${-ow}Z M${ix} ${iy}v${ih}h${iw}v${-ih}Z` }
  }
  const sw = widthOf(l)
  if (!sw || align === 'inside') return null
  const off = align === 'center' ? 0 : sw / 2
  if (l.type === 'shape' && l.kind === 'ellipse') return { kind: 'ellipse', cx: w / 2, cy: h / 2, rx: w / 2 + off, ry: h / 2 + off, sw }
  return { kind: 'rect', x: -off, y: -off, w: w + off * 2, h: h + off * 2, rx: l.radius > 0 ? l.radius + off : 0, sw }
}

/* the ring as SVG markup (the export's), in `color`; `attrs` carries the dash, cap and join */
export function strokeRingSvg(ring, color, attrs = '') {
  const n = (v) => Number(v).toFixed(2)
  if (ring.kind === 'ring') return `<path d="${ring.d}" fill="${color}" fill-rule="evenodd"/>`
  if (ring.kind === 'ellipse') return `<ellipse cx="${n(ring.cx)}" cy="${n(ring.cy)}" rx="${n(ring.rx)}" ry="${n(ring.ry)}" fill="none" stroke="${color}" stroke-width="${ring.sw}"${attrs}/>`
  return `<rect x="${n(ring.x)}" y="${n(ring.y)}" width="${n(ring.w)}" height="${n(ring.h)}"${ring.rx ? ` rx="${n(ring.rx)}"` : ''} fill="none" stroke="${color}" stroke-width="${ring.sw}"${attrs}/>`
}

/* A PATH'S STROKE (plan 59 W2, Figma's Stroke rows and Stroke settings). One markup for the canvas (PathLayer, as
 * innerHTML) and the export (pathLayerSvg), so the two cannot disagree:
 *   position     a closed path takes 'center' (unset, as paths always drew), 'inside' (twice the weight, clipped to the
 *                shape) or 'outside' (twice the weight, the shape masked out); an open path is centred
 *   end points   `strokeStart` / `strokeEnd`, one of PATH_ENDS, on an open path, drawn as markers sized in stroke widths;
 *                unset, both read the line cap (a path's is round), as they always drew
 *   join         `strokeLinejoin` (a path's unset reads round), `strokeMiterlimit` (SVG's, unset 4: Figma's 28.96°)
 *   widths       a path with width points (plan 58 W5.3) is its outlined shape, filled, under the same position clip or
 *                mask; its dash is a mask of the dashed centre line, its end points markers on the bare centre line. The
 *                outline takes the join at each corner (plan 60 W3.1) */
export const PATH_ENDS = ['none', 'line-arrow', 'triangle-arrow', 'reversed-triangle', 'circle-arrow', 'diamond-arrow', 'round', 'square']
const CAP_END = { round: 'round', square: 'square' }
const capOf = (l) => l.strokeLinecap ?? (l.type === 'path' ? 'round' : 'butt')
export const pathEndsOf = (l) => { const c = CAP_END[capOf(l)] ?? 'none'; return [l.strokeStart ?? c, l.strokeEnd ?? c] }
export const joinOf = (l) => l.strokeLinejoin ?? (l.type === 'path' ? 'round' : 'miter')
export const pathAlignOf = (l) => (l.closed && (l.strokeAlign === 'inside' || l.strokeAlign === 'outside') ? l.strokeAlign : 'center')
/* the miter angle Figma shows, from SVG's miter limit, and back */
export const miterAngleOf = (limit = 4) => (2 * Math.asin(1 / Math.max(1, limit)) * 180) / Math.PI
export const miterLimitOf = (deg) => 1 / Math.sin((Math.max(1, Math.min(180, deg)) * Math.PI) / 360)

/* each end's shape, +x pointing away from the line, one unit a stroke width */
const END_SHAPES = {
  'line-arrow': (c) => `<path d="M-3 -3L0 0L-3 3" fill="none" stroke="${c}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`,
  'triangle-arrow': (c) => `<path d="M-3 -2.5L1 0L-3 2.5Z" fill="${c}"/>`,
  'reversed-triangle': (c) => `<path d="M1 -2.5L1 2.5L-3 0Z" fill="${c}"/>`,
  'circle-arrow': (c) => `<circle r="1.75" fill="${c}"/>`,
  'diamond-arrow': (c) => `<path d="M-2 0L0 -2L2 0L0 2Z" fill="${c}"/>`,
  round: (c) => `<circle r="0.5" fill="${c}"/>`,
  square: (c) => `<rect x="-0.01" y="-0.5" width="0.51" height="1" fill="${c}"/>`,
}
const esc = (s) => String(s).replace(/[^\w-]/g, '_')

/* DYNAMIC AND BRUSH STROKES (plan 61 W5, Figma's Stroke settings tabs). The tab picked is the stroke's mode, on the
 * layer, beside each mode's own settings, so going back to Basic draws the plain stroke with everything as it was:
 *   strokeMode     'basic' (unset) | 'dynamic' | 'brush', on a path or a boolean (the strokes drawn from a centre line)
 *   strokeDynamic  { frequency, wiggle, smoothen, seed }: the centre line redrawn by hand. Each is 0 to 100; wiggle
 *                  moves the line off its centre by up to `wiggleAmp`, frequency sets how often it turns, smoothen
 *                  runs from straight runs between turns (0) to a smooth curve (100). The seed is stored, so the same
 *                  path and values always draw the same line. The rest of the stroke (dash, ends, join, position,
 *                  width profile) draws on the moved line as on the plain one.
 *   strokeBrush    { brush, direction, gap, wiggle, seed }: a brush from BRUSHES drawn along the centre line, its
 *                  width the stroke weight (times the width profile there). A stretch brush pulls one shape along
 *                  the whole path; a scatter brush drops its mark every `gap` px, each moved off the line by up to
 *                  `wiggleAmp`. Direction 'reverse' runs it from the path's end. Dash, ends and join do not apply.
 * Nothing here changes the nodes. */
export const DYNAMIC_DEFAULT = { frequency: 20, wiggle: 20, smoothen: 50 }
export const BRUSH_DEFAULT = { brush: 'taper', direction: 'forward', gap: 20, wiggle: 0 }
export const canModeStroke = (l) => !!l && (l.type === 'path' || l.type === 'bool')
export const strokeModeOf = (l) => (canModeStroke(l) && (l.strokeMode === 'dynamic' || l.strokeMode === 'brush') ? l.strokeMode : 'basic')
export const dynamicOf = (l) => ({ ...DYNAMIC_DEFAULT, seed: 1, ...l.strokeDynamic })
export const brushOf = (l) => ({ ...BRUSH_DEFAULT, seed: 1, ...l.strokeBrush })
export const newSeed = () => 1 + Math.floor(Math.random() * 0x7ffffffe)
/* how far a wiggle moves the line (or a mark) at most, for a stroke of width `w` */
export const wiggleAmp = (wiggle, w) => (Math.max(0, wiggle) / 100) * Math.max(10, 2 * w)

/* stretch brushes: [top, bottom] half widths (shares of the width) at u, 0 the start and 1 the end */
const STRETCH = {
  taper: (u) => { const h = 0.5 * Math.sqrt(Math.min(1, u * 10)) * (1 - u); return [h, h] },
  blob: (u) => { const h = 0.5 * Math.pow(Math.sin(Math.PI * u), 0.35) * (0.8 + 0.2 * Math.sin(5 * Math.PI * u)); return [h, h] },
  ribbon: (u) => { const h = 0.5 * (0.15 + 0.85 * Math.abs(Math.cos(2 * Math.PI * u))); return [h, h] },
  chisel: (u) => [0.5 * Math.min(1, u / 0.06), 0.5 * Math.min(1, (1 - u) / 0.06)],
}
/* scatter marks: outlines about 0,0, +x along the path, one unit the width */
const SCATTER = {
  dot: 'M-0.5 0A0.5 0.5 0 1 0 0.5 0A0.5 0.5 0 1 0 -0.5 0Z',
  dash: 'M-0.5 -0.2H0.5V0.2H-0.5Z',
  cross: 'M-0.47 -0.33L-0.33 -0.47L0 -0.14L0.33 -0.47L0.47 -0.33L0.14 0L0.47 0.33L0.33 0.47L0 0.14L-0.33 0.47L-0.47 0.33L-0.14 0Z',
  leaf: 'M-0.8 0Q0 -0.7 0.8 0Q0 0.7 -0.8 0Z',
}
export const BRUSHES = { ...Object.fromEntries(Object.keys(STRETCH).map((k) => [k, 'stretch'])), ...Object.fromEntries(Object.keys(SCATTER).map((k) => [k, 'scatter'])) }
export const brushFamily = (key) => BRUSHES[key] ?? 'stretch'

/* a seeded value in -1..1, the same for the same seed and index on every render and every machine */
function rand(seed, i) {
  let h = (seed | 0) ^ Math.imul(i | 0, 0x9e3779b1)
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); h ^= h >>> 16
  return ((h >>> 0) / 4294967296) * 2 - 1
}
/* the centre line, its seam's two normals made one on a closed ring (centreLine takes each end's from one side only,
   so a brush's outline met itself at the seam with a notch) */
function ringLine(nodes, closed) {
  const line = centreLine(nodes, closed)
  const a = line[0], b = line[line.length - 1]
  if (closed && line.length > 2) {
    const nx = a.nx + b.nx, ny = a.ny + b.ny, nl = Math.hypot(nx, ny) || 1
    a.nx = b.nx = nx / nl; a.ny = b.ny = ny / nl
  }
  return line
}
/* the centre line's point, unit normal and parameter at a distance along it */
function along(line, len) {
  let i = 1
  while (i < line.length - 1 && line[i].len < len) i++
  const a = line[i - 1], b = line[i] ?? a
  const k = b.len === a.len ? 0 : Math.max(0, Math.min(1, (len - a.len) / (b.len - a.len)))
  const nx = a.nx + (b.nx - a.nx) * k, ny = a.ny + (b.ny - a.ny) * k, nl = Math.hypot(nx, ny) || 1
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, nx: nx / nl, ny: ny / nl, at: a.at + (b.at - a.at) * k }
}
const ptS = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`
/* the stroke's rings: its nodes (and holes) as drawn, vector effects applied, as `d` is */
const ringsOf = (l) => ((l.holes?.length ?? 0) > 0
  ? [l.nodes ?? [], ...l.holes].map((r) => ({ nodes: applyVectorFx(l, r, true), closed: true }))
  : [{ nodes: applyVectorFx(l, l.nodes ?? [], !!l.closed), closed: !!l.closed }]).filter((r) => r.nodes?.length >= 2)

/* DYNAMIC: a ring's centre line moved along its normals by a seeded wave, as corner nodes (with each one's distance
   along the original line, `len`) */
export function dynamicNodes(nodes, closed, dyn, w) {
  const line = ringLine(nodes, closed)
  const total = line[line.length - 1]?.len ?? 0
  const amp = wiggleAmp(dyn.wiggle ?? 0, w)
  if (!(total > 0) || !(amp > 0)) return null
  const spacing = 200 / (1 + Math.max(0, dyn.frequency ?? 0) / 5)
  /* an open line turns every `spacing` px from its start, so a node dragged (the length changing) keeps the wave it has;
     a closed ring needs a whole number of turns to meet itself, so its turns are spread over the length */
  const n = Math.max(1, Math.round(total / spacing))
  const s = Math.max(0, Math.min(100, dyn.smoothen ?? 0)) / 100
  const v = (j) => rand(dyn.seed ?? 1, closed ? ((j % n) + n) % n : j)
  const wave = (len) => {
    const u = closed ? (len / total) * n : len / spacing, i = closed ? Math.min(Math.floor(u), n) : Math.floor(u), t = u - i
    const p0 = v(i - 1), p1 = v(i), p2 = v(i + 1), p3 = v(i + 2)
    const lin = p1 + (p2 - p1) * t
    const cr = 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t)
    return lin + (cr - lin) * s
  }
  /* every sample of the line (its corners kept) and one every few px, so the wave is drawn whole */
  const step = Math.min(4, spacing / 8)
  const lens = [...line.map((p) => p.len), ...Array.from({ length: Math.ceil(total / step) }, (_, i) => i * step)].sort((a, b) => a - b)
    .filter((x, i, a) => i === 0 || x - a[i - 1] > 1e-6)
  if (closed && total - lens[lens.length - 1] < 1e-6) lens.pop()
  return lens.map((len) => { const p = along(line, len), o = amp * wave(len); return { x: p.x + p.nx * o, y: p.y + p.ny * o, in: null, out: null, len } })
}
/* the dynamic stroke: the layer with its moved centre line (width points carried over by distance) and its `d`, or null
   where it draws as the plain one (wiggle 0) */
function dynamicStroke(l, sw) {
  const dyn = dynamicOf(l)
  const rings = ringsOf(l).map((r) => ({ ...r, moved: dynamicNodes(r.nodes, r.closed, dyn, sw) }))
  if (!rings.length || rings.some((r) => !r.moved)) return null
  const d = rings.map((r) => `M ${r.moved.map((p) => ptS(p.x, p.y)).join(' L ')}${r.closed ? ' Z' : ''}`).join(' ')
  const first = rings[0], moved = first.moved
  let widths = l.widths
  if (widths?.length) {
    const line = centreLine(first.nodes, first.closed)
    const lens = [...moved.map((p) => p.len), ...(first.closed ? [line[line.length - 1].len] : [])]
    widths = widths.map((wp) => {
      const L = lenOf(line, wp.at)
      let i = 1
      while (i < lens.length - 1 && lens[i] < L) i++
      return { ...wp, at: i - 1 + Math.max(0, Math.min(1, (L - lens[i - 1]) / ((lens[i] - lens[i - 1]) || 1))) }
    })
  }
  return { l: { ...l, nodes: moved.map(({ len: _len, ...p }) => p), closed: first.closed, widths }, d }
}

/* BRUSH: the brush drawn along each ring, in `color`; `k` the position's weight factor (2 inside or outside) */
export function brushBodySvg(l, color, k = 1) {
  const b = brushOf(l)
  const sw = (l.strokeWidth ?? 0) * k
  const rev = b.direction === 'reverse'
  const out = []
  for (const r of ringsOf(l)) {
    const line = ringLine(r.nodes, r.closed)
    const total = line[line.length - 1]?.len ?? 0
    if (!(total > 0)) continue
    /* the width profile, carried by distance as the outline's (widthOutline.js) */
    const stops = !l.widths?.length ? null : l.widths.map((w) => ({ len: lenOf(line, w.at), w: w.w * k }))
    const width = (len) => (stops ? widthAt(stops, len, sw, total) : sw)
    if (brushFamily(b.brush) === 'scatter') {
      /* a closed ring spreads its marks evenly, so the seam is no wider or narrower than any other gap */
      const n = r.closed ? Math.max(1, Math.round(total / Math.max(1, b.gap ?? 20))) : Math.floor(total / Math.max(1, b.gap ?? 20) + 1e-9)
      const pitch = r.closed ? total / n : Math.max(1, b.gap ?? 20)
      for (let i = 0; i < n; i++) {
        const len = rev ? total - (i + 0.5) * pitch : (i + 0.5) * pitch
        const p = along(line, len), W = width(len)
        const o = wiggleAmp(b.wiggle ?? 0, W) * rand(b.seed ?? 1, i)
        const deg = (Math.atan2(-p.nx, p.ny) * 180) / Math.PI + (rev ? 180 : 0)
        out.push(`<path d="${SCATTER[b.brush]}" transform="translate(${ptS(p.x + p.nx * o, p.y + p.ny * o)}) rotate(${deg.toFixed(2)}) scale(${W.toFixed(3)})" fill="${color}"/>`)
      }
    } else {
      const shape = STRETCH[b.brush] ?? STRETCH.taper
      const N = Math.max(64, Math.ceil(total / 3))
      const top = [], bot = []
      for (let i = 0; i <= N; i++) {
        const u = i / N, len = u * total, p = along(line, len), W = width(len)
        const [t, bm] = rev ? shape(1 - u).reverse() : shape(u)
        top.push(ptS(p.x + p.nx * t * W, p.y + p.ny * t * W)); bot.push(ptS(p.x - p.nx * bm * W, p.y - p.ny * bm * W))
      }
      out.push(`<path d="M ${top.join(' L ')} L ${bot.reverse().join(' L ')} Z" fill="${color}"/>`)
    }
  }
  return `<g data-brush="${esc(b.brush)}">${out.join('')}</g>`
}

/* how far past the plain stroke a dynamic or brush stroke can reach, in px (a painted stroke's carrier grows by it) */
export function strokeReach(l) {
  const mode = strokeModeOf(l)
  if (mode === 'basic') return 0
  const sw = Math.max(l.strokeWidth ?? 0, ...(Array.isArray(l.widths) ? l.widths.map((w) => w.w ?? 0) : [])) * 2
  return mode === 'dynamic' ? wiggleAmp(dynamicOf(l).wiggle, l.strokeWidth ?? 0) : sw + wiggleAmp(brushOf(l).wiggle, sw)
}

/* the stroke as SVG markup: `d` the path's, `color` its paint, `id` unique in the page (the layer's) */
export function pathStrokeSvg(l, d, color, id, { holes = false } = {}) {
  const sw = l.strokeWidth ?? 0
  if (!(sw > 0) || !d) return ''
  /* plan 61 W5: a dynamic stroke is the plain stroke on its moved centre line; a brush replaces the line (below) */
  const mode = strokeModeOf(l)
  if (mode === 'dynamic') { const dyn = dynamicStroke(l, sw); if (dyn) ({ l, d } = dyn) }
  const uid = `ps-${esc(id)}`
  const defs = []
  const attrs = [`fill="none"`, `stroke="${color}"`, `stroke-linejoin="${joinOf(l)}"`]
  if (l.strokeMiterlimit != null) attrs.push(`stroke-miterlimit="${l.strokeMiterlimit}"`)
  if (l.strokeDasharray) attrs.push(`stroke-dasharray="${l.strokeDasharray}"`)
  const rule = holes ? ' clip-rule="evenodd" fill-rule="evenodd"' : ''
  const align = pathAlignOf(l)
  if (align === 'inside') {
    defs.push(`<clipPath id="${uid}-in"><path d="${d}"${rule}/></clipPath>`)
    attrs.push(`clip-path="url(#${uid}-in)"`)
  } else if (align === 'outside') {
    const m = 1e5
    defs.push(`<mask id="${uid}-out" maskUnits="userSpaceOnUse" x="${-m}" y="${-m}" width="${2 * m}" height="${2 * m}"><rect x="${-m}" y="${-m}" width="${2 * m}" height="${2 * m}" fill="#fff"/><path d="${d}" fill="#000"${rule}/></mask>`)
    attrs.push(`mask="url(#${uid}-out)"`)
  }
  const k = align === 'center' ? 1 : 2
  attrs.push(`stroke-width="${sw * k}"`)
  if (mode === 'brush') return `${defs.length ? `<defs>${defs.join('')}</defs>` : ''}<g ${attrs.find((a) => /^(clip-path|mask)=/.test(a)) ?? ''}>${brushBodySvg(l, color, k)}</g>`
  const explicit = !l.closed && (l.strokeStart != null || l.strokeEnd != null)
  const markers = []
  if (explicit) {
    /* explicit ends: the line stops flat and each end draws its own shape (a dashed line keeps its cap for its dashes) */
    attrs.push(`stroke-linecap="${l.strokeDasharray ? capOf(l) : 'butt'}"`)
    pathEndsOf(l).forEach((end, i) => {
      if (!END_SHAPES[end]) return
      const mid = `${uid}-${i ? 'e' : 's'}`
      defs.push(`<marker id="${mid}" markerUnits="strokeWidth" orient="auto-start-reverse" overflow="visible" markerWidth="1" markerHeight="1" refX="0" refY="0">${END_SHAPES[end](color)}</marker>`)
      markers.push(`marker-${i ? 'end' : 'start'}="url(#${mid})"`)
    })
  } else attrs.push(`stroke-linecap="${capOf(l)}"`)
  const outline = l.type === 'path' && l.widths?.length ? widthOutlineD(l.nodes ?? [], !!l.closed, l.widths.map((w) => ({ ...w, w: w.w * k })), sw * k, { join: joinOf(l), miterLimit: l.strokeMiterlimit ?? 4 }) : ''
  if (!outline) return `${defs.length ? `<defs>${defs.join('')}</defs>` : ''}<path d="${d}" ${[...attrs, ...markers].join(' ')}/>`
  /* the outlined stroke: the outline filled, its dash cut by the dashed centre line, its ends on the bare line */
  const pos = attrs.find((a) => /^(clip-path|mask)=/.test(a)) ?? ''
  let body = `<path d="${outline}" fill="${color}"/>`
  if (l.strokeDasharray) {
    const reach = Math.max(sw, ...l.widths.map((w) => w.w)) * k * 2
    defs.push(`<mask id="${uid}-dash" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000"><path d="${d}" fill="none" stroke="#fff" stroke-width="${reach}" stroke-dasharray="${l.strokeDasharray}" stroke-linecap="${capOf(l)}"/></mask>`)
    body = `<g mask="url(#${uid}-dash)">${body}</g>`
  }
  const ends = markers.length ? `<path d="${d}" fill="none" stroke="none" stroke-width="${sw}" ${markers.join(' ')}/>` : ''
  return `<defs>${defs.join('')}</defs><g ${pos}>${body}</g>${ends}`
}
