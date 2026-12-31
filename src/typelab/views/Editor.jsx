/* The Editor (plan 14, W3.3): one glyph's outline, edited point by point. Select (click, shift-click, marquee, drag,
 * arrows nudge), Pen (click a corner, drag a curve, click the first point to close, click a segment to insert), Add
 * point, Rectangle and Ellipse (a drag makes a closed contour), corner and smooth by double-click, Delete, the side-bearings dragged, undo and redo. The glyph is contours
 * of nodes (src/lab/glyph.js), each with how its two handles join (its `mode`, ../edit.js; the rail's three buttons set it); every finished gesture is one commit, so undo steps a gesture at a time.
 * The behaviour follows fontra's pen and pointer tools (docs/documentation/02-research/03-editor-tools.md). */

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Menu, OverlayMark, SelectionOverlay } from '@kolkrabbi/kol-component'
import { contourToD, glyphName } from '../engine/index.js'
import { moveNode, setSmooth } from '../edit.js'
import { key, moveNodes, deleteNodes, insertNode, nearest, convertNode, addContour, rounded, bounds, isOpen, openD, openPath, scaleNodes, curveSegment, straightenSegment, bendSegment, isCurved, makeFirst, openAt, closePath, reverseContour } from '../glyph.js'
import { LetterBox, SelectionBox } from './InfoBoxes.jsx'
import { accent, accentTint, ANCHOR, KNOB, MARK_FILL, PEN_NODE } from '../canvas/ink.js'
/* plan 91 12.16: the dock's Lasso, Pencil, Knife, Rotate, Scale, Hand, Zoom and Measurement, and the origin placed by hand */
import { useLetterTool } from '../letterTool.jsx'
import { ConstructionDimension as Dimension, ConstructionForm as Form, ConstructionFrameLine as FrameLine } from '@kolkrabbi/kol-component'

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
/* plan 91 12.15: `onPen(nodes | null)` hands out the path being drawn, so the rail counts it while it is drawn */
/* plan 91 12.6: `kind` is what the letter is. 'stroke': `contours` are its centre lines, drawn as lines with their points,
   and `ink(contours)` ({ d, dx }) the pen's sweep under them, its edge a plain line with no points; 'outline': `contours`
   are the outline, filled, with its points; `bearings` [lsb, rsb] are a stroke letter's, read off its ink. A side-bearing dragged commits with `bearing` ('lsb' or 'rsb') */
/* audit 2026-12-03: `numbers` the glyph's own L, R and W with their setters (the screen's letterNums), typed into the first
   info box; `ch` '' is a tab with no glyph yet: the view draws its lines and nothing to edit.
   `pair`, `kern` and `onKern` are the pair the Text tool's caret stands between: the first info box holds its field */
/* `metrics` and `fill` are the zoom menu's Show rows: the text view's side marks and numbers, and the live letter filled.
   `onLive({ d, dx } | null)` hands out the live letter's ink while a drag has not been committed, in the same frame, for
   the second view under the canvas */
