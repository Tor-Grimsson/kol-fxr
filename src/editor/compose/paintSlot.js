/* A PAINT'S PLACE ON A LAYER (plan 60 W1): every paint the Fill picker makes (paintFill.js, gradient.js, layerModel.js
 * hasSourceFill) can sit in one of four places, each null where that place is solid (its colour drawn as before):
 *   'fill'        the own fill, `layer.fill`
 *   'stroke'      the own stroke, `layer.strokePaint`
 *   'fills:i'     a fill row, `layer.fills[i].paint`
 *   'strokes:i'   a stroke row, `layer.strokes[i].paint`
 * and beside a simulation's colour (plan 121, loops/lib/paints.js):
 *   'param:key'   `layer.<key>Paint` */
export function paintAt(l, slot = 'fill') {
  if (!l) return null
  if (slot === 'fill') return l.fill ?? null
  if (slot === 'stroke') return l.strokePaint ?? null
  const [list, i] = slot.split(':')
  if (list === 'param') return l[`${i}Paint`] ?? null
  return l[list]?.[Number(i)]?.paint ?? null
}

/* the patch that puts `paint` in the slot */
export function paintPatch(l, slot, paint) {
  if (slot === 'fill') return { fill: paint }
  if (slot === 'stroke') return { strokePaint: paint }
  const [list, i] = slot.split(':')
  if (list === 'param') return { [`${i}Paint`]: paint }
  return { [list]: (l[list] ?? []).map((r, j) => (j === Number(i) ? { ...r, paint } : r)) }
}

/* a paint that draws something: a gradient, an older tiled pattern, a pattern or generator source, a picture or a clip */
export const paintDraws = (p) => !!p?.type && !p.hidden && (p.type === 'gradient' || p.type === 'pattern' || ((p.type === 'image' || p.type === 'video') && (!!p.src || p.srcType === 'webcam')))

/* A PAINT'S OWN OPACITY (plan 126 1.2): a paint that is not solid keeps `opacity` on itself, 1 when unset, as it keeps
   `hidden`. A first fill's `fillOpacity` is its colour's and is never read for a paint: a shape drawn with the 20%
   grey and then given a picture would have faded with it. A row in `fills` keeps its opacity on the row. */
export const paintOpacity = (p) => (typeof p?.opacity === 'number' ? Math.min(1, Math.max(0, p.opacity)) : 1)
