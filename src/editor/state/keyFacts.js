import { useEffect } from 'react'
import { COVER_TYPES } from '../compose/state.jsx'
import { CONVERTIBLE_KINDS, freeBeside, insideOf, layerAt, outsideOf } from '../compose/tree.js'
import { motionFlip, setKeyFacts } from './keymap.js'
import { canOrbit } from './tools.jsx'

/* WHAT THE EDITOR'S KEYS CAN ACT ON NOW (review 2026-12-29 P32): a keymap entry's `needs` names one of these, and the
   shortcut lists leave out the entries whose fact is false. Each reads the same guard as the key's handler
   (compose/CanvasArea.jsx, ui/listMoves.js, shell/layers/LayersList.jsx). */
/* what draws modulation dots: a generator, or a layer with an effect */
const DOTTED = new Set(['loop', 'misc', 'kinetic', 'generate', 'pattern'])
const has = (l) => DOTTED.has(l.type) || !!l.filters?.length || !!l.content?.some(has)

export function factsOf({ layers, selectedIds, lyr }) {
  const ids = selectedIds.filter((id) => id !== 'canvas')
  const picked = ids.map((id) => layerAt(layers, id)).filter(Boolean)
  const one = picked.length === 1 ? picked[0] : null
  const shape = (l) => l?.type === 'shape' && CONVERTIBLE_KINDS.has(l.kind)
  const free = picked.some((l) => !l.locked), last = picked.at(-1)
  return {
    any: selectedIds.length > 0,
    layer: picked.length > 0,
    one: !!one,
    unlocked: free,
    placed: picked.some((l) => !l.locked && !COVER_TYPES.includes(l.type)),
    boxed: picked.some((l) => typeof l.x === 'number' && l.w != null),
    three: picked.length >= 3,
    ungroup: last?.type === 'group' || (last?.type === 'frame' && !!last.children?.length),
    convert: free && (last?.type === 'bool' || shape(last)),
    flatten: free && (last?.type === 'bool' || shape(last) || picked.length > 1),
    nodes: !last?.locked && (last?.type === 'path' || shape(last)),
    inside: ids.some((id) => insideOf(layers, id).length) || (!!one && ((one.type === 'text' && !one.locked) || one.type === 'path' || shape(one))),
    outside: ids.some((id) => outsideOf(layers, id)),
    beside: !!last && freeBeside(layers, last.id).length > 0,
    orbit: canOrbit(layers),
    frames: !lyr,
    generator: picked.some(has),
    motion: !!motionFlip(one),
  }
}

/* a screen says what its keys can act on, and nothing once it is gone */
export function useKeyFacts(facts) {
  useEffect(() => { setKeyFacts(facts) })
  useEffect(() => () => setKeyFacts(null), [])
}
