/* THE RIGHT RAIL'S SECTIONS (plan 68 2.2, cut to what is picked by plan 87 3.2), under the rail's two top rows
   (TypeScreen.jsx: RightRailTop with Design and Animate and the zoom). Glyphs' way: beside the canvas only what acts on
   the selection; what describes the whole font is the Font window (FontWindow.jsx, plan 87 3.3), opened from the foot.
   In Design, in order: "<letter> is drawn" with its resets; the picked letter's Layers (versions of it, plan 87 3.2b);
   the Knot section with the Knot tool; the letter (its side-bearings and width, the Shape values it holds apart from the
   font's, inside it its points and Tune); Transform; inside a letter History; the Font button. In Animate: Tracks and
   Clip, then the parameters (a keyed one's slider writes a key at the playhead). `lab` is the screen's state.
   The rail before plan 87 is in _local/retired/002-type-rail-before-plan87/. */
import { Button, ButtonGroup, Dropdown, Input, LabeledControl, OptionRow, Slider, ToggleSwitch } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Act, Field } from '../editor/shell/properties/parts.jsx'
import { EffectRow } from '../editor/shell/Properties.jsx'
import { PARAMS, GROUPS } from './params.js'
import { unicode } from './layout.js'
import { newMotion, dropTrack } from './motion.js'
import { MATRIX } from './letterState.js'

/* ENDS AND JOINS (plan 71 3.1, 3.2): three icon buttons in a row, as the Editor's stroke settings draw Join
   (ui/PopoverStroke.jsx); the ends take fxr's cap glyphs */
export const ENDS = [['flat', 'cap-butt', 'Flat'], ['round', 'cap-round', 'Round'], ['square', 'cap-square', 'Square']]
const JOINS = [['miter', 'join-miter', 'Miter'], ['round', 'join-round', 'Round'], ['bevel', 'join-bevel', 'Bevel']]
export const Pick = ({ label, set, value, onChange }) => (
  <ButtonGroup layout="joined" variant="kolbox" ariaLabel={label} className="w-full" value={value} onChange={onChange}
    options={set.map(([v, icon, word]) => ({ value: v, label: <><IconLoader name={icon} size={16} /><span className="sr-only">{word}</span></> }))} />
)
/* the one value several share, else none lit */
const one = (vs) => (vs.length && vs.every((v) => v === vs[0]) ? vs[0] : '')

/* a step under 1 shows its decimals, as RangeRow does */
export const decOf = (k) => (PARAMS[k].step && PARAMS[k].step < 1 ? String(PARAMS[k].step).split('.')[1].length : 0)
const fmt = (k, v) => (decOf(k) ? v.toFixed(decOf(k)) : String(Math.round(v)))
/* a value in the row, Write's Document row */
const Value = ({ children, ...rest }) => <span className="min-w-0 flex-1 truncate border border-transparent px-2 text-text" {...rest}>{children}</span>
export const Switch = ({ label, ...rest }) => <span className="flex flex-1 justify-end"><ToggleSwitch variant="kolbox" aria-label={label} {...rest} /></span>

/* LIVE OR DRAWN (plan 87 3.2b): a letter (or one of its layers) drawn from its centre line by the parameters, or frozen
   as a drawn outline; on its layer row and its glyph tile */
export const Mark = ({ state }) => (
  <span title={state === 'drawn' ? 'Drawn outline' : 'Live stroke'} aria-label={state === 'drawn' ? 'Drawn outline' : 'Live stroke'} data-letter-state={state} className="inline-flex text-muted">
    <IconLoader name={state === 'drawn' ? 'bezier' : 'pen-nib'} size={10} />
  </span>
)

