import { useEffect, useState, useContext } from 'react'
import {
  ANGLED_SHAPES, isBinding, loopById, makeSweep, mulberry32, randomSeed, rolesOf, SWEEP_PRESETS, SWEEP_SHAPE_OPTIONS,
  SWEEP_TARGET_OPTIONS, SWEEP_TRAVEL_OPTIONS, useComposeState, useLayerEdit, useRolesVersion, visibleParams,
} from './engine.js'
import { ParamList, ParamRows, ParamSelect } from './Params.jsx'
import { COLOUR_KINDS, holdsPaint } from './GradientRow.jsx'
import { InPaint } from '../compose/ContentScope.jsx'
import { hidePatch, opacityParam, percentOf, showPatch, storedOf } from './colorRows.js'
import { PaintSlotRow } from '../shell/properties/Sections.jsx'
import { Act } from '../shell/properties/parts.jsx'
import { Button, FieldPair, LabeledControl, LabeledControlSection, RailCameraPoses, RailForms, Badge, Switch, useMobile, XYPad } from '@kolkrabbi/kol-component'
import RailDropdown from '../phone/RailDropdown.jsx'

/* The labs' own parts (round 4 W7, 7.2), each the package's inspector of the same name carried row for row in
   kolbox's kit: SoftformsLayers, CameraPoseSlots, ParatypeTools and the effects' SweepStack. Their
   rows, words, limits and writes are the package's; the drawing is KOL's (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.17):
   the Forms section is RailForms, the poses RailCameraPoses. */

/* ── Soft Forms: the Forms list (the package's SoftformsLayers) ── */
const MAX_FORMS = 5
const TYPE_OPTS_2D = [
  { value: 'teardrop', label: 'Teardrop' }, { value: 'pill', label: 'Pill' }, { value: 'dome', label: 'Dome' },
  { value: 'orb', label: 'Orb' }, { value: 'super', label: 'Lozenge' },
]
const TYPE_OPTS_3D = [
  { value: 'sphere', label: 'Sphere' }, { value: 'capsule', label: 'Capsule' }, { value: 'teardrop', label: 'Teardrop' }, { value: 'lozenge', label: 'Lozenge' },
]
const CTRL_2D = [
  { k: 'x', label: 'Position X', min: -1, max: 1, step: 0.01, def: 0 },
  { k: 'y', label: 'Position Y', min: -1, max: 1, step: 0.01, def: 0 },
  { k: 'sx', label: 'Scale X', min: 0.12, max: 1.6, step: 0.01, def: 0.6 },
  { k: 'sy', label: 'Scale Y', min: 0.12, max: 1.6, step: 0.01, def: 0.6, fallback: 'sx' },
  { k: 'rot', label: 'Rotation', min: 0, max: 360, step: 1, def: 0 },
  { k: 'hue', label: 'Hue', min: 0, max: 1, step: 0.01, def: 0 },
]
const CTRL_3D = [
  { k: 'x', label: 'Position X', min: -1.2, max: 1.2, step: 0.01, def: 0 },
  { k: 'y', label: 'Position Y', min: -1.2, max: 1.2, step: 0.01, def: 0 },
  { k: 'z', label: 'Position Z', min: -1.2, max: 1.2, step: 0.01, def: 0 },
  { k: 'sx', label: 'Scale X', min: 0.12, max: 1.6, step: 0.01, def: 0.7 },
  { k: 'sy', label: 'Scale Y', min: 0.12, max: 1.6, step: 0.01, def: 0.7, fallback: 'sx' },
  { k: 'sz', label: 'Scale Z', min: 0.12, max: 1.6, step: 0.01, def: 0.7, fallback: 'sx' },
  { k: 'rot', label: 'Rotation', min: 0, max: 360, step: 1, def: 0 },
  { k: 'hue', label: 'Hue', min: 0, max: 1, step: 0.01, def: 0 },
]
const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const round2 = (v) => Math.round(v * 100) / 100
const rnd = (rng, a, b) => a + rng() * (b - a)
const inDisk = (rng, R) => { const r = R * Math.sqrt(rng()), th = rng() * TAU; return [r * Math.cos(th), r * Math.sin(th)] }
const inBall = (rng, R) => {
  const r = R * Math.cbrt(rng()), th = rng() * TAU, ph = Math.acos(2 * rng() - 1)
  return [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) * 0.8]
}
const recenter2 = (arr) => {
  const n = arr.length || 1
  const c = arr.reduce((a, f) => ({ x: a.x + f.x / n, y: a.y + f.y / n }), { x: 0, y: 0 })
  return arr.map((f) => ({ ...f, x: round2(f.x - c.x), y: round2(f.y - c.y) }))
}
const recenter3 = (arr) => {
  const n = arr.length || 1
  const c = arr.reduce((a, f) => ({ x: a.x + f.x / n, y: a.y + f.y / n, z: a.z + f.z / n }), { x: 0, y: 0, z: 0 })
  return arr.map((f) => ({ ...f, x: round2(f.x - c.x), y: round2(f.y - c.y), z: round2(f.z - c.z) }))
}

