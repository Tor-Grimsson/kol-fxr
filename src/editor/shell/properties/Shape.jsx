import { FieldPair, InputGroup } from '@kolkrabbi/kol-component'
import { arcSweep } from '../../compose/shape-math'
import { Field } from './parts.jsx'

/* Appearance's shape fields, beside the canvas dots (plan 59 W1.2, W1.3; his shots 42, 44): a star's count and ratio,
   a polygon's count, an ellipse's arc as start, sweep and ratio. They write what the dots write (shape-math's fields:
   `points`, `sides`, `innerRatio`, `arcStart`, `arcEnd`, `arcRatio`), clamped as shape-math draws them. */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

export default function ShapeFields({ layer, edit }) {
  const { kind } = layer
  if (kind === 'star' || kind === 'polygon') {
    const key = kind === 'star' ? 'points' : 'sides'
    const count = <Field icon="asterisk" aria-label="Count" value={layer[key] ?? 5} onCommit={(n) => edit.setProp(key, clamp(Math.round(n), 3, 12))} />
    const ratio = kind === 'star'
      ? <Field icon="angle" aria-label="Ratio" value={((layer.innerRatio ?? 0.5) * 100).toFixed(1)} trailing="%" onCommit={(n) => edit.setProp('innerRatio', Math.round(clamp(n / 100, 0.1, 0.95) * 1000) / 1000)} />
      : null
    return <div className="contents" data-shape-fields={kind}><FieldPair size="xs" first={count} second={ratio} /></div>
  }
  if (kind !== 'ellipse') return null
  const start = layer.arcStart ?? 0
  const sweep = arcSweep(layer)
  /* the end follows the start and the sweep; a whole sweep is the start itself (shape-math reads 0 as 360) */
  const endOf = (s, sw) => (sw >= 360 ? s : Math.round(((s + sw) % 360) * 10) / 10)
  return (
    <div className="contents" data-shape-fields="ellipse">
      <FieldPair size="xs" span first={(
        <InputGroup size="xs" className="w-full">
          <Field icon="pie-quarter" aria-label="Arc start" value={`${Math.round(start * 10) / 10}°`} onCommit={(n) => { const s = ((n % 360) + 360) % 360; edit.patch({ arcStart: s, arcEnd: endOf(s, sweep) }) }} />
          <Field aria-label="Arc sweep" value={Math.round((sweep / 3.6) * 10) / 10} trailing="%" onCommit={(n) => edit.patch({ arcEnd: endOf(start, clamp(n, 0.3, 100) * 3.6) })} />
          <Field aria-label="Arc ratio" value={Math.round((layer.arcRatio ?? 0) * 1000) / 10} trailing="%" onCommit={(n) => edit.setProp('arcRatio', Math.round(clamp(n, 0, 99) * 10) / 1000)} />
        </InputGroup>
      )} />
    </div>
  )
}
