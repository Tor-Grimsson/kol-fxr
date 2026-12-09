import { WindowStroke as KolWindowStroke } from '@kolkrabbi/kol-component'
import { findLayerDeep, useComposeState, useLayerEdit } from '../engine.js'

/* Stroke is KOL's `WindowStroke` (kol-component 0.422.0) on the selected layer, one undo step per burst (coalesce).
   Strokeable: shape, text and pattern layers, unlocked; anything else and the rows are greyed. A weight on a fill-only
   layer gives it a black stroke to draw; style is stored as the dash array, with a round cap for dots. fxr's window is in
   `_local/retired/102-fxr-48-to-kol/`. */
const styleFromDash = (dash, cap) => (!dash ? 'solid' : cap === 'round' && /^[0-2]\s+[3-9]/.test(dash) ? 'dotted' : 'dashed')
const STROKEABLE_TYPES = new Set(['shape', 'text', 'pattern'])
const DASH_FOR_STYLE = { solid: '', dashed: '8 6', dotted: '2 6' }

export default function WindowStroke({ onClose }) {
  const { selectedId, layers } = useComposeState()
  const layer = selectedId && selectedId !== 'canvas' ? findLayerDeep(layers, selectedId) : null
  const ok = !!layer && STROKEABLE_TYPES.has(layer.type) && !layer.locked
  const edit = useLayerEdit(ok ? layer.id : null, { history: 'coalesce' })
  const cap = layer?.strokeLinecap ?? 'butt'
  const value = { weight: layer?.strokeWidth ?? 0, style: styleFromDash(layer?.strokeDasharray ?? '', cap), cap, join: layer?.strokeLinejoin ?? 'miter' }
  const onWeight = (n) => {
    if (!ok) return
    if (n > 0 && !layer.stroke) edit.patch({ strokeWidth: n, stroke: '#000000' })
    else edit.setProp('strokeWidth', n)
  }
  const onStyle = (s) => ok && edit.patch({ strokeDasharray: DASH_FOR_STYLE[s] ?? '', strokeLinecap: s === 'dotted' ? 'round' : cap === 'round' ? 'butt' : cap })
  return (
    <KolWindowStroke value={value} layerId={layer?.id} disabled={!ok} onWeight={onWeight} onStyle={onStyle}
      onCap={(v) => edit.setProp('strokeLinecap', v)} onJoin={(v) => edit.setProp('strokeLinejoin', v)} onClose={onClose} />
  )
}