export function SoftformsLayers({ layer }) {
  const { updateLayer } = useComposeState()
  const edit = useLayerEdit(layer.id, { history: 'coalesce' })
  const is3d = layer.loopId === 'softforms3d'
  const metaball = is3d && !!layer.metaball
  const typeOpts = is3d ? TYPE_OPTS_3D : TYPE_OPTS_2D
  const ctrls = is3d ? CTRL_3D : CTRL_2D
  const minForms = metaball ? 2 : 1
  const forms = Array.isArray(layer.forms) ? layer.forms : []

  const [sel, setSel] = useState(-1)
  const selForm = sel >= 0 && sel < forms.length ? forms[sel] : null
  const selectForm = (i) => {
    setSel(i)
    window.dispatchEvent(new CustomEvent('kol:softform-select', { detail: { id: layer.id, index: i, from: 'panel' } }))
  }
  useEffect(() => {
    const onSel = (e) => { if (e.detail?.id === layer.id && e.detail.from === 'canvas') setSel(e.detail.index) }
    window.addEventListener('kol:softform-select', onSel)
    return () => window.removeEventListener('kol:softform-select', onSel)
  }, [layer.id])

  const writeForms = (next) => updateLayer(layer.id, { forms: next })
  const updSel = (k, v) => edit.patch({ forms: forms.map((f, i) => (i === sel ? { ...f, [k]: v } : f)) })
  const addForm = () => {
    if (forms.length >= MAX_FORMS) return
    const f = is3d
      ? { t: 'sphere', x: 0, y: 0, z: 0, sx: 0.7, sy: 0.7, sz: 0.7, rot: 0, hue: round2(Math.random()) }
      : { t: 'dome', x: 0, y: 0, sx: 0.6, sy: 0.6, rot: 0, hue: round2(Math.random()) }
    writeForms([...forms, f])
    selectForm(forms.length)
  }
  const dupForm = (i) => {
    if (forms.length >= MAX_FORMS) return
    const c = { ...forms[i], x: clamp((forms[i].x ?? 0) + 0.12, -1.2, 1.2), y: clamp((forms[i].y ?? 0) - 0.1, -1.2, 1.2) }
    writeForms([...forms.slice(0, i + 1), c, ...forms.slice(i + 1)])
    selectForm(i + 1)
  }
  const delForm = (i) => { if (forms.length <= minForms) return; writeForms(forms.filter((_, k) => k !== i)); selectForm(-1) }
  const swapForm = (i, j) => {
    if (j < 0 || j >= forms.length) return
    const n = [...forms]; [n[i], n[j]] = [n[j], n[i]]; writeForms(n)
    selectForm(j)
  }
  const rollColor = () => { const rng = mulberry32(randomSeed()); writeForms(forms.map((f) => ({ ...f, hue: round2(rng()) }))) }
  const rollTransform = () => {
    const rng = mulberry32(randomSeed())
    writeForms(forms.map((f) => (is3d
      ? { ...f, x: round2(rnd(rng, -0.7, 0.7)), y: round2(rnd(rng, -0.7, 0.7)), z: round2(rnd(rng, -0.5, 0.5)), rot: Math.round(rnd(rng, 0, 360)) }
      : { ...f, x: round2(rnd(rng, -0.55, 0.55)), y: round2(rnd(rng, -0.75, 0.75)), rot: Math.round(rnd(rng, 0, 360)) })))
  }
  const rollScale = () => {
    const rng = mulberry32(randomSeed())
    writeForms(forms.map((f) => {
      const sx = round2(rnd(rng, 0.35, 0.95)), sy = round2(rnd(rng, 0.35, 0.95))
      return is3d ? { ...f, sx, sy, sz: round2(rnd(rng, 0.35, 0.95)) } : { ...f, sx, sy }
    }))
  }
  const rollAnim = () => { const rng = mulberry32(randomSeed()); updateLayer(layer.id, { motion: round2(rnd(rng, 0, 1.1)), sweep: Math.round(rnd(rng, 0, 360)) }) }
  const rollRearrange = () => {
    const rng = mulberry32(randomSeed())
    if (is3d) {
      if (metaball) {
        const N = 2 + Math.floor(rng() * 4), R = rnd(rng, 0.45, 0.9)
        writeForms(recenter3(Array.from({ length: N }, (_, i) => {
          const [x, y, z] = inBall(rng, R), s = round2(rnd(rng, 0.5, 0.92))
          return { t: 'sphere', x: round2(x), y: round2(y), z: round2(z), sx: s, sy: s, sz: s, rot: 0, hue: round2(i / N) }
        })))
      } else {
        const R = rnd(rng, 0.6, 1.15)
        writeForms(recenter3(forms.map((f) => { const [x, y, z] = inBall(rng, R); return { ...f, x: round2(x), y: round2(y), z: round2(z), rot: Math.round(rnd(rng, 0, 360)) } })))
      }
      return
    }
    const N = 2 + Math.floor(rng() * 4), R = rnd(rng, 0.45, 0.85)
    writeForms(recenter2(Array.from({ length: N }, (_, i) => {
      const [x, y] = inDisk(rng, R)
      return {
        t: TYPE_OPTS_2D[Math.floor(rng() * TYPE_OPTS_2D.length)].value, x: round2(x), y: round2(y),
        sx: round2(rnd(rng, 0.4, 0.85)), sy: round2(rnd(rng, 0.4, 0.85)), rot: Math.round(rnd(rng, 0, 360)), hue: round2(i / N),
      }
    })))
  }
  const labelOf = (t) => typeOpts.find((o) => o.value === t)?.label ?? t

  /* reversed, as the real list: the topmost (last-painted) form at the top; `d` is the row, `n - 1 - d` the form */
  const n = forms.length
  return (
    <RailForms
      rows={forms.map((_, d) => ({ label: labelOf(forms[n - 1 - d].t) }))} active={sel >= 0 ? n - 1 - sel : -1}
      onSelect={(d) => selectForm(n - 1 - d)}
      onMove={(from, to) => { if (to >= 0 && to < n) swapForm(n - 1 - from, n - 1 - to) }}
      onDuplicate={n < MAX_FORMS ? (d) => dupForm(n - 1 - d) : undefined}
      onDelete={n > minForms ? (d) => delForm(n - 1 - d) : undefined}
      onAdd={n < MAX_FORMS ? addForm : undefined}
      onEdit={is3d ? undefined : () => window.dispatchEvent(new CustomEvent('kol:softform-edit', { detail: { id: layer.id, index: Math.max(0, sel) } }))}
      selected={selForm && {
        types: typeOpts, type: selForm.t, onType: (v) => writeForms(forms.map((f, i) => (i === sel ? { ...f, t: v } : f))),
        controls: ctrls.map((c) => {
          const raw = selForm[c.k] ?? (c.fallback ? selForm[c.fallback] : undefined)
          return { key: c.k, label: c.label, min: c.min, max: c.max, step: c.step, value: typeof raw === 'number' ? raw : c.def }
        }),
        onControl: updSel,
      }}
      rolls={{ color: rollColor, transform: rollTransform, scale: rollScale, animation: rollAnim, rearrange: rollRearrange }}
    />
  )
}

