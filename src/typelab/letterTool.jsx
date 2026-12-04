/* THE DOCK'S NEW TOOLS ON THE LETTER'S CANVAS (plan 91 12.16), and the origin placed by hand (12.4): one hook the Editor
 * (views/Editor.jsx) calls, which takes the press, the drag and the release for its tools before the Editor's own, and
 * draws what they draw. Lasso picks the points inside a drawn loop (Shift adds); Pencil draws freehand, fitted to a path
 * left open; Knife cuts across the paths it crosses; Rotate and Scale turn and size the selection (else the whole line)
 * round the origin by hand, the Transformations panel's maths; Hand pans; Zoom zooms in at the press (Option: out);
 * Measurement reads the ink's widths along a drag, the line kept until the next. Every edit is one commit (one undo
 * step). The maths is letterTools.js. */
import { useRef, useState } from 'react'
import { addContour } from './glyph.js'
import { M, fitPencil, inLoop, knifeCut, measureInk, moving, originOf, segmentsOf, segmentsOfD, transformAbout } from './letterTools.js'
import { getView, setView, useLetterView } from './letterView.js'
import { accent, accentTint } from './canvas/ink.js'

const OWN = ['lasso', 'pencil', 'knife', 'rotate', 'scale', 'hand', 'zoom', 'measure']
const LABEL = { fontSize: 11, fontFamily: 'var(--kol-font-family-ui, Inter, system-ui, sans-serif)' }

/* `ed`: the Editor's own, { ch, tool, contours, sel, setSel, commit(contours), setDraft, t, setT, px, size, params, ink }
   with `ink` { d, dx } for a stroke letter's sweep, null for an outline (its closed contours are its ink) */
