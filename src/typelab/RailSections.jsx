/* THE RIGHT RAIL'S SECTIONS (plan 68 2.2, cut to what is picked by plan 87 3.2), under the rail's two top rows
   (TypeScreen.jsx: RightRailTop with Design and Animate and the zoom). Glyphs' way: beside the canvas only what acts on
   the selection; what describes the whole font is the Font window (FontWindow.jsx, plan 87 3.3), opened from the file's
   menu (plan 91 12.11). It follows the selected cell in the Font tab and the live glyph in an edit tab; with neither it
   holds no glyph's panels (audit 2026-12-03). In Design, in order, Glyphs' palette first (plan 91 12.2, 12.4, 12.8):
   Layers (LayersPanel.jsx, its height dragged against the rest, 12.3), in an edit tab Transformations
   (TransformationsPanel.jsx) and on a stroke letter Stroke (StrokePanel.jsx); then the letter's section, titled by its
   kind (Stroke letter or Outline letter, 12.6): on a stroke letter Weight, Contrast and Width it holds apart from the font's, in an edit tab
   Tune and Expand stroke; the Knot section with the Knot tool. The glyph's own numbers (L, R, W, its paths, points and
   the distance between two) are the info boxes' under the letter (views/InfoBoxes.jsx, 12.10); Reset to generated and
   Reset to spline are rows of the Tools menu. In Animate: Tracks and Clip, then the parameters (a keyed one's slider
   writes a key at the playhead). `lab` is the screen's state.
   The rail before plan 87 is in _local/retired/002-type-rail-before-plan87/. */
import { Button, ButtonGroup, Dropdown, Input, LabeledControl, LabeledControlSection, Slider, Textarea, TIMELINE_EASINGS, ToggleSwitch } from '@kolkrabbi/kol-component'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { RailResizeSplit } from '@kolkrabbi/kol-component'
import { Act, Field } from '../editor/shell/properties/parts.jsx'
import { RailEffectRow as EffectRow } from '@kolkrabbi/kol-component'
import { PARAMS, GROUPS } from './params.js'
import { newMotion, dropTrack, segmentAt, setEasing } from './motion.js'
import LayersPanel, { addLayer } from './LayersPanel.jsx'
import TransformationsPanel from './TransformationsPanel.jsx'
import StrokePanel from './StrokePanel.jsx'

/* ENDS AND JOINS (plan 71 3.1, 3.2): three icon buttons in a row, as the Editor's stroke settings draw Join
   (ui/PopoverStroke.jsx); the ends take fxr's cap glyphs */
export const ENDS = [['flat', 'cap-butt', 'Flat'], ['round', 'cap-round', 'Round'], ['square', 'cap-square', 'Square']]
export const JOINS = [['miter', 'join-miter', 'Miter'], ['round', 'join-round', 'Round'], ['bevel', 'join-bevel', 'Bevel']]
export const Pick = ({ label, set, value, onChange }) => (
  <ButtonGroup layout="joined" variant="track" ariaLabel={label} className="w-full" value={value} onChange={onChange}
    options={set.map(([v, icon, word]) => ({ value: v, label: <><IconLoader name={icon} size={16} /><span className="sr-only">{word}</span></> }))} />
)
/* the one value several share, else none lit */
const one = (vs) => (vs.length && vs.every((v) => v === vs[0]) ? vs[0] : '')

/* a step under 1 shows its decimals, as RangeRow does */
export const decOf = (k) => (PARAMS[k].step && PARAMS[k].step < 1 ? String(PARAMS[k].step).split('.')[1].length : 0)
const fmt = (k, v) => (decOf(k) ? v.toFixed(decOf(k)) : String(Math.round(v)))
/* a value in the row, Write's Document row */
const Value = ({ children, ...rest }) => <span className="min-w-0 flex-1 truncate border border-transparent px-2 text-surface-on-primary" {...rest}>{children}</span>
export const Switch = ({ label, ...rest }) => <span className="flex flex-1 justify-end"><ToggleSwitch variant="bare" aria-label={label} {...rest} /></span>

