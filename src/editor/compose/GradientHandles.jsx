import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { OverlayGradientHandles } from '@kolkrabbi/kol-component'
import { gradientOf } from './gradient'
import { paintAt, paintPatch } from './paintSlot'

/**
 * GradientHandles — a gradient fill's direction on the canvas, Figma's (plan 59 W3.1): while the fill's picker is open on
 * Gradient (`setGradientEdit(layerId)`), the selected layer shows the start dot, the first axis's end and, but for a
 * linear gradient, the second axis's end, with lines from the start. A drag moves one dot, the handle stored in the
 * layer's unit box; each drag is ONE undo entry. Screen-constant under zoom (`scale`), in the 1080-virtual stage, the
 * layer's rotation and flips about its centre as ShapeHandles maps them. The dots and lines are KOL's
 * `OverlayGradientHandles` (kol-ds-ui plan-2026-12-09-fxr-forks-home 3.14); this file is the engine.
 */
let editing = null
const subs = new Set()
/* `slot` (plan 60 W1, ./paintSlot.js): the paint being edited, the fill's unless named (the stroke's, a row's) */
export const setGradientEdit = (id, slot = 'fill') => { const next = id == null ? null : `${id}|${slot}`; if (editing !== next) { editing = next; subs.forEach((f) => f()) } }
const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useGradientEdit = () => useSyncExternalStore(subscribe, () => editing)

export default function GradientHandles({ layer, scale, toVirtual, updateLayer, beginTransaction, commitTransaction }) {
  const key = useGradientEdit()
  const slot = key?.startsWith(`${layer.id}|`) ? key.slice(layer.id.length + 1) : null
  const on = !!slot && paintAt(layer, slot)?.type === 'gradient'
  const [drag, setDrag] = useState(null)
  const live = useRef(layer)
  live.current = layer
  const w = Math.max(1, layer.w ?? 0), h = Math.max(1, layer.h ?? 0), cx = w / 2, cy = h / 2
  const rot = ((typeof layer.rotation === 'number' ? layer.rotation : 0) * Math.PI) / 180
  const fx = layer.flipX ? -1 : 1, fy = layer.flipY ? -1 : 1
  const toStage = ([u, v]) => {
    const dx = (u * w - cx) * fx, dy = (v * h - cy) * fy
    return { x: layer.x + cx + dx * Math.cos(rot) - dy * Math.sin(rot), y: layer.y + cy + dx * Math.sin(rot) + dy * Math.cos(rot) }
  }
  const toUnit = (clientX, clientY) => {
    const l = live.current
    const { vx, vy } = toVirtual(clientX, clientY)
    const dx = vx - (l.x + cx), dy = vy - (l.y + cy)
    return [(cx + (dx * Math.cos(rot) + dy * Math.sin(rot)) * fx) / w, (cy + (-dx * Math.sin(rot) + dy * Math.cos(rot)) * fy) / h]
  }

  useEffect(() => {
    if (!drag) return
    const onMove = (e) => {
      const l = live.current, f = paintAt(l, slot), g = gradientOf(f)
      const handles = g.handles.map((p, i) => (i === drag ? toUnit(e.clientX, e.clientY).map((t) => Math.round(t * 10000) / 10000) : p))
      updateLayer(l.id, paintPatch(l, slot, { ...f, kind: g.kind, stops: g.stops, handles }))
    }
    const onUp = () => { commitTransaction(); setDrag(null) }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag])

  if (!on) return null
  const g = gradientOf(paintAt(layer, slot))
  const pts = g.handles.map(toStage)
  const shown = g.kind === 'linear' ? [0, 1] : [0, 1, 2]
  const onDown = (i) => (e) => {
    if (e.button !== 0) return
    e.preventDefault(); e.stopPropagation()
    beginTransaction()
    setDrag(i)
  }
  /* `layerId`: the fill's picker beside the rail spends a press on the empty canvas (KOL PopoverLayer); a press on a layer
     goes through, so the dots count as the layer's */
  return <OverlayGradientHandles points={shown.map((i) => pts[i])} scale={scale} layerId={layer.id} onDotDown={(i, e) => onDown(shown[i])(e)} />
}
