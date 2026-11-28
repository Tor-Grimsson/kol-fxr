import { useEffect, useRef, useState } from 'react'
import { pathD, nearestSegment, pointOnSegment } from './pathMath.js'
import { segCount, widthAtPlace } from './widthOutline.js'

/* VARIABLE WIDTH (plan 58 W5.3), the overlay's part: with the tool, drag out from the stroke to set its width at that
   place (the width is twice the pointer's distance from the line). A width point shows a dot on the line and one on
   each edge: drag an edge dot to change the width, the middle dot to slide the point along the path, Alt-click any of
   them to remove the point. Each gesture is one undo entry. Drawn inside the overlay's layer-local group. */
const DOT = 7 /* screen px */

export default function WidthLayer({ layer, zoom, local, updateLayer, beginTransaction, commitTransaction }) {
  const [drag, setDrag] = useState(null) /* { index, mode: 'width' | 'slide' } into the widths list */
  const ref = useRef(layer); ref.current = layer
  const closed = !!layer.closed
  const nodes = layer.nodes ?? []
  const widths = layer.widths ?? []
  const base = layer.strokeWidth ?? 2
  const total = segCount(nodes, closed)
  const at2xy = (at) => { const s = Math.min(total - 1, Math.max(0, Math.floor(at))); return pointOnSegment(nodes[s], nodes[(s + 1) % nodes.length], at - s) }

  useEffect(() => {
    if (!drag) return undefined
    const onMove = (e) => {
      const p = local(e)
      const l = ref.current, list = [...(l.widths ?? [])]
      const cur = list[drag.index]
      if (!cur) return
      if (drag.mode === 'slide') {
        const hit = nearestSegment(l.nodes, !!l.closed, p.x, p.y)
        if (hit) list[drag.index] = { ...cur, at: hit.index + hit.t }
      } else {
        const c = at2xy(cur.at)
        list[drag.index] = { ...cur, w: Math.max(0.5, Math.round(2 * Math.hypot(p.x - c.x, p.y - c.y) * 10) / 10) }
      }
      updateLayer(l.id, { widths: list })
    }
    const onUp = () => { commitTransaction(); setDrag(null) }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [drag]) // eslint-disable-line react-hooks/exhaustive-deps

  const stop = (e) => { e.preventDefault(); e.stopPropagation() }
  /* a press on the stroke: a new point there, then the drag sets its width */
  const onStroke = (e) => {
    stop(e)
    const p = local(e)
    const hit = nearestSegment(nodes, closed, p.x, p.y)
    if (!hit) return
    const at = hit.index + hit.t
    beginTransaction()
    const list = [...widths, { at, w: widthAtPlace(nodes, closed, widths, at, base) }]
    updateLayer(layer.id, { widths: list })
    setDrag({ index: list.length - 1, mode: 'width' })
  }
  const onDot = (index, mode) => (e) => {
    stop(e)
    beginTransaction()
    if (e.altKey) { updateLayer(layer.id, { widths: widths.filter((_, i) => i !== index) }); commitTransaction(); return }
    setDrag({ index, mode })
  }

  const accent = 'var(--kol-accent-primary)'
  const r = DOT / 2 / zoom
  return (
    <>
      <path d={pathD(nodes, closed)} fill="none" stroke="transparent" strokeWidth={Math.max(16 / zoom, base)}
        style={{ pointerEvents: 'stroke', cursor: 'crosshair' }} onMouseDown={onStroke} data-vector-width-stroke />
      {widths.map((wp, i) => {
        const c = at2xy(wp.at), d = at2xy(Math.min(total, wp.at + 0.01)), b = at2xy(Math.max(0, wp.at - 0.01))
        const tx = d.x - b.x, ty = d.y - b.y, len = Math.hypot(tx, ty) || 1
        const nx = -ty / len, ny = tx / len, h = wp.w / 2
        return (
          <g key={i} data-vector-width-point={i}>
            <line x1={c.x + nx * h} y1={c.y + ny * h} x2={c.x - nx * h} y2={c.y - ny * h} stroke={accent} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            {[1, -1].map((sgn) => (
              <circle key={sgn} cx={c.x + sgn * nx * h} cy={c.y + sgn * ny * h} r={r} fill="white" stroke={accent} strokeWidth={1} vectorEffect="non-scaling-stroke"
                style={{ pointerEvents: 'auto', cursor: 'ew-resize' }} onMouseDown={onDot(i, 'width')} data-vector-width-edge={i} />
            ))}
            <circle cx={c.x} cy={c.y} r={r} fill={accent} stroke={accent} strokeWidth={1} vectorEffect="non-scaling-stroke"
              style={{ pointerEvents: 'auto', cursor: 'move' }} onMouseDown={onDot(i, 'slide')} data-vector-width-mid={i} />
          </g>
        )
      })}
    </>
  )
}
