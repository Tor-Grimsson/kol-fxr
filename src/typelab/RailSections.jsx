/* THE RIGHT RAIL'S SECTIONS (plan 68 2.2), under the rail's two top rows (TypeScreen.jsx: RightRailTop with Design and
   Animate and the zoom). The lab's right rail (its Workspace's parameter rail, its Settings window's General rows) laid out
   as the Editor's: each a LabeledControlSection of the Editor's rows (a slider row is Labs' and the Editor's RangeRow,
   the label, the kolbox Slider with its number; a value row is Write's Document row; a switch row is ParamRow's).
   In order, by the canvas's depth and the tab (plan 70 1.2, 1.3): "<letter> is drawn" with its resets; inside a letter
   the letter's numbers and History; in Animate Tracks and Clip in the parameters' place; then Metrics, Shape, Spacing (each row with its lock at the right: a
   locked row keeps its value on Randomise), Randomise and Reset with Lock, and Project at the foot.
   `lab` is the screen's state (TypeScreen.jsx). */
import { Button, ButtonGroup, Dropdown, Input, LabeledControl, Slider, ToggleSwitch } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Act, Field } from '../editor/shell/properties/parts.jsx'
import { EffectRow } from '../editor/shell/Properties.jsx'
import { PARAMS, GROUPS } from './params.js'
import { unicode } from './layout.js'
import { newMotion, dropTrack } from './motion.js'

/* ENDS AND JOINS (plan 71 3.1, 3.2): three icon buttons in a row, as the Editor's stroke settings draw Join
   (ui/PopoverStroke.jsx); the ends take fxr's cap glyphs */
const ENDS = [['flat', 'cap-butt', 'Flat'], ['round', 'cap-round', 'Round'], ['square', 'cap-square', 'Square']]
const JOINS = [['miter', 'join-miter', 'Miter'], ['round', 'join-round', 'Round'], ['bevel', 'join-bevel', 'Bevel']]
const Pick = ({ label, set, value, onChange }) => (
  <ButtonGroup layout="joined" variant="kolbox" ariaLabel={label} className="w-full" value={value} onChange={onChange}
    options={set.map(([v, icon, word]) => ({ value: v, label: <><IconLoader name={icon} size={16} /><span className="sr-only">{word}</span></> }))} />
)
/* the one value several share, else none lit */
const one = (vs) => (vs.length && vs.every((v) => v === vs[0]) ? vs[0] : '')

/* a step under 1 shows its decimals, as RangeRow does */
const decOf = (k) => (PARAMS[k].step && PARAMS[k].step < 1 ? String(PARAMS[k].step).split('.')[1].length : 0)
const fmt = (k, v) => (decOf(k) ? v.toFixed(decOf(k)) : String(Math.round(v)))
/* a value in the row, Write's Document row */
const Value = ({ children, ...rest }) => <span className="min-w-0 flex-1 truncate border border-transparent px-2 text-text" {...rest}>{children}</span>
const Switch = ({ label, ...rest }) => <span className="flex flex-1 justify-end"><ToggleSwitch variant="kolbox" aria-label={label} {...rest} /></span>

