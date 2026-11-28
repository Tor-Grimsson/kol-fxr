import { colord } from 'colord'
import { shapeToPathNodes } from './shape-math'
import { normalizePathRings, shiftNode } from './path-math'
import { blendOutlines, catmullNodes } from './vectorEffects'
import { resolveColor } from './state'

/* two colors mixed in RGB at t */
const lerpHex = (a, b, t) => {
  const p = colord(a).toRgb(), q = colord(b).toRgb()
  const m = (x, y) => Math.round(x + (y - x) * t)
  return colord({ r: m(p.r, q.r), g: m(p.g, q.g), b: m(p.b, q.b), a: p.a + (q.a - p.a) * t }).toHex()
}

/* A layer's outline in CANVAS coords, or null for a layer with no outline (Blend's inputs). */
function outlineOf(layer) {
  if (layer.type === 'path' && Array.isArray(layer.nodes)) {
    const at = (ring) => ring.map((n) => shiftNode(n, layer.x ?? 0, layer.y ?? 0))
    return { nodes: at(layer.nodes), closed: !!layer.closed, holes: layer.closed ? (layer.holes ?? []).map(at) : [] }
  }
  if (layer.type === 'shape') {
    const geo = shapeToPathNodes({ ...layer, strokeWidth: 0 })
    const at = (ring) => ring.map((n) => shiftNode(n, layer.x ?? 0, layer.y ?? 0))
    return geo ? { nodes: at(geo.nodes), closed: geo.closed, holes: (geo.holes ?? []).map(at) } : null
  }
  return null
}

export const canBlend = (a, b) => !!(a && b && outlineOf(a) && outlineOf(b))

/* BLEND two layers (the user's 23 — Illustrator's Object › Blend): `steps` path layers between
 * them, outline and fill interpolated, returned as layer patches for addLayer('path', …). */
export function blendLayers(a, b, steps, palette) {
  const oa = outlineOf(a), ob = outlineOf(b)
  if (!oa || !ob) return []
  const ca = resolveColor(a.color, palette), cb = resolveColor(b.color, palette)
  /* holes blend hole to hole in order while both sides have one; a hole on one side only (plan 60 W3.3) shrinks about
     its centre to nothing by the last step (or grows from nothing at the first), riding along with the outline.
     ponytail: holes pair by order, by nearest centre if ever wanted */
  const pairs = Math.min(oa.holes.length, ob.holes.length)
  const centre = (r) => r.reduce((c, p) => ({ x: c.x + p.x / r.length, y: c.y + p.y / r.length }), { x: 0, y: 0 })
  const ma = centre(oa.nodes), mb = centre(ob.nodes)
  const lone = (h, fromA) => blendOutlines({ nodes: h, closed: true }, { nodes: h, closed: true }, steps).map((ring, i) => {
    const s = fromA ? 1 - (i + 1) / steps : i / steps, t = (i + 1) / (steps + 1)
    const c = centre(ring), dx = (mb.x - ma.x) * (fromA ? t : t - 1), dy = (mb.y - ma.y) * (fromA ? t : t - 1)
    return s > 0 ? ring.map((p) => ({ x: c.x + (p.x - c.x) * s + dx, y: c.y + (p.y - c.y) * s + dy })) : null
  })
  const holes = [
    ...oa.holes.slice(0, pairs).map((h, k) => blendOutlines({ nodes: h, closed: true }, { nodes: ob.holes[k], closed: true }, steps)),
    ...oa.holes.slice(pairs).map((h) => lone(h, true)),
    ...ob.holes.slice(pairs).map((h) => lone(h, false)),
  ]
  return blendOutlines(oa, ob, steps).map((ring, i) => {
    const t = (i + 1) / (steps + 1)
    const norm = normalizePathRings(catmullNodes(ring, true), holes.filter((h) => h[i]).map((h) => catmullNodes(h[i], true)), true)
    const color = ca && cb ? lerpHex(ca, cb, t) : (a.color ?? null)
    return {
      nodes: norm.nodes, closed: true, ...(norm.holes ? { holes: norm.holes } : {}),
      x: norm.dx, y: norm.dy, w: norm.w, h: norm.h,
      color, stroke: a.stroke ?? null, strokeWidth: a.strokeWidth ?? 0,
      opacity: (a.opacity ?? 1) + ((b.opacity ?? 1) - (a.opacity ?? 1)) * t,
      fillOpacity: (a.fillOpacity ?? 1) + ((b.fillOpacity ?? 1) - (a.fillOpacity ?? 1)) * t,
      name: `Blend ${i + 1}`,
    }
  })
}
