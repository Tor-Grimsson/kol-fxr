/* FX'S RIGHT RAIL, EFFECTS (plan 110 W3): the edited effect's preset (with previous and next, Randomise and Reset) and
   its rows; a dither's palette and bloom; then Post Process, the stack after the first effect, each with its eye, moved
   up and down, removed, picked to edit. The tabs sit in the rail's header (FxScreen). */
import { useRef, useState } from 'react'
import { Button, ColorInputRow, LabeledControlSection, Menu, MenuDropdown, NavRow, Switch, Tooltip } from '@kolkrabbi/kol-component'
import { Row, Rows } from './Rows.jsx'
import { BLOOM_ROWS, MORE_GROUPS, PALETTES, TABS, effectLabel, effectParams, newEffect, presetsOf, rowsOf } from './settings.js'
import { filterById } from '../filters/index.js'
import { isBinding } from '../editor/params/resolve.js'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'

const icon = (name, label, onClick, rest = {}) => <Tooltip label={label}><Button iconOnly={name} aria-label={label} onClick={onClick} {...rest} /></Tooltip>
/* + and its menu: every tab's presets, a group a tab */
function AddEffect({ onAdd }) {
  const at = useRef(null)
  const [open, setOpen] = useState(false)
  /* More's rows keep the Editor menu's groups (plan 110 6.1) */
  const rowsIn = (t, list) => list.filter((x) => !x.divider).map((x) => ({ label: `${t.label}, ${x.label}`, value: `${t.value}|${x.value}` }))
  const groups = TABS.flatMap((t) => (t.value === 'more'
    ? MORE_GROUPS.map((g) => rowsIn(t, g.ids.map((id) => ({ value: id, label: filterById(id).label }))))
    : [rowsIn(t, presetsOf(t.value))]))
  return (
    <>
      <Tooltip label="Add an effect"><Button ref={at} iconOnly="plus" aria-label="Add an effect" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-fx-add /></Tooltip>
      <Menu anchor={at} open={open} onClose={() => setOpen(false)} groups={groups} aria-label="Add an effect" placement="bottom-end" onSelect={(r) => { setOpen(false); onAdd(...String(r.value).split('|')) }} />
    </>
  )
}
const PALETTE_NAMES = Object.keys(PALETTES)
const step = (list, value, d) => list[(Math.max(0, list.indexOf(value)) + d + list.length) % list.length]

/* every number row moved to a random place in its range; bound rows kept */
export function randomised(e) {
  const p = { ...e.params }
  for (const r of rowsOf(e)) {
    if (r.type !== 'range' || isBinding(p[r.key]) || r.noRandom) continue
    const s = r.step ?? 1
    p[r.key] = Math.round((r.min + Math.random() * (r.max - r.min)) / s) * s
  }
  if (e.tab === 'dither') { const name = PALETTE_NAMES[Math.floor(Math.random() * PALETTE_NAMES.length)]; p.palette = name; p.colors = PALETTES[name] }
  return { ...e, params: p }
}

function Palette({ p, set }) {
  const name = PALETTES[p.palette] ? p.palette : 'Noir'
  const pick = (n) => { set('palette', n); set('colors', PALETTES[n]) }
  const colors = p.colors ?? PALETTES.Noir
  const write = (list) => { set('palette', 'Custom'); set('colors', list) }
  return (
    <LabeledControlSection variant="rail" label="Palette" end={icon('plus', 'Add a colour', () => write([...colors, '#808080']), { 'data-fx-add-colour': true })}>
      <span className="flex min-w-0 items-center gap-1">
        <MenuDropdown fused={false} ariaLabel="Palette" className="min-w-0 flex-1" value={p.palette === 'Custom' ? 'Custom' : name}
          options={[...PALETTE_NAMES.map((n) => ({ value: n, label: n })), ...(p.palette === 'Custom' ? [{ value: 'Custom', label: 'Custom' }] : [])]} onChange={pick} />
        {icon('chevron-left', 'Previous palette', () => pick(step(PALETTE_NAMES, name, -1)))}
        {icon('chevron-right', 'Next palette', () => pick(step(PALETTE_NAMES, name, 1)))}
      </span>
      {colors.map((c, i) => (
        <div key={i} className="flex items-center gap-1" data-fx-colour={i}>
          <ColorInputRow variant="joined" picker={PopoverSolid} label={`Colour ${i + 1}`} value={c} opacity={null} onChange={(x) => write(colors.map((y, j) => (j === i ? x : y)))} />
          {colors.length > 2 && icon('minus', 'Remove the colour', () => write(colors.filter((_, j) => j !== i)))}
        </div>
      ))}
    </LabeledControlSection>
  )
}