export default function RailSections({ lab }) {
  const { depth, propTab, params, setParam, randomise, resetParams, lockOn, toggleLock, target, focus, project, update, motion, setMotion, keyed, keyParam, edGlyph, edSel, edCommit, hist, overrides, resetTo, edUndo, edRedo, edGenerated, paramLocks, toggleParamLock, setNib, setEnds, knotPick, nibs, addNib, setNamed, removeNib, openTune, expandStroke, layers, setLayers } = lab
  const animate = propTab === 'animate'
  const ov = target ? overrides[target] : null
  const setDuration = (n) => n >= 1 && n <= 60 && setMotion((m) => ({ ...(m || newMotion()), duration: n }))

  const paramRow = (k) => {
    const d = PARAMS[k], dec = decOf(k), held = !!paramLocks[k]
    return (
      <LabeledControl key={k} variant="kolbox" horizontal label={d.label} data-param-row={k}>
        <Slider variant="kolbox" readout="input" className="min-w-0 flex-1" value={dec ? Number(params[k].toFixed(dec)) : Math.round(params[k])}
          min={d.min} max={d.max} step={d.step || 1} aria-label={d.label} onChange={(v) => setParam(k, v)} />
        <Act icon={held ? 'lock' : 'unlock'} label={held ? `Unlock ${d.label}` : `Lock ${d.label}`} lit={held} aria-pressed={held} onClick={() => toggleParamLock(k)} data-param-lock={k} />
      </LabeledControl>
    )
  }

  /* the letter's numbers and History: the lab's Editor rail ("Glyph"), inside a letter */
  const letter = depth === 'letter' && !animate && (() => {
    const [a, b] = edSel.length === 2 ? edSel.map((s) => { const [c, n] = s.split(':').map(Number); return edGlyph.contours[c]?.[n] }) : []
    const dist = a && b ? Math.round(Math.hypot(a.x - b.x, a.y - b.y)) : null
    return (
      <>
        <LabeledControlSection label={`${focus} ${unicode(focus)}${edGlyph.estimated ? ', estimated' : ''}`} data-letter-section>
          <LabeledControl variant="kolbox" horizontal label="Advance">
            <Field aria-label="Advance" value={String(edGlyph.advance)} data-advance-field
              onCommit={(n) => { const v = Math.round(n); if (v >= 0 && v !== edGlyph.advance) edCommit({ contours: edGlyph.contours, advance: v }) }} />
          </LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Contours"><Value>{edGlyph.contours.length}</Value></LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Points"><Value>{edGlyph.contours.reduce((s, c) => s + c.length, 0)}</Value></LabeledControl>
          <LabeledControl variant="kolbox" horizontal label="Distance"><Value data-distance={dist ?? ''}>{dist ?? ''}</Value></LabeledControl>
          {/* TUNE (plan 72 3.2): the Editor's effect row (Tune, its glyph), with no eye or minus: it opens the mode on the letter */}
          <EffectRow icon="bezier" label="Tune" on onOpen={openTune} />
          {/* EXPAND STROKE (plan 73 7.1): the stroke as drawn, frozen to an outline with its points; gone once it is drawn */}
          {expandStroke && <Button variant="kolbox" tone="secondary" className="w-full" onClick={expandStroke} data-expand-stroke>Expand stroke</Button>}
        </LabeledControlSection>
        <LabeledControlSection label="History">
          <div className="flex gap-2">
            <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" disabled={!hist[focus]?.past.length} onClick={edUndo} data-undo>Undo</Button>
            <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" disabled={!hist[focus]?.future.length} onClick={edRedo} data-redo>Redo</Button>
            {edGenerated && <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" onClick={edGenerated}>Generated</Button>}
          </div>
        </LabeledControlSection>
      </>
    )
  })()

  /* THE KNOT (plan 71 2.3, 2.4): with the Knot tool, the picked knots' nib as Width, Height and Angle (several knots: the
     common value, else empty, as the Editor's Vector section shows Mixed), the named nib they hold, and Reset nib */
  const r1 = (v) => Math.round(v * 10) / 10
  const common = (f) => { const vs = [...new Set(knotPick.nibs.map(f))]; return vs.length === 1 ? vs[0] : null }
  const nibField = (key, label) => {
    const v = common((n) => r1(n[key]))
    return (
      <LabeledControl key={key} variant="kolbox" horizontal label={label}>
        <Field aria-label={`Nib ${label.toLowerCase()}`} data-knot-nib={key} {...(v != null ? { value: String(v) } : { value: '', placeholder: 'Mixed' })} onCommit={(n) => knotPick.setNum(key, n)} />
      </LabeledControl>
    )
  }
  const knotSection = !animate && knotPick && (() => {
    const id = common((n) => n.id ?? '')
    const named = id ? nibs.find((x) => x.id === id) : null
    return (
      <LabeledControlSection label={knotPick.picks.length > 1 ? `${knotPick.picks.length} knots` : 'Knot'} data-knot-section>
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

  /* THE NAMED NIBS (plan 71 2.4): the project's few (the plugin's thin, thick, middle), each its name and three numbers; a
     knot takes one in the Knot section, and a change here changes every knot that has it */
  const nibsSection = !animate && (
    <LabeledControlSection label="Nibs" end={<Act icon="plus" label="Add a nib" onClick={addNib} data-add-nib />} data-nibs-section>
      {nibs.map((x) => (
        <div key={x.id} className="flex flex-col gap-2" data-named-nib={x.name}>
          {/* the name and its remove (plan 77 W1), as a keyed row's track is removed: its knots keep the numbers */}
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
      ))}
    </LabeledControlSection>
  )

  /* Motion's Animate: every parameter with its key (a key at the playhead; lit, it has a track) and the clip */
  const animateRows = animate && (
    <>
      <LabeledControlSection label="Tracks" data-animate>
        {Object.keys(PARAMS).map((k) => (
          <LabeledControl key={k} variant="kolbox" horizontal label={PARAMS[k].label}>
            <Value>{fmt(k, params[k])}</Value>
            {keyed(k) && <Act icon="trash" label={`Remove the ${PARAMS[k].label} track`} onClick={() => setMotion((m) => dropTrack(m, k))} data-drop={k} />}
            <Act icon="diamond" label={`Key ${PARAMS[k].label} at the playhead`} lit={keyed(k)} onClick={() => keyParam(k)} data-key={k} />
          </LabeledControl>
        ))}
      </LabeledControlSection>
      <LabeledControlSection label="Clip" data-clip-section>
        <LabeledControl variant="kolbox" horizontal label="Seconds">
          <Field aria-label="Seconds" value={String(motion.duration)} data-duration onCommit={setDuration} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Loop">
          <Switch label="Loop" checked={motion.loop} onChange={(on) => setMotion((m) => ({ ...(m || newMotion()), loop: on }))} />
        </LabeledControl>
      </LabeledControlSection>
    </>
  )

  return (
    <>
      {!animate && ov && (
        <LabeledControlSection label={`${target} is drawn`}>
          <div className="flex gap-2">
            {ov.kind === 'outline' && ov.prev && <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" onClick={() => resetTo(target, 'spline')}>Reset to spline</Button>}
            <Button variant="kolbox" tone="secondary" className="min-w-0 flex-1" onClick={() => resetTo(target, 'generated')}>Reset to generated</Button>
          </div>
        </LabeledControlSection>
      )}
      {knotSection}
      {letter}
      {animateRows}
      {/* the parameters stay under Tracks and Clip in Animate: a keyed one's slider writes a key at the playhead, as
          Motion's Design did (plan 70 1.3, decided for review: without them a keyed value could not be changed) */}
      {GROUPS.map((g) => (
        <LabeledControlSection key={g} label={g} data-param-group={g}>
          {Object.keys(PARAMS).filter((k) => PARAMS[k].group === g).flatMap((k) => (k === 'nibW' ? [
            /* the letter's nib switched on and off (plan 71 2.1), over its three numbers */
            <LabeledControl key="nib" variant="kolbox" horizontal label="Nib" data-nib-switch>
              <Switch label="Nib" checked={!!params.nib} onChange={setNib} />
            </LabeledControl>,
            paramRow(k),
          ] : k === 'nibA' ? [
            paramRow(k),
            /* the letter's end (plan 71 3.1): every end knot without its own; unset, the nib's own outline while the nib
               is on, the flat cut while the pen draws */
            <LabeledControl key="ends" variant="kolbox" horizontal label="Ends" data-ends-row>
              <Pick label="Ends" set={ENDS} value={params.ends ?? (params.nib ? 'round' : 'flat')} onChange={setEnds} />
            </LabeledControl>,
          ] : [paramRow(k)]))}
        </LabeledControlSection>
      ))}
      {!animate && (
        <>
          <LabeledControlSection data-actions>
            <div className="flex gap-2">
              <Button variant="kolbox" tone="secondary" iconLeft="shuffle" className="min-w-0 flex-1" onClick={randomise} data-randomise>Randomise</Button>
              <Button variant="kolbox" tone="secondary" iconLeft="rotate-left" className="min-w-0 flex-1" onClick={resetParams} data-reset>Reset</Button>
            </div>
            <LabeledControl variant="kolbox" horizontal label={target ? `Lock ${target}` : 'Lock a letter'}>
              <Switch label="Lock the edited letter" checked={lockOn} disabled={!target} onChange={toggleLock} />
            </LabeledControl>
          </LabeledControlSection>
        </>
      )}
      {nibsSection}
      <LabeledControlSection label="Project" data-project-section>
        <LabeledControl variant="kolbox" horizontal label="Name">
          <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Name" value={project.name} data-setting="name" onChange={(e) => update((p) => ({ ...p, name: e.target.value }))} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Default string">
          <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Default string" value={project.settings?.defaultString ?? ''} data-setting="defaultString"
            onChange={(e) => update((p) => ({ ...p, settings: { ...p.settings, defaultString: e.target.value } }))} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Card shows">
          <Input variant="kolbox" className="min-w-0 flex-1" aria-label="Card shows" maxLength={12} placeholder={focus} value={project.card ?? ''} data-setting="card"
            onChange={(e) => update((p) => ({ ...p, card: e.target.value }))} />
        </LabeledControl>
        {/* CONSTRUCTION (plan 73 5.2): the Tuner's row, the opacity of every construction mark on the canvas; the viewer's
            own, kept beside the 7 layers, not in the project */}
        <LabeledControl variant="kolbox" horizontal label="Construction" data-construction-row>
          <Slider variant="kolbox" readout="input" className="min-w-0 flex-1" value={layers.construction ?? 100} min={0} max={100} step={1}
            formatValue={(v) => `${v}%`} aria-label="Construction" onChange={(v) => setLayers((l) => ({ ...l, construction: v }))} />
        </LabeledControl>
      </LabeledControlSection>
    </>
  )
}