/* a parameter's slider row; with `locks` its lock at the right (a locked row keeps its value on Randomise) */
export function paramRow(lab, k, { locks = false } = {}) {
  const { params, setParam, paramLocks, toggleParamLock } = lab
  const d = PARAMS[k], dec = decOf(k), held = !!paramLocks?.[k]
  return (
    <LabeledControl key={k} variant="kolbox" horizontal label={d.label} data-param-row={k}>
      <Slider variant="kolbox" readout="input" className="min-w-0 flex-1" value={dec ? Number(params[k].toFixed(dec)) : Math.round(params[k])}
        min={d.min} max={d.max} step={d.step || 1} aria-label={d.label} onChange={(v) => setParam(k, v)} />
      {locks && <Act icon={held ? 'lock' : 'unlock'} label={held ? `Unlock ${d.label}` : `Lock ${d.label}`} lit={held} aria-pressed={held} onClick={() => toggleParamLock(k)} data-param-lock={k} />}
    </LabeledControl>
  )
}

/* a parameter group's rows: Shape carries the nib switch over its three numbers and the ends under them */
export const groupRows = (lab, g, opts) => Object.keys(PARAMS).filter((k) => PARAMS[k].group === g).flatMap((k) => (k === 'nibW' ? [
  <LabeledControl key="nib" variant="kolbox" horizontal label="Nib" data-nib-switch>
    <Switch label="Nib" checked={!!lab.params.nib} onChange={lab.setNib} />
  </LabeledControl>,
  paramRow(lab, k, opts),
] : k === 'nibA' ? [
  paramRow(lab, k, opts),
  /* the letter's end (plan 71 3.1): every end knot without its own; unset, the nib's own outline while the nib is on,
     the flat cut while the pen draws */
  <LabeledControl key="ends" variant="kolbox" horizontal label="Ends" data-ends-row>
    <Pick label="Ends" set={ENDS} value={lab.params.ends ?? (lab.params.nib ? 'round' : 'flat')} onChange={lab.setEnds} />
  </LabeledControl>,
] : [paramRow(lab, k, opts)]))

const r1 = (v) => Math.round(v * 10) / 10

/* THE NAMED NIBS (plan 71 2.4): the project's few (the plugin's thin, thick, middle), each its name and three numbers; a
   knot takes one in the Knot section, and a change here changes every knot that has it */
export function NibsRows({ lab }) {
  const { nibs, setNamed, removeNib } = lab
  return nibs.map((x) => (
    <div key={x.id} className="flex flex-col gap-2" data-named-nib={x.name}>
      <div className="flex items-center gap-2">
        <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Nib name" value={x.name} data-nib-name onChange={(e) => setNamed(x.id, { name: e.target.value })} />
        <Act icon="trash" label={`Remove ${x.name}`} onClick={() => removeNib(x.id)} data-remove-nib />
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[['w', 'W', 'width'], ['h', 'H', 'height'], ['a', 'A', 'angle']].map(([k, lead, word]) => (
          <Field key={k} lead={lead} aria-label={`${x.name} ${word}`} data-named-field={k} value={String(r1(x[k]))}
            onCommit={(n) => setNamed(x.id, { [k]: k === 'a' ? n : Math.max(0, n) })} />
        ))}
      </div>
    </div>
  ))
}