export function useLetterTool(ed) {
  const { ch, tool, contours, sel, setSel, commit, setDraft, t, setT, px, params, ink } = ed
  const view = useLetterView()
  const [g, setG] = useState(null)
  const live = useRef(null)
  const mine = OWN.includes(tool)
  /* a measurement stays until the tool changes */
  const [seenTool, setSeenTool] = useState(tool)
  if (seenTool !== tool) { setSeenTool(tool); setG(null) }

  const pivot = () => { const box = moving(contours, sel); return box ? originOf(box, view.origin, params) : null }
  const down = (e, p) => {
    if (getView().placing) { setView((s) => ({ origin: { ...s.origin, at: { x: Math.round(p.x), y: Math.round(p.y) } }, placing: false })); return true }
    if (!mine || !t) return false
    if (tool === 'lasso') setG({ kind: 'lasso', loop: [p], add: e.shiftKey })
    else if (tool === 'pencil') setG({ kind: 'pencil', trail: [p] })
    else if (tool === 'knife' || tool === 'measure') setG({ kind: tool, a: p, b: p })
    else if (tool === 'rotate' || tool === 'scale') { const o = pivot(); setG(o ? { kind: tool, o, a: p } : null) }
    else if (tool === 'hand') setG({ kind: 'hand', x: e.clientX, y: e.clientY, t0: t })
    else if (tool === 'zoom') {
      const r = e.currentTarget.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top
      const k = e.altKey ? 1 / 1.5 : 1.5
      setT((v) => { const z = Math.min(20, Math.max(0.02, v.z * k)); return { z, x: mx - (mx - v.x) * (z / v.z), y: my - (my - v.y) * (z / v.z) } })
    }
    return true
  }
  const move = (e, p) => {
    if (!g) return false
    if (g.kind === 'lasso') setG({ ...g, loop: [...g.loop, p] })
    else if (g.kind === 'pencil') setG({ ...g, trail: [...g.trail, p] })
    else if (g.kind === 'knife' || g.kind === 'measure') setG({ ...g, b: p })
    else if (g.kind === 'hand') setT({ ...g.t0, x: g.t0.x + e.clientX - g.x, y: g.t0.y + e.clientY - g.y })
    else if (g.kind === 'rotate' || g.kind === 'scale') {
      const { o, a } = g
      const m = g.kind === 'rotate'
        ? M.rotate(((Math.atan2(p.y - o.y, p.x - o.x) - Math.atan2(a.y - o.y, a.x - o.x)) * 180) / Math.PI)
        : M.scale(Math.hypot(p.x - o.x, p.y - o.y) / (Math.hypot(a.x - o.x, a.y - o.y) || 1))
      live.current = transformAbout(contours, sel, m, o)
      setDraft({ contours: live.current })
    }
    return true
  }
  const up = () => {
    if (!g) return false
    const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * t.z > 3
    if (g.kind === 'lasso') { const got = inLoop(contours, g.loop); setSel(g.add ? [...new Set([...sel, ...got])] : got); setG(null) }
    else if (g.kind === 'pencil') { const nodes = g.trail.length > 1 ? fitPencil(g.trail, 3 / t.z) : []; if (nodes.length >= 2) commit(addContour(contours, nodes)); setG(null) }
    else if (g.kind === 'knife') { if (far(g.a, g.b)) commit(knifeCut(contours, g.a, g.b)); setG(null) }
    else if (g.kind === 'rotate' || g.kind === 'scale') { if (live.current) commit(live.current); live.current = null; setDraft(null); setG(null) }
    else if (g.kind === 'hand') setG(null)
    /* the measurement stays drawn */
    else if (g.kind === 'measure') setG({ ...g, done: true })
    return true
  }

  /* what the tools draw, in the canvas's pixels */
  let overlay = null
  if (t && g) {
    const P = (q) => px(q)
    const pts = (list) => list.map((q) => { const s = P(q); return `${s.x},${s.y}` }).join(' ')
    if (g.kind === 'lasso') overlay = <polygon data-lasso points={pts(g.loop)} fill={accentTint(8)} stroke={accent} strokeWidth={1} strokeDasharray="3 3" pointerEvents="none" />
    else if (g.kind === 'pencil') overlay = <polyline data-pencil points={pts(g.trail)} fill="none" stroke={accent} strokeWidth={1.5} pointerEvents="none" />
    else if (g.kind === 'knife') { const a = P(g.a), b = P(g.b); overlay = <line data-knife x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={accent} strokeWidth={1} pointerEvents="none" /> }
    else if (g.kind === 'measure') {
      const segs = ink ? (ink.d ? segmentsOfD(ink.d).map((s) => s.map((q) => ({ x: q.x + (ink.dx || 0), y: q.y }))) : []) : segmentsOf(contours)
      const m = measureInk(segs, g.a, g.b)
      const a = P(g.a), b = P(g.b)
      overlay = (
        <g data-measure={m.width == null ? '' : m.width.toFixed(1)} data-measure-gaps={m.gaps.map((x) => x.d.toFixed(1)).join(' ')} data-measure-u={m.hits.map((h) => h.u.toFixed(4)).join(' ')} pointerEvents="none">
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={accent} strokeWidth={1} />
          {m.hits.map((h, i) => { const s = P(h); return <circle key={i} cx={s.x} cy={s.y} r={3} fill={accent} /> })}
          {m.gaps.map((x, i) => { const s = P({ x: (x.from.x + x.to.x) / 2, y: (x.from.y + x.to.y) / 2 }); return <text key={i} x={s.x} y={s.y - 6} textAnchor="middle" fill={accent} style={LABEL}>{Math.round(x.d * 10) / 10}</text> })}
        </g>
      )
    }
  }
  /* the origin placed by hand: a cross where it is */
  const at = view.origin.at && t ? px(view.origin.at) : null
  const origin = at && <g data-origin-at pointerEvents="none" stroke={accent} strokeWidth={1}><line x1={at.x - 6} y1={at.y} x2={at.x + 6} y2={at.y} /><line x1={at.x} y1={at.y - 6} x2={at.x} y2={at.y + 6} /><circle cx={at.x} cy={at.y} r={3} fill="none" /></g>
  const cursor = view.placing ? 'crosshair' : tool === 'hand' ? (g ? 'grabbing' : 'grab') : tool === 'zoom' ? 'zoom-in' : null
  return { down, move, up, overlay: <>{overlay}{origin}</>, cursor, inkHidden: view.hidden.includes(ch) }
}
