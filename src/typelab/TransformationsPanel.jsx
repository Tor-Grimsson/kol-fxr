/* TRANSFORMATIONS (plan 91 12.4): Glyphs' panel, group for group and in its order: the origin, Scale, Rotate, Slant,
 * Flip and turn, Align, Combine. The values are amounts a button applies, not a state the letter sits in: a press moves
 * the selected points (else the whole live line, a stroke letter's centre line or an outline) round the origin, one undo
 * step each (the screen's edCommit); the field keeps its amount for the next press. The maths is letterTools.js; the
 * origin is the viewer's (letterView.js), shared with the dock's Rotate and Scale. Inside a letter only, where its
 * points are. Replaces the rail's Transform (Scale, Rotate, Slant typed once, Flip H and V, in
 * _local/retired/088-type-right-rail-before-12.2-12.4-12.11/).
 * A value with steps and a button either side is fxr's composition of KOL's Input and icon Buttons: KOL has no such
 * control (its Stepper is mono, on the old control shell). */
import { useState } from 'react'
import { Button, Dropdown, Input, OriginPicker } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { M, alignPaths, moving, originOf, transformAbout } from './letterTools.js'
import { combineContours } from './unite.js'
import { setView, useLetterView } from './letterView.js'

/* a 24 icon button, the rail's trailing column */
const Btn = ({ icon, label, ...rest }) => <Button variant="kolbox" iconOnly={icon} aria-label={label} title={label} iconSize={16} className="size-6! shrink-0" {...rest} />

/* a number with its unit, the up and down steps inside it at the right */
function StepField({ label, value, unit, step = 1, onChange, disabled, ...rest }) {
  const set = (n) => Number.isFinite(n) && onChange(Math.round(n * 100) / 100)
  const steps = (
    <span className="-my-1 flex flex-col">
      <Button variant="kolbox" iconOnly="chevron-up" aria-label={`${label} up`} iconSize={10} disabled={disabled} className="h-2.5! w-4!" onClick={() => set(value + step)} />
      <Button variant="kolbox" iconOnly="chevron-down" aria-label={`${label} down`} iconSize={10} disabled={disabled} className="h-2.5! w-4!" onClick={() => set(value - step)} />
    </span>
  )
  return (
    <Input variant="kolbox" aria-label={label} value={`${value}${unit}`} disabled={disabled} className="ml-3 w-[101px]! shrink-0" inputClassName="text-right"
      onCommit={(t) => set(parseFloat(t))} slotRight={steps} {...rest} />
  )
}
/* A VALUE ROW, MEASURED (audit 2026-12-03, 12.4; Glyphs image 43, halved, the panel 229 wide scaled to the rail's 240,
   x 1.048): the button either side centred at 41 and 188 of the rail, the field 85 wide with its steps 16 more (101,
   65 to 166), the value set right, the rows 28 apart (Glyphs' 26 to 29). fxr's 24 field and button, KOL's */
const ROW = 'ml-[13px] flex items-center [&>button:last-child]:ml-2.5'

const LINES = [['box', 'Metrics'], ['baseline', 'Baseline'], ['xHeight', 'x-height'], ['capHeight', 'Cap height'], ['ascender', 'Ascender'], ['descender', 'Descender']]
const ALIGN = [['left', 'align-horizontal-left', 'Align left'], ['centre', 'align-horizontal-center', 'Align centre'], ['right', 'align-horizontal-right', 'Align right'], ['top', 'align-vertical-top', 'Align top'], ['middle', 'align-vertical-center', 'Align middle'], ['bottom', 'align-vertical-bottom', 'Align bottom']]
const COMBINE = [['union', 'boolean-unite', 'Union'], ['subtract', 'boolean-subtract', 'Subtract'], ['intersect', 'boolean-intersect', 'Intersect']]

