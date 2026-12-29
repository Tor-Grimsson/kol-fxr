import { useEffect, useMemo, useRef, useState } from 'react'
import { useComposeState } from '../compose/state'
import { layerStack } from '../compose/CanvasArea.jsx'
import { OutputCanvas } from '../OutputView.jsx'

/* MobileCanvasContent (plan 63 W7.1): the open page drawn by the editor's own renderer (CanvasArea's layer stack, every
   frame cut as the editor cuts it), view only: no layer takes a press, nothing selects, nothing is written. One finger
   pans, two pinch about their middle. The page opens fitted to the screen under the top bar, 16 a side, centred there.
   A page with no frames (an older file's one stage) is drawn by OutputCanvas, the output window's renderer, at the
   screen's width. `data-artboards`: the frames on the page. */
const GUTTER = 16

export default function MobileCanvasContent() {
  const { layers, palette, pageId, canvasW, canvasH } = useComposeState()
  const box = useRef(null)
  const shown = useMemo(() => {
    const hidden = new Set(layers.filter((l) => l.type === 'frame' && l.visible === false).map((l) => l.id))
    return layers.filter((l) => l.visible !== false && !hidden.has(l.frameId))
  }, [layers])
  const frames = shown.filter((l) => l.type === 'frame')
  const [view, setView] = useState(null)
  /* fit the page's frames to the box, once a page is shown (again when another page opens) */
  const bounds = useMemo(() => {
    const boxes = frames
    if (!boxes.length) return null
    const x0 = Math.min(...boxes.map((b) => b.x)), y0 = Math.min(...boxes.map((b) => b.y))
    const x1 = Math.max(...boxes.map((b) => b.x + b.w)), y1 = Math.max(...boxes.map((b) => b.y + b.h))
    return { x0, y0, w: x1 - x0, h: y1 - y0 }
  }, [frames.map((f) => f.id).join(), pageId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const r = box.current?.getBoundingClientRect()
    if (!r || !bounds) { setView({ x: 0, y: 0, s: 1 }); return }
    const top = Math.max(0, (document.querySelector('[data-phone-top]')?.getBoundingClientRect().bottom ?? r.top) - r.top)
    const h = r.height - top
    const s = Math.min((r.width - GUTTER * 2) / bounds.w, (h - GUTTER * 2) / bounds.h)
    setView({ s, x: (r.width - bounds.w * s) / 2 - bounds.x0 * s, y: top + (h - bounds.h * s) / 2 - bounds.y0 * s })
  }, [bounds])

  /* the gestures: the pointers down, and where the last move left them */
  const pts = useRef(new Map())
  const onDown = (e) => { try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* a pointer the browser no longer tracks */ } pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }) }
  const onMove = (e) => {
    const p = pts.current
    if (!p.has(e.pointerId) || !view) return
    const before = [...p.values()]
    p.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const after = [...p.values()]
    const mid = (l) => ({ x: l.reduce((a, q) => a + q.x, 0) / l.length, y: l.reduce((a, q) => a + q.y, 0) / l.length })
    const gap = (l) => (l.length > 1 ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0)
    const m0 = mid(before), m1 = mid(after)
    const r = box.current.getBoundingClientRect()
    const k = after.length > 1 && gap(before) > 0 ? gap(after) / gap(before) : 1
    setView((v) => {
      const s = Math.min(64, Math.max(0.02, v.s * k))
      const f = s / v.s
      /* zoom about the fingers' middle, then follow it */
      const cx = m0.x - r.left, cy = m0.y - r.top
      return { s, x: cx - (cx - v.x) * f + (m1.x - m0.x), y: cy - (cy - v.y) * f + (m1.y - m0.y) }
    })
  }
  const onUp = (e) => pts.current.delete(e.pointerId)

  return (
    <div ref={box} className="absolute inset-0 touch-none overflow-hidden" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
      data-mobile-canvas-content data-artboards={frames.length}>
      {view && (frames.length
        ? (
          /* the stage the canvas's size, as the desk's: a layer that covers the stage (`inset: 0`, the background)
             had a 0 by 0 box here and drew nothing (plan 77 1.33) */
          <div className="kol-design-editor pointer-events-none absolute top-0 left-0 origin-top-left" data-theme="dark" data-stage-transform
            style={{ width: canvasW, height: canvasH, transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}>
            {layerStack(shown, palette)}
          </div>
        )
        : (
          <div className="pointer-events-none absolute top-0 left-0 origin-top-left" data-stage-transform
            style={{ width: (box.current?.clientWidth ?? 428) - GUTTER * 2, height: (box.current?.clientHeight ?? 800) - GUTTER * 2, transform: `translate(${view.x + GUTTER}px, ${view.y + GUTTER}px) scale(${view.s})` }}>
            <OutputCanvas />
          </div>
        ))}
    </div>
  )
}
