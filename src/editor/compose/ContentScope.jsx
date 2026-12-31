import { createContext, useMemo } from 'react'
import { ComposeContext } from './composeContext'
import { useComposeState } from './state'
import { findLayerDeep } from './helpers'
import { contentOf, contentView, hasSourcePaint, patchSourceFill, sourceFillView } from './layerModel'

/**
 * ContentScope (W22, ./layerModel.js) — the settings of an effect row that draws (pattern, kinetic type, generate,
 * motion) are the old layer's own settings surfaces, reused unchanged: inside the scope the layer reads as the row's
 * old layer (its params on the layer's box) and every write to the layer's id lands in the row. Writes to any other
 * layer pass through. The row's params live in the layer, so undo, duplicate and save carry them.
 */
const swapDeep = (list, id, next) => list.map((l) => (l.id === id ? next : Array.isArray(l.children) ? { ...l, children: swapDeep(l.children, id, next) } : l))

/* `fill` (plan 59 W3.2): the scope is the layer's pattern or generator fill instead of a row, its params in `layer.fill`;
   a paint slot's name (plan 60 W1, ../compose/paintSlot.js) for the stroke's or a row's */
/* true inside a paint's own settings: a colour there is solid, for a gradient has no place inside a fill (plan 121) */
export const InPaint = createContext(false)
export default function ContentScope({ hostId, rowKey, fill = false, children }) {
  const state = useComposeState()
  const host = findLayerDeep(state.layers, hostId)
  const slot = fill === true ? 'fill' : fill || null
  const row = slot ? null : contentOf(host).find((c) => c.key === rowKey)
  const view = useMemo(() => (slot ? (host && hasSourcePaint(host, slot) ? sourceFillView(host, slot) : null) : host && row ? contentView(host, row) : null), [slot, host, row])
  const value = useMemo(() => (view ? {
    ...state,
    layers: swapDeep(state.layers, hostId, view),
    updateLayer: (id, patch) => (id !== hostId ? state.updateLayer(id, patch)
      : slot ? state.updateLayer(hostId, patchSourceFill(host, patch, slot)) : state.updateContent(hostId, rowKey, patch)),
  } : state), [state, view, hostId, rowKey, slot, host])
  if (!view) return null
  return <InPaint.Provider value={!!slot}><ComposeContext.Provider value={value}>{children}</ComposeContext.Provider></InPaint.Provider>
}
