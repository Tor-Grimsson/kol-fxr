import { WindowLayerEffects as KolWindowLayerEffects } from '@kolkrabbi/kol-component'
import { findLayerDeep, LAYER_EFFECTS, layerEffectsOf, makeEffect, useComposeState, useLayerEdit } from '../engine.js'
import { ParamList } from '../../labs/Params.jsx'

/* Layer effects is KOL's `WindowLayerEffects` (kol-component 0.422.0); for the selected layer, with none it draws nothing.
   fxr's window is in `_local/retired/102-fxr-48-to-kol/`. */
export default function WindowLayerEffects({ onClose }) {
  const { selectedId, layers, palette } = useComposeState()
  const layer = selectedId && selectedId !== 'canvas' ? findLayerDeep(layers, selectedId) : null
  const { patch } = useLayerEdit(layer?.id, { history: 'coalesce' })
  if (!layer) return null
  return <KolWindowLayerEffects onClose={onClose} ParamList={ParamList} engine={{ layer, palette, patch, LAYER_EFFECTS, layerEffectsOf, makeEffect }} />
}