/* TRANSFORM (Glyphs' Transformations): a number typed and Enter applies it once, about the centre of what is picked */
function TransformSection({ transform, align, inside }) {
  const once = (m) => (n) => { if (n) transform(m(n)) }
  const row = (label, lead, unit, m, rest = {}) => (
    <LabeledControl variant="kolbox" horizontal label={label}>
      <Field aria-label={label} lead={lead} trailing={unit} value="" placeholder={rest.placeholder ?? '0'} data-transform={label.toLowerCase()} onCommit={once(m)} />
    </LabeledControl>
  )
  return (
    <LabeledControlSection label={inside ? 'Transform points' : 'Transform'}>
      <LabeledControl variant="kolbox" horizontal label="Scale">
        <Field aria-label="Scale" trailing="%" value="" placeholder="100" data-transform="scale" onCommit={(n) => { if (n > 0) transform(MATRIX.scale(n / 100), n / 100) }} />
      </LabeledControl>
      {row('Rotate', null, '°', MATRIX.rotate)}
      {row('Slant', null, '°', MATRIX.slant)}
      <div className="flex gap-2">
        <Button variant="kolbox" tone="secondary" iconLeft="flip-horizontal" className="min-w-0 flex-1" onClick={() => transform(MATRIX.flipH())} data-flip="h">Flip H</Button>
        <Button variant="kolbox" tone="secondary" iconLeft="flip-vertical" className="min-w-0 flex-1" onClick={() => transform(MATRIX.flipV())} data-flip="v">Flip V</Button>
      </div>
      {align && (
        <div className="flex gap-1" data-align>
          {[['left', 'align-horizontal-left'], ['hcenter', 'align-horizontal-center'], ['right', 'align-horizontal-right'], ['top', 'align-vertical-top'], ['vcenter', 'align-vertical-center'], ['bottom', 'align-vertical-bottom']].map(([how, icon]) => (
            <Act key={how} icon={icon} label={`Align ${how.replace('hcenter', 'centre').replace('vcenter', 'middle')}`} onClick={() => align(how)} data-align-to={how} />
          ))}
        </div>
      )}
    </LabeledControlSection>
  )
}

/* THE LETTER'S LAYERS (plan 87 3.2b): its versions, the active one lit (drawn in the word and exported); a press makes one
   active, the eye shows an inactive one faint behind, Duplicate starts another version from the active one */
function LayersSection({ ch, ops }) {
  return (
    <LabeledControlSection label={`Layers of ${ch}`} end={<Act icon="copy" label={`Duplicate ${ch}'s layer`} onClick={ops.duplicate} data-layer-duplicate />}>
      <div className="-mx-1.5 flex flex-col" data-layers={ch}>
        {ops.list.map((l) => (
          <OptionRow key={l.id} height={28} role="button" tabIndex={0} selected={l.active} className="group"
            onClick={() => ops.activate(l.id)} onDoubleClick={() => ops.rename(l.id)}
            onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ops.activate(l.id) } }}
            data-layer={l.name} data-layer-active={l.active || undefined}
            leadingLabelled leading={<Mark state={l.state} />} label={l.name}
            trailing={(
              <span className="flex items-center" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
                {!l.active && <Act icon={l.ghost ? 'eye-on' : 'eye-off'} label={l.ghost ? `Hide ${l.name}` : `Show ${l.name} behind`} lit={l.ghost} onClick={() => ops.ghost(l.id)} data-layer-ghost={l.name} />}
                {ops.list.length > 1 && <Act icon="trash" label={`Remove ${l.name}`} className="opacity-0 group-hover:opacity-100" onClick={() => ops.remove(l.id)} data-layer-remove={l.name} />}
              </span>
            )} />
        ))}
      </div>
    </LabeledControlSection>
  )
}

/* the Shape values a letter may hold apart from the font's (plan 87 3.1, built for review): empty, the font's */
const OWN_SHAPE = ['weight', 'contrast', 'width']

