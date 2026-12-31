/* FX'S RAIL ROWS (plan 110 3.1 and 3.5): one row per setting on KOL's parts (LabeledControl, ControlGroup and
   ControlSlider, Switch, MenuDropdown, ColorInputRow), each number with Generate's bind dot (labs/Params.jsx BindDot), its
   modulation under it while bound. A spec is fxr's schema grammar: { key, label, type: range | toggle | select | color |
   text, min, max, step, options, unit }. `values` is the settings object, `set(key, value)` writes one. */
import { useState } from 'react'
import { ColorInputRow, ControlGroup, ControlSlider, Input, LabeledControl, LightPad, LabeledControlSection, MenuDropdown, Switch } from '@kolkrabbi/kol-component'
import { BindDot, ModulationEditor } from '../editor/labs/Params.jsx'
import { isBinding } from '../editor/params/resolve.js'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'

const opts = (o) => (o ?? []).map((x) => (typeof x === 'object' ? { value: String(x.value ?? x.id), label: x.label } : { value: String(x), label: String(x) }))

function Text({ label, value, onCommit }) {
  const [draft, setDraft] = useState(null)
  return (
    <Input size="xs" className="min-w-0 flex-1" aria-label={label} value={draft ?? String(value ?? '')}
      onFocus={() => setDraft(String(value ?? ''))} onChange={(e) => { setDraft(e.target.value); onCommit(e.target.value) }}
      onBlur={() => setDraft(null)} />
  )
}

const turn = (deg) => (((90 - deg) % 360) + 360) % 360

export function Row({ p, values, set }) {
  const v = values[p.key] ?? p.default
  const label = p.label ?? p.key
  const bound = isBinding(v)
  const dot = (p.type === 'range' || p.type === 'number') && <BindDot always param={{ ...p, label }} layer={values} setProp={set} />
  let control = null
  if (bound) control = <span className="kol-ui-help flex-1 text-oq-64">Modulated</span>
  /* a light's angle is KOL's LightPad (kol-component 0.487.0). Its 0 is above and turns with the clock; the
     setting's 0 is at the right and turns against it, so the row converts both ways */
  else if (p.control === 'light') control = <LightPad aria-label={label} angleLabel={label} angle={turn(Number(v))} onChange={({ angle }) => set(p.key, turn(angle))} />
  else if (p.type === 'range' || p.type === 'number') {
    const step = p.step ?? 1
    const dec = step < 1 ? (String(step).split('.')[1]?.length ?? 2) : 0
    control = (
      <ControlGroup variant="joined" className="min-w-0 flex-1" aria-label={label} value={Number(v)} min={p.min} max={p.max} step={step}
        formatValue={(x) => `${dec ? Number(x).toFixed(dec) : x}${p.unit ?? ''}`} onChange={(x) => set(p.key, x)}>
        <ControlSlider />
      </ControlGroup>
    )
  } else if (p.type === 'toggle' || p.type === 'boolean') control = <Switch size="xs" aria-label={label} checked={!!v} onChange={(x) => set(p.key, x)} />
  else if (p.type === 'select' || p.type === 'segmented') {
    const o = opts(p.options)
    control = <MenuDropdown fused={false} ariaLabel={label} className="min-w-0 flex-1" value={String(v)} options={o} onChange={(x) => set(p.key, typeof p.options?.[0]?.value === 'number' || typeof p.options?.[0] === 'number' ? Number(x) : x)} />
  } else if (p.type === 'color') control = <ColorInputRow variant="joined" picker={PopoverSolid} label={label} value={v} opacity={null} onChange={(x) => set(p.key, x)} />
  else if (p.type === 'text') control = <Text label={label} value={v} onCommit={(x) => set(p.key, x)} />
  if (!control) return null
  return (
    <>
      <LabeledControl horizontal labelWidth={92} align={!bound && (p.type === 'toggle' || p.type === 'boolean') ? 'end' : undefined} label={<span className="flex min-w-0 items-center gap-1">{dot}<span className="truncate">{label}</span></span>} data-fx-row={p.key}>
        {control}
      </LabeledControl>
      {bound && v.bind === 'mod' && <div className="flex flex-col gap-2 pl-3" data-fx-mod={p.key}><ModulationEditor layer={values} param={{ ...p, label }} setProp={set} /></div>}
    </>
  )
}

/* a schema's rows, one section per its `section` (or `title`), the hidden ones left out */
export function Rows({ schema, values, set, title = 'Settings' }) {
  const groups = []
  for (const p of schema) {
    if (p.type === 'hidden' || p.hidden || (p.when && !p.when(values))) continue
    const t = p.section ?? title
    const last = groups[groups.length - 1]
    if (last && last.t === t) last.rows.push(p)
    else groups.push({ t, rows: [p] })
  }
  /* a schema may come back to a section after another (the Editor's Pixi filters do), so a section's key is its place */
  return groups.map((g, i) => (
    <LabeledControlSection key={`${i}:${g.t}`} variant="rail" label={g.t}>
      {g.rows.map((p, j) => <Row key={p.key ?? `row${j}`} p={p} values={values} set={set} />)}
    </LabeledControlSection>
  ))
}
