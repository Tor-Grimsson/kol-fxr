import { useEffect, useRef, useState } from 'react'
import { arcSweep } from './shape-math'

/**
 * ShapeHandles — the dots a selected shape carries on the canvas, after Figma's (plan 59 W1.2, W1.3; his shots 42, 44,
 * 46). A star: corner radius, count and ratio; a polygon: corner radius and count; an ellipse: the Arc. Each drag is
 * ONE undo entry (`beginTransaction` / `commitTransaction`) and shows its tag ("Count 5", "Ratio 38.2%", "Arc"); the
 * Arc's tag shows on hover too. The dots sit on the geometry shape-math draws (the half-stroke inset included), in
 * the 1080-virtual stage space, screen-constant under zoom (`scale`, screen px per virtual px).
 *
 *   radius  under the top vertex, 12 screen px in at radius 0; dragging it down rounds every corner
 *   count   on the second outer vertex; its angle from the top is 360 / count (3 to 12, shape-math's clamp)
 *   ratio   on the first inner vertex of a star; its distance from the centre over the outer radius
 *   arc     on the ellipse's edge at the arc's end; dragging it round opens the sweep (start held)
 */
const DOT = 10 /* screen px */
const N_MIN = 3, N_MAX = 12

export default function ShapeHandles({ layer, scale, toVirtual, updateLayer, beginTransaction, commitTransaction }) {
  const [drag, setDrag] = useState(null)
  const [hover, setHover] = useState(null)
  const live = useRef(layer)
  live.current = layer
  const px = 1 / scale
  const { kind } = layer
  const w = Math.max(1, layer.w ?? 0), h = Math.max(1, layer.h ?? 0)
  const half = (layer.strokeWidth ?? 0) > 0 ? layer.strokeWidth / 2 : 0
  const cx = w / 2, cy = h / 2, rx = Math.max(1, w / 2 - half), ry = Math.max(1, h / 2 - half)

  /* layer-local ↔ stage: the layer's rotation and flips about its centre, as LayerRenderer composes them */
  const rot = ((typeof layer.rotation === 'number' ? layer.rotation : 0) * Math.PI) / 180
  const fx = layer.flipX ? -1 : 1, fy = layer.flipY ? -1 : 1
  const toStage = (p) => {
    const dx = (p.x - cx) * fx, dy = (p.y - cy) * fy
    return { x: layer.x + cx + dx * Math.cos(rot) - dy * Math.sin(rot), y: layer.y + cy + dx * Math.sin(rot) + dy * Math.cos(rot) }
  }
  const toLocal = (clientX, clientY) => {
    const l = live.current
    const { vx, vy } = toVirtual(clientX, clientY)
    const dx = vx - (l.x + cx), dy = vy - (l.y + cy)
    return { x: cx + (dx * Math.cos(rot) + dy * Math.sin(rot)) * fx, y: cy + (-dx * Math.sin(rot) + dy * Math.cos(rot)) * fy }
  }
  const onEllipse = (deg, kr = 1, inset = 0) => {
    const a = (deg * Math.PI) / 180
    return { x: cx + (rx * kr - inset) * Math.cos(a), y: cy + (ry * kr - inset) * Math.sin(a) }
  }

  const n = Math.max(N_MIN, Math.min(N_MAX, (kind === 'star' ? layer.points : layer.sides) ?? 5))
  const ratio = Math.max(0.1, Math.min(0.95, layer.innerRatio ?? 0.5))
  const radius = Math.max(0, layer.radius ?? 0)
  const sweep = arcSweep(layer)
  const start = layer.arcStart ?? 0

  const dots = kind === 'ellipse'
    ? [{ id: 'arc', at: onEllipse(start + sweep, 1, 10 * px), tag: 'Arc' }]
    : [
        { id: 'radius', at: { x: cx, y: cy - ry + 12 * px + radius }, tag: `Radius ${Math.round(radius)}` },
        ...(kind === 'star' ? [{ id: 'ratio', at: onEllipse(-90 + 180 / n, ratio), tag: `Ratio ${(ratio * 100).toFixed(1)}%` }] : []),
        { id: 'count', at: onEllipse(-90 + 360 / n), tag: `Count ${n}` },
      ]

  useEffect(() => {
    if (!drag) return
    const onMove = (e) => {
      const p = toLocal(e.clientX, e.clientY)
      const u = { x: (p.x - cx) / rx, y: (p.y - cy) / ry }
      if (drag.id === 'radius') updateLayer(layer.id, { radius: Math.max(0, Math.round(p.y - (cy - ry) - 12 * px)) })
      else if (drag.id === 'count') {
        const fromTop = ((Math.atan2(u.x, -u.y) * 180) / Math.PI + 360) % 360
        const next = Math.max(N_MIN, Math.min(N_MAX, Math.round(360 / Math.max(1, fromTop))))
        updateLayer(layer.id, kind === 'star' ? { points: next } : { sides: next })
      } else if (drag.id === 'ratio') {
        const a = ((-90 + 180 / n) * Math.PI) / 180
        const r = Math.max(0.1, Math.min(0.95, u.x * Math.cos(a) + u.y * Math.sin(a)))
        updateLayer(layer.id, { innerRatio: Math.round(r * 1000) / 1000 })
      } else if (drag.id === 'arc') {
        /* the turn since the last move, unwrapped, added to the sweep: a quarter turn back from the whole ellipse is 270 */
        const ang = (Math.atan2(u.y, u.x) * 180) / Math.PI
        const d = ((ang - drag.ang + 540) % 360) - 180
        const next = Math.max(1, Math.min(360, drag.sweep + d))
        drag.ang = ang; drag.sweep = next
        const s = live.current.arcStart ?? 0
        updateLayer(layer.id, { arcEnd: next >= 360 ? s : Math.round(((s + next) % 360) * 10) / 10 })
      }
    }
    const onUp = () => { commitTransaction(); setDrag(null) }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag])

  const onDown = (id) => (e) => {
    if (e.button !== 0) return
    e.preventDefault(); e.stopPropagation()
    beginTransaction()
    const p = toLocal(e.clientX, e.clientY)
    setDrag({ id, ang: (Math.atan2((p.y - cy) / ry, (p.x - cx) / rx) * 180) / Math.PI, sweep })
  }

  return dots.map((d) => {
    const s = toStage(d.at)
    const tagged = drag?.id === d.id || (d.id === 'arc' && hover === d.id)
    return (
      <div key={d.id}>
        <div
          data-shape-handle={d.id}
          onMouseDown={onDown(d.id)}
          onMouseEnter={() => setHover(d.id)}
          onMouseLeave={() => setHover(null)}
          style={{
            position: 'absolute', left: s.x - (DOT / 2) * px, top: s.y - (DOT / 2) * px, width: DOT * px, height: DOT * px,
            borderRadius: '50%', background: '#fff', boxShadow: `inset 0 0 0 ${px}px var(--kol-accent-primary)`,
            cursor: 'default', zIndex: 101,
          }}
        />
        {tagged && (
          <span
            data-shape-tag={d.id}
            style={{
              /* the selection's size chip (SelectionOverlay kolbox), beside the dot */
              position: 'absolute', left: s.x + (DOT / 2 + 6) * px, top: s.y - 9 * px, transform: `scale(${px})`, transformOrigin: 'top left',
              display: 'flex', alignItems: 'center', height: 18, padding: '2px 8px', boxSizing: 'border-box', borderRadius: 4,
              fontFamily: 'var(--kol-font-family-sans)', fontSize: 10, lineHeight: '14px', fontWeight: 500, whiteSpace: 'nowrap',
              background: 'var(--kol-accent-primary)', color: 'var(--kol-accent-on-primary)', pointerEvents: 'none', zIndex: 101,
            }}
          >
            {d.tag}
          </span>
        )}
      </div>
    )
  })
}
