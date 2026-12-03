/* The Editor (plan 14, W3.3): one glyph's outline, edited point by point. Select (click, shift-click, marquee, drag,
 * arrows nudge), Pen (click a corner, drag a curve, click the first point to close, click a segment to insert), Add
 * point, Rectangle and Ellipse (a drag makes a closed contour), corner and smooth by double-click, Delete, the side-bearings dragged, undo and redo. The glyph is contours
 * of nodes (src/lab/glyph.js); every finished gesture is one commit, so undo steps a gesture at a time.
 * The behaviour follows fontra's pen and pointer tools (docs/documentation/02-research/03-editor-tools.md). */

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Menu } from '@kolkrabbi/kol-component'
import { contourToD } from '../engine/index.js'
import { moveNode, setSmooth } from '../edit.js'
import { key, moveNodes, deleteNodes, insertNode, nearest, convertNode, addContour, rounded, bounds, isOpen, openD, openPath, scaleNodes, curveSegment, makeFirst, openAt, closePath, reverseContour } from '../glyph.js'
import { LetterCard, PointCard, SelectionCard } from '../canvas/Cards.jsx'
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
/* the selection box's 8 handles (plan 83): which edges each moves */
const BOX = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
const BOX_SIZE = 6

/* fxr (plan 68 2.1), each unset as before: `zoomTo` { n, z } zooms about the middle; `onView({ z, font })` hands back the
 * zoom (1 = 100%, a font unit a pixel) and the transform ({ z, x, y }: font units to px, y up) for the zoom field and ruler */
/* plan 83: `start` { z, x, y } is the view to open at (the string's own, so the letter is edited where it stood in its
 * word); `context` [{ d, x, y }] the word's other letters, drawn round it in font units from its origin */
