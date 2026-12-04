/* STROKE (plan 91 12.8): Glyphs' Stroke panel laid out as Glyphs': the two sizes on one row, the side with its percent,
 * the ends as one group of icons, the corners as another. It acts on the selected centre lines of a stroke letter (else
 * all of them), one undo step a change (the screen's edCommit), through letterTools.js; the engine draws what it sets
 * (stroke.js placeKnots: a line's own pen and its side). The gap against Glyphs' panel, and what was left out, is the
 * table in plan 91 12.8. */
import { ButtonGroup } from '@kolkrabbi/kol-component'
import LabeledControlSection from '../editor/nav/LabeledControlSection.jsx'
import { Dim, Field } from '../editor/shell/properties/parts.jsx'
import { ENDS, JOINS, Pick } from './RailSections.jsx'
import { pathProp, setPathProp, setStrokeSize, strokeSize } from './letterTools.js'
import { IconLoader } from '@kolkrabbi/kol-icons'

const SIDES = [['1', 'align-horizontal-left', 'Left of the line'], ['0', 'align-horizontal-center', 'On the line'], ['-1', 'align-horizontal-right', 'Right of the line']]
const r1 = (v) => Math.round(v * 10) / 10

export default function StrokePanel({ lab }) {
  const { edGlyph, edSel, edCommit } = lab
  const { contours, p } = edGlyph
  const nib = p.nib ? { w: p.nibW, h: p.nibH, a: p.nibA } : null
  const commit = (next) => edCommit({ contours: next, advance: edGlyph.advance })
  const { W, H } = strokeSize(contours, edSel, nib)
  const pos = pathProp(contours, edSel, 'pos')
  const end = pathProp(contours, edSel, 'end') ?? (contours.some((c) => c[0]?.open) ? p.ends ?? (nib ? 'round' : 'flat') : null)
  const corners = contours.some((c) => c.some((n, i) => n.type === 'corner' && (!c[0]?.open || (i > 0 && i < c.length - 1))))
  const join = pathProp(contours, edSel, 'join')
  const size = (which, label) => (
    <Field aria-label={label} value={W == null ? '' : String(r1(which === 'W' ? W : H))} placeholder="Mixed" data-stroke-size={which}
      onCommit={(v) => v > 0 && commit(setStrokeSize(contours, edSel, which, v, nib))} />
  )
  const joins = <Pick label="Corners" set={JOINS} value={join ?? ''} onChange={(v) => commit(setPathProp(contours, edSel, 'join', v === 'miter' ? null : v))} />
  return (
    <LabeledControlSection label="Stroke">
      {/* MEASURED (audit 2026-12-03, 12.8; Glyphs image 51, halved, x 1.048 to the rail): the two sizes on one row each
          behind Glyphs' arrow (your icons' arrows-vertical, the width's turned a quarter); the side group 78 and its
          percent 74 on the next; the ends and the corners each a compact group on a line of its own, centred, 26 a
          segment (Glyphs' 25); the rows 32 apart (Glyphs' 31 to 32) */}
      <div className="flex flex-col gap-2" data-stroke-panel>
        <div className="flex items-center gap-2">
          <span className="flex size-4 shrink-0 rotate-90 text-(--kol-oq-64)" title="Width"><IconLoader name="arrows-vertical" size={16} /></span>
          <span className="min-w-0 flex-1">{size('W', 'Stroke width')}</span>
          <span className="flex size-4 shrink-0 text-(--kol-oq-64)" title="Height"><IconLoader name="arrows-vertical" size={16} /></span>
          <span className="min-w-0 flex-1">{size('H', 'Stroke height')}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex w-[78px] shrink-0" data-stroke-side>
            <ButtonGroup layout="joined" variant="kolbox" ariaLabel="Side of the line" className="min-w-0 flex-1" value={pos == null ? '' : String(Math.sign(pos))}
              onChange={(v) => commit(setPathProp(contours, edSel, 'pos', Number(v) || null))}
              options={SIDES.map(([v, icon, word]) => ({ value: v, label: <><IconLoader name={icon} size={16} /><span className="sr-only">{word}</span></> }))} />
          </div>
          <Field aria-label="Side, percent" trailing="%" value={pos == null ? '' : String(Math.round(pos * 100))} placeholder="Mixed" className="w-[74px]! shrink-0" data-stroke-pos
            onCommit={(v) => commit(setPathProp(contours, edSel, 'pos', Math.max(-1, Math.min(1, v / 100)) || null))} />
        </div>
        <div className="mx-auto w-[78px]" data-stroke-ends><Pick label="Ends" set={ENDS} value={end ?? ''} onChange={(v) => commit(setPathProp(contours, edSel, 'end', v))} /></div>
        <div className="mx-auto w-[78px]" data-stroke-corners>{corners ? joins : <Dim reason="This letter's lines have no corners">{joins}</Dim>}</div>
      </div>
    </LabeledControlSection>
  )
}
