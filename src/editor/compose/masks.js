import { shapeToPathNodes } from './shape-math'
import { pathD, shiftNode } from './path-math'
import { applyVectorFx } from './vectorEffects'
import { frameOutline } from './frame'

/**
 * MASKS (G8 — Figma / Affinity / Illustrator): a shape or path set as a mask clips the layer
 * directly below it in the stack. The mask layer carries `isMask`; its target carries `maskedBy`
 * (the mask's id). Both stay ordinary layers — Release mask clears the two keys.
 *
 * ponytail: top-level layers only, and the mask's rotation / skew are not folded into its
 * outline; add both if a rotated mask or a masked layer inside a group is wanted.
 */

/* the layer's outline in CANVAS coords (vector effects applied), or null */
export function canvasOutline(layer) {
  /* a frame masks with its box (W5: Figma's frame menu has Use as mask) */
  if (layer.type === 'frame' && layer.w > 0 && layer.h > 0) return frameOutline(layer)
  if (layer.type === 'path' && Array.isArray(layer.nodes)) {
    const at = (ring) => ring.map((n) => shiftNode(n, layer.x ?? 0, layer.y ?? 0))
    return [pathD(at(applyVectorFx(layer, layer.nodes, !!layer.closed)), !!layer.closed), ...(layer.closed ? layer.holes ?? [] : []).map((h) => pathD(at(h), true))].join(' ')
  }
  if (layer.type === 'shape') {
    const geo = shapeToPathNodes(layer)
    if (!geo || !geo.closed) return null
    const at = (ring) => ring.map((n) => shiftNode(n, layer.x ?? 0, layer.y ?? 0))
    /* a ring's hole clips too */
    return [pathD(at(applyVectorFx(layer, geo.nodes, true)), true), ...(geo.holes ?? []).map((h) => pathD(at(h), true))].join(' ')
  }
  return null
}

export const canMask = (layer) => !!layer && !layer.locked && canvasOutline(layer) != null

/* What the canvas draws: masks hidden, each masked layer given its clip in its OWN local px. */
export function resolveMasks(layers) {
  if (!layers.some((l) => l.isMask)) return layers
  const byId = new Map(layers.map((l) => [l.id, l]))
  return layers.filter((l) => !l.isMask).map((l) => {
    const mask = l.maskedBy && byId.get(l.maskedBy)
    if (!mask) return l
    if (mask.type === 'frame') {
      const d = canvasOutline({ ...mask, x: (mask.x ?? 0) - (l.x ?? 0), y: (mask.y ?? 0) - (l.y ?? 0) })
      return d ? { ...l, _clipD: d } : l
    }
    const geo = mask.type === 'path'
      ? { nodes: applyVectorFx(mask, mask.nodes, !!mask.closed), closed: !!mask.closed, holes: mask.closed ? mask.holes : null }
      : (() => { const g = shapeToPathNodes(mask); return g && { nodes: applyVectorFx(mask, g.nodes, true), closed: true, holes: g.holes } })()
    if (!geo) return l
    const local = (ring) => ring.map((n) => shiftNode(n, (mask.x ?? 0) - (l.x ?? 0), (mask.y ?? 0) - (l.y ?? 0)))
    return { ...l, _clipD: [geo.nodes, ...(geo.holes ?? [])].map((r) => pathD(local(r), true)).join(' ') }
  })
}