export default function RailSections({ lab }) {
  const { depth, propTab, params, overrides, resetTo, target, focus, motion, setMotion, keyed, keyParam, edGlyph, edSel, hist, edUndo, edRedo, edGenerated, knotPick, nibs, openTune, expandStroke,
    letterCh, letterNums, transform, align, layerOps, openFont } = lab
  const animate = propTab === 'animate'
  const ov = target ? overrides[target] : null
  const setDuration = (n) => n >= 1 && n <= 60 && setMotion((m) => ({ ...(m || newMotion()), duration: n }))
  const inside = depth === 'letter'

  /* THE LETTER: its spacing and width (its own, over the font's side-bearing), the Shape values it holds apart from the
     font's; inside it its points and Tune */
  const letter = !animate && letterNums && (() => {
    const [a, b] = inside && edSel.length === 2 ? edSel.map((s) => { const [c, n] = s.split(':').map(Number); return edGlyph.contours[c]?.[n] }) : []
    const dist = a && b ? Math.round(Math.hypot(a.x - b.x, a.y - b.y)) : null
    const n = letterNums
    return (
      <LabeledControlSection label={`${letterCh} ${unicode(letterCh)}${inside && edGlyph.estimated ? ', estimated' : ''}`}>
        <div className="grid grid-cols-3 gap-2" data-letter-numbers>
          <Field lead="L" aria-label="Left side-bearing" value={String(n.lsb)} data-letter-lsb onCommit={n.setLsb} />
          <Field lead="R" aria-label="Right side-bearing" value={String(n.rsb)} data-letter-rsb onCommit={n.setRsb} />
          <Field lead="W" aria-label="Width" value={String(n.width)} data-letter-width onCommit={n.setWidth} />
        </div>
        {OWN_SHAPE.map((k) => {
          const mine = n.own[k]
          return (
            <LabeledControl key={k} variant="kolbox" horizontal label={PARAMS[k].label} data-own-row={k}>
              <Field aria-label={`${letterCh}'s own ${PARAMS[k].label}`} value={mine != null ? fmt(k, mine) : ''} placeholder={fmt(k, params[k])} data-own={k} onCommit={(v) => n.setShape(k, v)} />
              {mine != null && <Act icon="rotate-left" label={`${letterCh} takes the font's ${PARAMS[k].label}`} onClick={() => n.setShape(k, null)} data-own-reset={k} />}
            </LabeledControl>
          )
        })}
        {inside && <>
          <LabeledControl variant="kolbox" horizontal label="Contours"><Value>{edGlyph.contours.length}</Value></LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Points"><Value>{edGlyph.contours.reduce((s, c) => s + c.length, 0)}</Value></LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Distance"><Value data-distance={dist ?? ''}>{dist ?? ''}</Value></LabeledControl>
          {/* TUNE (plan 72 3.2): the Editor's effect row (Tune, its glyph), with no eye or minus: it opens the mode on the letter */}
          <EffectRow icon="bezier" label="Tune" on onOpen={openTune} />
          {/* EXPAND STROKE (plan 73 7.1): the stroke as drawn, frozen to an outline with its points; gone once it is drawn */}
          {expandStroke && <Button variant="kolbox" tone="secondary" className="w-full" onClick={expandStroke} data-expand-stroke>Expand stroke</Button>}
        </>}
      </LabeledControlSection>
    )
  })()

  /* THE KNOT (plan 71 2.3, 2.4): with the Knot tool, the picked knots' nib as Width, Height and Angle (several knots: the
     common value, else empty, as the Editor's Vector section shows Mixed), the named nib they hold, and Reset nib */
  const common = (f) => { const vs = [...new Set(knotPick.nibs.map(f))]; return vs.length === 1 ? vs[0] : null }
  const nibField = (key, label) => {
    const v = common((x) => r1(x[key]))
    return (
      <LabeledControl key={key} variant="kolbox" horizontal label={label}>
        <Field aria-label={`Nib ${label.toLowerCase()}`} data-knot-nib={key} {...(v != null ? { value: String(v) } : { value: '', placeholder: 'Mixed' })} onCommit={(x) => knotPick.setNum(key, x)} />
      </LabeledControl>
    )
  }
  const knotSection = !animate && knotPick && (() => {
    const id = common((x) => x.id ?? '')
    const named = id ? nibs.find((x) => x.id === id) : null
    return (
      <LabeledControlSection label={knotPick.picks.length > 1 ? `${knotPick.picks.length} knots` : 'Knot'}>
        {nibField('w', 'Width')}
        {nibField('h', 'Height')}
        {nibField('a', 'Angle')}
        <LabeledControl variant="kolbox" horizontal label="Nib">
          <Dropdown variant="kolbox" ariaLabel="Named nib" className="min-w-0 flex-1" data-knot-named
            options={nibs.map((x) => ({ value: x.id, label: x.name }))} value={named ? named.id : id == null ? 'Mixed' : 'None'} onChange={knotPick.give} />
        </LabeledControl>
        {knotPick.ends.length > 0 && (
          <LabeledControl variant="kolbox" horizontal label="End" data-knot-end>
            <Pick label="End" set={ENDS} value={one(knotPick.ends)} onChange={knotPick.setEnd} />
          </LabeledControl>
        )}
        {knotPick.joins.length > 0 && (
          <LabeledControl variant="kolbox" horizontal label="Join" data-knot-join>
            <Pick label="Join" set={JOINS} value={one(knotPick.joins)} onChange={knotPick.setJoin} />
          </LabeledControl>
        )}
        <Button variant="kolbox" tone="secondary" className="w-full" disabled={!knotPick.knots.some((k) => k.nib)} onClick={knotPick.reset} data-reset-nib>Reset nib</Button>
      </LabeledControlSection>
    )
  })()

  /* Motion's Animate: every parameter with its key (a key at the playhead; lit, it has a track) and the clip, then the
     parameters themselves (plan 70 1.3: without them a keyed value could not be changed) */
  const animateRows = animate && (
    <>
      <LabeledControlSection label="Tracks">
        {Object.keys(PARAMS).map((k) => (
          <LabeledControl key={k} variant="kolbox" horizontal label={PARAMS[k].label}>
            <Value>{fmt(k, params[k])}</Value>
            {keyed(k) && <Act icon="trash" label={`Remove the ${PARAMS[k].label} track`} onClick={() => setMotion((m) => dropTrack(m, k))} data-drop={k} />}
            <Act icon="diamond" label={`Key ${PARAMS[k].label} at the playhead`} lit={keyed(k)} onClick={() => keyParam(k)} data-key={k} />
          </LabeledControl>
        ))}
      </LabeledControlSection>
      <LabeledControlSection label="Clip">
        <LabeledControl variant="kolbox" horizontal label="Seconds">
          <Field aria-label="Seconds" value={String(motion.duration)} data-duration onCommit={setDuration} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Loop">
          <Switch label="Loop" checked={motion.loop} onChange={(on) => setMotion((m) => ({ ...(m || newMotion()), loop: on }))} />
        </LabeledControl>
      </LabeledControlSection>
      {GROUPS.map((g) => <LabeledControlSection key={g} label={g}>{groupRows(lab, g)}</LabeledControlSection>)}
    </>
  )

  if (animate) return animateRows
  return (
    <>
      {ov && (
        <LabeledControlSection label={`${target} is drawn`}>
          <div className="flex gap-2">
            {ov.kind === 'outline' && ov.prev && <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" onClick={() => resetTo(target, 'spline')}>Reset to spline</Button>}
            <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" onClick={() => resetTo(target, 'generated')}>Reset to generated</Button>
          </div>
        </LabeledControlSection>
      )}
      {letterCh && layerOps && <LayersSection ch={letterCh} ops={layerOps} />}
      {knotSection}
      {letter}
      {letterCh && <TransformSection transform={transform} align={align} inside={inside && edSel.length > 0} />}
      {inside && (
        <LabeledControlSection label="History">
          <div className="flex gap-2">
            <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" disabled={!hist[focus]?.past.length} onClick={edUndo} data-undo>Undo</Button>
            <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" disabled={!hist[focus]?.future.length} onClick={edRedo} data-redo>Redo</Button>
            {edGenerated && <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" onClick={edGenerated}>Generated</Button>}
          </div>
        </LabeledControlSection>
      )}
      {/* THE FONT (plan 87 3.3): metrics, shape, spacing and nibs, the project, in their window */}
      <LabeledControlSection>
        <Button variant="kolbox" tone="secondary" iconLeft="settings-sliders" className="w-full" onClick={openFont} data-open-font>Font settings</Button>
      </LabeledControlSection>
    </>
  )
}
