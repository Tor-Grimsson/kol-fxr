/* the same build the editor's boolean geometry imports: a second copy of paper would be a second, unset-up scope */
import paper from 'paper/dist/paper-core'
import { ensurePaper, pathToRing } from '../boolean-ops.js'
import { pathD } from './pathMath.js'

/* PAINTED REGIONS (plan 58 W5.1, 2026-11-28; the user: "should we not account for paint?"). A path's own line can
 * enclose more than one area (a figure of eight has two). Paint fills ONE of them. A fill is stored as a seed, a point
 * inside the area with a colour: `layer.regions = [{ x, y, color }]`, layer-local like the nodes. The area is found
 * again from the path each time it is drawn, so it follows the nodes when they are edited; a seed left outside every
 * area draws nothing.
 * The areas come from the boolean geometry the editor already ships (paper, boolean-ops.js): the path closed (an
 * open one by its chord, as a fill closes it) with its crossings resolved into simple loops.
 * ponytail: the loops are recomputed when the nodes array changes (a WeakMap on it), fine for a path of tens of
 * nodes; a spatial index if painted paths grow to thousands. */
const cache = new WeakMap()

/* the simple loops a path's line encloses: [{ d, area, contains(x, y) }], smallest first */
export function loopsOf(nodes, closed) {
  if (!nodes || nodes.length < 2) return []
  const hit = cache.get(nodes)
  if (hit && hit.closed === closed) return hit.loops
  ensurePaper()
  let loops = []
  try {
    const item = paper.PathItem.create(pathD(nodes, true))
    const resolved = item.resolveCrossings()
    const kids = resolved.children?.length ? resolved.children : [resolved]
    loops = kids.filter((k) => Math.abs(k.area) > 1).map((k) => {
      const ring = pathToRing(k)
      const copy = k.clone({ insert: false })
      return { d: pathD(ring, true), area: Math.abs(k.area), contains: (x, y) => copy.contains(new paper.Point(x, y)) }
    }).sort((a, b) => a.area - b.area)
    item.remove(); resolved.remove()
  } catch (e) { console.warn('paint: the path\'s areas could not be found —', e?.message || e); loops = [] }
  cache.set(nodes, { closed, loops })
  return loops
}

/* the smallest loop holding the point, or null */
export const loopAt = (nodes, closed, x, y) => loopsOf(nodes, closed).find((l) => l.contains(x, y)) ?? null

/* what to draw for a layer's seeds: [{ d, color }] */
export function regionShapes(layer) {
  if (!layer.regions?.length) return []
  return layer.regions.map((r) => { const l = loopAt(layer.nodes, !!layer.closed, r.x, r.y); return l ? { d: l.d, color: r.color } : null }).filter(Boolean)
}

/* Paint's click: a seed in the same loop goes (the fill clears), else one is added. Returns the next regions. */
export function toggleRegion(layer, x, y, color) {
  const loop = loopAt(layer.nodes, !!layer.closed, x, y)
  if (!loop) return null
  const regions = layer.regions ?? []
  const inLoop = (r) => loopAt(layer.nodes, !!layer.closed, r.x, r.y) === loop
  return regions.some(inLoop) ? regions.filter((r) => !inLoop(r)) : [...regions, { x, y, color }]
}

/* seeds move and scale with the nodes (a re-origin shifts by -dx, -dy; a resize or flip scales about the origin) */
export const shiftRegions = (regions, dx, dy) => (regions?.length ? regions.map((r) => ({ ...r, x: r.x + dx, y: r.y + dy })) : regions)
export const scaleRegions = (regions, sx, sy) => (regions?.length ? regions.map((r) => ({ ...r, x: r.x * sx, y: r.y * sy })) : regions)
