/* THE DOCK'S NEW TOOLS ON THE LETTER'S CANVAS (plan 91 12.16), and the origin placed by hand (12.4): one hook the Editor
 * (views/Editor.jsx) calls, which takes the press, the drag and the release for its tools before the Editor's own, and
 * draws what they draw. Lasso picks the points inside a drawn loop (Shift adds); Pencil draws freehand, fitted to a path
 * left open; Knife cuts across the paths it crosses; Rotate and Scale turn and size the selection (else the whole line)
 * round the origin by hand, the Transformations panel's maths; Hand pans; Zoom zooms in at the press (Option: out);
 * Measurement reads the ink's widths along a drag, the line kept until the next. Every edit is one commit (one undo
 * step). The maths is letterTools.js; the marks are KOL's `OverlayLetterTool` (kol-ds-ui plan-2026-12-09-fxr-forks-home
 * 3.14). */
import { useRef, useState } from 'react'
import { OverlayLetterTool } from '@kolkrabbi/kol-component'
import { addContour } from './glyph.js'
import { M, fitPencil, inLoop, knifeCut, measureInk, moving, originOf, segmentsOf, segmentsOfD, transformAbout } from './letterTools.js'
import { getView, setView, useLetterView } from './letterView.js'

const OWN = ['lasso', 'pencil', 'knife', 'rotate', 'scale', 'hand', 'zoom', 'measure']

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
  let mark = null
  if (t && g) {
    const P = (q) => px(q)
    if (g.kind === 'lasso') mark = { kind: 'lasso', points: g.loop.map(P) }
    else if (g.kind === 'pencil') mark = { kind: 'pencil', points: g.trail.map(P) }
    else if (g.kind === 'knife') mark = { kind: 'knife', a: P(g.a), b: P(g.b) }
    else if (g.kind === 'measure') {
      const segs = ink ? (ink.d ? segmentsOfD(ink.d).map((s) => s.map((q) => ({ x: q.x + (ink.dx || 0), y: q.y }))) : []) : segmentsOf(contours)
      const m = measureInk(segs, g.a, g.b)
      mark = {
        kind: 'measure', a: P(g.a), b: P(g.b),
        hits: m.hits.map(P),
        gaps: m.gaps.map((x) => ({ ...P({ x: (x.from.x + x.to.x) / 2, y: (x.from.y + x.to.y) / 2 }), label: Math.round(x.d * 10) / 10 })),
        data: { width: m.width == null ? '' : m.width.toFixed(1), gaps: m.gaps.map((x) => x.d.toFixed(1)).join(' '), u: m.hits.map((h) => h.u.toFixed(4)).join(' ') },
      }
    }
  }
  /* the origin placed by hand: a cross where it is */
  const origin = view.origin.at && t ? px(view.origin.at) : null
  const cursor = view.placing ? 'crosshair' : tool === 'hand' ? (g ? 'grabbing' : 'grab') : tool === 'zoom' ? 'zoom-in' : null
  return { down, move, up, overlay: <OverlayLetterTool mark={mark} origin={origin} />, cursor, inkHidden: view.hidden.includes(ch) }
}
