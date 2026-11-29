/* The Editor (plan 14, W3.3): one glyph's outline, edited point by point. Select (click, shift-click, marquee, drag,
 * arrows nudge), Pen (click a corner, drag a curve, click the first point to close, click a segment to insert), Add
 * point, Rectangle and Ellipse (a drag makes a closed contour), corner and smooth by double-click, Delete, the side-bearings dragged, undo and redo. The glyph is contours
 * of nodes (src/lab/glyph.js); every finished gesture is one commit, so undo steps a gesture at a time.
 * The behaviour follows fontra's pen and pointer tools (docs/documentation/02-research/03-editor-tools.md). */

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { contourToD } from '../engine/index.js'
import { moveNode, setSmooth } from '../edit.js'
import { key, moveNodes, deleteNodes, insertNode, nearest, convertNode, addContour, rounded, bounds } from '../glyph.js'
import { accent, accentTint, ANCHOR, MARK_FILL, diamond, PEN_NODE } from '../canvas/ink.js'
import { NAME, NAME_FILL } from '../canvas/names.js'
import { Dimension, Form, FrameLine } from '../../construction/index.jsx'

const LINES = [['ascender', 'Ascender'], ['capHeight', 'Cap height'], ['xHeight', 'x-height'], ['baseline', 'Baseline'], ['descender', 'Descender']]
/* a rectangle (4 corners) or an ellipse (4 smooth nodes) between two points, in whole units */
const K = 0.5523
function shapeOf(tool, a, b) {
  const x0 = Math.round(Math.min(a.x, b.x)), x1 = Math.round(Math.max(a.x, b.x)), y0 = Math.round(Math.min(a.y, b.y)), y1 = Math.round(Math.max(a.y, b.y))
  if (tool === 'rect') return [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }]
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2
  return [
    { x: x1, y: cy, hin: { x: x1, y: cy - ry * K }, hout: { x: x1, y: cy + ry * K }, smooth: true },
    { x: cx, y: y1, hin: { x: cx + rx * K, y: y1 }, hout: { x: cx - rx * K, y: y1 }, smooth: true },
    { x: x0, y: cy, hin: { x: x0, y: cy + ry * K }, hout: { x: x0, y: cy - ry * K }, smooth: true },
    { x: cx, y: y0, hin: { x: cx - rx * K, y: y0 }, hout: { x: cx + rx * K, y: y0 }, smooth: true },
  ]
}
const HIT = 7 /* px: how near a press must be to a node, a handle, a segment or a side-bearing */

/* fxr (plan 68 2.1), each unset as before: `zoomTo` { n, z } zooms about the middle; `onView({ z, font })` hands back the
 * zoom (1 = 100%, a font unit a pixel) and the transform ({ z, x, y }: font units to px, y up) for the zoom field and ruler */
