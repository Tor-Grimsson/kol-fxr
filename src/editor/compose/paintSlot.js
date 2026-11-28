/* A PAINT'S PLACE ON A LAYER (plan 60 W1): every paint the Fill picker makes (paintFill.js, gradient.js, layerModel.js
 * hasSourceFill) can sit in one of four places, each null where that place is solid (its colour drawn as before):
 *   'fill'        the own fill, `layer.fill`
 *   'stroke'      the own stroke, `layer.strokePaint`
 *   'fills:i'     a fill row, `layer.fills[i].paint`
 *   'strokes:i'   a stroke row, `layer.strokes[i].paint` */
export function paintAt(l, slot = 'fill') {
  if (!l) return null
  if (slot === 'fill') return l.fill ?? null
  if (slot === 'stroke') return l.strokePaint ?? null
  const [list, i] = slot.split(':')
  return l[list]?.[Number(i)]?.paint ?? null
}

/* the patch that puts `paint` in the slot */
export function paintPatch(l, slot, paint) {
  if (slot === 'fill') return { fill: paint }
  if (slot === 'stroke') return { strokePaint: paint }
  const [list, i] = slot.split(':')
  return { [list]: (l[list] ?? []).map((r, j) => (j === Number(i) ? { ...r, paint } : r)) }
}

/* a paint that draws something: a gradient, an older tiled pattern, a pattern or generator source, a picture or a clip */
export const paintDraws = (p) => !!p?.type && !p.hidden && (p.type === 'gradient' || p.type === 'pattern' || ((p.type === 'image' || p.type === 'video') && (!!p.src || p.srcType === 'webcam')))
