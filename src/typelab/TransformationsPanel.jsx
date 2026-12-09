/* TRANSFORMATIONS (plan 91 12.4) are KOL's `TransformationsPanel` (kol-component 0.424.0). fxr moves the selected points
 * (else the whole live line) round the origin, one undo step a press (the screen's edCommit); the maths is
 * letterTools.js, the origin the viewer's (letterView.js). Presses one after another keep the first one's origin while
 * what moves is where the last press left it. fxr's panel is in `_local/retired/102-fxr-48-to-kol/`. */
import { useState } from 'react'
import { TransformationsPanel as KolTransformationsPanel } from '@kolkrabbi/kol-component'
import { M, alignPaths, moving, originOf, transformAbout } from './letterTools.js'
import { combineContours } from './unite.js'
import { setView, useLetterView } from './letterView.js'

export default function TransformationsPanel({ lab }) {
  const { edGlyph, edSel, edCommit, params } = lab
  const { origin, placing } = useLetterView()
  const contours = edGlyph.contours
  const box = moving(contours, edSel)
  const commit = (next) => edCommit({ contours: next, advance: edGlyph.advance })
  const [kept, setKept] = useState(null)
  const near = (a, b) => a && b && ['x0', 'x1', 'y0', 'y1'].every((k) => Math.abs(a[k] - b[k]) < 1)
  const onTransform = (kind, ...args) => {
    if (!box) return
    const o = kept && near(kept.after, box) && JSON.stringify(kept.origin) === JSON.stringify(origin) ? kept.o : originOf(box, origin, params)
    const next = transformAbout(contours, edSel, M[kind](...args), o)
    setKept({ o, origin, after: moving(next, edSel) })
    commit(next)
  }
  /* the closed paths Combine would take: the ones the selection touches, else all */
  const picked = new Set(edSel.map((k) => Number(k.split(':')[0])))
  const touched = contours.filter((c, i) => !c[0]?.open && c.length > 2 && (!edSel.length || picked.has(i))).length
  return (
    <KolTransformationsPanel origin={origin} placing={placing} onView={setView} onTransform={onTransform}
      canAlign={!!box && (edSel.length >= 2 || contours.length >= 2)} onAlign={(how) => commit(alignPaths(contours, edSel, how))}
      stroke={edGlyph.kind === 'stroke'} canCombine={touched >= 2} onCombine={(op) => commit(combineContours(contours, edSel, op))} />
  )
}