export default function Editor({ ch, contours, advance, params, tool, sel, onSel, onCommit, onUndo, onRedo, fitKey, zoomTo, onView }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)
  const [t, setT] = useState(null) /* { z, x, y }: font units to px, y up */
  const setSel = onSel
  const [draft, setDraft] = useState(null) /* contours (and advance) while a drag is live */
  const [pen, setPen] = useState(null) /* the contour being drawn: nodes */
  const [marquee, setMarquee] = useState(null)
  const [seen, setSeen] = useState(`${ch}/${fitKey}`)
  const drag = useRef(null)

  /* a new glyph, or the fit button, starts the view again */
  if (seen !== `${ch}/${fitKey}`) { setSeen(`${ch}/${fitKey}`); setPen(null); setDraft(null); setT(null) }

  const shown = draft?.contours ?? contours
  const adv = draft?.advance ?? advance

  /* size and the first fit: ascender to descender in 70% of the height, the advance centred */
  useLayoutEffect(() => {
    const el = ref.current
    const measure = () => { const r = el.getBoundingClientRect(); setSize({ w: r.width, h: r.height }) }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fit = (box) => {
    const z = (box.h * 0.7) / (params.ascender - params.descender)
    return { z, x: (box.w - advance * z) / 2, y: box.h * 0.15 + params.ascender * z }
  }
  if (size && !t) setT(fit(size))
  const zoomN = zoomTo?.n
  useLayoutEffect(() => {
    if (zoomN === undefined || !size) return
    setT((v) => (v ? { z: zoomTo.z, x: size.w / 2 - (size.w / 2 - v.x) * (zoomTo.z / v.z), y: size.h / 2 - (size.h / 2 - v.y) * (zoomTo.z / v.z) } : v))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomN])
  useEffect(() => { if (t) onView?.({ z: t.z, font: t }) }, [t, onView])

  const toFont = (e) => { const r = ref.current.getBoundingClientRect(); return { x: (e.clientX - r.left - t.x) / t.z, y: (t.y - (e.clientY - r.top)) / t.z } }
  const px = (p) => ({ x: t.x + p.x * t.z, y: t.y - p.y * t.z })
  const near = (a, b) => Math.hypot(px(a).x - px(b).x, px(a).y - px(b).y) <= HIT

  /* one commit per gesture; the host keeps the history */
  const commit = (next, nextAdv = advance) => onCommit({ contours: rounded(next), advance: Math.round(nextAdv) })
  const undo = onUndo, redo = onRedo

  /* KEYS */
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, [contenteditable]')) return
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return }
      if (mod && e.key.toLowerCase() === 'a') { e.preventDefault(); setSel(contours.flatMap((c, ci) => c.map((_, ni) => key(ci, ni)))); return }
      if (mod) return
      if (e.key === 'Escape') { setPen(null); setSel([]); return }
      if (e.key === 'Enter' && pen?.length >= 2) { e.preventDefault(); commit(addContour(contours, pen)); setPen(null); return }
      if ((e.key === 'Backspace' || e.key === 'Delete') && sel.length) { e.preventDefault(); commit(deleteNodes(contours, sel)); setSel([]); return }
      const step = e.shiftKey ? 10 : 1
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
      if (d && sel.length) { e.preventDefault(); commit(moveNodes(contours, sel, d[0], d[1])) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* WHEEL: pinch or ⌥ scroll zooms at the pointer, scroll pans */
  useEffect(() => {
    const el = ref.current
    const onWheel = (e) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const mx = e.clientX - r.left, my = e.clientY - r.top
      setT((v) => {
        if (!v) return v
        if (e.ctrlKey || e.altKey) {
          const z = Math.min(20, Math.max(0.02, v.z * Math.exp(-e.deltaY * 0.01)))
          return { z, x: mx - (mx - v.x) * (z / v.z), y: my - (my - v.y) * (z / v.z) }
        }
        return { ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  /* what is under the pointer: a handle of a selected node, a node, a side-bearing, a segment */
  const hitAt = (p) => {
    for (const k of sel) {
      const [c, n] = k.split(':').map(Number)
      const node = contours[c]?.[n]
      if (!node) continue
      for (const part of ['hin', 'hout']) if (node[part] && near(node[part], p)) return { kind: 'handle', c, n, part }
    }
    for (let c = 0; c < contours.length; c++) for (let n = 0; n < contours[c].length; n++) if (near(contours[c][n], p)) return { kind: 'node', c, n }
    if (Math.abs(px({ x: advance, y: 0 }).x - px(p).x) <= HIT) return { kind: 'rsb' }
    if (Math.abs(px({ x: 0, y: 0 }).x - px(p).x) <= HIT) return { kind: 'lsb' }
    const s = nearest(contours, p.x, p.y)
    if (s.d * t.z <= HIT) return { kind: 'segment', ...s }
    return null
  }

  const onPointerDown = (e) => {
    if (e.button !== 0 || !t) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toFont(e)
    const hit = hitAt(p)
    if (tool === 'pen') {
      if (pen?.length >= 2 && near(pen[0], p)) { commit(addContour(contours, pen)); setPen(null); return }
      if (!pen && hit?.kind === 'segment') { commit(insertNode(contours, hit.c, hit.n, hit.t)); setSel([key(hit.c, hit.n + 1)]); return }
      const node = { x: Math.round(p.x), y: Math.round(p.y) }
      setPen([...(pen || []), node])
      drag.current = { kind: 'pen', start: p }
      return
    }
    if (tool === 'rect' || tool === 'ellipse') { drag.current = { kind: 'shape', start: p }; return }
    if (tool === 'add') {
      if (hit?.kind === 'segment') { commit(insertNode(contours, hit.c, hit.n, hit.t)); setSel([key(hit.c, hit.n + 1)]) }
      return
    }
    /* select */
    if (hit?.kind === 'handle') { drag.current = { kind: 'handle', ...hit, start: p }; return }
    if (hit?.kind === 'node') {
      const k = key(hit.c, hit.n)
      const next = e.shiftKey ? (sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k]) : sel.includes(k) ? sel : [k]
      setSel(next)
      drag.current = { kind: 'move', start: p, sel: next }
      return
    }
    if (hit?.kind === 'rsb' || hit?.kind === 'lsb') { drag.current = { kind: hit.kind, start: p }; return }
    if (!e.shiftKey) setSel([])
    drag.current = { kind: 'marquee', start: p, base: e.shiftKey ? sel : [] }
    setMarquee({ a: p, b: p })
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d || !t) return
    const p = toFont(e)
    const dx = p.x - d.start.x, dy = p.y - d.start.y
    if (d.kind === 'pen') {
      /* a drag pulls both handles of the node just placed */
      if (Math.hypot(dx, dy) * t.z < 3) return
      setPen((nodes) => nodes.map((n, i) => (i === nodes.length - 1 ? { x: n.x, y: n.y, hout: { x: Math.round(p.x), y: Math.round(p.y) }, hin: { x: Math.round(2 * n.x - p.x), y: Math.round(2 * n.y - p.y) }, smooth: true } : n)))
    } else if (d.kind === 'move') setDraft({ contours: moveNodes(contours, d.sel, dx, dy) })
    else if (d.kind === 'handle') setDraft({ contours: moveNode({ contours }, d.c, d.n, d.part, p.x, p.y).contours })
    else if (d.kind === 'rsb') setDraft({ advance: Math.max(0, advance + dx) })
    else if (d.kind === 'lsb') setDraft({ contours: moveNodes(contours, contours.flatMap((c, ci) => c.map((_, ni) => key(ci, ni))), -dx, 0), advance: Math.max(0, advance - dx) })
    else if (d.kind === 'marquee') setMarquee({ a: d.start, b: p })
    else if (d.kind === 'shape' && Math.abs(dx) > 2 && Math.abs(dy) > 2) setDraft({ contours: addContour(contours, shapeOf(tool, d.start, p)) })
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.kind === 'marquee' && marquee) {
      const x0 = Math.min(marquee.a.x, marquee.b.x), x1 = Math.max(marquee.a.x, marquee.b.x), y0 = Math.min(marquee.a.y, marquee.b.y), y1 = Math.max(marquee.a.y, marquee.b.y)
      const inside = contours.flatMap((c, ci) => c.map((n, ni) => (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 ? key(ci, ni) : null))).filter(Boolean)
      setSel([...new Set([...d.base, ...inside])])
      setMarquee(null)
      return
    }
    if (draft) { commit(draft.contours ?? contours, draft.advance ?? advance); setDraft(null) }
  }

  const onDoubleClick = (e) => {
    if (tool !== 'select' || !t) return
    const hit = hitAt(toFont(e))
    if (hit?.kind !== 'node') return
    const node = contours[hit.c][hit.n]
    /* a node with handles toggles smooth; a bare corner gets handles */
    commit(node.hin && node.hout ? setSmooth({ contours }, hit.c, hit.n, !node.smooth).contours : convertNode(contours, hit.c, hit.n))
  }

  const lineY = (k) => (k === 'baseline' ? 0 : params[k])
  const b = bounds(shown)
  const penD = pen?.length ? contourToD(pen).replace(/Z$/, '') : ''

  return (
    <div ref={ref} className="absolute inset-0 select-none overflow-hidden" data-editor={ch} data-tool={tool} data-nodes={shown.reduce((a, c) => a + c.length, 0)} data-contours={shown.length}
      data-advance={Math.round(adv)} data-selected={sel.length} data-zoom={t?.z}
      style={{ cursor: tool === 'select' ? 'default' : 'crosshair' }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onDoubleClick={onDoubleClick}>
      {t && size && (
        <svg width={size.w} height={size.h} className="block text-text">
          {/* the metric lines and their names: Frame lines (plan 73 5.1) */}
          {LINES.map(([k, label]) => {
            const y = t.y - lineY(k) * t.z
            return (
              <g key={k}>
                <FrameLine x1={0} y1={y} x2={size.w} y2={y} />
                <text data-mark="frame" x={12} y={y - 6} style={NAME} fill={NAME_FILL}>{label} {lineY(k)}</text>
              </g>
            )
          })}
          {/* the side-bearings: 0 and the advance, Frame lines the height of the canvas */}
          {[0, adv].map((x, i) => <FrameLine key={i} x1={t.x + x * t.z} y1={0} x2={t.x + x * t.z} y2={size.h} data-bearing={i ? 'right' : 'left'} style={{ cursor: 'ew-resize' }} />)}
          {/* the advance and the left side-bearing as Dimensions under the letter */}
          {(() => {
            const y = t.y - params.descender * t.z + 12
            return <g data-metrics={ch}>
              <Dimension data-advance={Math.round(adv)} x1={t.x} y1={y} x2={t.x + adv * t.z} y2={y} n={Math.round(adv)} />
              <Dimension data-lsb={Math.round(b.x0)} x1={t.x} y1={y} x2={t.x + b.x0 * t.z} y2={y} n={Math.round(b.x0)} />
            </g>
          })()}
          <g transform={`translate(${t.x} ${t.y}) scale(${t.z} ${-t.z})`}>
            {/* the letter is a Form at 12% with its outline drawn on it, the line the points sit on */}
            <Form d={shown.map(contourToD).join('')} fillOpacity={0.12} stroke="var(--color-construction-form)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" fillRule="nonzero" data-outline />
            {penD && <path data-control="pen" d={penD} fill="none" stroke={accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" data-pen />}
          </g>
          {/* handles of the selected nodes */}
          {shown.map((c, ci) => c.map((n, ni) => sel.includes(key(ci, ni)) && ['hin', 'hout'].map((part) => n[part] && (
            <g key={`${ci}:${ni}:${part}`} data-control="handle">
              <line x1={px(n).x} y1={px(n).y} x2={px(n[part]).x} y2={px(n[part]).y} stroke={accent} strokeWidth={1} opacity={0.7} />
              <polygon points={diamond(px(n[part]).x, px(n[part]).y)} fill={MARK_FILL} stroke={accent} strokeWidth={1} data-handle={`${ci}:${ni}:${part}`} />
            </g>
          ))))}
          {/* the nodes: a square is a corner, a circle is smooth */}
          {shown.map((c, ci) => c.map((n, ni) => {
            const on = sel.includes(key(ci, ni))
            const p = px(n)
            const common = { 'data-control': 'point', fill: on ? accent : MARK_FILL, stroke: accent, strokeWidth: 1, 'data-node': key(ci, ni), 'data-on': on || undefined }
            return n.hin || n.hout
              ? <circle key={`${ci}:${ni}`} cx={p.x} cy={p.y} r={ANCHOR / 2} {...common} />
              : <rect key={`${ci}:${ni}`} x={p.x - ANCHOR / 2} y={p.y - ANCHOR / 2} width={ANCHOR} height={ANCHOR} {...common} />
          }))}
          {/* the contour being drawn */}
          {pen?.map((n, i) => <rect key={i} x={px(n).x - PEN_NODE / 2} y={px(n).y - PEN_NODE / 2} width={PEN_NODE} height={PEN_NODE} fill={i ? MARK_FILL : accent} stroke={accent} strokeWidth={1} data-control="pen" data-pen-node={i} />)}
          {marquee && <rect x={Math.min(px(marquee.a).x, px(marquee.b).x)} y={Math.min(px(marquee.a).y, px(marquee.b).y)} width={Math.abs(px(marquee.a).x - px(marquee.b).x)} height={Math.abs(px(marquee.a).y - px(marquee.b).y)}
            fill={accentTint(8)} stroke={accent} strokeWidth={1} data-control="selection" data-marquee />}
        </svg>
      )}
    </div>
  )
}