/* ── A loop's colours (plan 120 2.2): the Color section, one row to a colour, each the Editor's paint row (swatch, hex,
   percent, eye), picked by a press as a Fill row is. The row has no name column, as a Fill row has none: the colour's
   name is the swatch's tip and what a screen reader hears. A simulation's roles carry the percent and the eye
   (./colorRows.js); a colour with no opacity setting is the swatch and hex alone. Of a simulation's four roles only the
   ones the running piece has drawn are listed (penrose/roles.js), as its Layers list had it
   (`_local/retired/197-penrose-layers/`). The section's other settings follow the colours. Nothing drags: the piece
   itself fixes what is drawn on top. ── */
const ROLE_KEYS = new Set(['fg', 'accent', 'dim', 'warm'])
function RailColorRow({ param: p, op, painted, layer, setProp, patch, palette }) {
  const value = layer[p.key] === undefined ? p.default : layer[p.key]
  const stored = op ? Number(layer[`${p.key}Opacity`] ?? op.default) : null
  const hidden = op ? stored === 0 : false
  const hide = () => patch(hidePatch(layer, p.key, stored))
  const back = op ? showPatch(layer, p.key, op) : null
  return (
    <div data-param={p.key} className="contents">
      <PaintSlotRow {...(painted ? { layer, slot: `param:${p.key}`, kinds: COLOUR_KINDS } : { solid: true })} pickId={`${layer.id}:role:${p.key}`} kind={p.label} palette={palette} color={value} onColor={(v) => setProp(p.key, v)} hidden={hidden}
        opacity={op ? percentOf(hidden ? back[`${p.key}Opacity`] : stored, op.max) : undefined}
        onOpacity={op ? (n) => (n > 0 ? setProp(`${p.key}Opacity`, storedOf(n, op.max)) : hidden || hide()) : undefined}
        actions={op ? <Act icon={hidden ? 'eye-off' : 'eye-on'} label={hidden ? `Show ${p.label.toLowerCase()}` : `Hide ${p.label.toLowerCase()}`} onClick={() => (hidden ? patch(back) : hide())} /> : undefined} />
    </div>
  )
}
export function RailColors({ group, schema, layer, setProp, patch, palette }) {
  useRolesVersion()
  if (!group) return null
  const sim = loopById(layer.loopId)?.group === 'penrose' && layer.loopId?.startsWith('penrose-')
  const used = sim ? rolesOf(layer.loopId) : null
  /* a colour the Finish gradient stands in for draws nothing while it is set */
  const covered = new Set(layer.tonePaint ? schema.find((p) => p.key === 'tonePaint')?.covers : [])
  const inPaint = useContext(InPaint)
  const colors = group.params.filter((p) => p.type === 'color' && !covered.has(p.key) && !(used && ROLE_KEYS.has(p.key) && !used.has(p.key)))
  const rest = group.params.filter((p) => p.type !== 'color' && p.type !== 'hidden')
  return (
    <LabeledControlSection variant="editor" label={group.label} collapsible defaultOpen={!group.closed}>
      {colors.map((p) => <RailColorRow key={p.key} param={p} painted={!inPaint && holdsPaint(layer, p.key)} op={opacityParam(schema, p.key)} layer={layer} setProp={setProp} patch={patch} palette={palette} />)}
      {rest.length > 0 && <ParamRows params={rest} layer={layer} setProp={setProp} palette={palette} />}
    </LabeledControlSection>
  )
}

