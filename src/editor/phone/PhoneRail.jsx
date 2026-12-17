import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BAR_CLEAR, setRailOpen, setRest, useRest } from './phone.js'

/* THE PHONE'S ONE RAIL (plan 102 3.1): over the stage, never beside it, so the picture never moves when the rail does.
   Three rests, dragged or swiped by the handle (and by the head row's empty space): min, the handle and the head row,
   with the app's bar under it; half, 45 % of the screen; full, up to the top bar. A tap on the handle steps min, half,
   full, min; a fling goes to the end; a swipe down on the settings while they are at their top lowers the rail.
   While a slider in the settings is dragged, everything but that slider's row fades away so the whole picture shows
   (3.7). The rest is kept per screen (phone.js).
   screen: the key the rest is kept under. head: the head row's controls. tabs: the tab row (half and full only).
   catalog: when set, the body is the catalog and the rail is full. */
const HANDLE = 20
const HEAD = 52
const MIN = HANDLE + HEAD
const FLING = 0.6 /* px per ms */

const topEdge = () => document.querySelector('[data-phone-top]')?.getBoundingClientRect().bottom ?? 64
const heightOf = (rest) => (rest === 'min' ? MIN + BAR_CLEAR : rest === 'half' ? Math.round(window.innerHeight * 0.45) : Math.round(window.innerHeight - topEdge()))

export default function PhoneRail({ screen, head, tabs, catalog = null, children }) {
  const stored = useRest(screen)
  const rest = catalog ? 'full' : stored
  const [drag, setDrag] = useState(null) /* live height while dragged */
  const [, setVh] = useState(0)
  const ref = useRef(null)
  const bodyRef = useRef(null)
  const d = useRef(null)

  useEffect(() => { setRailOpen(screen, rest !== 'min'); return () => setRailOpen(screen, false) }, [screen, rest])
  useEffect(() => {
    const on = () => setVh(window.innerHeight)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])

  const settle = (h, v) => {
    const order = ['min', 'half', 'full']
    if (Math.abs(v) > FLING) { setRest(screen, v < 0 ? 'full' : 'min'); return }
    const near = order.map((r) => [r, Math.abs(heightOf(r) - h)]).sort((a, b) => a[1] - b[1])[0][0]
    setRest(screen, near)
  }
  const start = (e, y) => { d.current = { y, h0: ref.current.getBoundingClientRect().height, t: performance.now(), last: y, moved: false } }
  const move = (y) => {
    const s = d.current
    if (!s) return
    if (!s.moved && Math.abs(y - s.y) > 6) s.moved = true
    if (!s.moved) return
    const now = performance.now()
    s.v = (y - s.last) / Math.max(1, now - s.t); s.t = now; s.last = y
    setDrag(Math.max(MIN, Math.min(heightOf('full'), s.h0 - (y - s.y))))
  }
  const end = () => {
    const s = d.current
    d.current = null
    if (!s) return false
    if (!s.moved) return false
    settle(s.h0 - (s.last - s.y), s.v ?? 0)
    setDrag(null)
    return true
  }
  const grab = {
    onPointerDown: (e) => { if (e.target.closest('button, input, select, [role=slider]') && !e.target.closest('[data-phone-handle]')) return; start(e, e.clientY); d.current.handle = !!e.target.closest('[data-phone-handle]'); e.currentTarget.setPointerCapture?.(e.pointerId) },
    onPointerMove: (e) => move(e.clientY),
    onPointerUp: (e) => {
      const was = d.current
      const dragged = end()
      if (!dragged && was?.handle && !catalog) setRest(screen, rest === 'min' ? 'half' : rest === 'half' ? 'full' : 'min')
    },
    onPointerCancel: () => { d.current = null; setDrag(null) },
  }

  /* a swipe down on the settings at their top lowers the rail, as the handle does */
  useLayoutEffect(() => {
    const el = bodyRef.current
    if (!el) return undefined
    let s = null
    const ts = (e) => { s = el.scrollTop <= 0 ? { y: e.touches[0].clientY, on: false } : null }
    const tm = (e) => {
      if (!s) return
      const y = e.touches[0].clientY
      if (!s.on && y - s.y > 8) { s.on = true; start(e, s.y) }
      if (s.on) { e.preventDefault(); move(y) }
    }
    const te = () => { if (s?.on) end(); s = null }
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te)
    el.addEventListener('touchcancel', te)
    return () => { el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te) }
  }, [rest, catalog]) // eslint-disable-line react-hooks/exhaustive-deps

  /* one slider in focus: everything else in the rail fades while it is dragged */
  const [focus, setFocus] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    let row = null
    const down = (e) => {
      if (!e.target.matches?.('input[type=range]')) return
      row = e.target.closest('[data-labeled-control]') ?? e.target.parentElement
      row.setAttribute('data-phone-focus', '')
      setFocus(true)
    }
    const up = () => { row?.removeAttribute('data-phone-focus'); row = null; setFocus(false) }
    el.addEventListener('pointerdown', down, true)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [])

  const shown = drag != null || rest !== 'min'
  const height = drag ?? heightOf(rest)
  return (
    <section
      ref={ref}
      aria-label="Settings"
      data-phone-rail={rest}
      data-focus={focus ? '' : undefined}
      className={`fixed inset-x-0 bottom-0 z-30 flex flex-col overflow-hidden rounded-t-[16px] bg-surface-secondary shadow-[0_-8px_24px_rgb(0_0_0/0.24)] ${drag == null ? 'transition-[height] duration-200 ease-out' : ''}`}
      style={{ height }}
    >
      <div className="shrink-0 touch-none" {...grab} data-phone-grab>
        <button type="button" aria-label={rest === 'min' ? 'Raise the settings' : 'Lower the settings'} data-phone-handle
          className="flex h-5 w-full items-center justify-center outline-none">
          <span className="h-1 w-9 rounded-full bg-(--kol-fg-24)" />
        </button>
        <div className="flex h-[52px] items-center gap-1 px-2" data-phone-head>{head}</div>
      </div>
      {/* kept mounted at the bottom rest, so the body's Roll stays in the head */}
      <div className={`flex min-h-0 flex-1 flex-col ${shown ? '' : 'invisible'}`}>
        {tabs && !catalog && <div className="shrink-0 px-3 pb-2" data-phone-tabs>{tabs}</div>}
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(16px,env(safe-area-inset-bottom))]" data-phone-body>
          {catalog || children}
        </div>
      </div>
    </section>
  )
}
