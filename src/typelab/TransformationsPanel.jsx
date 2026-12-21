/* TRANSFORMATIONS (plan 109 2.1): Position (X and Y of the moving box's lower left, in font units) and Layout (W and H,
 * the lock) as the Editor's rail draws them, then KOL's TransformationsPanel, Glyphs' Transformations whole: the origin
 * (the box's nine points, a place on the canvas, a metric line), Scale with its lock, Rotate, Slant across and up, each
 * applied one way or the other round the origin; Flip, Turn a quarter, the six aligns with Distribute in More actions,
 * and the three booleans. Each act has one button in the rail (2.2): Position holds no align, flip or rotate. They move
 * the selected points (else the whole letter), one undo step a press (the screen's edCommit). Maths: letterTools.js;
 * origin: letterView.js. The plan 107 sections are in `_local/retired/134-typelab-transform-sections/`. */
import { useState } from 'react'
import { FieldPair, Input, LabeledControlSection, RailLayout, TransformationsPanel as KolTransformationsPanel, onSum } from '@kolkrabbi/kol-component'
import { M, alignPaths, distributePaths, moving, originOf, transformAbout } from './letterTools.js'
import { combineContours } from './unite.js'
import { setView, useLetterView } from './letterView.js'

const FIELD = { size: 'xs', className: 'w-full', hug: true, scrub: true }

export default function TransformationsPanel({ lab }) {
  const { edGlyph, edSel, edCommit, params } = lab
  const { origin, placing } = useLetterView()
  const contours = edGlyph.contours
  const box = moving(contours, edSel)
  const commit = (next) => edCommit({ contours: next, advance: edGlyph.advance })
  const [locked, setLocked] = useState(false)
  const [kept, setKept] = useState(null)
  const near = (a, b) => a && b && ['x0', 'x1', 'y0', 'y1'].every((k) => Math.abs(a[k] - b[k]) < 1)
  /* presses one after another keep the first one's origin while what moves is where the last press left it */
  const about = (m) => {
    if (!box) return
    const o = kept && near(kept.after, box) && JSON.stringify(kept.origin) === JSON.stringify(origin) ? kept.o : originOf(box, origin, params)
    const next = transformAbout(contours, edSel, m, o)
    setKept({ o, origin, after: moving(next, edSel) })
    commit(next)
  }
  const shift = (dx, dy) => box && commit(contours.map((c, ci) => c.map((n, ni) => {
    if (edSel.length && !edSel.includes(`${ci}:${ni}`)) return n
    const s = (q) => q && { ...q, x: q.x + dx, y: q.y + dy }
    return { ...n, x: n.x + dx, y: n.y + dy, ...(n.hin && { hin: s(n.hin) }), ...(n.hout && { hout: s(n.hout) }) }
  })))
  const w = box ? box.x1 - box.x0 : 0
  const h = box ? box.y1 - box.y0 : 0
  const size = (nw, nh) => box && about(M.scale(w ? nw / w : 1, h ? nh / h : 1))
  const picked = new Set(edSel.map((k) => Number(k.split(':')[0])))
  const touched = contours.filter((c, i) => !c[0]?.open && c.length > 2 && (!edSel.length || picked.has(i))).length
  const paths = edSel.length ? picked.size : contours.length
  const canDistribute = paths >= 3 || edSel.length >= 3
  return (
    <div data-transformations>
      <LabeledControlSection variant="editor" label="Position">
        <FieldPair size="xs"
          first={<Input {...FIELD} prefix="X" aria-label="X position" value={Math.round(box?.x0 ?? 0)} onCommit={onSum((n) => shift(Math.round(n) - box.x0, 0))} />}
          second={<Input {...FIELD} prefix="Y" aria-label="Y position" value={Math.round(box?.y0 ?? 0)} onCommit={onSum((n) => shift(0, Math.round(n) - box.y0))} />} />
      </LabeledControlSection>
      <RailLayout w={w} h={h} locked={locked} onLock={() => setLocked((l) => !l)}
        onW={(n) => size(n, locked && w ? (h * n) / w : h)} onH={(n) => size(locked && h ? (w * n) / h : w, n)} />
      <KolTransformationsPanel origin={origin} placing={placing} onView={setView}
        onTransform={(kind, ...args) => about(M[kind](...args))}
        canAlign={!!box && (edSel.length >= 2 || contours.length >= 2)} onAlign={(how) => commit(alignPaths(contours, edSel, how))}
        onDistribute={(axis) => commit(distributePaths(contours, edSel, axis))} distributeReason={canDistribute ? undefined : 'Select three or more paths or points'}
        stroke={edGlyph.kind === 'stroke'} canCombine={touched >= 2} onCombine={(op) => commit(combineContours(contours, edSel, op))} />
    </div>
  )
}
