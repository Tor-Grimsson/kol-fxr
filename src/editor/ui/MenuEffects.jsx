import { Menu } from '@kolkrabbi/kol-component'
import { LAYER_EFFECTS } from '../compose/layerEffects.js'

/* MenuEffects: dropped from the Effects plus (kol-ds-ui plan-2026-12-31-fills-effects-tuner 5.2). One flat list of 13
   rows, no submenu: the ten Layer Effects in the engine's order, then Shader, Vector and Generate, each of which opens
   the picker with its categories (./PickerEffects.jsx). `off` names the rows that are greyed. `onSelect(row)`: a Layer
   Effect's id, or `pick:shader`, `pick:vector`, `pick:generate`. */
export const VECTOR_EFFECTS = [
  { key: 'offsetOn', label: 'Offset path' },
  { key: 'smoothOn', label: 'Smooth' },
  { key: 'puckerOn', label: 'Pucker & bloat' },
  { key: 'twistOn', label: 'Twist' },
  { key: 'warpOn', label: 'Warp' },
  { key: 'zigzagOn', label: 'Zigzag', icon: 'wave-tri' },
  { key: 'distressOn', label: 'Distress' },
]
/* the ten's glyphs from your icons, picked by meaning (no effect glyphs exist) */
export const FX_ICONS = { bevel: 'cube', outline: 'select-frame', threeD: '3d-cube', innerShadow: 'drop-hatch', innerGlow: 'sparkle', colorOverlay: 'drop', gradientOverlay: 'gen-gradient', outerGlow: 'wand-sparkles', outerShadow: 'drop-circle', gaussianBlur: 'transparency' }
const PICKS = [
  { label: 'Shader', icon: 'sparkles', value: 'pick:shader' },
  { label: 'Vector', icon: 'pen', value: 'pick:vector' },
  { label: 'Generate', icon: 'grid-3x3', value: 'pick:generate' },
]

export default function MenuEffects({ anchor, open, onClose, onSelect, off = [] }) {
  const rows = (list) => list.map((r) => ({ ...r, disabled: off.includes(r.value) }))
  /* 202 wide, the file's MenuEffects (W9 9.1); no KOL size sits at 202 */
  return <Menu aria-label="Add effect" anchor={anchor} open={open} onClose={onClose} onSelect={(row) => onSelect?.(row)} panelClassName="w-[202px]"
    groups={[rows(LAYER_EFFECTS.map((d) => ({ label: d.label, value: d.id, icon: FX_ICONS[d.id] }))), rows(PICKS)]} />
}
