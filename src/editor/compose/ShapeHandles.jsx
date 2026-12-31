import { useEffect, useRef, useState } from 'react'
import { OverlayShapeHandles } from '@kolkrabbi/kol-component'
import { arcSweep } from './shape-math'

/**
 * ShapeHandles: the dots a selected shape carries on the canvas, after Figma's (plan 59 W1.2, W1.3; his shots 42, 44,
 * 46). A star: corner radius, count and ratio; a polygon: corner radius and count; an ellipse: Start, Sweep and Ratio
 * (kol-ds-ui plan-2026-12-31-fills-effects-tuner 4.6). Each drag is ONE undo entry (`beginTransaction` /
 * `commitTransaction`) and shows its tag ("Count 5", "Ratio 38.2%", "Start 0°"); an ellipse's tags show on hover
 * too. The dots sit on the geometry shape-math draws (the half-stroke inset included), in the 1080-virtual stage space, screen-constant under zoom (`scale`, screen px per virtual px). The dots and tags are
 * KOL's `OverlayShapeHandles` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.14); this file is the engine.
 *
 *   radius  under the top vertex, 12 screen px in at radius 0; dragging it down rounds every corner
 *   count   on the second outer vertex; its angle from the top is 360 / count (3 to 12, shape-math's clamp)
 *   ratio   on the first inner vertex of a star; its distance from the centre over the outer radius
 *   start   on the arc's first side, halfway out; dragging it round turns the arc (the sweep held, as the rail's Start)
 *   sweep   on the arc's last side, halfway out; dragging it round opens the sweep (the start held). On a whole ellipse the
 *           two sides are one, so Start stands a step nearer the centre
 *   hole    an ellipse's ratio: at the centre with no hole, else on the hole's edge halfway round; dragged out it opens it
 */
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
  const hole = Math.max(0, Math.min(0.99, layer.arcRatio ?? 0))

  const dots = kind === 'ellipse'
    ? [
        { id: 'hole', at: onEllipse(start + sweep / 2, hole), tag: `Ratio ${Math.round(hole * 1000) / 10}%` },
        { id: 'start', at: onEllipse(start, (1 + hole) / 2, sweep >= 360 ? 16 * px : 0), tag: `Start ${Math.round(start * 10) / 10}°` },
        { id: 'sweep', at: onEllipse(start + sweep, (1 + hole) / 2), tag: `Sweep ${(sweep / 3.6).toFixed(1)}%` },
      ]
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
      } else if (drag.id === 'hole') {
        const r = Math.min(0.99, Math.hypot(u.x, u.y))
        updateLayer(layer.id, { arcRatio: r < 0.02 ? 0 : Math.round(r * 1000) / 1000 })
      } else if (drag.id === 'start' || drag.id === 'sweep') {
        /* the turn since the last move, unwrapped: added to the sweep, a quarter turn back from the whole ellipse is 270 */
        const ang = (Math.atan2(u.y, u.x) * 180) / Math.PI
        const d = ((ang - drag.ang + 540) % 360) - 180
        drag.ang = ang
        const endOf = (s, sw) => (sw >= 360 ? s : Math.round(((s + sw) % 360) * 10) / 10)
        if (drag.id === 'sweep') {
          drag.sweep = Math.max(1, Math.min(360, drag.sweep + d))
          const s = live.current.arcStart ?? 0
          updateLayer(layer.id, { arcEnd: endOf(s, drag.sweep) })
        } else {
          drag.start += d
          const s = Math.round((((drag.start % 360) + 360) % 360) * 10) / 10 % 360
          updateLayer(layer.id, { arcStart: s, arcEnd: endOf(s, drag.sweep) })
        }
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
    setDrag({ id, ang: (Math.atan2((p.y - cy) / ry, (p.x - cx) / rx) * 180) / Math.PI, sweep, start })
  }

  return (
    <OverlayShapeHandles
      dots={dots.map((d) => ({ id: d.id, ...toStage(d.at), tag: d.tag, tagged: drag?.id === d.id || (kind === 'ellipse' && hover === d.id) }))}
      scale={scale}
      onDotDown={(id, e) => onDown(id)(e)}
      onHover={setHover}
    />
  )
}
