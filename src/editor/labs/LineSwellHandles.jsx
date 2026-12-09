import { useEffect, useMemo, useRef, useState } from 'react'
import { drawForm } from '../../generate/lineSwell/index.js'

/* LINE SWELL'S DRAG HANDLES IN LABS (plan 76 4.3, the ticket: "A drag is not written back to the controls on the canvas;
   in KOL it should be"). Over the loop's own canvas, where the board puts them: the solid cut's two (move and turn) on
   any swell effect with a solid part, pinch's pole, the gradient's two stops. A drag shows the handle where the pointer
   is and writes the controls once, on release, so one drag is one undo step: solid and solidTurn, position, and
   gradientAngle with start and end, by his boards' own sums. The board's 1200 × 800 is drawn at the canvas's centre at
   the shorter side over 800 (generate/lineSwell/labs.js), so a board point maps to the canvas the same way.
   The Editor (plan 77 5.1) draws the same handles over a layer's Line Swell effect row while the row's settings are
   open: `target` is then the layer's element on the canvas, whose box the row's board fills the same way
   (generate/lineSwell/index.js `place`), and `data-layer-id` lets the settings window hold through the press.
   ponytail: the box is read unrotated, so a rotated layer's handles sit off the turned drawing. */
const round2 = (v) => Math.round(v * 100) / 100
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

function useCanvasRect(layerId, target) {
  const [rect, setRect] = useState(null)
  useEffect(() => {
    let raf = 0, last = ''
    const tick = () => {
      const r = document.querySelector(target ?? `canvas[data-layer-id="${layerId}"]`)?.getBoundingClientRect()
      const key = r ? `${r.left}|${r.top}|${r.width}|${r.height}` : ''
      if (key !== last) { last = key; setRect(r ? { l: r.left, t: r.top, w: r.width, h: r.height } : null) }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [layerId, target])
  return rect
}

export default function LineSwellHandles({ layerId, form, values, onValues, target }) {
  const rect = useCanvasRect(layerId, target)
  const [drag, setDrag] = useState(null)
  const pts = useRef(null)
  /* the geometry as the drag began: the cut's pivot turns with the cut, so a turn read against the moving pivot would drift */
  const held = useRef(null)
  const shown = useMemo(() => (drag ? { ...values, ...drag.patch } : values), [values, drag])
  const v = useMemo(() => { try { return drawForm(form, { ...shown, motion: 'off' }) } catch { return null } }, [form, shown])
  if (!rect || !v) return null
  const k = Math.min(rect.w, rect.h) / 800
  const at = (X, Y) => ({ left: rect.l + rect.w / 2 + (X - 600) * k, top: rect.t + rect.h / 2 + (Y - 400) * k })
  const board = (e) => ({ x: (e.clientX - rect.l - rect.w / 2) / k, y: (e.clientY - rect.t - rect.h / 2) / k })

  const handles = []
  const live = drag && held.current ? held.current : v
  const cut = live.cut, pole = live.pole, g = live.gradAt
  if (cut?.on) {
    handles.push({ id: 'solid', x: v.cut.hx, y: v.cut.hy, move: (m) => ({ solid: round2(clamp(((m.x * cut.nx + m.y * cut.ny) / cut.R + 1) / 2, 0.02, 1)) }) })
    handles.push({ id: 'solidTurn', x: v.cut.tx, y: v.cut.ty, move: (m) => ({ solidTurn: Math.round((((Math.atan2(m.y - cut.fy, m.x - cut.fx) * 180 / Math.PI - 90 - cut.theta) % 360 + 360) % 360) / 5) * 5 % 360 }) })
  }
  if (pole) handles.push({ id: 'position', x: pole.hx, y: pole.hy, move: (m) => ({ position: round2(clamp((m.x * pole.cos + m.y * pole.sin) / pole.H, -1, 1)) }) })
  if (g) {
    const stop = (which) => (m) => {
      pts.current[which] = [Math.round(m.x + 600), Math.round(m.y + 400)]
      const [a, b] = [pts.current.a, pts.current.b], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy)
      if (len < 4) return {}
      const ux = dx / len, uy = dy / len, on = (q) => clamp(Math.round((((q[0] - g.cx) * ux + (q[1] - g.cy) * uy) / g.R + 1) * 50), 0, 100)
      /* the angle on its slider's 5° grid, so the rail holds the value written */
      return { gradientAngle: Math.round(((Math.atan2(dy, dx) * 180) / Math.PI % 360 + 360) % 360 / 5) * 5 % 360, start: on(a), end: on(b) }
    }
    const shownPts = drag && pts.current ? pts.current : { a: [g.x0, g.y0], b: [g.x1, g.y1] }
    handles.push({ id: 'start', x: shownPts.a[0], y: shownPts.a[1], move: stop('a'), gradient: true })
    handles.push({ id: 'end', x: shownPts.b[0], y: shownPts.b[1], move: stop('b'), gradient: true })
  }
  if (!handles.length) return null

  return handles.map((h) => {
    const p = drag?.id === h.id && drag.pointer ? drag.pointer : at(h.x, h.y)
    return (
      <span key={h.id} data-line-swell-handle={h.id} data-layer-id={layerId} role="slider" aria-label={h.id} tabIndex={-1}
        className="fixed z-30 size-3 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full bg-accent-primary shadow active:cursor-grabbing"
        style={{ left: p.left, top: p.top }}
        onPointerDown={(e) => {
          e.preventDefault(); e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId)
          held.current = v
          if (h.gradient) pts.current = { a: [g.x0, g.y0], b: [g.x1, g.y1] }
          setDrag({ id: h.id, patch: {}, pointer: null })
        }}
        onPointerMove={(e) => {
          if (drag?.id !== h.id) return
          const patch = h.move(board(e))
          setDrag((d) => ({ ...d, patch: { ...d.patch, ...patch }, pointer: { left: e.clientX, top: e.clientY } }))
        }}
        onPointerUp={() => {
          if (drag?.id !== h.id) return
          if (Object.keys(drag.patch).length) onValues({ ...values, ...drag.patch })
          setDrag(null); pts.current = null; held.current = null
        }} />
    )
  })
}