/* ── The 3D mark (plan 120 4.1): KOL's smallest Badge by the name of a preset whose loop is 3D (registry.js `is3D`), in
   the Preset stepper and its menu, the dev list and the top of the rail ── */
export const presetIs3D = (preset) => !!preset && loopById(preset.loop)?.id === preset.loop && !!loopById(preset.loop).is3D
export const Badge3D = () => <Badge size="xs" variant="secondary">3D</Badge>
export const layerIs3D = (layer) => (layer?.type === 'loop' || layer?.type === 'misc') && !!loopById(layer.loopId)?.is3D
/* a name with the mark after it; the name gives way first where the two do not fit */
export const withBadge3D = (label, on) => (on ? <span className="inline-flex max-w-full min-w-0 items-center gap-1 align-bottom"><span className="truncate">{label}</span><Badge3D /></span> : label)
export const labelWith3D = (preset) => withBadge3D(preset?.label, presetIs3D(preset))

/* ── Camera poses (the package's CameraPoseSlots): three slots, a press recalls (or saves an empty one), shift-press
   overwrites; Reset puts the camera params back and asks a live engine to reset its rig ── */
export function CameraPoseSlots({ layer, patch, camParams, isEngine, showHeader = false }) {
  const raw = Array.isArray(layer._camSlots) ? layer._camSlots : []
  const slots = [raw[0] ?? null, raw[1] ?? null, raw[2] ?? null]
  const save = (i) => { const pose = {}; for (const p of camParams) pose[p.key] = layer[p.key] ?? p.default; const next = [...slots]; next[i] = pose; patch({ _camSlots: next }) }
  const recall = (i) => { if (slots[i]) patch({ ...slots[i] }) }
  const reset = () => {
    const defaults = {}
    for (const p of camParams) defaults[p.key] = p.default
    patch(defaults)
    if (isEngine) import('../../loops/gl/host.js').then((m) => m.hostAction?.(layer.id, 'resetCamera')).catch(() => {})
  }
  return <RailCameraPoses slots={slots} poses={camParams.length > 0} onSave={save} onRecall={recall} onReset={reset} header={showHeader} />
}

