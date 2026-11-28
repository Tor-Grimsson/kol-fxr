import { cloneElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/* Tip: fxr's own tooltip, on Figma's as it reads in Chrome's dev tools (the user, 2026-11-28: "there is a delay on the
   label and its much neater, ours is way too big and its almost instant"). Figma's: shown 1 second after the pointer
   comes to rest on the control (measured 1029 ms), a box 24 high, 4 by 8 inside, corners 5, on #1e1e1e, the text 11 / 16
   at 450 in white, a 14 by 7 point toward the control, 6 clear of it, and two shadows. It stands under the control,
   centred, kept 8 inside the window; over it when there is no room under. Once a tip has shown, the next control's tip
   comes at once while the pointer keeps moving between controls (within half a second), as Figma's does.
   Wraps ONE element and hangs on it (no wrapper in the layout); the element must take a ref.
   Asked of the DS too (lobby: KolboxTooltipDelayAndSize), so the base parts' own tooltips follow; when that lands the
   DS's Tooltip replaces this. */
const DELAY = 1000
const WARM = 500
let lastShown = 0
export default function Tip({ label, children }) {
  const at = useRef(null)
  const tip = useRef(null)
  const timer = useRef(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const show = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(true), performance.now() - lastShown < WARM ? 0 : DELAY)
  }
  const hide = () => { clearTimeout(timer.current); if (open) lastShown = performance.now(); setOpen(false) }
  useEffect(() => () => clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    if (!open || !at.current || !tip.current) return setPos(null)
    const r = at.current.getBoundingClientRect()
    const w = tip.current.offsetWidth, h = tip.current.offsetHeight
    const x = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - 8 - w))
    const under = r.bottom + 6 + h <= window.innerHeight - 8
    setPos({ x, y: under ? r.bottom + 6 : r.top - 6 - h, under, point: r.left + r.width / 2 - x })
  }, [open, label])
  if (label == null || label === '') return children
  const own = children.props
  const chain = (k, fn) => (e) => { own[k]?.(e); fn(e) }
  const theirs = children.props.ref ?? children.ref
  const ref = (node) => { at.current = node; if (typeof theirs === 'function') theirs(node); else if (theirs) theirs.current = node }
  return (
    <>
      {cloneElement(children, {
        ref,
        onPointerEnter: chain('onPointerEnter', (e) => { if (e.pointerType !== 'touch') show() }),
        onPointerLeave: chain('onPointerLeave', hide),
        onPointerDown: chain('onPointerDown', hide),
        onFocus: chain('onFocus', (e) => { if (e.target.matches?.(':focus-visible')) show() }),
        onBlur: chain('onBlur', hide),
      })}
      {open && createPortal(
        <span ref={tip} role="tooltip" data-tip
          className="pointer-events-none fixed z-[90] flex h-6 items-center rounded-[5px] bg-[#1e1e1e] px-2 py-1 font-sans text-[11px] leading-4 font-[450] tracking-[0.005em] whitespace-nowrap text-white antialiased shadow-[0_5px_12px_rgba(0,0,0,0.35),0_1px_3px_rgba(0,0,0,0.5)]"
          style={{ left: pos?.x ?? 0, top: pos?.y ?? 0, opacity: pos ? 1 : 0 }}>
          {/* the point: 14 by 7, toward the control */}
          <span aria-hidden className={`absolute size-0 border-x-[7px] border-x-transparent ${pos?.under ? '-top-[6px] border-b-[7px] border-b-[#1e1e1e]' : '-bottom-[6px] border-t-[7px] border-t-[#1e1e1e]'}`} style={{ left: (pos?.point ?? 0) - 7 }} />
          {label}
        </span>,
        document.body,
      )}
    </>
  )
}
