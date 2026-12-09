/* STROKE (plan 91 12.8) is KOL's `StrokePanel` (kol-component 0.424.0). fxr reads the selected centre lines of a stroke
 * letter (else all of them) and writes each change as one undo step (the screen's edCommit), through letterTools.js; a
 * miter corner is stored as none. fxr's panel is in `_local/retired/102-fxr-48-to-kol/`. */
import { StrokePanel as KolStrokePanel } from '@kolkrabbi/kol-component'
import { pathProp, setPathProp, setStrokeSize, strokeSize } from './letterTools.js'

export default function StrokePanel({ lab }) {
  const { edGlyph, edSel, edCommit } = lab
  const { contours, p } = edGlyph
  const nib = p.nib ? { w: p.nibW, h: p.nibH, a: p.nibA } : null
  const commit = (next) => edCommit({ contours: next, advance: edGlyph.advance })
  return (
    <KolStrokePanel
      size={strokeSize(contours, edSel, nib)} onSize={(which, v) => commit(setStrokeSize(contours, edSel, which, v, nib))}
      side={pathProp(contours, edSel, 'pos')} onSide={(pos) => commit(setPathProp(contours, edSel, 'pos', pos))}
      end={pathProp(contours, edSel, 'end') ?? (contours.some((c) => c[0]?.open) ? p.ends ?? (nib ? 'round' : 'flat') : null)}
      onEnd={(v) => commit(setPathProp(contours, edSel, 'end', v))}
      join={pathProp(contours, edSel, 'join')} onJoin={(v) => commit(setPathProp(contours, edSel, 'join', v === 'miter' ? null : v))}
      corners={contours.some((c) => c.some((n, i) => n.type === 'corner' && (!c[0]?.open || (i > 0 && i < c.length - 1))))}
    />
  )
}
