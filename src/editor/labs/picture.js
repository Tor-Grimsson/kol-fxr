import { pictureValues, readsPicture, keyOf } from '../../generate/lineSwell/labs.js'
import { schemaFor } from '../../generate/index.js'
import { stylePicture } from '../../generate/picture.js'

/* THE PICTURE A PIECE IN LABS DRAWS FROM (plan 104 1.1). It lives on the one layer, `layer.picture` (generate/picture.js),
   on the two kinds that read one: a Line Swell board and a Generate style. An effect's picture is its photo layer's
   source. A pick in Labs resets or replaces the layer, so the picture is handed over here: to the next tool that takes
   one, or kept for this visit while a tool that takes none is on the stage. */
let last = null
let drawn = true   /* whether the last piece that held it was drawn from it, or only kept it beside a shape */

const formOf = (loopId) => String(loopId ?? '').replace(/^lineswell-/, '')
const isSwell = (l, type = l?.type) => type === 'loop' && String(l?.loopId ?? '').startsWith('lineswell-')
const imageRow = (style) => schemaFor(style).some((r) => r.key === 'fKind')

/* the picture a layer holds, as `layer.picture`'s shape */
export function pictureOf(layer) {
  if (layer?.type === 'photo') return layer.src && layer.srcType !== 'webcam' ? { src: layer.src, srcType: layer.srcType ?? 'image', fit: layer.fit === 'contain' ? 'fit' : 'fill' } : null
  return layer?.picture?.src ? layer.picture : null
}
export const keptPicture = (layer) => pictureOf(layer) ?? last
export const rememberPicture = (pic, on = true) => { last = pic; drawn = on }

/* whether the piece on the stage is drawn from its picture now */
export function drawsPicture(layer) {
  if (!pictureOf(layer)) return false
  if (layer.type === 'photo') return true
  if (isSwell(layer)) return readsPicture(formOf(layer.loopId), layer)
  return layer.type === 'generate' && layer.fKind === 'image'
}
export const takesPicture = (layer, type = layer?.type) => (isSwell(layer, type) ? !!pictureValues(formOf(layer.loopId)) : type === 'generate' ? imageRow(layer.genStyle) : false)

/* the values that put a piece on its picture */
export function onPicture(layer, type = layer.type, moving = false) {
  if (isSwell(layer, type)) return Object.fromEntries(Object.entries(pictureValues(formOf(layer.loopId), moving) ?? {}).map(([k, v]) => [keyOf(k), v]))
  if (type === 'generate' && imageRow(layer.genStyle)) return stylePicture(layer)
  return {}
}

/* a pick's patch with the picture handed over: drawn from it at once when the piece before was */
export function carryPicture(layer, type, patch) {
  const pic = pictureOf(layer)
  if (pic) rememberPicture(pic, drawsPicture(layer))
  if (type !== 'loop' && type !== 'generate') return patch
  const next = { ...(layer?.type === type ? { loopId: layer.loopId, genStyle: layer.genStyle } : {}), ...patch }
  if (!takesPicture(next, type)) return layer?.picture && layer.type === type ? { ...patch, picture: undefined, _beforePicture: undefined } : patch
  const kept = pic ?? last
  if (!kept) return patch
  return { ...patch, ...(drawn ? onPicture(next, type) : {}), picture: kept, _beforePicture: undefined }
}
/* what an effect takes over: its photo layer's source */
export const asPhoto = (pic) => (pic ? { src: pic.src, srcType: pic.srcType, fit: pic.fit === 'fit' ? 'contain' : 'cover' } : {})
