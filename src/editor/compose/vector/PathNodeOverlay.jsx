import { useContext, useEffect, useRef, useState } from 'react'
import { CanvasZoomContext } from '../../shell/frame/CanvasZoomContext.js'
import {
  normalizePathRings, pathD, splitSegment, smoothNode, bendSegment, nearestSegment, pointInPolygon, cutPath, eraseSegment,
} from './pathMath.js'
import { getVectorEdit, setVectorEdit, resetVectorEdit, useVectorEdit, modeOf, otherHandle } from './editStore.js'
import { shiftRegions } from './regions.js'
import VectorStrip from './VectorStrip.jsx'
import PaintLayer from './PaintLayer.jsx'
import WidthLayer from './WidthLayer.jsx'

/**
 * PathNodeOverlay — editing inside a path, after Figma's vector edit (plan 58, 2026-11-28; the user's shots).
 *
 * fxr's own since plan 58 W1.1. It was kol-component's (lifted from fxr on 2026-09-03 and back again): anchors and
 * handles over the stage in the 1080-virtual space, screen-constant under zoom, every drag ONE undo entry through
 * `beginTransaction` / `commitTransaction`. What it does is now by TOOL (the strip above the toolbar, VectorStrip):
 *
 *   Move    click an anchor to select it (Shift adds or removes); drag moves every selected node. Click a handle end
 *           to select it; drag adjusts it, the other side following the node's handle mode (none, angle, mirror;
 *           Alt breaks it for that drag). Delete removes the selected handle, else the selected nodes (2 are kept).
 *           Double click an anchor: corner or smooth. Double click a segment: a new node there. Click the first
 *           anchor of an open path: it closes. Alt-drag an anchor: pull handles out of it.
 *   Lasso   draw a loop; the nodes inside are selected (Shift adds).
 *   Bend    drag a segment: it curves, the grabbed point under the pointer. Click an anchor: corner or smooth. Drag
 *           from an anchor: pull handles out. Holding Cmd in Move is Bend for as long as it is held.
 *   Cut     click a segment: the path is cut there (a closed path opens; an open one becomes two paths).
 *   Erase   click a node: it goes and the path joins across it. Click a segment: it goes (a closed path opens, an
 *           open one becomes two paths). Click a handle end: that handle goes.
 *   Paint   click a closed region to fill it, again to clear it (PaintLayer).
 *   Width   drag out from the stroke to set its width there (WidthLayer).
 *   Escape or the strip's X leaves.
 *
 * Nodes are layer-local `{ x, y, in, out, mode? }`; after every change the path is re-origined so the DRAWN CURVE's
 * box starts at (0,0) and the layer's x, y, w, h match it (pathMath `pathBounds`). A live drag skips that, so the
 * origin does not jitter under the pointer.
 *
 * @param {Object} layer the path layer `{ id, x, y, w, h, nodes, holes?, closed? }`, nodes layer-local
 * @param {number} viewW the stage's virtual width (the SVG viewBox)
 * @param {number} viewH the stage's virtual height
 * @param {Function} toVirtual `(clientX, clientY) => { vx, vy }`
 * @param {Function} updateLayer `(id, patch) => void`, the live write
 * @param {Function} beginTransaction opens one undo entry
 * @param {Function} commitTransaction closes it
 * @param {Function} addLayer `(type, fields) => id`, for the second path a cut leaves
 * @param {Function} select `(id) => void`, to keep this path selected after a cut made another
 * @param {Function} onExit leave node editing
 */
const ANCHOR = 9   /* screen px, the anchor's diameter */
const KNOB = 7     /* screen px, a handle end's diamond */

