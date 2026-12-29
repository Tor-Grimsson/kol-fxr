import { rowLabelForLayer, useComposeState } from '../shell/engine.js'

/* A document's Layers rows and their type icons, the Editor's and Labs' left rail (moved out of pages/Editor.jsx, plan
   115 4.1: Labs wears the Editor's chrome) */
/* the type icon of a Layers row, by the layer's real type (the engine's LayerStack map, then by meaning): a shape by its
   kind, a boolean by its operation, a photo by its source, a generative layer (loop, misc) as sparkles */
/* a frame draws the dock's Frame tool icon, `frame` (plan 95 1.2, his word: one frame icon; it was KOL's `hash`) */
const TYPE_ICONS = { frame: 'frame', background: 'square', pattern: 'ptrn-dot', photo: 'image', text: 'type', group: 'square-dashed', bool: 'boolean-unite', path: 'pen', loop: 'sparkles', misc: 'sparkles', kinetic: 'type' }
const SHAPE_ICONS = { logo: 'shapes', rect: 'rectangle', ellipse: 'circle', triangle: 'triangle', polygon: 'polygon', star: 'star', line: 'line', flatten: 'vector-nodes' }
export const iconFor = (l) => {
  if (l.type === 'shape') return SHAPE_ICONS[l.kind ?? 'logo'] ?? 'rectangle'
  if (l.type === 'bool') return l.op ? `boolean-${l.op}` : TYPE_ICONS.bool
  if (l.type === 'photo' && l.srcType === 'video') return 'video'
  return TYPE_ICONS[l.type] ?? 'rectangle'
}

export function useLayerRows() {
  const { layers, selectedIds, select } = useComposeState()
  const rows = (list, depth) => [...list].reverse().flatMap((l) => {
    const kids = (l.type === 'group' || l.type === 'bool') && Array.isArray(l.children) ? l.children : null
    return [
      { id: l.id, label: rowLabelForLayer(l), icon: iconFor(l), depth, open: kids ? true : undefined, selected: selectedIds.includes(l.id), onClick: () => select(l.id) },
      ...(kids ? rows(kids, depth + 1) : []),
    ]
  })
  return rows(layers, 0)
}