/* LIVE OR DRAWN (plan 87 3.2b): a letter (or one of its layers) drawn from its centre line by the parameters, or frozen
   as a drawn outline; on its layer row and its glyph tile */
export const Mark = ({ state }) => (
  <span title={state === 'drawn' ? 'Drawn outline' : 'Live stroke'} aria-label={state === 'drawn' ? 'Drawn outline' : 'Live stroke'} data-letter-state={state} className="inline-flex text-oq-64">
    <IconLoader name={state === 'drawn' ? 'bezier' : 'pen-nib'} size={10} />
  </span>
)

/* a parameter's slider row; with `locks` its lock at the right (a locked row keeps its value on Randomise) */
export function paramRow(lab, k, { locks = false } = {}) {
  const { params, setParam, paramLocks, toggleParamLock } = lab
  const d = PARAMS[k], dec = decOf(k), held = !!paramLocks?.[k]
  return (
    <LabeledControl key={k} horizontal label={d.label} data-param-row={k}>
      <Slider variant="minimal" readout="input" className="min-w-0 flex-1" value={dec ? Number(params[k].toFixed(dec)) : Math.round(params[k])}
        min={d.min} max={d.max} step={d.step || 1} aria-label={d.label} onChange={(v) => setParam(k, v)} />
      {locks && <Act icon={held ? 'lock' : 'unlock'} label={held ? `Unlock ${d.label}` : `Lock ${d.label}`} lit={held} aria-pressed={held} onClick={() => toggleParamLock(k)} data-param-lock={k} />}
    </LabeledControl>
  )
}

