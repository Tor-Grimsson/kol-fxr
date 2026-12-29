import { movable } from '../../generate/motion.js'
import { getAppSettings, isBinding, loopById, visibleParams } from '../labs/engine.js'

/* ONE FINGER ON THE PICTURE (plan 103 1.1, 1.4). A piece that reads the pointer itself gets the finger as it is; any other
   piece has two of its sliders under it, X across and Y up, written as plain values (a Mouse binding reads the window and
   an export holds it still). The pair is kept on the layer, `_touchX` and `_touchY`: a param's key, or 'off'. */
const OWN_ENGINES = new Set(['drift', 'iridescent', 'softforms'])
const OWN_LOOPS = new Set(['life-game', 'flow-growth'])
const POINTER = new Set(['mouseX', 'mouseY', 'layerX', 'layerY'])
const boundToPointer = (v) => isBinding(v) && v.bind === 'mod' && POINTER.has(v.source)

const pieceOf = (layer) => (layer?.type === 'loop' || layer?.type === 'misc' ? loopById(layer.loopId) : null)
export const isPressPiece = (layer) => ['penrose', 'interface'].includes(pieceOf(layer)?.group)
export function readsPointer(layer) {
  const loop = pieceOf(layer)
  if (!loop) return false
  if (isPressPiece(layer)) return true
  if (Object.values(layer).some(boundToPointer)) return true
  return layer.mouse !== false && (OWN_LOOPS.has(loop.id) || OWN_ENGINES.has(loop.engine))
}

/* the sliders a finger can drive */
export const touchParams = (layer) => (layer?.type === 'generate' ? movable(layer) : visibleParams(pieceOf(layer)?.params ?? [], layer))
  /* a seed and Line Swell's sheet number (variant, its random set) jump, so no finger slides them */
  .filter((p) => p.type === 'range' && p.min != null && p.max != null && !/seed|^variant$|^random/i.test(p.key))
export function touchPair(layer) {
  if (!(pieceOf(layer) || layer?.type === 'generate') || readsPointer(layer) || getAppSettings().interactions === false) return null
  const list = touchParams(layer)
  const free = list.filter((p) => !isBinding(layer[p.key]))
  const at = (k, i) => (k === 'off' ? null : k ? free.find((p) => p.key === k) ?? null : free[i] ?? null)
  const x = at(layer._touchX, 0), y = at(layer._touchY, 1)
  return { list, x, y }
}
/* a place 0 to 1 along a param's range, on its step */
export function valueAt(p, f) {
  const step = p.step ?? 1
  const v = p.min + Math.min(1, Math.max(0, f)) * (p.max - p.min)
  const dec = String(step).split('.')[1]?.length ?? 0
  return Number(Math.min(p.max, Math.max(p.min, p.min + Math.round((v - p.min) / step) * step)).toFixed(dec))
}