export default function EffectsRail({ fx, sel, setSel, setEffect, setEffects }) {
  const e = fx.effects[sel] ?? fx.effects[0]
  const set = (k, v) => setEffect(sel, (x) => ({ ...x, params: { ...x.params, [k]: typeof v === 'function' ? v(x.params[k]) : v } }))
  const presets = presetsOf(e.tab)
  const values = presets.filter((x) => !x.divider).map((x) => x.value)
  const setPreset = (v) => setEffect(sel, (x) => ({ ...x, preset: v, params: x.tab === 'dither' ? x.params : effectParams(x.tab, v) }))
  const stack = fx.effects.slice(1)
  const move = (i, d) => setEffects((list) => { const l = [...list], j = i + d; if (j < 1 || j >= l.length) return list; [l[i], l[j]] = [l[j], l[i]]; return l })
  return (
    <div className="flex flex-col" data-fx-effects>
      <LabeledControlSection variant="rail" label={sel === 0 ? 'Effect' : `Post Process ${sel}`}>
        <span className="flex min-w-0 items-center gap-1">
          <MenuDropdown fused={false} ariaLabel="Preset" className="min-w-0 flex-1" value={e.preset} options={presets} onChange={setPreset} data-fx-preset />
          {icon('chevron-left', 'Previous preset', () => setPreset(step(values, e.preset, -1)), { 'data-fx-prev': true })}
          {icon('chevron-right', 'Next preset', () => setPreset(step(values, e.preset, 1)), { 'data-fx-next': true })}
        </span>
        <div className="flex gap-1">
          <Button variant="secondary" className="flex-1" iconLeft="dices" onClick={() => setEffect(sel, randomised)} data-fx-randomise>Randomise</Button>
          <Button variant="secondary" className="flex-1" onClick={() => setEffect(sel, (x) => ({ ...x, params: effectParams(x.tab, x.preset) }))} data-fx-reset-effect>Reset</Button>
        </div>
      </LabeledControlSection>
      <Rows key={`${e.id}${e.preset}`} schema={rowsOf(e)} values={e.params} set={set} />
      {e.tab === 'dither' && <Palette p={e.params} set={set} />}
      {e.tab === 'dither' && (
        <LabeledControlSection variant="rail" label="Bloom" end={<Switch aria-label="Bloom" checked={!!e.params.bloom} onChange={(v) => set('bloom', v)} data-fx-bloom />}>
          {e.params.bloom && BLOOM_ROWS.map((r) => <Row key={r.key} p={r} values={e.params} set={set} />)}
        </LabeledControlSection>
      )}
      <LabeledControlSection variant="rail" label="Post Process"
        end={<AddEffect onAdd={(tab, preset) => { setEffects((l) => [...l, newEffect(tab, preset)]); setSel(fx.effects.length) }} />}>
        <nav className="-mx-1.5 flex flex-col">
          <div className="flex items-center" data-fx-stack-row={0}>
            <span className="min-w-0 flex-1"><NavRow size="xs" label={effectLabel(fx.effects[0])} selected={sel === 0} onClick={() => setSel(0)} /></span>
            {icon(fx.effects[0].on ? 'eye-on' : 'eye-off', fx.effects[0].on ? 'Hide the effect' : 'Show the effect', () => setEffect(0, (y) => ({ ...y, on: !y.on })), { 'data-fx-eye': 0 })}
          </div>
          {stack.map((x, k) => {
            const i = k + 1
            return (
              <div key={x.id} className="flex items-center" data-fx-stack-row={i}>
                <span className="min-w-0 flex-1"><NavRow size="xs" label={effectLabel(x)} selected={sel === i} onClick={() => setSel(i)} /></span>
                {icon(x.on ? 'eye-on' : 'eye-off', x.on ? 'Hide the effect' : 'Show the effect', () => setEffect(i, (y) => ({ ...y, on: !y.on })), { 'data-fx-eye': i })}
                {icon('chevron-up', 'Move up', () => move(i, -1))}
                {icon('chevron-down', 'Move down', () => move(i, 1))}
                {icon('minus', 'Remove', () => { setEffects((l) => l.filter((_, j) => j !== i)); setSel(0) })}
              </div>
            )
          })}
        </nav>
        {!stack.length && <p className="kol-ui-help text-oq-64">Effects added here run after the first, in order.</p>}
      </LabeledControlSection>
    </div>
  )
}
