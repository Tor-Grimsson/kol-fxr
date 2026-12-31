import { useState } from 'react'
import { LabeledControl } from '@kolkrabbi/kol-component'
import { PaintField, PaintRowFrame } from '../shell/properties/Sections.jsx'
import { Act, useBeside } from '../shell/properties/parts.jsx'
import PopoverPaint from '../ui/PopoverPaint.jsx'
import { GRADIENT_KINDS } from '../compose/gradient'
import { paintKey, toneStart } from '../../loops/lib/paints.js'
import { loopById } from '../../loops/registry.js'

/* THE FINISH SECTION'S GRADIENT (plan 121 1.3): the colours a piece runs a value through, as the Editor's paint row and
   picker. Unset it shows the piece's own colours as stops, and the first change stores them; the minus takes them off
   again. Linear alone: the colours follow the piece's value, low to high, and not a place on the frame. */
const LINEAR = GRADIENT_KINDS.slice(0, 1)
/* a piece's colour is solid or a gradient: it takes no picture, clip or pattern */
export const COLOUR_KINDS = ['Solid', 'Gradient']
/* does the layer's piece have a place for a gradient on this colour? (registry.js, penrose/host.js) */
export const holdsPaint = (layer, key) => (layer.type === 'loop' || layer.type === 'misc') && !!loopById(layer.loopId)?.params?.some((p) => p.key === paintKey(key))
export default function GradientRow({ param: p, schema, layer, setProp, palette }) {
  const [ref, anchor] = useBeside()
  const [open, setOpen] = useState(false)
  const set = layer[p.key], paint = set ?? toneStart(p.start, layer, (r) => schema.find((q) => q.key === r)?.default)
  return (
    <LabeledControl horizontal label={p.label}>
      <PaintRowFrame ref={ref} pickId={`${layer.id}:${p.key}`} className="min-w-0 flex-1">
        <PaintField paint={paint} palette={palette} box={layer} kind={p.label} lit={open} onOpen={() => setOpen((o) => !o)}
          actions={set ? <Act icon="minus" label="Remove gradient" onClick={() => setProp(p.key, null)} /> : undefined} />
        <PopoverPaint anchor={anchor} open={open} onClose={() => setOpen(false)} slot="tone" paint={paint} onPaint={(v) => setProp(p.key, v)} kinds={['Gradient']} gradientKinds={LINEAR} palette={palette} />
      </PaintRowFrame>
    </LabeledControl>
  )
}