export default function TransformationsPanel({ lab }) {
  const { edGlyph, edSel, edCommit, params } = lab
  const { origin, placing } = useLetterView()
  const [v, setV] = useState({ scale: 110, scaleY: 110, locked: true, rotate: 5, slantX: 5, slantY: 5 })
  const put = (k) => (n) => setV((s) => ({ ...s, [k]: n }))
  const contours = edGlyph.contours
  const box = moving(contours, edSel)
  const commit = (next) => edCommit({ contours: next, advance: edGlyph.advance })
  /* one press: the matrix round the origin of what moves. Presses one after another keep the first one's origin while
     what moves is where the last press left it (a turn moves its box, so a turn back round the new box's centre would
     not come back) */
  const [kept, setKept] = useState(null)
  const near = (a, b) => a && b && ['x0', 'x1', 'y0', 'y1'].every((k) => Math.abs(a[k] - b[k]) < 1)
  const press = (m) => {
    if (!box) return
    const o = kept && near(kept.after, box) && JSON.stringify(kept.origin) === JSON.stringify(origin) ? kept.o : originOf(box, origin, params)
    const next = transformAbout(contours, edSel, m, o)
    setKept({ o, origin, after: moving(next, edSel) })
    commit(next)
  }
  const sy = v.locked ? v.scale : v.scaleY
  const stroke = edGlyph.kind === 'stroke'
  /* the closed paths Combine would take: the ones the selection touches, else all */
  const picked = new Set(edSel.map((k) => Number(k.split(':')[0])))
  const touched = contours.filter((c, i) => !c[0]?.open && c.length > 2 && (!edSel.length || picked.has(i))).length
  return (
    <LabeledControlSection label="Transformations">
      <div className="flex flex-col gap-2" data-transformations>
        {/* THE ORIGIN: a point of the box, placed by hand on the canvas, or the box's x on a metric line */}
        <div className="flex items-center gap-2" data-transform-group="origin">
          <OriginPicker size="sm" ariaLabel="Transform origin" value={origin.pick} onChange={(pick) => setView({ origin: { ...origin, pick, at: null } })} />
          <Btn icon="crosshair" label="Place the origin on the canvas" pressed={placing || !!origin.at} aria-pressed={placing || !!origin.at}
            onClick={() => setView(origin.at ? { origin: { ...origin, at: null }, placing: false } : { placing: !placing })} data-origin-place />
          <Dropdown variant="kolbox" ariaLabel="Origin on a metric line" className="min-w-0 flex-1" value={origin.line ?? 'box'}
            options={LINES.map(([value, label]) => ({ value, label }))} onChange={(line) => setView({ origin: { ...origin, line: line === 'box' ? null : line, at: null } })} data-origin-line />
        </div>
        <div className="flex flex-col gap-1">
        <div className={ROW} data-transform-group="scale">
          <Btn icon="contract-cross" label="Scale down" onClick={() => press(M.scale(100 / v.scale, 100 / sy))} data-scale-down />
          <StepField label="Scale" value={v.scale} unit="%" onChange={put('scale')} data-scale />
          <Btn icon="expand-cross" label="Scale up" onClick={() => press(M.scale(v.scale / 100, sy / 100))} data-scale-up />
        </div>
        <div className={ROW} data-transform-group="scale-height">
          <Btn icon={v.locked ? 'lock' : 'unlock'} label={v.locked ? 'Scale width and height apart' : 'Scale width and height together'} pressed={v.locked} aria-pressed={v.locked}
            onClick={() => setV((s) => ({ ...s, locked: !s.locked, scaleY: s.scale }))} data-scale-lock />
          <StepField label="Scale height" value={sy} unit="%" disabled={v.locked} onChange={put('scaleY')} data-scale-y />
          <span className="ml-2.5 size-6 shrink-0" />
        </div>
        <div className={ROW} data-transform-group="rotate">
          <Btn icon="rotate-left" label="Rotate counter clockwise" onClick={() => press(M.rotate(v.rotate))} data-rotate-ccw />
          <StepField label="Rotate" value={v.rotate} unit="°" onChange={put('rotate')} data-rotate />
          <Btn icon="rotate-right" label="Rotate clockwise" onClick={() => press(M.rotate(-v.rotate))} data-rotate-cw />
        </div>
        <div className={ROW} data-transform-group="slant">
          <Btn icon="arrow-left" label="Slant left" onClick={() => press(M.slantX(-v.slantX))} data-slant-left />
          <StepField label="Slant across" value={v.slantX} unit="°" onChange={put('slantX')} data-slant-x />
          <Btn icon="arrow-right" label="Slant right" onClick={() => press(M.slantX(v.slantX))} data-slant-right />
        </div>
        <div className={ROW} data-transform-group="slant-up">
          <Btn icon="arrow-down" label="Slant down" onClick={() => press(M.slantY(-v.slantY))} data-slant-down />
          <StepField label="Slant up" value={v.slantY} unit="°" onChange={put('slantY')} data-slant-y />
          <Btn icon="arrow-up" label="Slant up" onClick={() => press(M.slantY(v.slantY))} data-slant-up />
        </div>
        </div>
        <div className="flex items-center justify-center gap-2" data-transform-group="flip">
          <Btn icon="flip-horizontal" label="Flip across" onClick={() => press(M.flipX())} data-flip="h" />
          <Btn icon="flip-vertical" label="Flip up" onClick={() => press(M.flipY())} data-flip="v" />
          <Btn icon="rotate-object" label="Turn a quarter" onClick={() => press(M.rotate(-90))} data-turn />
        </div>
        <div className="flex items-center justify-center gap-2" data-transform-group="align">
          {ALIGN.map(([how, icon, label]) => <Btn key={how} icon={icon} label={label} disabled={!box || (edSel.length < 2 && contours.length < 2)} onClick={() => commit(alignPaths(contours, edSel, how))} data-align-to={how} />)}
        </div>
        <div className="flex items-center justify-center gap-2" data-transform-group="combine">
          {COMBINE.map(([op, icon, label]) => (
            <Btn key={op} icon={icon} label={stroke ? `${label}: a stroke letter's lines are not filled shapes` : label} disabled={stroke || touched < 2}
              onClick={() => commit(combineContours(contours, edSel, op))} data-combine={op} />
          ))}
        </div>
      </div>
    </LabeledControlSection>
  )
}
