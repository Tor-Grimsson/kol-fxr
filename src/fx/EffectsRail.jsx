/* FX'S RIGHT RAIL, EFFECTS (plan 110 W3): the edited effect's preset (with previous and next, Randomise and Reset) and
   its rows; a dither's palette and bloom; then Post Process, the stack after the first effect, each with its eye, dragged
   or moved up and down, removed, picked to edit. The tabs sit in the rail's header (FxScreen). */
import { Button, ButtonBase, ButtonGroup, ColorInputRow, FieldPair, InputGroup, LabeledControlSection, Menu, MenuDropdown, RailAct, RailHint, StepList, Switch, Tooltip } from '@kolkrabbi/kol-component'
import { Row, Rows } from './Rows.jsx'
import { BLOOM_ROWS, MORE_GROUPS, PALETTES, TABS, effectLabel, effectParams, newEffect, presetOf, presetsOf, rowsOf, styled, tabOf } from './settings.js'
import { filterById } from '../filters/index.js'
import { isBinding } from '../editor/params/resolve.js'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'

const icon = (name, label, onClick, rest = {}) => <Tooltip label={label}><Button iconOnly={name} aria-label={label} onClick={onClick} {...rest} /></Tooltip>
/* + and its menu: every tab's presets, a group a tab */
function AddEffect({ onAdd }) {
  /* More's rows keep the Editor menu's groups (plan 110 6.1) */
  const rowsIn = (t, list) => list.filter((x) => !x.divider).map((x) => ({ label: `${t.label}, ${x.label}`, value: `${t.value}|${x.value}` }))
  const groups = TABS.flatMap((t) => (t.value === 'more'
    ? MORE_GROUPS.map((g) => rowsIn(t, g.ids.map((id) => ({ value: id, label: filterById(id).label }))))
    : [rowsIn(t, presetsOf(t.value))]))
  return (
    <Menu groups={groups} aria-label="Add an effect" align="end" onSelect={(r) => onAdd(...String(r.value).split('|'))}
      trigger={({ open, props }) => <Button iconOnly="plus" aria-label="Add an effect" aria-expanded={open} data-fx-add {...props} />} />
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
      <InputGroup size="xs" className="w-full">
        {icon('chevron-left', 'Previous palette', () => pick(step(PALETTE_NAMES, name, -1)), { variant: 'primary' })}
        <MenuDropdown fused={false} ariaLabel="Palette" className="min-w-0 flex-1" value={p.palette === 'Custom' ? 'Custom' : name}
          options={[...PALETTE_NAMES.map((n) => ({ value: n, label: n })), ...(p.palette === 'Custom' ? [{ value: 'Custom', label: 'Custom' }] : [])]} onChange={pick} />
        {icon('chevron-right', 'Next palette', () => pick(step(PALETTE_NAMES, name, 1)), { variant: 'primary' })}
      </InputGroup>
      {colors.map((c, i) => (
        <FieldPair key={i} span data-fx-colour={i}
          first={<ColorInputRow variant="joined" picker={PopoverSolid} label={`Colour ${i + 1}`} value={c} opacity={null} onChange={(x) => write(colors.map((y, j) => (j === i ? x : y)))} />}
          trailing={colors.length > 2 && <RailAct icon="minus" label="Remove the colour" onClick={() => write(colors.filter((_, j) => j !== i))} />} />
      ))}
    </LabeledControlSection>
  )
}

export default function EffectsRail({ fx, sel, setSel, setEffect, setEffects }) {
  const e = fx.effects[sel] ?? fx.effects[0]
  const set = (k, v) => setEffect(sel, (x) => styled({ ...x, params: { ...x.params, [k]: typeof v === 'function' ? v(x.params[k]) : v } }))
  /* the tab it shows under and its place in that tab's list; none where the style has no presets (settings.js) */
  const tab = tabOf(e), preset = presetOf(e)
  const presets = presetsOf(tab)
  const values = presets.filter((x) => !x.divider).map((x) => x.value)
  const setPreset = (v) => setEffect(sel, (x) => ({ ...x, tab, preset: v, params: tab === 'dither' ? x.params : effectParams(tab, v) }))
  const stack = fx.effects.slice(1)
  const move = (from, to) => setEffects((list) => { if (from < 1 || to < 1 || to >= list.length) return list; const l = [...list]; l.splice(to, 0, ...l.splice(from, 1)); return l })
  return (
    <>
      <LabeledControlSection variant="rail" label={sel === 0 ? 'Effect' : `Post Process ${sel}`}>
        {preset != null && <InputGroup size="xs" className="w-full">
          {icon('chevron-left', 'Previous preset', () => setPreset(step(values, preset, -1)), { variant: 'primary', 'data-fx-prev': true })}
          <MenuDropdown fused={false} ariaLabel="Preset" className="min-w-0 flex-1" value={preset} options={presets} onChange={setPreset} data-fx-preset />
          {icon('chevron-right', 'Next preset', () => setPreset(step(values, preset, 1)), { variant: 'primary', 'data-fx-next': true })}
        </InputGroup>}
        <ButtonGroup columns={2}>
          <Button variant="secondary" iconLeft="dices" onClick={() => setEffect(sel, randomised)} data-fx-randomise>Randomise</Button>
          <Button variant="secondary" onClick={() => setEffect(sel, (x) => ({ ...x, params: effectParams(x.tab, x.preset) }))} data-fx-reset-effect>Reset</Button>
        </ButtonGroup>
      </LabeledControlSection>
      <Rows key={`${e.id}${e.preset}`} schema={rowsOf(e)} values={e.params} set={set} />
      {e.tab === 'dither' && <Palette p={e.params} set={set} />}
      {e.tab === 'dither' && (
        <LabeledControlSection variant="rail" label="Bloom" end={<Switch size="xs" aria-label="Bloom" checked={!!e.params.bloom} onChange={(v) => set('bloom', v)} data-fx-bloom />}>
          {e.params.bloom && BLOOM_ROWS.map((r) => <Row key={r.key} p={r} values={e.params} set={set} />)}
        </LabeledControlSection>
      )}
      <LabeledControlSection variant="rail" label="Post Process"
        end={<AddEffect onAdd={(tab, preset) => { setEffects((l) => [...l, newEffect(tab, preset)]); setSel(fx.effects.length) }} />}>
        <StepList variant="labs" activeIndex={sel} onSelect={setSel} onMove={move}
          items={fx.effects.map((x, i) => ({
            id: x.id,
            label: <ButtonBase hover={false} className="block w-full truncate text-left" aria-current={sel === i ? 'page' : undefined} data-fx-stack-row={i}>{effectLabel(x)}</ButtonBase>,
            actions: [
              { icon: x.on ? 'eye-on' : 'eye-off', label: x.on ? 'Hide the effect' : 'Show the effect', onClick: () => setEffect(i, (y) => ({ ...y, on: !y.on })) },
              ...(i > 0 ? [
                { icon: 'chevron-up', label: 'Move up', onClick: () => move(i, i - 1) },
                { icon: 'chevron-down', label: 'Move down', onClick: () => move(i, i + 1) },
                { icon: 'minus', label: 'Remove', onClick: () => { setEffects((l) => l.filter((_, j) => j !== i)); setSel(0) } },
              ] : []),
            ],
          }))} />
        {!stack.length && <RailHint docked>Effects added here run after the first, in order.</RailHint>}
      </LabeledControlSection>
    </>
  )
}
