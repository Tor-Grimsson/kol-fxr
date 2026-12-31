import { useMemo } from 'react'
import { AssetGrid, PopoverPanel } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { FAMILIES } from '../generate/windows.js'
import { shapeOutlineD } from '../compose/shape-math.js'
import { VECTOR_EFFECTS } from './MenuEffects.jsx'
import { PICTURE_ASPECT, useEffectPictures } from './effectPictures.js'

/* THE EFFECTS PICKER (kol-ds-ui plan-2026-12-31-fills-effects-tuner 5.2): the window beside the rail the other pickers use
   (KOL's PopoverPanel), a search and KOL's tiles under their categories. `kind`: shader (the filter chain's stages, in
   `groups`, `[{ title, items: [def] }]`), vector (the seven) or generate (the families and the rows that draw). A
   shader's tile is that effect on one picture, the left half before and the right half after (./effectPictures.js); a
   vector effect's the same on a star; the others show their icon. `onPick(value)`: `stage:id`, `vfx:key`, `gen:family`,
   `content:type`, `morph` or `line-swell`. `off` names the values that are greyed, `value` the picked one. */
const TITLES = { shader: 'Shader', vector: 'Vector', generate: 'Generate' }
const GENERATE = [
  ...FAMILIES.map((f) => ({ id: `gen:${f.id}`, label: f.label, icon: 'grid-3x3' })),
  { id: 'gen:repeat', label: 'Repeat', icon: 'copy' },
  { id: 'content:pattern', label: 'Pattern', icon: 'grid-3x3' },
  { id: 'content:kinetic', label: 'Kinetic type', icon: 'font-01' },
  { id: 'content:loop', label: 'Motion', icon: 'keyframe' },
  { id: 'morph', label: 'Morph', icon: 'bold' },
  { id: 'line-swell', label: 'Line Swell', icon: 'hatch' },
  /* the motion window, which adds a layer of its own; Motion above is a row in this one */
  { id: 'gen:motion', label: 'Motion…', icon: 'keyframe' },
]
const Glyph = ({ name }) => <span className="flex size-full items-center justify-center bg-ui-field text-oq-64"><IconLoader name={name} size={24} /></span>

const STAR = { type: 'shape', kind: 'star', x: 0, y: 0, w: 160, h: 160 }
const Star = ({ on }) => (
  <svg viewBox="-100 -40 360 240" aria-hidden className="block size-full bg-ui-field text-surface-on-primary"><path d={shapeOutlineD(on ? { ...STAR, [on]: true } : STAR)} fill="currentColor" /></svg>
)

const NONE = []
export default function PickerEffects({ anchor, kind, groups = NONE, value, off = NONE, onPick, onClose }) {
  const defs = useMemo(() => (kind === 'shader' ? groups.flatMap((g) => g.items) : NONE), [kind, groups.flatMap((g) => g.items.map((d) => d.id)).join()]) // eslint-disable-line react-hooks/exhaustive-deps
  const { before, after } = useEffectPictures(defs)
  const img = (src) => <img src={src} alt="" draggable={false} />
  const tiles = kind === 'shader'
    ? groups.flatMap((g) => g.items.map((d) => ({
      id: `stage:${d.id}`, label: d.label, group: g.title,
      ...(after[d.id] ? { before: img(before), after: img(after[d.id]) } : { preview: after[d.id] === null || !before ? <Glyph name="sparkles" /> : img(before) }),
    })))
    : kind === 'vector'
      ? VECTOR_EFFECTS.map((e) => ({ id: `vfx:${e.key}`, label: e.label, group: 'Vector', before: <Star />, after: <Star on={e.key} /> }))
      : GENERATE.map(({ icon, ...t }) => ({ ...t, group: 'Generate', preview: <Glyph name={icon} /> }))
  return (
    <PopoverPanel anchor={anchor} open onClose={onClose} title={TITLES[kind]} aria-label={TITLES[kind]} className="max-h-120">
      <div className="flex min-h-0 flex-col px-4 pb-4" data-effects-picker={kind}>
        <AssetGrid cols={2} aspect={PICTURE_ASPECT} search tiles={tiles.map((t) => ({ ...t, disabled: off.includes(t.id) }))} value={value} onPick={(t) => onPick(t.id)} />
      </div>
    </PopoverPanel>
  )
}