/* ── Para Type (the package's ParatypeTools): Flatten to vector on Generate, the Explore pad on Style ── */
const FLATTEN_TIP = 'Flatten the glyph(s) to vector shape layers (one-way)'
export function ParatypeFlatten({ layer }) {
  const { flattenParatype } = useComposeState()
  if (layer?.loopId !== 'paratype-glyph' || !flattenParatype) return null
  return (
    <LabeledControlSection variant="editor">
      <Button className="w-full" aria-label={FLATTEN_TIP} onClick={() => flattenParatype(layer.id)}>Flatten to vector</Button>
    </LabeledControlSection>
  )
}

export function ParatypeExplore({ layer, patch }) {
  if (layer?.loopId !== 'paratype-glyph') return null
  const loop = loopById(layer.loopId)
  const axes = visibleParams(loop?.params ?? [], layer).filter((q) => q.type === 'range')
  if (axes.length < 2) return null
  const pick = (want, taken) => (axes.some((a) => a.key === want) && want !== taken ? want : axes.find((a) => a.key !== taken)?.key)
  const xKey = pick(layer._xyX ?? 'stemWidth', null)
  const yKey = pick(layer._xyY ?? 'oWidth', xKey)
  const xDef = axes.find((a) => a.key === xKey)
  const yDef = axes.find((a) => a.key === yKey)
  if (!xDef || !yDef) return null
  const val = (key, def) => (typeof layer[key] === 'number' ? layer[key] : def.default)
  const bound = (key) => isBinding(layer[key])
  const snap = (v, def) => { const st = def.step ?? 1; return st < 1 ? Number((Math.round(v / st) * st).toFixed(4)) : Math.round(v) }
  const options = axes.map((a) => ({ value: a.key, label: a.label }))
  return (
    <LabeledControlSection variant="editor" label="Explore">
      <FieldPair size="xs"
        first={<LabeledControl label="X axis"><RailDropdown name="X axis" className="min-w-0 flex-1" options={options} value={xKey} onChange={(v) => patch({ _xyX: v })} /></LabeledControl>}
        second={<LabeledControl label="Y axis"><RailDropdown name="Y axis" className="min-w-0 flex-1" options={options} value={yKey} onChange={(v) => patch({ _xyY: v })} /></LabeledControl>}
      />
      <XYPad
       
        xValue={val(xKey, xDef)} yValue={val(yKey, yDef)}
        xMin={xDef.min ?? 0} xMax={xDef.max ?? 1} yMin={yDef.min ?? 0} yMax={yDef.max ?? 1}
        xLabel={xDef.label} yLabel={yDef.label}
        onChange={(x, y) => patch({ ...(!bound(xKey) && { [xKey]: snap(x, xDef) }), ...(!bound(yKey) && { [yKey]: snap(y, yDef) }) })}
      />
    </LabeledControlSection>
  )
}

