/* TRANSFORMATIONS (plan 109 2.1): Position (X and Y of the moving box's lower left, in font units) and Layout (W and H,
 * the lock) as the Editor's rail draws them, with points picked how their handles join (three buttons), then KOL's TransformationsPanel, Glyphs' Transformations whole: the origin
 * (the box's nine points, a place on the canvas, a metric line), Scale with its lock, Rotate, Slant across and up, each
 * applied one way or the other round the origin; Flip, Turn a quarter, the six aligns with Distribute in More actions,
 * and the three booleans. Each act has one button in the rail (2.2): Position holds no align, flip or rotate. They move
 * the selected points (else the whole letter), one undo step a press (the screen's edCommit). Maths: letterTools.js;
 * origin: letterView.js. The plan 107 sections are in `_local/retired/134-typelab-transform-sections/`. */
import { useState } from 'react'
import { ButtonGroup, RailLayout, RailPosition, TransformationsPanel as KolTransformationsPanel } from '@kolkrabbi/kol-component'
import { M, alignPaths, distributePaths, moving, originOf, transformAbout } from './letterTools.js'
import { combineContours } from './unite.js'
import { setView, useLetterView } from './letterView.js'
import { nodeModeOf, setNodeMode } from './edit.js'

/* how a point's two handles join, as the Editor's Vector section has it (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.7) */
const HANDLE_MODES = [['none', 'corner-independent', 'No mirroring'], ['angle', 'bezier-node', 'Mirror angle'], ['mirror', 'bezier', 'Mirror angle and length']]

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
  /* the picked points and the mode they share, none lit where they differ */
  const points = edSel.map((k) => k.split(':').map(Number)).filter(([c, n]) => contours[c]?.[n])
  const modes = new Set(points.map(([c, n]) => nodeModeOf(contours[c][n])))
  const picked = new Set(edSel.map((k) => Number(k.split(':')[0])))
  const touched = contours.filter((c, i) => !c[0]?.open && c.length > 2 && (!edSel.length || picked.has(i))).length
  const paths = edSel.length ? picked.size : contours.length
  const canDistribute = paths >= 3 || edSel.length >= 3
  return (
    <div data-transformations>
      <RailPosition alignable={false} rotatable={false} flippable={false} x={box?.x0 ?? 0} y={box?.y0 ?? 0}
        onX={(n) => box && shift(n - box.x0, 0)} onY={(n) => box && shift(0, n - box.y0)}>
        {points.length > 0 && (
          <ButtonGroup variant="icons" className="w-full" options={HANDLE_MODES.map(([mode, icon, ariaLabel]) => ({
            icon, ariaLabel, pressed: modes.size === 1 && modes.has(mode), onPress: () => commit(setNodeMode({ contours }, points, mode).contours),
          }))} />
        )}
      </RailPosition>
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
