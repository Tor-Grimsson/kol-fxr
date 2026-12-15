import { useState } from 'react'
import { findLayerDeep, useColorTarget, useComposeState, useLayerEdit } from '../engine.js'
import { eyedrop } from './eyedrop.jsx'
import { WindowColor as KolWindowColor } from '@kolkrabbi/kol-component'

/* Color: KOL's WindowColor (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.16) on the engine's colour target (useColorTarget:
   the app's fill and stroke pair, written to the selected layer or the canvas, drags coalesced to one undo step).
   Opacity is the selected layer's, the canvas fill's, else held here; Add style keeps the colour as a style of the file. */
function useOpacity() {
  const { selectedId, layers, canvasFillOpacity, setCanvasFillOpacity } = useComposeState()
  const isCanvas = selectedId === 'canvas'
  const layer = !isCanvas && selectedId ? findLayerDeep(layers, selectedId) : null
  const edit = useLayerEdit(layer && !layer.locked ? layer.id : null, { history: 'coalesce' })
  const [local, setLocal] = useState(100)
  const value = isCanvas ? Math.round((canvasFillOpacity ?? 1) * 100) : layer ? Math.round((layer.opacity ?? 1) * 100) : local
  const onChange = isCanvas ? (v) => setCanvasFillOpacity(v / 100) : layer ? (v) => edit.setProp('opacity', v / 100) : setLocal
  return [value, onChange]
}

export default function WindowColor({ onClose }) {
  const target = useColorTarget({ history: 'coalesce' })
  const { saveStyle } = useComposeState()
  const [opacity, onOpacity] = useOpacity()
  return (
    <KolWindowColor hex={target.hex} fillHex={target.fillHex} strokeHex={target.strokeHex} activePaint={target.activePaint}
      onActivePaint={target.setActivePaint} onSwap={target.swap} onChange={target.onChange} onEyedrop={eyedrop}
      opacity={opacity} onOpacity={onOpacity} onAddStyle={(color) => saveStyle('color', { color, opacity: 1 })} onClose={onClose} />
  )
}