export default function Editor({ ch, contours, advance, params, tool, sel, onSel, onCommit, onUndo, onRedo, fitKey, zoomTo, onView, start, context = [], ghosts = [] }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)
  const [t, setT] = useState(null) /* { z, x, y }: font units to px, y up */
  const setSel = onSel
  const [draft, setDraft] = useState(null) /* contours (and advance) while a drag is live */
  const [pen, setPen] = useState(null) /* the contour being drawn: nodes */
  const [marquee, setMarquee] = useState(null)
  const [menu, setMenu] = useState(null) /* the node menu: { x, y, c, n } */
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
  if (size && !t) setT(start && fitKey === start.fitKey && ch === start.ch ? { z: start.z, x: start.x, y: start.y } : fit(size))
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
      /* a path being drawn ends open on Escape or Enter (plan 83), as Glyphs ends it */
      if (e.key === 'Escape') { if (pen?.length >= 2) commit(addContour(contours, openPath(pen))); setPen(null); setSel([]); return }
      if (e.key === 'Enter' && pen?.length >= 2) { e.preventDefault(); commit(addContour(contours, openPath(pen))); setPen(null); return }
      if ((e.key === 'Backspace' || e.key === 'Delete') && sel.length) { e.preventDefault(); commit(deleteNodes(contours, sel)); setSel([]); return }
      const step = e.shiftKey ? 10 : 1
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
      if (d && sel.length) { e.preventDefault(); commit(moveNodes(contours, sel, d[0], d[1])) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* another tool picked with a path half drawn keeps it, open (plan 83: P, two points, V, and the line was gone) */
  const penRef = useRef(pen)
  penRef.current = pen
  const toolWas = useRef(tool)
  useEffect(() => {
    if (toolWas.current === 'pen' && tool !== 'pen' && penRef.current?.length >= 2) { commit(addContour(contours, openPath(penRef.current))); setPen(null) }
    if (tool !== 'pen' && penRef.current) setPen(null)
    toolWas.current = tool
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool])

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
  const selBox = sel.length >= 2 ? bounds(sel.map((k) => { const [c, n] = k.split(':').map(Number); return contours[c]?.[n] }).filter(Boolean).map((n) => [n])) : null
  const boxPoints = (b) => {
    const [l, r, tp, bt] = [px({ x: b.x0, y: 0 }).x, px({ x: b.x1, y: 0 }).x, px({ x: 0, y: b.y1 }).y, px({ x: 0, y: b.y0 }).y]
    const mx = (l + r) / 2, my = (tp + bt) / 2
    return { nw: [l, tp], n: [mx, tp], ne: [r, tp], e: [r, my], se: [r, bt], s: [mx, bt], sw: [l, bt], w: [l, my] }
  }
  const hitAt = (p) => {
    if (selBox && selBox.x1 > selBox.x0 && selBox.y1 > selBox.y0) {
      const q = px(p), pts = boxPoints(selBox)
      const h = BOX.find((k) => Math.abs(pts[k][0] - q.x) <= HIT && Math.abs(pts[k][1] - q.y) <= HIT)
      if (h) return { kind: 'box', h }
    }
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

  /* a press in the node menu (portalled, its React events still bubble here) is the menu's, not the canvas's */
  const outside = (e) => !e.currentTarget.contains(e.target)
  const onPointerDown = (e) => {
    if (e.button !== 0 || !t || outside(e)) return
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
    if (hit?.kind === 'box') { drag.current = { kind: 'box', h: hit.h, box: selBox, sel, start: p }; return }
    /* ALT-CLICK on a straight segment (plan 83, as Glyphs): it becomes a curve, its end point picked for the point card */
    if (e.altKey && hit?.kind === 'segment') {
      commit(curveSegment(contours, hit.c, hit.n))
      setSel([key(hit.c, (hit.n + 1) % contours[hit.c].length)])
      return
    }
    /* a press on a path picks the whole path (plan 83: V selects the path), Shift adds it */
    if (hit?.kind === 'segment') {
      const all = contours[hit.c].map((_, ni) => key(hit.c, ni))
      const next = e.shiftKey ? [...new Set([...sel, ...all])] : all
      setSel(next)
      drag.current = { kind: 'move', start: p, sel: next }
      return
    }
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
    else if (d.kind === 'box') {
      const b = { ...d.box }
      if (d.h.includes('w')) b.x0 = Math.min(p.x, d.box.x1 - 1)
      if (d.h.includes('e')) b.x1 = Math.max(p.x, d.box.x0 + 1)
      if (d.h.includes('n')) b.y1 = Math.max(p.y, d.box.y0 + 1)
      if (d.h.includes('s')) b.y0 = Math.min(p.y, d.box.y1 - 1)
      setDraft({ contours: scaleNodes(contours, d.sel, d.box, b) })
    }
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
    if (tool !== 'select' || !t || outside(e)) return
    const hit = hitAt(toFont(e))
    if (hit?.kind !== 'node') return
    const node = contours[hit.c][hit.n]
    /* a node with handles toggles smooth; a bare corner gets handles */
    commit(node.hin && node.hout ? setSmooth({ contours }, hit.c, hit.n, !node.smooth).contours : convertNode(contours, hit.c, hit.n))
  }

  /* RIGHT-CLICK ON A NODE (plan 83): its menu, each row an edit the glyph model makes, one commit each */
  const onContextMenu = (e) => {
    if (!t || outside(e)) return
    const hit = hitAt(toFont(e))
    if (hit?.kind !== 'node') return
    e.preventDefault()
    if (!sel.includes(key(hit.c, hit.n))) setSel([key(hit.c, hit.n)])
    setMenu({ x: e.clientX, y: e.clientY, c: hit.c, n: hit.n })
  }
  const menuNode = menu && contours[menu.c]?.[menu.n]
  const menuOpen = menu && isOpen(contours[menu.c])
  const menuRows = menuNode ? [
    { id: 'first', label: 'Make Node First', disabled: menuOpen || menu.n === 0, run: () => makeFirst(contours, menu.c, menu.n) },
    { id: 'reverse', label: 'Reverse Contour', run: () => reverseContour(contours, menu.c) },
    { id: 'smooth', label: menuNode.smooth ? 'Make Corner' : 'Make Smooth', run: () => (menuNode.hin && menuNode.hout ? setSmooth({ contours }, menu.c, menu.n, !menuNode.smooth).contours : convertNode(contours, menu.c, menu.n)) },
    menuOpen ? { id: 'close', label: 'Close Contour', run: () => closePath(contours, menu.c) } : { id: 'open', label: 'Open Contour Here', run: () => openAt(contours, menu.c, menu.n) },
    { id: 'delete', label: 'Delete Node', run: () => deleteNodes(contours, [key(menu.c, menu.n)]) },
  ] : []
  const runRow = (row) => {
    const r = menuRows.find((x) => x.id === row.id)
    if (r && !r.disabled) { commit(r.run()); setSel([]) }
    setMenu(null)
  }

  const lineY = (k) => (k === 'baseline' ? 0 : params[k])
  const b = bounds(shown)
  const penD = pen?.length ? contourToD(pen).replace(/Z$/, '') : ''

  return (
    <div ref={ref} className="absolute inset-0 select-none overflow-hidden" data-editor={ch} data-tool={tool} data-nodes={shown.reduce((a, c) => a + c.length, 0)} data-contours={shown.length}
      data-advance={Math.round(adv)} data-selected={sel.length} data-zoom={t?.z}
      style={{ cursor: tool === 'select' ? 'default' : 'crosshair' }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onDoubleClick={onDoubleClick} onContextMenu={onContextMenu}>
      {t && size && (
        <svg width={size.w} height={size.h} className="block text-text">
          {/* the metric lines and their names: Frame lines (plan 73 5.1) */}
          {/* plan 83: in its word the lines run over the letter alone, their names in the margin left of it (as the
              string's picked letter has them); alone they run the canvas's width */}
          {LINES.map(([k, label]) => {
            const y = t.y - lineY(k) * t.z
            const inWord = context.length > 0
            return (
              <g key={k}>
                <FrameLine x1={inWord ? t.x : 0} y1={y} x2={inWord ? t.x + adv * t.z : size.w} y2={y} />
                {inWord
                  ? <text data-mark="frame" x={t.x - 12} y={y + 4} textAnchor="end" style={NAME} fill={NAME_FILL}>{label} {lineY(k)}</text>
                  : <text data-mark="frame" x={12} y={y - 6} style={NAME} fill={NAME_FILL}>{label} {lineY(k)}</text>}
              </g>
            )
          })}
          {/* the side-bearings: 0 and the advance, Frame lines the height of the canvas (in its word, ascender to descender) */}
          {[0, adv].map((x, i) => <FrameLine key={i} x1={t.x + x * t.z} y1={context.length ? t.y - params.ascender * t.z : 0} x2={t.x + x * t.z} y2={context.length ? t.y - params.descender * t.z : size.h} data-bearing={i ? 'right' : 'left'} style={{ cursor: 'ew-resize' }} />)}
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
            {/* the word round it, drawn as the string draws it */}
            {context.map((o, i) => <Form key={i} data-context d={o.d} transform={`translate(${o.x} ${o.y})`} pointerEvents="none" />)}
            {/* the letter's other layers shown behind it (plan 87 3.2b), faint */}
            {ghosts.map((d, i) => <path key={`g${i}`} data-ghost d={d} fill="currentColor" fillOpacity={0.16} pointerEvents="none" />)}
            <Form d={shown.filter((c) => !isOpen(c)).map(contourToD).join('')} fillOpacity={0.12} stroke="var(--color-construction-form)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" fillRule="nonzero" data-outline />
            {/* an open path is a line, never filled (plan 83) */}
            {shown.map((c, ci) => isOpen(c) && <path key={`o${ci}`} data-open-path={ci} d={openD(c)} fill="none" stroke="var(--color-construction-form)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />)}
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
          {/* the selection's box and its 8 handles (plan 83, Glyphs' V selection) */}
          {selBox && selBox.x1 > selBox.x0 && selBox.y1 > selBox.y0 && (() => {
            const pts = boxPoints(selBox)
            return <g data-selection-box data-control="selection">
              <rect x={pts.nw[0]} y={pts.nw[1]} width={pts.se[0] - pts.nw[0]} height={pts.se[1] - pts.nw[1]} fill="none" stroke={accent} strokeWidth={1} strokeDasharray="3 3" />
              {BOX.map((k) => <rect key={k} data-box-handle={k} x={pts[k][0] - BOX_SIZE / 2} y={pts[k][1] - BOX_SIZE / 2} width={BOX_SIZE} height={BOX_SIZE} fill={MARK_FILL} stroke={accent} strokeWidth={1} />)}
            </g>
          })()}
          {marquee && <rect x={Math.min(px(marquee.a).x, px(marquee.b).x)} y={Math.min(px(marquee.a).y, px(marquee.b).y)} width={Math.abs(px(marquee.a).x - px(marquee.b).x)} height={Math.abs(px(marquee.a).y - px(marquee.b).y)}
            fill={accentTint(8)} stroke={accent} strokeWidth={1} data-control="selection" data-marquee />}
        </svg>
      )}
      {/* the cards under the letter (plan 83): the letter's, and the selection's or the one point's beside it */}
      {t && size && (
        <div className="pointer-events-none absolute flex items-start gap-2" style={{ left: t.x, top: t.y - params.descender * t.z + 32 }} data-cards>
          <LetterCard ch={ch} lsb={b.x0} rsb={adv - b.x1} width={adv} />
          {sel.length === 1 && (() => {
            const [c, n] = sel[0].split(':').map(Number)
            const node = shown[c]?.[n]
            if (!node) return null
            const prevAt = n > 0 ? n - 1 : isOpen(shown[c]) ? null : shown[c].length - 1
            return <PointCard node={node} prev={prevAt == null ? null : shown[c][prevAt]} />
          })()}
          {sel.length >= 2 && selBox && <SelectionCard box={selBox} points={sel.length} paths={new Set(sel.map((k) => k.split(':')[0])).size} />}
        </div>
      )}
      <Menu variant="kolbox" aria-label="Node" anchor={menu ? { x: menu.x, y: menu.y } : null} open={!!menu} onClose={() => setMenu(null)} onSelect={runRow}
        groups={[menuRows.map(({ id, label, disabled }) => ({ id, label, disabled }))]} />
    </div>
  )
}