/* ── Effects: the sweeps (the package's SweepStack): Add motion… with the sweep presets, Add custom sweep, then each
   sweep its own section, its shape, on or off, delete, its rows and its Origin pad ── */
const sweepSchema = (sw) => [
  { key: 'shape', label: 'Shape', type: 'select', options: SWEEP_SHAPE_OPTIONS, default: 'linear' },
  { key: 'target', label: 'Target', type: 'select', options: SWEEP_TARGET_OPTIONS, default: 'brightness' },
  { key: 'travel', label: 'Travel', type: 'select', options: SWEEP_TRAVEL_OPTIONS, default: 'forward' },
  ...(sw.target === 'reveal' ? [] : [{ key: 'amount', label: 'Amount', type: 'range', min: -1, max: 1, step: 0.01, default: 0.6 }]),
  { key: 'speed', label: 'Speed', type: 'range', min: -8, max: 8, step: 1, default: 1 },
  { key: 'width', label: 'Width', type: 'range', min: 0.05, max: 1, step: 0.01, default: 0.35 },
  ...(ANGLED_SHAPES.has(sw.shape ?? 'linear') ? [{ key: 'angle', label: 'Angle', type: 'range', min: 0, max: 360, step: 1, default: 0 }] : []),
]
export function SweepStack({ sweeps, onChange }) {
  const phone = useMobile()
  const shapeLabel = (v) => SWEEP_SHAPE_OPTIONS.find((s) => s.value === v)?.label ?? v
  const add = (preset) => onChange([...sweeps, preset ? makeSweep(preset.shape, preset) : makeSweep()])
  const removeAt = (i) => onChange(sweeps.filter((_, j) => j !== i))
  const patchAt = (i, p) => onChange(sweeps.map((sw, j) => (j === i ? { ...sw, ...p } : sw)))
  return (
    <>
      <LabeledControlSection variant="editor" label="Motion">
        <ParamSelect action value="" className="w-full" options={[{ value: '', label: 'Add motion…' }, ...SWEEP_PRESETS.map((p) => ({ value: p.name, label: p.name }))]}
          onChange={(name) => { const p = SWEEP_PRESETS.find((x) => x.name === name); if (p) add(p) }} />
        <Button iconLeft="plus" className="w-full" onClick={() => add()}>Add custom sweep</Button>
      </LabeledControlSection>
      {sweeps.map((sw, i) => {
        const enabled = sw.enabled !== false
        return (
          <LabeledControlSection variant="editor" key={i} label={shapeLabel(sw.shape ?? 'linear')} end={(
            <>
              <Switch size={phone ? undefined : 'xs'} variant="bare" aria-label={`${shapeLabel(sw.shape ?? 'linear')} on`} checked={enabled} onChange={(v) => patchAt(i, { enabled: v })} />
              <Button iconOnly="x" aria-label="Delete sweep" onClick={() => removeAt(i)}/>
            </>
          )}>
            {enabled && <ParamList flat schema={sweepSchema(sw)} layer={sw} setProp={(k, v) => patchAt(i, { [k]: v })} />}
            {enabled && (sw.shape ?? 'linear') !== 'noise' && (
              <LabeledControl label="Origin">
                <XYPad className="w-full min-w-0" xValue={sw.cx ?? 0.5} yValue={sw.cy ?? 0.5} xMin={0} xMax={1} yMin={1} yMax={0}
                  onChange={(x, y) => patchAt(i, { cx: Math.round(x * 100) / 100, cy: Math.round(y * 100) / 100 })} />
              </LabeledControl>
            )}
          </LabeledControlSection>
        )
      })}
    </>
  )
}