/* a parameter group's rows: Shape carries the nib switch over its three numbers and the ends under them */
export const groupRows = (lab, g, opts) => Object.keys(PARAMS).filter((k) => PARAMS[k].group === g).flatMap((k) => (k === 'nibW' ? [
  <LabeledControl key="nib" horizontal label="Nib" data-nib-switch>
    <Switch label="Nib" checked={!!lab.params.nib} onChange={lab.setNib} />
  </LabeledControl>,
  paramRow(lab, k, opts),
] : k === 'nibA' ? [
  paramRow(lab, k, opts),
  /* the letter's end (plan 71 3.1): every end knot without its own; unset, the nib's own outline while the nib is on,
     the flat cut while the pen draws */
  <LabeledControl key="ends" horizontal label="Ends" data-ends-row>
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
        <Input size="xs" className="min-w-0 flex-1" aria-label="Nib name" value={x.name} data-nib-name onChange={(e) => setNamed(x.id, { name: e.target.value })} />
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

/* one pair's kerning: its two characters (a space by its name), its units, and its way back to 0 */
const shown = (c) => (c === ' ' ? 'space' : c)
export const kernRow = ({ kern, kernOf }, [a, b]) => {
  const v = kern[a + b] ?? 0, name = a === ' ' || b === ' ' ? `${shown(a)} ${shown(b)}` : a + b
  return (
    <LabeledControl key={a + b} horizontal label={name} data-kern-row={a + b}>
      <Field aria-label={`${name} kerning`} value={String(v)} onCommit={(x) => kernOf([a, b], x)} />
      {v !== 0 && <Act icon="rotate-left" label={`${name} back to 0`} onClick={() => kernOf([a, b], 0)} />}
    </LabeledControl>
  )
}

/* THE PROOF'S RAIL (plan 105 2.6): the text it sets, then the font's parameters, live on it. An emptied text is the app's own again */
export const ProofSections = ({ lab, text, onText }) => (
  <>
    <LabeledControlSection variant="editor" label="Text">
      <Textarea aria-label="Proof text" rows={5} value={text} onChange={(e) => onText(e.target.value)} className="w-full" data-proof-text />
    </LabeledControlSection>
    {[...GROUPS].sort((a, b) => (b === 'Shape') - (a === 'Shape')).map((g) => <LabeledControlSection variant="editor" key={g} label={g}>{groupRows(lab, g)}</LabeledControlSection>)}
  </>
)

/* the Shape values a letter may hold apart from the font's (plan 87 3.1, built for review): empty, the font's */
const OWN_SHAPE = ['weight', 'contrast', 'width']

export default function RailSections({ lab }) {
  const { inside, kind, propTab, params, motion, setMotion, t, keyed, keyParam, edGlyph, knotPick, nibs, openTune, expandStroke,
    letterCh, letterNums, layerOps, pairs } = lab
  const animate = propTab === 'animate'
  const setDuration = (n) => n >= 1 && n <= 60 && setMotion((m) => ({ ...(m || newMotion()), duration: n }))

  /* THE LETTER (12.6, audit 2026-12-03): one section titled by what the letter is, the Shape values it holds apart from
     the font's; in an edit tab Tune and Expand stroke */
  const letter = !animate && letterNums && (kind === 'stroke' || inside) && (() => {
    const n = letterNums
    return (
      <LabeledControlSection variant="editor" label={kind === 'stroke' ? 'Stroke letter' : 'Outline letter'}>
        {/* an outline letter has no centre line for the three to act on: only what moves it is drawn (plan 94 3.1) */}
        {kind === 'stroke' && OWN_SHAPE.map((k) => {
          const mine = n.own[k]
          return (
            <LabeledControl key={k} horizontal label={PARAMS[k].label[0].toUpperCase() + PARAMS[k].label.slice(1)} data-own-row={k}>
              <Field aria-label={`${letterCh}'s own ${PARAMS[k].label}`} value={mine != null ? fmt(k, mine) : ''} placeholder={fmt(k, params[k])} data-own={k} onCommit={(v) => n.setShape(k, v)} />
              {mine != null && <Act icon="rotate-left" label={`${letterCh} takes the font's ${PARAMS[k].label}`} onClick={() => n.setShape(k, null)} data-own-reset={k} />}
            </LabeledControl>
          )
        })}
        {inside && <>
          {/* TUNE (plan 72 3.2): the Editor's effect row (Tune, its glyph), with no eye or minus: it opens the mode on the letter */}
          <EffectRow icon="bezier" label="Tune" on onOpen={openTune} />
          {/* EXPAND STROKE (plan 73 7.1): the stroke as drawn, frozen to an outline with its points; gone once it is drawn */}
          {expandStroke && <Button variant="secondary" className="w-full" onClick={expandStroke} data-expand-stroke>Expand stroke</Button>}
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
      <LabeledControl key={key} horizontal label={label}>
        <Field aria-label={`Nib ${label.toLowerCase()}`} data-knot-nib={key} {...(v != null ? { value: String(v) } : { value: '', placeholder: 'Mixed' })} onCommit={(x) => knotPick.setNum(key, x)} />
      </LabeledControl>
    )
  }
  /* KERNING (plan 105 2.2): the pairs the live letter stands in, left and right of it, in units; 0 is no pair */
  const kernSection = !animate && pairs?.length > 0 && (
    <LabeledControlSection variant="editor" label="Kerning">{pairs.map((p) => kernRow(lab, p))}</LabeledControlSection>
  )
  const knotSection = !animate && knotPick && (() => {
    const id = common((x) => x.id ?? '')
    const named = id ? nibs.find((x) => x.id === id) : null
    return (
      <LabeledControlSection variant="editor" label={knotPick.picks.length > 1 ? `${knotPick.picks.length} knots` : 'Knot'}>
        {nibField('w', 'Width')}
        {nibField('h', 'Height')}
        {nibField('a', 'Angle')}
        <LabeledControl horizontal label="Nib">
          <Dropdown fused={false} ariaLabel="Named nib" className="min-w-0 flex-1" data-knot-named
            options={nibs.map((x) => ({ value: x.id, label: x.name }))} value={named ? named.id : id == null ? 'Mixed' : 'None'} onChange={knotPick.give} />
        </LabeledControl>
        {knotPick.ends.length > 0 && (
          <LabeledControl horizontal label="End" data-knot-end>
            <Pick label="End" set={ENDS} value={one(knotPick.ends)} onChange={knotPick.setEnd} />
          </LabeledControl>
        )}
        {knotPick.joins.length > 0 && (
          <LabeledControl horizontal label="Join" data-knot-join>
            <Pick label="Join" set={JOINS} value={one(knotPick.joins)} onChange={knotPick.setJoin} />
          </LabeledControl>
        )}
        <Button variant="secondary" className="w-full" disabled={!knotPick.knots.some((k) => k.nib)} onClick={knotPick.reset} data-reset-nib>Reset nib</Button>
      </LabeledControlSection>
    )
  })()

  /* Motion's Animate: every parameter with its key (a key at the playhead; lit, it has a track) and the clip, then the
     parameters themselves (plan 70 1.3: without them a keyed value could not be changed) */
  const animateRows = animate && (
    <>
      <LabeledControlSection variant="editor" label="Tracks">
        {Object.keys(PARAMS).map((k) => (
          <LabeledControl key={k} horizontal label={PARAMS[k].label}>
            <Value>{fmt(k, params[k])}</Value>
            {keyed(k) && <Act icon="trash" label={`Remove the ${PARAMS[k].label} track`} onClick={() => setMotion((m) => dropTrack(m, k))} data-drop={k} />}
            <Act icon="diamond" label={`Key ${PARAMS[k].label} at the playhead`} lit={keyed(k)} onClick={() => keyParam(k)} data-key={k} />
          </LabeledControl>
        ))}
      </LabeledControlSection>
      {/* how each track leaves the key behind the playhead (plan 105 2.3): a track of one key has nothing to ease */}
      {motion.tracks.some((x) => x.keys.length > 1) && (
        <LabeledControlSection variant="editor" label="Easing">
          {motion.tracks.filter((x) => x.keys.length > 1).map((x) => (
            <LabeledControl key={x.id} horizontal label={x.label} data-easing={x.id}>
              <Dropdown fused={false} ariaLabel={`${x.label} easing`} className="min-w-0 flex-1" options={TIMELINE_EASINGS}
                value={x.keys[segmentAt(x.keys, t)].easing ?? 'linear'} onChange={(v) => setMotion((m) => setEasing(m, x.id, t, v))} />
            </LabeledControl>
          ))}
        </LabeledControlSection>
      )}
      <LabeledControlSection variant="editor" label="Clip">
        <LabeledControl horizontal label="Seconds">
          <Field aria-label="Seconds" value={String(motion.duration)} data-duration onCommit={setDuration} />
        </LabeledControl>
        <LabeledControl horizontal label="Loop">
          <Switch label="Loop" checked={motion.loop} onChange={(on) => setMotion((m) => ({ ...(m || newMotion()), loop: on }))} />
        </LabeledControl>
      </LabeledControlSection>
      {GROUPS.map((g) => <LabeledControlSection variant="editor" key={g} label={g}>{groupRows(lab, g)}</LabeledControlSection>)}
    </>
  )

  if (animate) return animateRows
  if (!letterCh) return null
  /* Glyphs' palette, in its order (plan 91 12.10): Layers, Transformations, Stroke; then the letter's section and the
     Knot. Layers' height is dragged against the panels under it (12.3, SectionSplit), kept across reloads. History and
     Font settings left the rail (plan 91 12.11); the "<letter> is drawn" section's resets are the Tools menu's */
  return (
    <RailResizeSplit token="kol-type-layers">
      {layerOps && <LayersPanel ch={letterCh} ops={layerOps} onAdd={() => lab.update((p) => addLayer(p, letterCh))} />}
      <div data-rail-under-layers>
        {inside && <TransformationsPanel lab={lab} />}
        {inside && edGlyph.kind === 'stroke' && <StrokePanel lab={lab} />}
        {letter}
        {kernSection}
        {knotSection}
      </div>
    </RailResizeSplit>
  )
}
