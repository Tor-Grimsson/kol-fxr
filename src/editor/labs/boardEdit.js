import { useSyncExternalStore } from 'react'
import { boardOf, setSlot, shuffleSlots } from '../../loops/interface/board.js'
import { widgetById } from '../../loops/interface/widgets.js'
import { mulberry32, randomizeSchema } from '../lib/rng.js'

/* THE INTERFACE BOARD IN LABS: what its overlay (BoardOverlay.jsx) and its rail (InterfaceLabs.jsx) share. The grid and
   its edits are the loop's own (loops/interface/board.js); here are the picked slot, kept off the file, and the rolls. */
export const isBoard = (layer) => layer?.type === 'loop' && layer.loopId === 'interface-board'
export const layerBoard = (layer) => boardOf(layer, Math.max(1, layer.w ?? 1), Math.max(1, layer.h ?? 1))

let picked = null
const subs = new Set()
export function pickSlot(id) {
  if (picked === id) return
  picked = id
  subs.forEach((f) => f())
}
export const usePickedSlot = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => picked)

/* the slots that are not locked change places */
export const shuffleBoard = (layer, seed) => ({ board: shuffleSlots(layerBoard(layer), mulberry32(seed >>> 0)), _rollSeed: seed })
/* the knobs and the seed of every widget that is not locked */
export function rollWidgets(layer, seed) {
  const rand = mulberry32(seed >>> 0)
  const board = layerBoard(layer).slots.filter((s) => !s.locked).reduce((b, s) => setSlot(b, s.id, {
    seed: 1 + Math.floor(rand() * 99), params: { ...s.params, ...randomizeSchema(widgetById(s.widget).params, rand) },
  }), layerBoard(layer))
  return { board, _rollSeed: seed }
}
/* both, for a variation and Randomize all */
export const rollBoard = (layer, seed) => shuffleBoard({ ...layer, ...rollWidgets(layer, seed) }, seed)