export default function PathNodeOverlay({
  layer, viewW, viewH, toVirtual,
  updateLayer, beginTransaction, commitTransaction, addLayer, select, onExit,
}) {
  const edit = useVectorEdit()
  const [drag, setDrag] = useState(null)
  const [cmd, setCmd] = useState(false)
  const [lasso, setLasso] = useState(null) /* [{x, y}] in layer-local units while a loop is drawn */
  const movedRef = useRef(false)
  const lassoRef = useRef([]) /* the loop's points, read by the mouse-up outside React's render */
  const nudgeTimer = useRef(null) /* the open arrow-nudge run's commit timer */

  const zoom = useContext(CanvasZoomContext)
  const anchor = ANCHOR / zoom
  const knob = KNOB / zoom

  /* latest geometry for the window listeners */
  const nodesRef = useRef(layer.nodes)
  const holesRef = useRef(layer.holes)
  const posRef = useRef({ x: layer.x, y: layer.y })
  nodesRef.current = layer.nodes
  holesRef.current = layer.holes
  const regionsRef = useRef(layer.regions); regionsRef.current = layer.regions
  posRef.current = { x: layer.x, y: layer.y }
  const closed = !!layer.closed
  const nodes = layer.nodes ?? []

  /* the store names this path while it is edited; leaving clears it */
  useEffect(() => {
    setVectorEdit({ layerId: layer.id, tool: 'move', sel: [], handle: null })
    return resetVectorEdit
  }, [layer.id])

  /* Cmd held in Move is Bend (Figma) */
  useEffect(() => {
    const on = (e) => setCmd(e.metaKey || e.ctrlKey)
    const off = () => setCmd(false)
    window.addEventListener('keydown', on); window.addEventListener('keyup', on); window.addEventListener('blur', off)
    return () => { window.removeEventListener('keydown', on); window.removeEventListener('keyup', on); window.removeEventListener('blur', off) }
  }, [])
  const tool = edit.tool === 'move' && cmd ? 'bend' : edit.tool
  const sel = edit.sel
  const setSel = (next, handle = null) => setVectorEdit({ sel: next, handle })

  const local = (e) => { const { vx, vy } = toVirtual(e.clientX, e.clientY); return { x: vx - posRef.current.x, y: vy - posRef.current.y } }

  /* re-origin and write: the box follows the drawn curve */
  const writeNodes = (nextNodes, extra = {}) => {
    const isClosed = 'closed' in extra ? extra.closed : closed
    const norm = normalizePathRings(nextNodes, holesRef.current, isClosed)
    updateLayer(layer.id, {
      nodes: norm.nodes, holes: norm.holes,
      x: posRef.current.x + norm.dx, y: posRef.current.y + norm.dy, w: norm.w, h: norm.h,
      /* the painted regions' seeds are layer-local too: they move with the re-origin */
      ...(regionsRef.current?.length ? { regions: shiftRegions(regionsRef.current, -norm.dx, -norm.dy) } : {}),
      ...extra,
    })
  }
  /* one change, one undo entry */
  const commitNodes = (nextNodes, extra) => { beginTransaction(); writeNodes(nextNodes, extra); commitTransaction() }

  /* a cut or an erase left one piece or two: this layer takes the first, a new path the second */
  const commitPieces = (pieces) => {
    if (!pieces.length) return
    beginTransaction()
    const [first, second] = pieces
    writeNodes(first.nodes, { closed: first.closed })
    if (second) {
      const { id: _id, nodes: _n, holes: _h, x: _x, y: _y, w: _w, h: _hh, closed: _c, regions: _r, ...style } = layer
      const norm = normalizePathRings(second.nodes, null, second.closed)
      addLayer('path', { ...style, nodes: norm.nodes, closed: second.closed, x: posRef.current.x + norm.dx, y: posRef.current.y + norm.dy, w: norm.w, h: norm.h })
      select(layer.id)
    }
    commitTransaction()
    setSel([])
  }

  /* ── drags ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!drag) return undefined
    const onMove = (e) => {
      movedRef.current = true
      const p = local(e)
      const from = drag.nodes /* the nodes as the drag began */
      let next = from
      if (drag.type === 'anchors') {
        const dx = p.x - drag.at.x, dy = p.y - drag.at.y
        next = from.map((n, i) => (drag.set.has(i) ? {
          ...n, x: n.x + dx, y: n.y + dy,
          in: n.in ? { x: n.in.x + dx, y: n.in.y + dy } : null,
          out: n.out ? { x: n.out.x + dx, y: n.out.y + dy } : null,
        } : n))
      } else if (drag.type === 'pull') {
        /* handles pulled out of an anchor, symmetric; the anchor stays */
        next = from.map((n, i) => (i === drag.index ? { ...n, out: { x: p.x, y: p.y }, in: { x: 2 * n.x - p.x, y: 2 * n.y - p.y } } : n))
      } else if (drag.type === 'in' || drag.type === 'out') {
        next = from.map((n, i) => {
          if (i !== drag.index) return n
          const other = otherHandle(n, drag.type, p.x, p.y, e.altKey ? 'none' : modeOf(n))
          return drag.type === 'out' ? { ...n, out: { x: p.x, y: p.y }, in: other } : { ...n, in: { x: p.x, y: p.y }, out: other }
        })
      } else if (drag.type === 'bend') {
        const j = (drag.index + 1) % from.length
        const { a, b } = bendSegment(from[drag.index], from[j], drag.t, p.x - drag.at.x, p.y - drag.at.y)
        next = from.map((n, i) => (i === drag.index ? a : i === j ? b : n))
      }
      updateLayer(layer.id, { nodes: next })
    }
    const onUp = () => {
      if (movedRef.current) {
        writeNodes(nodesRef.current)
      } else if (drag.type === 'pull') {
        /* a click with Bend on an anchor: corner or smooth */
        const cur = nodesRef.current, n = cur[drag.index]
        const toggled = (n.in || n.out) ? { ...n, in: null, out: null } : smoothNode(cur, drag.index, closed)
        if (toggled !== n) writeNodes(cur.map((m, i) => (i === drag.index ? toggled : m)))
      } else if (drag.type === 'anchors' && drag.index === 0 && drag.set.size === 1 && !closed && nodesRef.current.length >= 2 && !drag.shift) {
        /* a plain click on the first anchor of an open path closes it (the pen's gesture) */
        writeNodes(nodesRef.current, { closed: true })
      }
      commitTransaction()
      setDrag(null)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [drag]) // eslint-disable-line react-hooks/exhaustive-deps

  const begin = (d) => { movedRef.current = false; beginTransaction(); setDrag({ ...d, nodes: nodesRef.current }) }

  /* ── removing ──────────────────────────────────────────────────────── */
  const removeNodes = (set) => {
    const cur = nodesRef.current
    const kept = cur.filter((_, i) => !set.has(i))
    if (kept.length < 2) return /* a drawable minimum */
    commitNodes(kept)
    setSel([])
  }
  /* one handle goes; the node's mode becomes 'none' so the other side is left as it is */
  const removeHandle = ({ index, side }) => {
    commitNodes(nodesRef.current.map((n, i) => (i === index ? { ...n, [side]: null, mode: 'none' } : n)))
    setSel([index])
  }

  /* Delete and Escape, capture phase: before the editor's delete-layer and deselect */
  useEffect(() => {
    const onKey = (e) => {
      if (e.target?.closest?.('input, textarea, select, [contenteditable]')) return
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onExit(); return }
      /* ⇧W: Variable width (Figma's key) */
      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'w') { e.preventDefault(); e.stopPropagation(); setVectorEdit({ tool: 'width', handle: null }); return }
      /* arrows nudge the selected nodes, 1 unit (10 with Shift); a run within 600 ms is one undo entry (plan 59 4.1) */
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (dir && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const { sel: s } = getVectorEdit()
        if (!s.length) return
        e.preventDefault(); e.stopPropagation()
        const dx = dir[0] * (e.shiftKey ? 10 : 1), dy = dir[1] * (e.shiftKey ? 10 : 1)
        const mv = (h) => (h ? { x: h.x + dx, y: h.y + dy } : h)
        if (nudgeTimer.current === null) beginTransaction()
        else clearTimeout(nudgeTimer.current)
        writeNodes(nodesRef.current.map((n, i) => (s.includes(i) ? { ...n, x: n.x + dx, y: n.y + dy, in: mv(n.in), out: mv(n.out) } : n)))
        nudgeTimer.current = setTimeout(() => { nudgeTimer.current = null; commitTransaction() }, 600)
        return
      }
      if (e.key !== 'Delete' && e.key !== 'Backspace') return
      const { sel: s, handle } = getVectorEdit()
      if (!handle && !s.length) return
      e.preventDefault(); e.stopPropagation()
      if (handle) removeHandle(handle)
      else removeNodes(new Set(s))
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      if (nudgeTimer.current !== null) { clearTimeout(nudgeTimer.current); nudgeTimer.current = null; commitTransaction() }
    }
  }, [layer.id, closed]) // eslint-disable-line react-hooks/exhaustive-deps

  /* ── presses ───────────────────────────────────────────────────────── */
  const stop = (e) => { e.preventDefault(); e.stopPropagation() }

  const onAnchorDown = (i) => (e) => {
    stop(e)
    if (tool === 'erase') { removeNodes(new Set([i])); return }
    if (tool === 'cut' || tool === 'lasso' || tool === 'paint' || tool === 'width') return
    if (tool === 'bend') { setSel([i]); begin({ type: 'pull', index: i }); return }
    if (e.shiftKey) { setSel(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]); return }
    const set = sel.includes(i) ? sel : [i]
    setSel(set)
    /* Alt-drag pulls fresh handles out instead of moving */
    if (e.altKey) { begin({ type: 'pull', index: i }); return }
    begin({ type: 'anchors', index: i, set: new Set(set), at: local(e), shift: e.shiftKey })
  }

  const onHandleDown = (i, side) => (e) => {
    stop(e)
    if (tool === 'erase') { removeHandle({ index: i, side }); return }
    if (tool !== 'move' && tool !== 'bend') return
    setVectorEdit({ sel: [i], handle: { index: i, side } })
    begin({ type: side, index: i })
  }

  const onSegmentDown = (e) => {
    stop(e)
    const p = local(e)
    const cur = nodesRef.current
    const hit = nearestSegment(cur, closed, p.x, p.y)
    if (!hit) return
    if (tool === 'bend') { setSel([]); begin({ type: 'bend', index: hit.index, t: hit.t, at: p }); return }
    if (tool === 'cut') { commitPieces(cutPath(cur, closed, hit.index, hit.t)); return }
    if (tool === 'erase') { commitPieces(eraseSegment(cur, closed, hit.index)) }
  }

  /* double click a segment in Move: a new node there, shape kept (de Casteljau) */
  const onSegmentDoubleClick = (e) => {
    stop(e)
    if (tool !== 'move') return
    const p = local(e)
    const cur = nodesRef.current
    const hit = nearestSegment(cur, closed, p.x, p.y)
    if (!hit) return
    const j = (hit.index + 1) % cur.length
    const { a, mid, b } = splitSegment(cur[hit.index], cur[j], hit.t)
    const next = [...cur]
    next[hit.index] = a; next[j] = b
    next.splice(hit.index + 1, 0, mid)
    commitNodes(next)
    setSel([hit.index + 1])
  }

  /* double click an anchor in Move: corner or smooth; the anchor never moves */
  const onAnchorDoubleClick = (i) => (e) => {
    stop(e)
    if (tool !== 'move') return
    const cur = nodesRef.current, n = cur[i]
    const toggled = (n.in || n.out) ? { ...n, in: null, out: null } : smoothNode(cur, i, closed)
    if (toggled !== n) commitNodes(cur.map((m, j) => (j === i ? toggled : m)))
  }

  /* ── lasso: a freehand loop over the whole stage ───────────────────── */
  useEffect(() => {
    if (!lasso) return undefined
    const onMove = (e) => { const p = local(e); lassoRef.current = [...lassoRef.current, p]; setLasso(lassoRef.current) }
    const onUp = (e) => {
      const loop = lassoRef.current
      if (loop.length > 2) {
        const inside = nodesRef.current.map((n, i) => (pointInPolygon(n.x, n.y, loop) ? i : -1)).filter((i) => i >= 0)
        setSel(e.shiftKey ? [...new Set([...getVectorEdit().sel, ...inside])] : inside)
      }
      lassoRef.current = []
      setLasso(null)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [!!lasso]) // eslint-disable-line react-hooks/exhaustive-deps

  /* a press on the empty stage: Lasso starts its loop, Move clears the selection */
  const onStageDown = (e) => {
    stop(e)
    if (tool === 'lasso') { lassoRef.current = [local(e)]; setLasso(lassoRef.current); return }
    if (!e.shiftKey) setSel([])
  }

  const accent = 'var(--kol-accent-primary)'
  const cursor = { move: 'default', bend: 'crosshair', cut: 'crosshair', erase: 'crosshair', lasso: 'crosshair', paint: 'crosshair', width: 'crosshair' }[tool]
  const diamond = (x, y) => `${x},${y - knob / 2} ${x + knob / 2},${y} ${x},${y + knob / 2} ${x - knob / 2},${y}`
  const picked = (i, side) => edit.handle?.index === i && edit.handle?.side === side
  /* the tools that act on the path's own geometry draw the anchors; Paint and Width draw their own marks */
  const nodeTools = tool !== 'paint' && tool !== 'width'

  return (
    <>
      <svg
        width="100%" height="100%"
        viewBox={`0 0 ${viewW} ${viewH}`}
        preserveAspectRatio="none"
        style={{ position: 'absolute', inset: 0, zIndex: 120, pointerEvents: 'none' }}
        data-vector-overlay data-vector-tool={tool}
      >
        {/* a press on the empty stage stays in node editing (Figma): the Lasso starts its loop there, the other tools
            clear the node selection. Under the path's own marks, so they take their presses first. */}
        <rect x={0} y={0} width={viewW} height={viewH} fill="transparent" style={{ pointerEvents: 'all', cursor }} onMouseDown={onStageDown} data-vector-stage />
        <g transform={`translate(${layer.x} ${layer.y})`}>
          {tool === 'paint' && <PaintLayer layer={layer} zoom={zoom} local={local} updateLayer={updateLayer} beginTransaction={beginTransaction} commitTransaction={commitTransaction} />}
          {/* an invisible fat stroke is the segment's hit area (~12 screen px) */}
          {nodeTools && (
            <path
              d={pathD(nodes, closed)}
              fill="none" stroke="transparent" strokeWidth={12 / zoom}
              style={{ pointerEvents: 'stroke', cursor }}
              onMouseDown={onSegmentDown}
              onDoubleClick={onSegmentDoubleClick}
              data-vector-segments
            />
          )}
          {tool === 'width' && <WidthLayer layer={layer} zoom={zoom} local={local} updateLayer={updateLayer} beginTransaction={beginTransaction} commitTransaction={commitTransaction} />}
          {/* handle leashes and their ends (Figma's diamonds) */}
          {nodeTools && nodes.map((n, i) => (
            <g key={`h${i}`}>
              {['in', 'out'].map((side) => n[side] && (
                <g key={side}>
                  <line x1={n.x} y1={n.y} x2={n[side].x} y2={n[side].y} stroke={accent} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0.7} />
                  <polygon points={diamond(n[side].x, n[side].y)} fill={picked(i, side) ? accent : 'white'} stroke={accent}
                    strokeWidth={1} vectorEffect="non-scaling-stroke"
                    style={{ pointerEvents: 'auto', cursor: tool === 'erase' ? 'crosshair' : 'move' }}
                    onMouseDown={onHandleDown(i, side)}
                    data-vector-handle={`${i}:${side}`} data-selected={picked(i, side) || undefined} />
                </g>
              ))}
            </g>
          ))}
          {/* anchors (Figma's round ones) */}
          {nodeTools && nodes.map((n, i) => (
            <circle key={`a${i}`}
              cx={n.x} cy={n.y} r={anchor / 2}
              fill={sel.includes(i) && !edit.handle ? accent : 'white'}
              stroke={accent} strokeWidth={1} vectorEffect="non-scaling-stroke"
              style={{ pointerEvents: 'auto', cursor: tool === 'move' ? 'move' : cursor }}
              onMouseDown={onAnchorDown(i)}
              onDoubleClick={onAnchorDoubleClick(i)}
              data-vector-anchor={i} data-selected={sel.includes(i) || undefined} />
          ))}
          {lasso && lasso.length > 1 && (
            <polyline points={lasso.map((p) => `${p.x},${p.y}`).join(' ')} fill="color-mix(in srgb, var(--kol-accent-primary) 12%, transparent)"
              stroke={accent} strokeWidth={1} strokeDasharray={`${4 / zoom} ${3 / zoom}`} vectorEffect="non-scaling-stroke" />
          )}
        </g>
      </svg>
      <VectorStrip tool={edit.tool} bending={tool === 'bend'} onTool={(t) => setVectorEdit({ tool: t, handle: null })} onExit={onExit} closed={closed} />
    </>
  )
}