export default function Editor({ ch, kind = 'outline', ink, bearings, contours, advance, params, tool, sel, onSel, onCommit, onUndo, onRedo, fitKey, zoomTo, onView, start, context = [], ghosts = [], onPen, infoBottom = 68, numbers, pair, kern, onKern, nibs, onNib, onEnd, bar, plain, metrics = false, fill = false, onLive, onGround }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)
  const [t, setT] = useState(null) /* { z, x, y }: font units to px, y up */
  const setSel = onSel
  const [draft, setDraft] = useState(null) /* contours (and advance) while a drag is live */
  const [pen, setPen] = useState(null) /* the contour being drawn: nodes */
  const [closing, setClosing] = useState(false) /* the pointer is on the first point: a press there closes the path */
  const [marquee, setMarquee] = useState(null)
  const [menu, setMenu] = useState(null) /* the node menu: { x, y, c, n } */
  const [seen, setSeen] = useState(`${ch}/${fitKey}`)
  const drag = useRef(null)
  const [nibDraft, setNibDraft] = useState(null) /* { key, nib } while a nib's handle is dragged (plan 108 3.2) */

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
  const commit = (next, nextAdv = advance, bearing) => onCommit({ contours: rounded(next), advance: Math.round(nextAdv), ...(bearing && { bearing }) })
  /* a path closed with the pen, or a shape drawn, in a stroke letter is an outline and fills (12.15): its first point
     carries `fill` (engine buildGlyph) */
  const filled = (nodes) => (kind === 'stroke' ? [{ ...nodes[0], fill: true }, ...nodes.slice(1)] : nodes)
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
      if (e.key === 'Escape') { if (pen?.length >= 2) commit(addContour(contours, openPath(pen))); else if (!pen?.length && !sel.length) onGround?.(); setPen(null); setSel([]); return }
      if (e.key === 'Enter' && pen?.length >= 2) { e.preventDefault(); commit(addContour(contours, openPath(pen))); setPen(null); return }
      if ((e.key === 'Backspace' || e.key === 'Delete') && sel.length) { e.preventDefault(); const next = deleteNodes(contours, sel, kind === 'stroke'); if (next.flat().length < contours.flat().length) { commit(next); setSel([]) } return }
      const step = e.shiftKey ? 10 : 1
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
      if (d && sel.length) { e.preventDefault(); commit(moveNodes(contours, sel, d[0], d[1])) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => { onPen?.(pen) }, [pen, onPen])
  useEffect(() => () => onPen?.(null), [onPen])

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
    /* a press in an info box is the box's own (its fields, its origin) */
    if (plain || e.button !== 0 || !t || outside(e) || e.target.closest?.('[data-info-box]')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toFont(e)
    if (lt.down(e, p)) return
    const hit = hitAt(p)
    if (tool === 'pen') {
      if (pen?.length >= 2 && near(pen[0], p)) { commit(addContour(contours, filled(pen))); setPen(null); return }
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
    /* OPTION PRESS on a segment (plan 83, plan 91 12.7, as Glyphs): a straight one becomes a curve, its handles a third
       along and the line unmoved; a curve whose handles still lie on its line becomes straight. A drag on from the
       press bends the new curve. Its end point is picked for the point card */
    if (e.altKey && hit?.kind === 'segment') {
      const curved = isCurved(contours, hit.c, hit.n)
      const base = curved ? straightenSegment(contours, hit.c, hit.n) : curveSegment(contours, hit.c, hit.n)
      /* both ends of the segment picked, so its two handles are drawn at once, from the press (audit 2026-12-03) */
      setSel([key(hit.c, hit.n), key(hit.c, (hit.n + 1) % contours[hit.c].length)])
      if (curved && isCurved(base, hit.c, hit.n)) { drag.current = { kind: 'bend', base, c: hit.c, n: hit.n, t: hit.t, start: p, moved: false }; return }
      if (curved) { commit(base); return }
      setDraft({ contours: base })
      drag.current = { kind: 'bend', base, c: hit.c, n: hit.n, t: hit.t, start: p, moved: false, commitStill: true }
      return
    }
    /* a press on a path picks the whole path (plan 83: V selects the path), Shift adds it; a drag from a curved segment
       bends it (12.7), from a straight one moves the path */
    if (hit?.kind === 'segment') {
      const all = contours[hit.c].map((_, ni) => key(hit.c, ni))
      const next = e.shiftKey ? [...new Set([...sel, ...all])] : all
      setSel(next)
      drag.current = isCurved(contours, hit.c, hit.n) ? { kind: 'bend', base: contours, c: hit.c, n: hit.n, t: hit.t, start: p, moved: false } : { kind: 'move', start: p, sel: next }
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
    /* a press on the ground outside the letter's box with nothing picked leaves the letter (plan 109 1.1) */
    const off = p.x < 0 || p.x > advance || p.y > params.ascender || p.y < params.descender
    drag.current = { kind: 'marquee', start: p, base: e.shiftKey ? sel : [], ground: off && !sel.length && !e.shiftKey }
    setMarquee({ a: p, b: p })
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (t) setClosing(tool === 'pen' && !d && pen?.length >= 2 && near(pen[0], toFont(e)))
    if (t && lt.move(e, toFont(e))) return
    if (!d || !t) return
    const p = toFont(e)
    const dx = p.x - d.start.x, dy = p.y - d.start.y
    if (d.kind === 'pen') {
      /* a drag pulls both handles of the node just placed */
      if (Math.hypot(dx, dy) * t.z < 3) return
      setPen((nodes) => nodes.map((n, i) => (i === nodes.length - 1 ? { x: n.x, y: n.y, hout: { x: Math.round(p.x), y: Math.round(p.y) }, hin: { x: Math.round(2 * n.x - p.x), y: Math.round(2 * n.y - p.y) }, smooth: true } : n)))
    } else if (d.kind === 'bend') {
      if (!d.moved && Math.hypot(dx, dy) * t.z < 3) return
      d.moved = true
      setDraft({ contours: bendSegment(d.base, d.c, d.n, d.t, dx, dy) })
    } else if (d.kind === 'move') setDraft({ contours: moveNodes(contours, d.sel, dx, dy) })
    else if (d.kind === 'handle') setDraft({ contours: moveNode({ contours }, d.c, d.n, d.part, p.x, p.y).contours })
    else if (d.kind === 'rsb') setDraft({ advance: Math.max(0, advance + dx), bearing: 'rsb' })
    else if (d.kind === 'lsb') setDraft({ contours: moveNodes(contours, contours.flatMap((c, ci) => c.map((_, ni) => key(ci, ni))), -dx, 0), advance: Math.max(0, advance - dx), bearing: 'lsb' })
    else if (d.kind === 'marquee') setMarquee({ a: d.start, b: p })
    else if (d.kind === 'box') {
      const b = { ...d.box }
      if (d.h.includes('w')) b.x0 = Math.min(p.x, d.box.x1 - 1)
      if (d.h.includes('e')) b.x1 = Math.max(p.x, d.box.x0 + 1)
      if (d.h.includes('n')) b.y1 = Math.max(p.y, d.box.y0 + 1)
      if (d.h.includes('s')) b.y0 = Math.min(p.y, d.box.y1 - 1)
      setDraft({ contours: scaleNodes(contours, d.sel, d.box, b) })
    }
    else if (d.kind === 'shape' && Math.abs(dx) > 2 && Math.abs(dy) > 2) setDraft({ contours: addContour(contours, filled(shapeOf(tool, d.start, p))) })
  }

  const onPointerUp = () => {
    if (lt.up()) return
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.kind === 'marquee' && marquee) {
      if (d.ground && Math.hypot(px(marquee.a).x - px(marquee.b).x, px(marquee.a).y - px(marquee.b).y) < 4) { setMarquee(null); onGround?.(); return }
      const x0 = Math.min(marquee.a.x, marquee.b.x), x1 = Math.max(marquee.a.x, marquee.b.x), y0 = Math.min(marquee.a.y, marquee.b.y), y1 = Math.max(marquee.a.y, marquee.b.y)
      const inside = contours.flatMap((c, ci) => c.map((n, ni) => (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 ? key(ci, ni) : null))).filter(Boolean)
      setSel([...new Set([...d.base, ...inside])])
      setMarquee(null)
      return
    }
    /* an Option press that was not dragged still makes its curve */
    if (d.kind === 'bend' && !d.moved && d.commitStill) { commit(d.base); setDraft(null); return }
    if (draft) { commit(draft.contours ?? contours, draft.advance ?? advance, draft.bearing); setDraft(null) }
  }

  const onDoubleClick = (e) => {
    if (plain || tool !== 'select' || !t || outside(e)) return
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
    { id: 'delete', label: 'Delete Node', run: () => deleteNodes(contours, [key(menu.c, menu.n)], kind === 'stroke') },
  ] : []
  const runRow = (row) => {
    const r = menuRows.find((x) => x.id === row.id)
    if (r && !r.disabled) { commit(r.run()); setSel([]) }
    setMenu(null)
  }

  const lineY = (k) => (k === 'baseline' ? 0 : params[k])
  const b = bounds(shown)
  /* the ink: a stroke letter's sweep from its centre lines as they stand (live while dragged), an outline's closed paths */
  const stroke = kind === 'stroke'
  const inkNow = useMemo(() => (stroke && ink ? ink(shown) : null), [stroke, ink, shown])
  useLayoutEffect(() => {
    onLive?.(!draft ? null : stroke ? { d: inkNow?.d ?? '', dx: inkNow?.dx ?? 0 } : { d: shown.filter((c) => !isOpen(c)).map(contourToD).join(''), dx: 0 })
  }, [draft, inkNow, shown, stroke, onLive])
  useEffect(() => () => onLive?.(null), [onLive])
  const lt = useLetterTool({ ch, tool, contours, sel, setSel, commit, setDraft, t, setT, px, params, ink: stroke ? { d: inkNow?.d, dx: inkNow?.dx } : null })
  const empty = !shown.some((c) => c.length) && !pen?.length
  /* the path being drawn is open: first point to last, no segment back (plan 91 12.15: contourToD wrote one whenever a
     node had a handle) */
  const penD = pen?.length ? openD(pen) : ''
  const canClose = closing && tool === 'pen' && pen?.length >= 2

  return (
    <div ref={ref} className="absolute inset-0 select-none overflow-hidden" data-editor={ch} data-letter-kind={kind} data-tool={tool} data-nodes={shown.reduce((a, c) => a + c.length, 0)} data-contours={shown.length}
      data-advance={Math.round(adv)} data-selected={sel.length} data-zoom={t?.z}
      data-pen-close={canClose || undefined} style={{ cursor: lt.cursor ?? (tool === 'select' ? 'default' : canClose ? 'pointer' : 'crosshair') }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onDoubleClick={onDoubleClick} onContextMenu={onContextMenu}>
      {/* PLAIN (plan 109 1.1, 1.2): out of the letter, or with the Text tool, the string as text on the canvas's own ground in
          the theme's ink: every letter filled, no points, no boxes. With Metrics on, each letter's two side marks, and under
          it its left side-bearing, width and right side-bearing */}
      {t && size && plain && (
        <svg width={size.w} height={size.h} className="block text-surface-on-primary" data-plain>
          {metrics && plain.map((o, i) => {
            const x0 = t.x + o.x * t.z, x1 = x0 + o.advance * t.z
            const top = t.y - (o.y + params.ascender) * t.z, foot = t.y - (o.y + params.descender) * t.z
            return (
              <g key={i} data-plain-metrics>
                <FrameLine x1={x0} y1={top} x2={x0} y2={foot} />
                <FrameLine x1={x1} y1={top} x2={x1} y2={foot} />
                <Dimension at={[x0, foot + 20]} anchor="start" n={Math.round(o.lsb)} />
                <Dimension at={[(x0 + x1) / 2, foot + 20]} anchor="middle" n={Math.round(o.advance)} />
                <Dimension at={[x1, foot + 20]} anchor="end" n={Math.round(o.rsb)} />
              </g>
            )
          })}
          <g transform={`translate(${t.x} ${t.y}) scale(${t.z} ${-t.z})`}>
            {plain.map((o, i) => <Form key={i} data-plain-glyph d={o.d} transform={`translate(${o.x} ${o.y})`} fill="currentColor" fillRule="nonzero" />)}
          </g>
        </svg>
      )}
      {t && size && !plain && (
        <svg width={size.w} height={size.h} className="block text-surface-on-primary">
          {/* the metric lines and their names: Frame lines (plan 73 5.1) */}
          {/* plan 83: in its word the lines run over the letter alone, their names in the margin left of it (as the
              string's picked letter has them); alone they run the canvas's width */}
          {LINES.map(([k, label]) => {
            const y = t.y - lineY(k) * t.z
            const inWord = context.length > 0
            return (
              /* named by KOL's frame line (kol-component 0.492.0): past the line's end in its word, over its end alone */
              <FrameLine key={k} data-line-name={k} x1={inWord ? t.x : 0} y1={y} x2={inWord ? t.x + adv * t.z : size.w} y2={y}
                label={`${label} ${lineY(k)}`} anchor={inWord ? 'start' : 'end'} />
            )
          })}
          {/* the side-bearings: 0 and the advance, Frame lines the height of the canvas (in its word, ascender to descender) */}
          {[0, adv].map((x, i) => <FrameLine key={i} x1={t.x + x * t.z} y1={context.length ? t.y - params.ascender * t.z : 0} x2={t.x + x * t.z} y2={context.length ? t.y - params.descender * t.z : size.h} data-bearing={i ? 'right' : 'left'} style={{ cursor: 'ew-resize' }} />)}
          {/* the advance and the left side-bearing as Dimensions under the letter */}
          {(() => {
            const y = t.y - params.descender * t.z + 12
            return <g data-metrics={ch}>
              <Dimension data-advance={Math.round(adv)} x1={t.x} y1={y} x2={t.x + adv * t.z} y2={y} n={Math.round(adv)} />
              <Dimension data-lsb={Math.round(stroke && bearings ? bearings[0] : b.x0)} x1={t.x} y1={y} x2={t.x + (stroke && bearings ? bearings[0] : b.x0) * t.z} y2={y} n={Math.round(stroke && bearings ? bearings[0] : b.x0)} />
            </g>
          })()}
          <g transform={`translate(${t.x} ${t.y}) scale(${t.z} ${-t.z})`}>
            {/* the letter is a Form drawn as its outline, the line the points sit on; filled as its neighbours with Fill on */}
            {/* the word round it, drawn as the string draws it */}
            {context.map((o, i) => <Form key={i} data-context d={o.d} transform={`translate(${o.x} ${o.y})`} pointerEvents="none" />)}
            {/* the letter's other layers shown behind it (plan 87 3.2b), faint */}
            {ghosts.map((d, i) => <path key={`g${i}`} data-ghost d={d} fill="currentColor" fillOpacity={0.16} pointerEvents="none" />)}
            {/* a glyph with nothing in it shows its empty box between the side-bearings (plan 91 12.6, 12.13) */}
            {empty && ch && <FrameLine data-empty-box d={`M${params.sidebearing} 0H${adv - params.sidebearing}V${params.xHeight}H${params.sidebearing}Z`} />}
            {stroke ? <>
              {/* A STROKE (plan 91 12.6, as Glyphs draws a stroked path): the ink, its edge a plain thin line with no points */}
              <Form d={inkNow?.d ?? ''} transform={inkNow?.dx ? `translate(${inkNow.dx} 0)` : undefined} fillOpacity={fill ? 1 : 0} stroke="var(--kol-construction-form)" strokeWidth={0.75} vectorEffect="non-scaling-stroke" fillRule="nonzero" data-ink pointerEvents="none" visibility={lt.inkHidden ? 'hidden' : undefined} />
              {/* the centre lines, the live line the points sit on */}
              {shown.map((c, ci) => c.length > 1 && <path key={`s${ci}`} data-centre-line={ci} d={isOpen(c) ? openD(c) : contourToD(c)} fill="none" stroke={accent} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />)}
            </> : <>
              <Form d={shown.filter((c) => !isOpen(c)).map(contourToD).join('')} fillOpacity={fill ? 1 : 0} stroke="var(--kol-construction-form)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" fillRule="nonzero" data-outline visibility={lt.inkHidden ? 'hidden' : undefined} />
              {/* an open path is a line, never filled (plan 83) */}
              {shown.map((c, ci) => isOpen(c) && <path key={`o${ci}`} data-open-path={ci} d={openD(c)} fill="none" stroke="var(--kol-construction-form)" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />)}
            </>}
            {penD && <path data-control="pen" d={penD} fill="none" stroke={accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" data-pen />}
          </g>
          {/* handles of the selected nodes */}
          {shown.map((c, ci) => c.map((n, ni) => sel.includes(key(ci, ni)) && ['hin', 'hout'].map((part) => n[part] && (
            <g key={`${ci}:${ni}:${part}`} data-control="handle">
              <line x1={px(n).x} y1={px(n).y} x2={px(n[part]).x} y2={px(n[part]).y} stroke={accent} strokeWidth={1} opacity={0.7} />
              <OverlayMark shape="diamond" x={px(n[part]).x} y={px(n[part]).y} size={KNOB} data-handle={`${ci}:${ni}:${part}`} />
            </g>
          ))))}
          {/* an open line's two ends, marked (12.6): a ring round its first point and its last */}
          {shown.map((c, ci) => isOpen(c) && c.length > 1 && [[0, 'start'], [c.length - 1, 'end']].map(([ni, end]) => (
            <circle key={`e${ci}${end}`} cx={px(c[ni]).x} cy={px(c[ni]).y} r={ANCHOR} fill="none" stroke={accent} strokeWidth={1} data-path-end={end} pointerEvents="none" />
          )))}
          {/* THE NIBS (plan 108 3.2, LTTR/INK's ovals): with the Ink tool each knot of an inked path draws its nib, the
              ellipse at its angle; the dot on its long axis sets the width, on its short axis the height, the arrow's
              head the angle; at an open end the triangle steps the end (flat, round, square) */}
          {nibs?.map((nb) => {
            const [ci, ni] = nb.key.split(':').map(Number)
            const node = shown[ci]?.[ni]
            if (!node) return null
            const { w, h, a } = nibDraft?.key === nb.key ? nibDraft.nib : nb
            const p = px(node), r = (a * Math.PI) / 180
            const u = { x: Math.cos(r), y: -Math.sin(r) }, v = { x: -Math.sin(r), y: -Math.cos(r) }
            const rw = (w / 2) * t.z, rh = (h / 2) * t.z
            const at = (d, l) => ({ x: p.x + d.x * l, y: p.y + d.y * l })
            const tip = at(u, rw + 18), wd = at(u, rw), hd = at(v, rh)
            const grab = (part) => (e) => {
              if (e.button !== 0) return
              e.stopPropagation(); e.preventDefault()
              const start = { w, h, a }
              let cur = start
              const move = (ev) => {
                const f = toFont(ev), dx = f.x - node.x, dy = f.y - node.y
                const ur = (cur.a * Math.PI) / 180
                if (part === 'a') cur = { ...cur, a: Math.round((Math.atan2(dy, dx) * 180) / Math.PI) }
                else if (part === 'w') cur = { ...cur, w: Math.max(0, Math.round(2 * Math.abs(dx * Math.cos(ur) + dy * Math.sin(ur)))) }
                else cur = { ...cur, h: Math.max(0, Math.round(2 * Math.abs(-dx * Math.sin(ur) + dy * Math.cos(ur)))) }
                setNibDraft({ key: nb.key, nib: cur })
              }
              const up = () => {
                window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
                setNibDraft(null)
                if (cur !== start) onNib?.(nb.key, cur)
              }
              window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
            }
            /* the end's triangle, out past the nib along the line's last step */
            const c = shown[ci], nb2 = nb.end ? c[ni === 0 ? 1 : ni - 1] : null
            const dl = nb2 ? Math.hypot(node.x - nb2.x, node.y - nb2.y) || 1 : 1
            const out = nb2 ? { x: (node.x - nb2.x) / dl, y: -(node.y - nb2.y) / dl } : null
            const tri = out && at(out, Math.max(rw, rh) + 14)
            const triPts = tri && [[tri.x + out.x * 6, tri.y + out.y * 6], [tri.x - out.x * 4 - out.y * 5, tri.y - out.y * 4 + out.x * 5], [tri.x - out.x * 4 + out.y * 5, tri.y - out.y * 4 - out.x * 5]].map((q) => q.join(',')).join(' ')
            return (
              <g key={`nib${nb.key}`} data-nib={nb.key} data-nib-w={w} data-nib-h={h} data-nib-a={a} {...(nb.end && { 'data-nib-end': nb.end })}>
                <ellipse cx={p.x} cy={p.y} rx={rw} ry={rh} transform={`rotate(${-a} ${p.x} ${p.y})`} fill={accentTint(10)} stroke={accent} strokeWidth={1} pointerEvents="none" />
                <line x1={p.x} y1={p.y} x2={tip.x} y2={tip.y} stroke={accent} strokeWidth={1} pointerEvents="none" />
                <OverlayMark x={tip.x} y={tip.y} size={8} picked edge="none" data-nib-handle="a" style={{ cursor: 'grab' }} onPointerDown={grab('a')} />
                <OverlayMark x={wd.x} y={wd.y} size={6} data-nib-handle="w" style={{ cursor: 'ew-resize' }} onPointerDown={grab('w')} />
                <OverlayMark x={hd.x} y={hd.y} size={6} data-nib-handle="h" style={{ cursor: 'ns-resize' }} onPointerDown={grab('h')} />
                {triPts && <polygon points={triPts} fill={nb.end === 'flat' ? MARK_FILL : accent} stroke={accent} strokeWidth={1} data-nib-handle="end" style={{ cursor: 'pointer' }}
                  onPointerDown={(e) => { if (e.button) return; e.stopPropagation(); e.preventDefault(); onEnd?.(nb.key) }} />}
              </g>
            )
          })}
          {/* the nodes, KOL's one mark: square with no handles, round with them */}
          {shown.map((c, ci) => c.map((n, ni) => {
            const on = sel.includes(key(ci, ni))
            const p = px(n)
            return <OverlayMark key={`${ci}:${ni}`} shape={n.hin || n.hout ? 'round' : 'square'} x={p.x} y={p.y} size={ANCHOR} picked={on} data-control="point" data-node={key(ci, ni)} data-on={on || undefined} />
          }))}
          {/* the contour being drawn */}
          {pen?.map((n, i) => <OverlayMark key={i} shape="square" x={px(n).x} y={px(n).y} size={PEN_NODE} picked={i === 0} data-control="pen" data-pen-node={i} />)}
          {lt.overlay}
        </svg>
      )}
      {marquee && !plain && (() => {
        const a = px(marquee.a), b = px(marquee.b)
        return <SelectionOverlay variant="area" box={{ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) }} accentColor={accent} />
      })()}
      {t && size && !plain && selBox && selBox.x1 > selBox.x0 && selBox.y1 > selBox.y0 && (() => {
        const { nw, se } = boxPoints(selBox)
        return (
          <div className="pointer-events-none absolute inset-0 isolate [&_*]:pointer-events-none!" data-selection-box data-control="selection">
            <SelectionOverlay box={{ x: nw[0], y: nw[1], w: se[0] - nw[0], h: se[1] - nw[1] }} showRotate={false} showLabel={false} handleSize={BOX_SIZE + 1} accentColor={accent} />
          </div>
        )
      })()}
      {/* THE INFO BOXES (plan 91 12.10): Glyphs' two, at the foot of the edit view above the dock; the selection's box, or
          the glyph's when nothing is selected. One column over the dock, 8 apart: the Ink bar (plan 108 3.1), then the two
          boxes. It starts 18 to the left, where the canvas does (the ruler's bar), so its middle is the dock's. In the text view
          only the letter's box, while the caret stands in a pair; over the screen's text layer, so its field takes the press */}
      {t && size && (!plain || kern != null) && (() => {
        const picked = sel.map((k) => { const [c, n] = k.split(':').map(Number); return shown[c]?.[n] }).filter(Boolean)
        const all = shown.flat()
        const bb = picked.length ? bounds(picked.map((q) => [q])) : all.length ? b : null
        const [pa, pb] = picked.length === 2 ? picked : []
        const distance = pa && pb ? Math.round(Math.hypot(pa.x - pb.x, pa.y - pb.y)) : null
        /* X, Y, W and H typed: the selection (else the whole glyph) moved and sized to the new box, one commit */
        const keys = sel.length ? sel : shown.flatMap((c, ci) => c.map((_, ni) => key(ci, ni)))
        const onBox = bb && ch ? (next) => commit(scaleNodes(contours, keys, bb, next)) : null
        return (
          <div className="pointer-events-none absolute right-0 bottom-0 -left-4.5 z-10 flex flex-col items-center gap-2" style={{ paddingBottom: infoBottom }} data-info-stack>
          {!plain && bar && <div className="flex" data-info-box="ink">{bar}</div>}
          <div className="flex items-end gap-2" data-cards>
            <LetterBox name={ch ? glyphName(ch) : ''} unicode={ch ? ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0') : ''} lsb={stroke && bearings ? bearings[0] : b.x0} rsb={stroke && bearings ? bearings[1] : adv - b.x1} width={adv} numbers={ch ? numbers : null} pair={pair} kern={kern} onKern={onKern} />
            {!plain && <SelectionBox box={bb} points={all.length + (pen?.length || 0)} picked={picked.length} contours={shown.length + (pen?.length ? 1 : 0)} distance={distance} onBox={onBox} />}
          </div>
          </div>
        )
      })()}
      <Menu aria-label="Node" anchor={menu ? { x: menu.x, y: menu.y } : null} open={!!menu} onClose={() => setMenu(null)} onSelect={runRow}
        groups={[menuRows.map(({ id, label, disabled }) => ({ id, label, disabled }))]} />
    </div>
  )
}
