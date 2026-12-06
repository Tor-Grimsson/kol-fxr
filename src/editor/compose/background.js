/* BACKGROUND IS A RECTANGLE (plan 95 1.1, his "is background a special layer? ... it shouldnt"). A `background` layer
   filled its frame and nothing else: no box, no handles. In a frames document it opens as the rectangle the Rectangle
   tool draws, at its frame's box and turn with its colour, so it selects, moves and resizes as any shape; the picture
   is the same. Without its frame in the list it is left as it was. Nothing to convert: the SAME list. */
export function plainBackgrounds(layers) {
  if (!Array.isArray(layers) || !layers.some((l) => l?.type === 'background')) return layers
  return layers.map((l) => {
    if (l?.type !== 'background') return l
    const f = layers.find((x) => x.type === 'frame' && x.id === l.frameId)
    if (!f) return l
    return { ...l, type: 'shape', kind: 'rect', name: l.name ?? 'Background', x: f.x, y: f.y, w: f.w, h: f.h, ...(f.rotation ? { rotation: f.rotation } : {}) }
  })
}
