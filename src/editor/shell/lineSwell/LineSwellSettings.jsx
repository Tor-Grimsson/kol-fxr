import { useEffect, useMemo } from 'react'
import { LineSwellSettings as KolLineSwellSettings } from '@kolkrabbi/kol-component'
import { formOf, presetsOf } from '../../../generate/lineSwell/index.js'
import LineSwellPicture from './LineSwellPicture.jsx'
import RailTweaks from '../../ui/RailTweaks.jsx'
import { plainLabel } from '../../../generate/lineSwell/labels.js'
export { plainLabel }
import { tilesOf, tileAt, slotOf, gradientSource } from '../../../generate/lineSwell/tiles.js'
import { libraryImage, loadLibraryMark } from '../../../generate/lineSwell/library.js'

/* A form's settings (plan-2026-11-19-kolbox-whats-left R8.2): the board's Tweaks panel (spec.json) drawn by the kit's
   one spec panel, ui/RailTweaks.jsx. What is Line Swell's alone stays here: the head's `preset`, the References page's
   marks for this form as pictures; `layerSource`, the selected layer offered as a `shape`; the controls' names in plain words.
   onChange(name, value); onValues(values) sets them all. `spec`, when given, is the declaration to draw in place of the
   form's (Labs: a loop board, or a form with its Motion section). The head and the preset pictures are KOL's
   `LineSwellSettings` (kol-component 0.423.0); fxr's panel is in `_local/retired/102-fxr-48-to-kol/`. */

const labelsOf = (spec) => Object.fromEntries((spec.sections ?? []).flatMap((s) => s.controls.map((c) => [c.name, plainLabel(c.name)])))

/* his longest names pass the grid's 76 */
const LABEL_W = 88

/* the Sheet and the library (plan 76 4.3): what a control does past writing its value
   - variant: loads tile n of the form's sheet, all of its values (generate/lineSwell/tiles.js); past the last tile it is
     only the number
   - newSlot (Save): the settings as they stand become one more tile, kept in the file (`values.slots`)
   - removeSlot (Remove): the saved tile the number is on goes, the ones after it move up
   - the gradient's preset: the effect it names, at that effect's settings, on the gradient's own controls
   - library: the mark is drawn in first, then picked, so the drawing finds it ready
   `slotStore` { slots, setSlots }, when given, keeps the slots in place of the values (Labs: the app's store) */
function sheetAction(form, values, name, v, onChange, onValues, slotStore) {
  const slots = slotStore ? slotStore.slots : values.slots ?? []
  const withSlots = { ...values, slots }
  const out = (vals) => { if (!slotStore) return onValues(vals); const { slots: _s, ...rest } = vals; return onValues(rest) }
  if (name === 'variant') {
    const t = tileAt(form, Math.round(Number(v)) || 0, withSlots)
    return out(t ? t.values : { ...values, variant: v })
  }
  if (name === 'newSlot') {
    const next = [...slots, slotOf(values)]
    if (slotStore) slotStore.setSlots(next)
    return out({ ...values, slots: next, variant: tilesOf(form, withSlots).length })
  }
  if (name === 'removeSlot') {
    const t = tilesOf(form, withSlots)[values.variant]
    if (t?.slot == null) return undefined
    const next = slots.filter((_, i) => i !== t.slot)
    if (slotStore) slotStore.setSlots(next)
    return out({ ...values, slots: next, variant: 0 })
  }
  if (form === 'gradient' && name === 'preset') return onValues({ ...values, ...gradientSource(v), preset: v })
  if (name === 'library' && v !== 'none') return loadLibraryMark(v).then(() => onChange(name, v), () => onChange(name, v))
  return onChange(name, v)
}

export default function LineSwellSettings({ form, spec: given, values, label, onChange, onValues, layerSource = false, slotStore = null }) {
  /* a file opened on a library mark draws it in, then draws again */
  const lib = values?.library
  useEffect(() => {
    if (lib && lib !== 'none' && !libraryImage(lib)) loadLibraryMark(lib).then(() => onValues({ ...values }), () => {})
  }, [lib]) // eslint-disable-line react-hooks/exhaustive-deps
  const base = given ?? formOf(form)
  const spec = useMemo(() => (base && layerSource
    ? { ...base, sections: base.sections.map((s) => ({ ...s, controls: s.controls.map((c) => (c.name === 'shape' ? { ...c, options: ['layer', ...c.options] } : c)) })) }
    : base), [base, layerSource])
  if (!spec) return null
  return (
    <KolLineSwellSettings form={form} label={label} presets={presetsOf(form)} values={values} picture={(p) => <LineSwellPicture form={form} values={p.values} />} onValues={onValues}>
      <RailTweaks spec={spec} values={values} onChange={(name, v) => sheetAction(form, values, name, v, onChange, onValues, slotStore)} labels={labelsOf(spec)} labelWidth={LABEL_W} />
    </KolLineSwellSettings>
  )
}
